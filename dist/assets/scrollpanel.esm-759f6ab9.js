import{r as n}from"./vendor-bc5141d2.js";import{C as we,u as Se,P as xe,a as Re,e as Be,U as Me,f as De,h as Ce,D as c}from"./primereact-244cbbab.js";function z(){return z=Object.assign?Object.assign.bind():function(t){for(var a=1;a<arguments.length;a++){var r=arguments[a];for(var u in r)({}).hasOwnProperty.call(r,u)&&(t[u]=r[u])}return t},z.apply(null,arguments)}function Ae(t){if(Array.isArray(t))return t}function Le(t,a){var r=t==null?null:typeof Symbol<"u"&&t[Symbol.iterator]||t["@@iterator"];if(r!=null){var u,l,x,v,g=[],h=!0,R=!1;try{if(x=(r=r.call(t)).next,a===0){if(Object(r)!==r)return;h=!1}else for(;!(h=(u=x.call(r)).done)&&(g.push(u.value),g.length!==a);h=!0);}catch(B){R=!0,l=B}finally{try{if(!h&&r.return!=null&&(v=r.return(),Object(v)!==v))return}finally{if(R)throw l}}return g}}function re(t,a){(a==null||a>t.length)&&(a=t.length);for(var r=0,u=Array(a);r<a;r++)u[r]=t[r];return u}function Te(t,a){if(t){if(typeof t=="string")return re(t,a);var r={}.toString.call(t).slice(8,-1);return r==="Object"&&t.constructor&&(r=t.constructor.name),r==="Map"||r==="Set"?Array.from(t):r==="Arguments"||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(r)?re(t,a):void 0}}function Ee(){throw new TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function A(t,a){return Ae(t)||Le(t,a)||Te(t,a)||Ee()}var L=we.extend({defaultProps:{__TYPE:"ScrollPanel",id:null,style:null,className:null,children:void 0,step:5},css:{classes:{root:"p-scrollpanel p-component",wrapper:"p-scrollpanel-wrapper",content:"p-scrollpanel-content",barx:"p-scrollpanel-bar p-scrollpanel-bar-x",bary:"p-scrollpanel-bar p-scrollpanel-bar-y"},styles:`
        @layer primereact {
            .p-scrollpanel-wrapper {
                overflow: hidden;
                width: 100%;
                height: 100%;
                position: relative;
                z-index: 1;
                float: left;
            }

            .p-scrollpanel-content {
                height: calc(100% + 18px);
                width: calc(100% + 18px);
                padding: 0 18px 18px 0;
                position: relative;
                overflow: auto;
                box-sizing: border-box;
            }

            .p-scrollpanel-bar {
                position: relative;
                background: #c1c1c1;
                border-radius: 3px;
                z-index: 2;
                cursor: pointer;
                opacity: 0;
                transition: opacity 0.25s linear;
            }

            .p-scrollpanel-bar-y {
                width: 9px;
                top: 0;
            }

            .p-scrollpanel-bar-x {
                height: 9px;
                bottom: 0;
            }

            .p-scrollpanel-hidden {
                visibility: hidden;
            }

            .p-scrollpanel:hover .p-scrollpanel-bar,
            .p-scrollpanel:active .p-scrollpanel-bar {
                opacity: 1;
            }

            .p-scrollpanel-grabbed {
                user-select: none;
            }
        }
        `}}),Pe=n.forwardRef(function(t,a){var r=Se(),u=n.useContext(xe),l=L.getProps(t,u),x=n.useState(l.id),v=A(x,2),g=v[0],h=v[1],R=n.useState("vertical"),B=A(R,2),T=B[0],b=B[1],E=L.setMetaData({props:l}),y=E.ptm,w=E.cx,te=E.isUnstyled;Re(L.css.styles,te,{name:"scrollpanel"});var f=n.useRef(null),s=n.useRef(null),p=n.useRef(null),d=n.useRef(null),ne=n.useState(0),N=A(ne,2),k=N[0],ae=N[1],oe=n.useState(0),$=A(oe,2),W=$[0],le=$[1],P=n.useRef(!1),_=n.useRef(!1),H=n.useRef(null),F=n.useRef(null),M=n.useRef(null),D=n.useRef(null),S=n.useRef(null),K=n.useRef(!1),Y=n.useRef(null),O=g+"_content",se=function(){var e=getComputedStyle(f.current),i=getComputedStyle(p.current),X=c.getHeight(f.current)-parseInt(i.height,10);e["max-height"]!=="none"&&X===0&&(s.current.offsetHeight+parseInt(i.height,10)>parseInt(e["max-height"],10)?f.current.style.height=e["max-height"]:f.current.style.height=s.current.offsetHeight+parseFloat(e.paddingTop)+parseFloat(e.paddingBottom)+parseFloat(e.borderTopWidth)+parseFloat(e.borderBottomWidth)+"px")},m=function(){if(s.current){var e=s.current.scrollWidth,i=s.current.clientWidth,X=(f.current.clientHeight-p.current.clientHeight)*-1;M.current=i/e;var ee=s.current.scrollHeight,be=s.current.clientHeight,ye=(f.current.clientWidth-d.current.clientWidth)*-1;D.current=be/ee,S.current=window.requestAnimationFrame(function(){M.current>=1?c.addClass(p.current,"p-scrollpanel-hidden"):(c.removeClass(p.current,"p-scrollpanel-hidden"),c.applyStyle(p.current,{width:Math.max(M.current*100,10)+"%",left:s.current.scrollLeft/e*100+"%",bottom:X+"px"})),D.current>=1?c.addClass(d.current,"p-scrollpanel-hidden"):(c.removeClass(d.current,"p-scrollpanel-hidden"),c.applyStyle(d.current,{height:Math.max(D.current*100,10)+"%",top:"calc("+s.current.scrollTop/ee*100+"% - "+p.current.clientHeight+"px)",right:ye+"px"}))})}},j=function(e){p.current.isSameNode(e.target)?b("horizontal"):d.current.isSameNode(e.target)&&b("vertical")},q=function(){T==="horizontal"&&b("vertical")},ce=function(e){k!==e.target.scrollLeft?(ae(e.target.scrollLeft),b("horizontal")):W!==e.target.scrollTop&&(le(e.target.scrollTop),b("vertical")),m()},ie=function(e){_.current=!0,F.current=e.pageY,c.addClass(d.current,"p-scrollpanel-grabbed"),c.addClass(document.body,"p-scrollpanel-grabbed"),document.addEventListener("mousemove",I),document.addEventListener("mouseup",U),e.preventDefault()},ue=function(e){P.current=!0,H.current=e.pageX,c.addClass(p.current,"p-scrollpanel-grabbed"),c.addClass(document.body,"p-scrollpanel-grabbed"),document.addEventListener("mousemove",I),document.addEventListener("mouseup",U),e.preventDefault()},I=function(e){P.current?G(e):(_.current||G(e),J(e))},G=function(e){var i=e.pageX-H.current;H.current=e.pageX,S.current=window.requestAnimationFrame(function(){s.current.scrollLeft+=i/M.current})},J=function(e){var i=e.pageY-F.current;F.current=e.pageY,S.current=window.requestAnimationFrame(function(){s.current.scrollTop+=i/D.current})},U=function(e){c.removeClass(d.current,"p-scrollpanel-grabbed"),c.removeClass(p.current,"p-scrollpanel-grabbed"),c.removeClass(document.body,"p-scrollpanel-grabbed"),document.removeEventListener("mousemove",I),document.removeEventListener("mouseup",U),P.current=!1,_.current=!1},Q=function(e){if(T==="vertical")switch(e.code){case"ArrowDown":{C("scrollTop",l.step),e.preventDefault();break}case"ArrowUp":{C("scrollTop",l.step*-1),e.preventDefault();break}case"ArrowLeft":case"ArrowRight":{e.preventDefault();break}}else if(T==="horizontal")switch(e.code){case"ArrowRight":{C("scrollLeft",l.step),e.preventDefault();break}case"ArrowLeft":{C("scrollLeft",l.step*-1),e.preventDefault();break}case"ArrowDown":case"ArrowUp":{e.preventDefault();break}}},V=function(){Z()},pe=function(e,i){s.current[e]+=i,m()},C=function(e,i){Z(),Y.current=setTimeout(function(){pe(e,i)},40)},Z=function(){Y.current&&clearTimeout(Y.current)},de=function(){m()};Be(function(){l.id||h(Me()),m(),window.addEventListener("resize",m),se(),K.current=!0}),De(function(){K.current&&window.removeEventListener("resize",m),S.current&&window.cancelAnimationFrame(S.current)}),n.useImperativeHandle(a,function(){return{props:l,refresh:de,getElement:function(){return f.current},getContent:function(){return s.current},getXBar:function(){return p.current},getYBar:function(){return d.current}}});var fe=r({id:l.id,ref:f,style:l.style,className:Ce(l.className,w("root"))},L.getOtherProps(l),y("root")),me=r({className:w("wrapper")},y("wrapper")),ve=r({className:w("content"),onScroll:ce,onMouseEnter:m},y("content")),he=r({ref:p,role:"scrollbar",className:w("barx"),tabIndex:0,"aria-valuenow":W,"aria-controls":O,"aria-orientation":"horizontal",onFocus:j,onBlur:q,onKeyDown:Q,onKeyUp:V,onMouseDown:ue},y("barx")),ge=r({ref:d,role:"scrollbar",className:w("bary"),tabIndex:0,"aria-valuenow":k,"aria-controls":O,"aria-orientation":"vertical",onFocus:j,onBlur:q,onKeyDown:Q,onKeyUp:V,onMouseDown:ie},y("bary"));return n.createElement("div",fe,n.createElement("div",me,n.createElement("div",z({ref:s},ve),l.children)),n.createElement("div",he),n.createElement("div",ge))});Pe.displayName="ScrollPanel";export{Pe as S};
