let api = $.import("quality.concentrador.api.apiResponse", "int_api");


function setStringOrNull(stmt, fieldId, value) {
    if (value) {
        stmt.setString(fieldId, value);
    } else {
        stmt.setNull(fieldId);
    }
}

function setIntOrNull(params, value) {
    if (value === null || value === undefined || isNaN(value)) {
        params.push(null);
    } else {
        params.push(parseInt(value, 10));
    }
}


function fnHandlePost() {
    let conn = $.db.getConnection();
    var id = api.executeScalar(' SELECT IFNULL(MAX(TO_INT("ID")),0) + 1 FROM "VAR_DB_NAME"."ADIANTAMENTO_PENDENCIA" WHERE 1 = ? ', 1);
     
    try {
        let query = ` 
            INSERT INTO "VAR_DB_NAME"."ADIANTAMENTO_PENDENCIA"
            (
                "ID",
                "IDUSUARIOAUTORIZACAO",
                "IDADIANTAMENTO",
                "DATAAUTORIZACAO",
            )
            VALUES (
                ?, ?, ?, "CURRENT_TIMESTAMP"
            )
        `;
                
        let pStmt = conn.prepareStatement(api.replaceDbName(query));
        let bodyJson = JSON.parse($.request.body.asString());

        for(var i = 0; i < bodyJson.length; i++) {
            var registro = bodyJson[i];

        	pStmt.setInt(1, id);
        	pStmt.setInt(2, registro.IDUSUARIOAUTORIZACAO);
        	pStmt.setInt(3, registro.IDADIANTAMENTO);

        }

        pStmt.close();
        conn.commit();
        return {
            msg : "Atualização realizada com sucesso!"
        };
    } catch(e) {
        throw e;
    } 
    
}

$.response.contentType = 'application/json';
$.response.status = $.net.http.OK;

try {
	switch ($.request.method) {
        
		case $.net.http.POST:
            var docReturn = fnHandlePost();
            $.response.setBody(JSON.stringify(docReturn));
            break;
	}

 } catch (e) {
    var detalheError = e.stack ? e.stack.split('\n') : '';
    
    detalheError = detalheError ? detalheError.length > 3 ? detalheError[1].trim() : detalheError[ detalheError.length - 3].trim() : '';
    
    if(detalheError){
        detalheError = `Linha: ${detalheError.split(':')[1]} da Funcao ${detalheError.split('@').shift()}()`;
    }
    
    $.response.contentType = 'application/json';
    $.response.setBody(JSON.stringify({
        message: e.message || e,
        detalheError
    }));
    $.response.status = 400;
}