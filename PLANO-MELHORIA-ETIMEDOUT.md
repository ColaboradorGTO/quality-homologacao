# Plano de melhoria – erros `connect ETIMEDOUT 164.152.245.77:8000`

> Contexto: a API Node (Express, hospedada na Vercel) funciona como intermediária do concentrador
> (`API_URL=http://164.152.245.77:8000/quality/concentrador_homologacao`, serviços `.xsjs`).
> O concentrador continua sendo consumido; o objetivo é eliminar/reduzir os `ETIMEDOUT` e decidir
> entre **continuar na Vercel** ou **migrar para uma VPS**.

---

## 1. O que o erro significa

`connect ETIMEDOUT <ip>:<porta>` é um erro da **fase de conexão TCP**: a função enviou o pedido de
conexão (SYN) e o servidor **nunca respondeu**. Ou seja:

- A requisição HTTP **nem chegou** ao concentrador (não é lentidão do `.xsjs` nem da consulta).
- É diferente de `timeout of XXXms exceeded` (`ECONNABORTED`), que é o timeout do axios esperando a resposta.
- Aumentar o `timeout` do axios **não resolve** esse erro.

Causas mais comuns, em ordem de probabilidade para este cenário:

| # | Causa | Como se manifesta |
|---|-------|-------------------|
| 1 | **Servidor saturado** na porta 8000 (fila de conexões cheia, limite de threads/workers do XS, tabela `conntrack` cheia) | Erros em picos de uso; some quando o tráfego cai |
| 2 | **Firewall / proteção anti-DDoS / rate-limit** descartando conexões vindas dos IPs da Vercel (AWS, IPs dinâmicos e muitos ao mesmo tempo) | Erros “aleatórios”, mesmo com pouco tráfego; de outro lugar (sua máquina) funciona |
| 3 | **Muitas conexões novas**: cada chamada abre um TCP novo (sem keep-alive) e cada instância serverless abre as suas | Agrava 1 e 2 |
| 4 | **Rota de rede longa/instável**: a função roda na região padrão da Vercel (EUA) e atravessa a internet até o concentrador | Latência alta, perdas esporádicas |

**Conclusão importante:** se a causa for 1 (servidor), **migrar para VPS sozinho não resolve**.
Por isso o plano começa por diagnóstico, depois ajustes de código (que valem em qualquer hospedagem),
e só então a decisão de infraestrutura.

---

## 2. Visão geral das fases

| Fase | O que | Esforço | Resolve |
|------|-------|---------|---------|
| 0 | Diagnóstico (descobrir onde a conexão morre) | 1–2 dias (coleta 24–48h) | Define o caminho |
| 1 | Cliente HTTP resiliente (keep-alive, timeout de conexão curto, retry, erros corretos) | 1–2 dias | Reduz muito os erros que o usuário vê |
| 2 | Ajustes de rede/infra (região da Vercel, servidor do concentrador) | 0,5–2 dias | Ataca a causa |
| 3 | Decisão Vercel x VPS e migração (se indicado) | 2–5 dias | Elimina a rota pública e IP dinâmico |
| 4 | Observabilidade contínua e proteções extras | contínuo | Evita regressão |

---

## 3. Fase 0 – Diagnóstico

### 3.1 Medir na própria API (Vercel)

Registrar em **toda** chamada ao concentrador: rota, método, duração, código do erro, status HTTP e
região da função (`process.env.VERCEL_REGION`). Isso já sai do cliente centralizado da Fase 1
(interceptor de log), mas pode ser feito antes. Perguntas a responder:

- Quantos `ETIMEDOUT` por hora? Concentrados em horários de pico?
- Acontecem em rotas específicas ou em todas?
- Acontecem em rajadas (várias seguidas) ou isoladas?

### 3.2 Testar de fora da Vercel (comparação)

Rodar por 24h, **ao mesmo tempo**, de duas origens: sua máquina/rede da empresa e uma VPS barata de teste
(se possível no mesmo provedor/região do concentrador):

```bash
# 1 requisição a cada 5s; registra tempo de conexão e status
while true; do
  echo "$(date -Is) $(curl -o /dev/null -s --connect-timeout 5 \
    -w '%{time_connect} %{time_total} %{http_code}' \
    'http://164.152.245.77:8000/quality/concentrador_homologacao/<rota-leve>.xsjs')" >> teste-conexao.log
  sleep 5
done
```

> Linhas com `000` no status = falha de conexão.

Interpretação:

| Resultado | Diagnóstico provável | Caminho |
|-----------|----------------------|---------|
| Falha de **todas** as origens nos mesmos horários | Servidor/concentrador | Fase 2.2 (corrigir servidor) é obrigatória; Fase 1 ajuda |
| Falha **só na Vercel** | Firewall/rate-limit contra IPs da Vercel ou rota de rede | Fase 2.1 + Fase 3 (IP fixo) |
| Falha rara em todas, mas muito mais na Vercel | Combinação: volume de conexões + rota | Fase 1 + 2.1, reavaliar |

### 3.3 Verificar no servidor do concentrador

Com acesso ao servidor (ou pedir ao responsável):

```bash
# A conexão chega? (rodar durante um período com erro)
sudo tcpdump -ni any 'tcp port 8000 and tcp[tcpflags] & tcp-syn != 0'

# Fila de conexões da porta 8000 (Recv-Q alto no LISTEN = fila cheia)
ss -ltn 'sport = :8000'

# Conexões descartadas por fila cheia
netstat -s | grep -iE 'listen|SYNs to LISTEN|overflow'

# Tabela de conntrack cheia?
cat /proc/sys/net/netfilter/nf_conntrack_count /proc/sys/net/netfilter/nf_conntrack_max
dmesg -T | grep -iE 'conntrack|SYN flooding'
```

Verificar também:
- Regras de firewall do SO (`iptables`/`nftables`/`ufw`) e do **provedor de nuvem** (security list / grupo de segurança), incluindo rate-limit ou bloqueio automático (fail2ban, IDS, anti-DDoS).
- Limite de threads/workers e de conexões simultâneas do XS engine (concentrador `.xsjs`).
- Uso de CPU/memória do servidor nos horários de erro.
- Em qual país/região está o IP `164.152.245.77` (ex.: `curl ipinfo.io/164.152.245.77`), para escolher a região da Vercel/VPS.

---

## 4. Fase 1 – Cliente HTTP resiliente (vale para Vercel **e** VPS)

Hoje: 151 arquivos usam axios, 68 criam instância com `axios.create`, ~640 chamadas diretas, sem
keep-alive, sem retry, e todo erro vira `500`. A proposta é **centralizar** em `src/config/` para que
a mudança valha para o projeto inteiro sem editar os 151 arquivos de uma vez.

### 4.1 O que o cliente centralizado deve fazer

1. **Keep-alive** (`http.Agent({ keepAlive: true })`): reutiliza conexões TCP já abertas, diminuindo
   drasticamente o número de conexões novas (o ponto exato onde o erro acontece). Na Vercel com Fluid
   Compute, a instância é reaproveitada entre requisições, então o ganho é real.
2. **Limite de sockets por instância** (`maxSockets`): evita uma instância abrir centenas de conexões
   e saturar o concentrador.
3. **Timeout de conexão curto (≈5s) separado do timeout de resposta**: se o servidor não aceitou a
   conexão em 5s, falha rápido e tenta de novo, em vez de prender a função por 100s.
4. **Retry com backoff exponencial + jitter**, somente quando é seguro:
   - Qualquer método, se a falha foi **na conexão** (`connect ETIMEDOUT`, `ECONNREFUSED`): a requisição não chegou ao servidor, então não há risco de duplicar.
   - Apenas `GET`/`HEAD`, para `ECONNRESET`, `502`, `503`, `504`.
   - **Nunca** repetir `POST`/`PUT` que já foram enviados (risco de lançar pagamento/adiantamento duplicado).
   - No máximo 2 novas tentativas (ex.: 300ms, 900ms + jitter) para não piorar um servidor já sobrecarregado.
5. **Mapear erros para o status correto** em vez de `500` genérico:
   - Falha de conexão/timeout → `504 Gateway Timeout` (ou `503`) com mensagem “concentrador indisponível, tente novamente”.
   - Concentrador respondeu 5xx → `502 Bad Gateway`.
   - Concentrador respondeu 4xx → repassar o status e a mensagem.
6. **Log estruturado** de cada chamada (rota, duração, tentativa, código, região).

### 4.2 Implementação sugerida

`src/config/axios.js` (já é importado primeiro no `server.js`, por isso é o lugar certo):

```js
import http from 'node:http';
import https from 'node:https';
import axios from 'axios';
import axiosRetry from 'axios-retry'; // npm i axios-retry

const CONNECT_TIMEOUT_MS = Number(process.env.CONCENTRADOR_CONNECT_TIMEOUT_MS || 5000);

// Agent que derruba a conexão se o TCP não for estabelecido em CONNECT_TIMEOUT_MS
function comTimeoutDeConexao(AgentBase) {
  return class extends AgentBase {
    createConnection(options, cb) {
      const socket = super.createConnection(options, cb);
      const timer = setTimeout(() => {
        const err = new Error(`connect ETIMEDOUT ${options.host}:${options.port}`);
        err.code = 'ETIMEDOUT';
        socket.destroy(err);
      }, CONNECT_TIMEOUT_MS);
      socket.once('connect', () => clearTimeout(timer));
      socket.once('secureConnect', () => clearTimeout(timer));
      socket.once('close', () => clearTimeout(timer));
      return socket;
    }
  };
}

const agentOpts = { keepAlive: true, keepAliveMsecs: 10_000, maxSockets: 50, maxFreeSockets: 10 };
export const httpAgent = new (comTimeoutDeConexao(http.Agent))(agentOpts);
export const httpsAgent = new (comTimeoutDeConexao(https.Agent))(agentOpts);

// Valores padrão: valem para axios.get/post diretos e para instâncias criadas DEPOIS deste import
axios.defaults.timeout = 100000; // timeout de resposta (mantém o atual)
axios.defaults.httpAgent = httpAgent;
axios.defaults.httpsAgent = httpsAgent;

const METODOS_IDEMPOTENTES = ['get', 'head', 'options'];

function falhouNaConexao(error) {
  return !error.response && (
    (error.code === 'ETIMEDOUT' && /connect/i.test(error.message)) ||
    error.code === 'ECONNREFUSED'
  );
}

function podeRepetir(error) {
  if (falhouNaConexao(error)) return true; // não chegou ao servidor: seguro p/ qualquer método
  const metodo = (error.config?.method || '').toLowerCase();
  if (!METODOS_IDEMPOTENTES.includes(metodo)) return false;
  if (!error.response) return ['ECONNRESET', 'EPIPE', 'EAI_AGAIN'].includes(error.code);
  return [502, 503, 504].includes(error.response.status);
}

export function aplicarResiliencia(instancia) {
  axiosRetry(instancia, {
    retries: 2,
    retryDelay: (n) => 300 * 3 ** (n - 1) + Math.random() * 200, // ~300ms, ~900ms
    retryCondition: podeRepetir,
    shouldResetTimeout: true,
    onRetry: (n, error, config) =>
      console.warn(JSON.stringify({
        evento: 'retry_concentrador', tentativa: n, codigo: error.code,
        status: error.response?.status, url: config.url, regiao: process.env.VERCEL_REGION,
      })),
  });
  return instancia;
}

// axios global (usado direto nos controllers)
aplicarResiliencia(axios);

// Transição: toda instância criada via axios.create (os 68 clients) também ganha retry,
// sem precisar editar cada arquivo. Interceptors do axios global NÃO são herdados pelas instâncias.
const createOriginal = axios.create.bind(axios);
axios.create = (config) => aplicarResiliencia(createOriginal(config));
```

> O “monkeypatch” do `axios.create` é uma solução de **transição** para cobrir tudo com 1 arquivo.
> O ideal, depois, é migrar gradualmente para um único cliente exportado (ex.: `src/config/concentrador.js`)
> e remover as dezenas de instâncias duplicadas.

Helper para padronizar as respostas de erro (`src/utils/erroConcentrador.js`):

```js
export function responderErroConcentrador(res, error, contexto) {
  console.error(JSON.stringify({
    evento: 'erro_concentrador', contexto, codigo: error.code,
    status: error.response?.status, mensagem: error.message, regiao: process.env.VERCEL_REGION,
  }));

  if (error.response) {
    const status = error.response.status >= 500 ? 502 : error.response.status;
    return res.status(status).json({ message: `Erro do concentrador em ${contexto}.`, detalhe: error.response.data });
  }
  if (['ETIMEDOUT', 'ECONNREFUSED', 'ECONNRESET', 'ECONNABORTED', 'EAI_AGAIN'].includes(error.code)) {
    return res.status(504).json({ message: 'Concentrador indisponível no momento. Tente novamente.', codigo: error.code });
  }
  return res.status(500).json({ message: `Erro interno em ${contexto}.` });
}
```

### 4.3 Exemplo aplicado ao `getListaAdiantamentoDepartamentos`

Além do erro de conexão, o código atual monta a URL por concatenação **sem codificar** os valores
(um `departamento` com `&`, espaço ou acento quebra a query). Usar `params` resolve isso e remove o
bloco de `x ? x : ''`:

```js
async getListaAdiantamentoDepartamentos(req, res) {
  const q = req.query;
  const params = {
    id: q.idAdiantamento ?? '',
    idEmpresa: q.idEmpresa ?? '',
    status: q.status ?? '',
    statusPagamento: q.statusPagamento ?? '',
    departamento: q.departamento ?? '',
    dataPesquisaInicio: q.dataPesquisaInicio ?? '',
    dataPesquisaFim: q.dataPesquisaFim ?? '',
    dataInicioPagamento: q.dataInicioPagamento ?? '',
    dataFimPagamento: q.dataFimPagamento ?? '',
    page: q.page ?? '',
    pageSize: q.pageSize ?? '',
  };

  try {
    const { data } = await axios.get(`${url}/api/financeiro/adiantamento-departamento.xsjs`, {
      params,
      timeout: 30000, // listagem: não precisa esperar 100s
    });
    return res.json(data);
  } catch (error) {
    return responderErroConcentrador(res, error, 'AdiantamentosControllers.getListaAdiantamentoDepartamentos');
  }
}
```

### 4.4 Cuidados

- **Orçamento de tempo:** conexão 5s × 3 tentativas + backoff ≈ 17s no pior caso de falha de conexão; somado ao timeout de resposta, precisa ficar abaixo do `maxDuration` da função na Vercel.
- **Keep-alive com socket “velho”:** se o concentrador fechar conexões ociosas antes do Node, a primeira chamada pode receber `ECONNRESET`; o retry de GET cobre isso. Se ocorrer muito em POST, reduza `maxFreeSockets` ou o tempo ocioso.
- **Front-end:** tratar `504/503` com mensagem amigável e botão “tentar novamente”, em vez de erro genérico.
- **Testar em homologação** antes de produção, comparando a taxa de erros (Fase 0) antes e depois.

---

## 5. Fase 2 – Rede e infraestrutura

### 2.1 Se continuar na Vercel

- **Região da função perto do concentrador.** Hoje o `vercel.json` não define região, então a função
  roda na região padrão (EUA). Se o concentrador estiver no Brasil, usar São Paulo:

  ```json
  {
    "version": 2,
    "regions": ["gru1"],
    "builds": [{ "src": "src/server.js", "use": "@vercel/node" }],
    "routes": [{ "src": "/(.*)", "dest": "src/server.js" }]
  }
  ```

  (Confirmar a localização do IP na Fase 0. Se o concentrador estiver em outra região, escolher a mais próxima.)
- **Fluid Compute ativado** no projeto (reaproveita instâncias → keep-alive funciona melhor) e
  `maxDuration` coerente com os timeouts.
- **IP de saída:** a Vercel usa IPs dinâmicos; não dá para liberar só “o IP da API” no firewall do
  concentrador, a não ser com o recurso de IP estático/Secure Compute da Vercel (verificar disponibilidade e custo do plano).

### 2.2 No servidor do concentrador (necessário se a Fase 0 apontar o servidor)

- Revisar/ajustar regras de rate-limit, anti-DDoS, fail2ban que possam bloquear a origem da API.
- Aumentar fila de conexões e `conntrack` se estiverem estourando (`net.core.somaxconn`, `net.ipv4.tcp_max_syn_backlog`, `nf_conntrack_max`).
- Revisar limite de threads/conexões do XS engine.
- **Colocar um proxy reverso (nginx) na frente da porta 8000** com HTTPS (porta 443): absorve
  conexões, mantém conexões persistentes com o XS, permite limitar e enfileirar requisições e tira o
  tráfego de dados financeiros do HTTP sem criptografia.

---

## 6. Fase 3 – Vercel ou VPS?

### Comparativo

| Critério | Vercel (atual) | VPS |
|----------|----------------|-----|
| IP de saída fixo (liberar no firewall do concentrador) | Não (só com recurso pago específico) | **Sim** |
| Conexões persistentes com o concentrador | Parcial (depende de reaproveitar instância) | **Sim, pool permanente** |
| Rede privada com o concentrador | Não | **Sim, se for no mesmo provedor/região** |
| Limites de execução | `maxDuration`, corpo de requisição ~4,5 MB | Sem esses limites (uploads, PDF, NF-e, puppeteer) |
| Cold start | Existe | Não existe |
| Escala automática / zero manutenção | **Sim** | Não: você cuida de SO, segurança, TLS, deploy, monitoramento |
| Disponibilidade | **Alta por padrão** | Depende de você (1 VPS = ponto único de falha) |
| Custo | Por uso/plano | Fixo e geralmente menor |

### Recomendação

1. **Não migrar às cegas.** Fazer Fase 0 + Fase 1 + região `gru1` primeiro. São baratos e ajudam em
   qualquer cenário. Se a taxa de `ETIMEDOUT` cair a níveis aceitáveis, a Vercel pode continuar.
2. **Migrar para VPS é o caminho mais recomendado a médio prazo** se a Fase 0 mostrar que o problema é
   específico da Vercel (firewall/IP/rota), ou se os erros persistirem após a Fase 1. O perfil desta API
   (intermediário fino de um único backend, chamadas longas, uploads, emissão de NF-e com certificado,
   geração de PDF) se encaixa melhor em um servidor de longa duração.
3. **Onde colocar a VPS:** o ideal é **no mesmo provedor e região do concentrador**, falando com ele
   por **IP privado**. Assim a chamada não passa pela internet, o concentrador pode deixar de ficar
   exposto publicamente (aceitando só o IP da API) e a latência cai para poucos milissegundos.
   Hospedagem compartilhada **não** serve; precisa ser VPS/VM com acesso root.
4. **Se o problema for o próprio servidor do concentrador**, a Fase 2.2 é obrigatória — trocar a
   hospedagem da API não resolve.

### Como seria a VPS (resumo de execução)

1. VM Linux (Ubuntu LTS), 2 vCPU / 4 GB RAM é suficiente para começar; mesma região do concentrador.
2. Node 24 (mesma versão do `package.json`), app rodando com **PM2** (modo cluster, restart automático) ou **Docker**.
3. **nginx** na frente com HTTPS (Let's Encrypt), domínio próprio (ex.: `api.seudominio.com.br`), CORS mantido.
4. Firewall: liberar só 80/443 para internet; SSH com chave; liberar a API no firewall do concentrador (IP privado ou IP fixo da VPS).
5. Variáveis de ambiente fora do repositório (`.env` no servidor ou secret manager).
6. Deploy via GitHub Actions (build → SSH/rsync ou imagem Docker → `pm2 reload`), aproveitando a estrutura de `.github/workflows` que já existe.
7. Monitoramento: uptime externo (ex.: verificação a cada 1 min em `/health`), logs centralizados, alerta de disco/CPU/memória, atualizações de segurança automáticas.
8. Migração sem parada: subir a VPS em paralelo, apontar **homologação** primeiro, comparar taxa de erros por alguns dias, depois trocar a URL no front de produção. Manter a Vercel como fallback até estabilizar.
9. Para maior disponibilidade (opcional): 2 VMs atrás de um load balancer do provedor.

---

## 7. Fase 4 – Proteções extras e acompanhamento

- **Endpoint `/health`** que testa a conexão com o concentrador (usado pelo monitoramento e pelo deploy).
- **Circuit breaker** (ex.: biblioteca `opossum`) para, quando o concentrador estiver fora, responder `503` imediatamente em vez de acumular requisições presas.
- **Painel simples de métricas**: taxa de erro por rota, latência p95, quantidade de retries — para saber se a situação está melhorando ou piorando.
- Alerta quando a taxa de `ETIMEDOUT` passar de um limite (ex.: > 1% das chamadas em 15 min).

---

## 8. Pontos de segurança encontrados (fora do escopo, mas urgentes)

- **Chaves privadas e certificado versionados no git:** `chave.pem`, `certificate.pem`, `certs/chave.pem`,
  `certs/certificate.pem` e `certs/GTO COMERCIO 2025-2026.pfx` estão no repositório. Quem tem acesso ao
  repo tem o certificado digital da empresa. Recomendado: remover do repositório (e do histórico),
  guardar em secret manager/variáveis de ambiente e **considerar revogar/reemitir** o certificado.
- **Concentrador em HTTP puro e aberto na internet:** dados financeiros trafegam sem criptografia
  entre a API e o concentrador. Resolver com HTTPS (Fase 2.2) e, idealmente, rede privada (Fase 3).

---

## 9. Checklist de execução

- [ ] **Fase 0** – Adicionar log estruturado das chamadas ao concentrador e coletar 24–48h
- [ ] **Fase 0** – Rodar teste de conexão de fora da Vercel (máquina local + VPS de teste) no mesmo período
- [ ] **Fase 0** – Verificar no servidor: tcpdump, fila de conexões, conntrack, firewall, limites do XS
- [ ] **Fase 0** – Descobrir a região do IP do concentrador
- [ ] **Fase 1** – Instalar `axios-retry` e atualizar `src/config/axios.js` (keep-alive, timeout de conexão, retry seguro)
- [ ] **Fase 1** – Criar `responderErroConcentrador` e aplicar nas rotas mais afetadas (começar por Adiantamentos)
- [ ] **Fase 1** – Trocar URLs concatenadas por `params` nas rotas afetadas
- [ ] **Fase 1** – Validar em homologação e comparar com a medição da Fase 0
- [ ] **Fase 2** – Definir `regions` no `vercel.json` e conferir Fluid Compute / `maxDuration`
- [ ] **Fase 2** – (se indicado) Ajustes no servidor do concentrador + nginx/HTTPS na frente da porta 8000
- [ ] **Fase 3** – Decidir Vercel x VPS com base nos números; se VPS, seguir o roteiro da seção 6
- [ ] **Fase 4** – `/health`, alertas e circuit breaker
- [ ] **Segurança** – Tirar certificados/chaves do git e avaliar reemissão
