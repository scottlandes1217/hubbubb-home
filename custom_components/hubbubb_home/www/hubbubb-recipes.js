var Nt=Object.defineProperty,Lt=Object.defineProperties;var Ht=Object.getOwnPropertyDescriptors;var lt=Object.getOwnPropertySymbols;var Dt=Object.prototype.hasOwnProperty,jt=Object.prototype.propertyIsEnumerable;var F=(r,t,e)=>t in r?Nt(r,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):r[t]=e,b=(r,t)=>{for(var e in t||(t={}))Dt.call(t,e)&&F(r,e,t[e]);if(lt)for(var e of lt(t))jt.call(t,e)&&F(r,e,t[e]);return r},_=(r,t)=>Lt(r,Ht(t));var V=(r,t,e)=>F(r,typeof t!="symbol"?t+"":t,e);var q=globalThis,B=q.ShadowRoot&&(q.ShadyCSS===void 0||q.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,W=Symbol(),pt=new WeakMap,P=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==W)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(B&&t===void 0){let i=e!==void 0&&e.length===1;i&&(t=pt.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&pt.set(e,t))}return t}toString(){return this.cssText}},ct=r=>new P(typeof r=="string"?r:r+"",void 0,W),G=(r,...t)=>{let e=r.length===1?r[0]:t.reduce((i,s,o)=>i+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+r[o+1],r[0]);return new P(e,r,W)},ht=(r,t)=>{if(B)r.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let i=document.createElement("style"),s=q.litNonce;s!==void 0&&i.setAttribute("nonce",s),i.textContent=e.cssText,r.appendChild(i)}},Y=B?r=>r:r=>r instanceof CSSStyleSheet?(t=>{let e="";for(let i of t.cssRules)e+=i.cssText;return ct(e)})(r):r;var{is:qt,defineProperty:Bt,getOwnPropertyDescriptor:It,getOwnPropertyNames:Ft,getOwnPropertySymbols:Vt,getPrototypeOf:Wt}=Object,$=globalThis,dt=$.trustedTypes,Gt=dt?dt.emptyScript:"",K=$.reactiveElementPolyfillSupport,z=(r,t)=>r,Z={toAttribute(r,t){switch(t){case Boolean:r=r?Gt:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,t){let e=r;switch(t){case Boolean:e=r!==null;break;case Number:e=r===null?null:Number(r);break;case Object:case Array:try{e=JSON.parse(r)}catch(i){e=null}}return e}},xt=(r,t)=>!qt(r,t),ut={attribute:!0,type:String,converter:Z,reflect:!1,useDefault:!1,hasChanged:xt},ft,gt;(ft=Symbol.metadata)!=null||(Symbol.metadata=Symbol("metadata")),(gt=$.litPropertyMetadata)!=null||($.litPropertyMetadata=new WeakMap);var m=class extends HTMLElement{static addInitializer(t){var e;this._$Ei(),((e=this.l)!=null?e:this.l=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=ut){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let i=Symbol(),s=this.getPropertyDescriptor(t,i,e);s!==void 0&&Bt(this.prototype,t,s)}}static getPropertyDescriptor(t,e,i){var n;let{get:s,set:o}=(n=It(this.prototype,t))!=null?n:{get(){return this[e]},set(l){this[e]=l}};return{get:s,set(l){let a=s==null?void 0:s.call(this);o==null||o.call(this,l),this.requestUpdate(t,a,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){var e;return(e=this.elementProperties.get(t))!=null?e:ut}static _$Ei(){if(this.hasOwnProperty(z("elementProperties")))return;let t=Wt(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(z("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(z("properties"))){let e=this.properties,i=[...Ft(e),...Vt(e)];for(let s of i)this.createProperty(s,e[s])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[i,s]of e)this.elementProperties.set(i,s)}this._$Eh=new Map;for(let[e,i]of this.elementProperties){let s=this._$Eu(e,i);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let i=new Set(t.flat(1/0).reverse());for(let s of i)e.unshift(Y(s))}else t!==void 0&&e.push(Y(t));return e}static _$Eu(t,e){let i=e.attribute;return i===!1?void 0:typeof i=="string"?i:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){var t;this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),(t=this.constructor.l)==null||t.forEach(e=>e(this))}addController(t){var e,i;((e=this._$EO)!=null?e:this._$EO=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&((i=t.hostConnected)==null||i.call(t))}removeController(t){var e;(e=this._$EO)==null||e.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){var e;let t=(e=this.shadowRoot)!=null?e:this.attachShadow(this.constructor.shadowRootOptions);return ht(t,this.constructor.elementStyles),t}connectedCallback(){var t,e;(t=this.renderRoot)!=null||(this.renderRoot=this.createRenderRoot()),this.enableUpdating(!0),(e=this._$EO)==null||e.forEach(i=>{var s;return(s=i.hostConnected)==null?void 0:s.call(i)})}enableUpdating(t){}disconnectedCallback(){var t;(t=this._$EO)==null||t.forEach(e=>{var i;return(i=e.hostDisconnected)==null?void 0:i.call(e)})}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){var o;let i=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,i);if(s!==void 0&&i.reflect===!0){let n=(((o=i.converter)==null?void 0:o.toAttribute)!==void 0?i.converter:Z).toAttribute(e,i.type);this._$Em=t,n==null?this.removeAttribute(s):this.setAttribute(s,n),this._$Em=null}}_$AK(t,e){var o,n,l;let i=this.constructor,s=i._$Eh.get(t);if(s!==void 0&&this._$Em!==s){let a=i.getPropertyOptions(s),h=typeof a.converter=="function"?{fromAttribute:a.converter}:((o=a.converter)==null?void 0:o.fromAttribute)!==void 0?a.converter:Z;this._$Em=s;let d=h.fromAttribute(e,a.type);this[s]=(l=d!=null?d:(n=this._$Ej)==null?void 0:n.get(s))!=null?l:d,this._$Em=null}}requestUpdate(t,e,i,s=!1,o){var n,l;if(t!==void 0){let a=this.constructor;if(s===!1&&(o=this[t]),i!=null||(i=a.getPropertyOptions(t)),!(((n=i.hasChanged)!=null?n:xt)(o,e)||i.useDefault&&i.reflect&&o===((l=this._$Ej)==null?void 0:l.get(t))&&!this.hasAttribute(a._$Eu(t,i))))return;this.C(t,e,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:s,wrapped:o},n){var l,a,h;i&&!((l=this._$Ej)!=null?l:this._$Ej=new Map).has(t)&&(this._$Ej.set(t,(a=n!=null?n:e)!=null?a:this[t]),o!==!0||n!==void 0)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),s===!0&&this._$Em!==t&&((h=this._$Eq)!=null?h:this._$Eq=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){var i,s;if(!this.isUpdatePending)return;if(!this.hasUpdated){if((i=this.renderRoot)!=null||(this.renderRoot=this.createRenderRoot()),this._$Ep){for(let[n,l]of this._$Ep)this[n]=l;this._$Ep=void 0}let o=this.constructor.elementProperties;if(o.size>0)for(let[n,l]of o){let{wrapped:a}=l,h=this[n];a!==!0||this._$AL.has(n)||h===void 0||this.C(n,void 0,l,h)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),(s=this._$EO)==null||s.forEach(o=>{var n;return(n=o.hostUpdate)==null?void 0:n.call(o)}),this.update(e)):this._$EM()}catch(o){throw t=!1,this._$EM(),o}t&&this._$AE(e)}willUpdate(t){}_$AE(t){var e;(e=this._$EO)==null||e.forEach(i=>{var s;return(s=i.hostUpdated)==null?void 0:s.call(i)}),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&(this._$Eq=this._$Eq.forEach(e=>this._$ET(e,this[e]))),this._$EM()}updated(t){}firstUpdated(t){}},mt;m.elementStyles=[],m.shadowRootOptions={mode:"open"},m[z("elementProperties")]=new Map,m[z("finalized")]=new Map,K==null||K({ReactiveElement:m}),((mt=$.reactiveElementVersions)!=null?mt:$.reactiveElementVersions=[]).push("2.1.2");var T=globalThis,bt=r=>r,I=T.trustedTypes,_t=I?I.createPolicy("lit-html",{createHTML:r=>r}):void 0,St="$lit$",v=`lit$${Math.random().toFixed(9).slice(2)}$`,Et="?"+v,Yt=`<${Et}>`,A=document,M=()=>A.createComment(""),R=r=>r===null||typeof r!="object"&&typeof r!="function",rt=Array.isArray,Kt=r=>rt(r)||typeof(r==null?void 0:r[Symbol.iterator])=="function",J=`[ 	
\f\r]`,U=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,$t=/-->/g,vt=/>/g,w=RegExp(`>|${J}(?:([^\\s"'>=/]+)(${J}*=${J}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),yt=/'/g,wt=/"/g,Ct=/^(?:script|style|textarea|title)$/i,nt=r=>(t,...e)=>({_$litType$:r,strings:t,values:e}),p=nt(1),pe=nt(2),ce=nt(3),S=Symbol.for("lit-noChange"),c=Symbol.for("lit-nothing"),kt=new WeakMap,k=A.createTreeWalker(A,129);function Ot(r,t){if(!rt(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return _t!==void 0?_t.createHTML(t):t}var Zt=(r,t)=>{let e=r.length-1,i=[],s,o=t===2?"<svg>":t===3?"<math>":"",n=U;for(let l=0;l<e;l++){let a=r[l],h,d,u=-1,g=0;for(;g<a.length&&(n.lastIndex=g,d=n.exec(a),d!==null);)g=n.lastIndex,n===U?d[1]==="!--"?n=$t:d[1]!==void 0?n=vt:d[2]!==void 0?(Ct.test(d[2])&&(s=RegExp("</"+d[2],"g")),n=w):d[3]!==void 0&&(n=w):n===w?d[0]===">"?(n=s!=null?s:U,u=-1):d[1]===void 0?u=-2:(u=n.lastIndex-d[2].length,h=d[1],n=d[3]===void 0?w:d[3]==='"'?wt:yt):n===wt||n===yt?n=w:n===$t||n===vt?n=U:(n=w,s=void 0);let x=n===w&&r[l+1].startsWith("/>")?" ":"";o+=n===U?a+Yt:u>=0?(i.push(h),a.slice(0,u)+St+a.slice(u)+v+x):a+v+(u===-2?l:x)}return[Ot(r,o+(r[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),i]},N=class r{constructor({strings:t,_$litType$:e},i){let s;this.parts=[];let o=0,n=0,l=t.length-1,a=this.parts,[h,d]=Zt(t,e);if(this.el=r.createElement(h,i),k.currentNode=this.el.content,e===2||e===3){let u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(s=k.nextNode())!==null&&a.length<l;){if(s.nodeType===1){if(s.hasAttributes())for(let u of s.getAttributeNames())if(u.endsWith(St)){let g=d[n++],x=s.getAttribute(u).split(v),j=/([.?@])?(.*)/.exec(g);a.push({type:1,index:o,name:j[2],strings:x,ctor:j[1]==="."?tt:j[1]==="?"?et:j[1]==="@"?it:O}),s.removeAttribute(u)}else u.startsWith(v)&&(a.push({type:6,index:o}),s.removeAttribute(u));if(Ct.test(s.tagName)){let u=s.textContent.split(v),g=u.length-1;if(g>0){s.textContent=I?I.emptyScript:"";for(let x=0;x<g;x++)s.append(u[x],M()),k.nextNode(),a.push({type:2,index:++o});s.append(u[g],M())}}}else if(s.nodeType===8)if(s.data===Et)a.push({type:2,index:o});else{let u=-1;for(;(u=s.data.indexOf(v,u+1))!==-1;)a.push({type:7,index:o}),u+=v.length-1}o++}}static createElement(t,e){let i=A.createElement("template");return i.innerHTML=t,i}};function C(r,t,e=r,i){var n,l,a;if(t===S)return t;let s=i!==void 0?(n=e._$Co)==null?void 0:n[i]:e._$Cl,o=R(t)?void 0:t._$litDirective$;return(s==null?void 0:s.constructor)!==o&&((l=s==null?void 0:s._$AO)==null||l.call(s,!1),o===void 0?s=void 0:(s=new o(r),s._$AT(r,e,i)),i!==void 0?((a=e._$Co)!=null?a:e._$Co=[])[i]=s:e._$Cl=s),s!==void 0&&(t=C(r,s._$AS(r,t.values),s,i)),t}var Q=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){var h;let{el:{content:e},parts:i}=this._$AD,s=((h=t==null?void 0:t.creationScope)!=null?h:A).importNode(e,!0);k.currentNode=s;let o=k.nextNode(),n=0,l=0,a=i[0];for(;a!==void 0;){if(n===a.index){let d;a.type===2?d=new L(o,o.nextSibling,this,t):a.type===1?d=new a.ctor(o,a.name,a.strings,this,t):a.type===6&&(d=new st(o,this,t)),this._$AV.push(d),a=i[++l]}n!==(a==null?void 0:a.index)&&(o=k.nextNode(),n++)}return k.currentNode=A,s}p(t){let e=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}},L=class r{get _$AU(){var t,e;return(e=(t=this._$AM)==null?void 0:t._$AU)!=null?e:this._$Cv}constructor(t,e,i,s){var o;this.type=2,this._$AH=c,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=s,this._$Cv=(o=s==null?void 0:s.isConnected)!=null?o:!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&(t==null?void 0:t.nodeType)===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=C(this,t,e),R(t)?t===c||t==null||t===""?(this._$AH!==c&&this._$AR(),this._$AH=c):t!==this._$AH&&t!==S&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Kt(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==c&&R(this._$AH)?this._$AA.nextSibling.data=t:this.T(A.createTextNode(t)),this._$AH=t}$(t){var o;let{values:e,_$litType$:i}=t,s=typeof i=="number"?this._$AC(t):(i.el===void 0&&(i.el=N.createElement(Ot(i.h,i.h[0]),this.options)),i);if(((o=this._$AH)==null?void 0:o._$AD)===s)this._$AH.p(e);else{let n=new Q(s,this),l=n.u(this.options);n.p(e),this.T(l),this._$AH=n}}_$AC(t){let e=kt.get(t.strings);return e===void 0&&kt.set(t.strings,e=new N(t)),e}k(t){rt(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,i,s=0;for(let o of t)s===e.length?e.push(i=new r(this.O(M()),this.O(M()),this,this.options)):i=e[s],i._$AI(o),s++;s<e.length&&(this._$AR(i&&i._$AB.nextSibling,s),e.length=s)}_$AR(t=this._$AA.nextSibling,e){var i;for((i=this._$AP)==null?void 0:i.call(this,!1,!0,e);t!==this._$AB;){let s=bt(t).nextSibling;bt(t).remove(),t=s}}setConnected(t){var e;this._$AM===void 0&&(this._$Cv=t,(e=this._$AP)==null||e.call(this,t))}},O=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,s,o){this.type=1,this._$AH=c,this._$AN=void 0,this.element=t,this.name=e,this._$AM=s,this.options=o,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=c}_$AI(t,e=this,i,s){let o=this.strings,n=!1;if(o===void 0)t=C(this,t,e,0),n=!R(t)||t!==this._$AH&&t!==S,n&&(this._$AH=t);else{let l=t,a,h;for(t=o[0],a=0;a<o.length-1;a++)h=C(this,l[i+a],e,a),h===S&&(h=this._$AH[a]),n||(n=!R(h)||h!==this._$AH[a]),h===c?t=c:t!==c&&(t+=(h!=null?h:"")+o[a+1]),this._$AH[a]=h}n&&!s&&this.j(t)}j(t){t===c?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t!=null?t:"")}},tt=class extends O{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===c?void 0:t}},et=class extends O{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==c)}},it=class extends O{constructor(t,e,i,s,o){super(t,e,i,s,o),this.type=5}_$AI(t,e=this){var n;if((t=(n=C(this,t,e,0))!=null?n:c)===S)return;let i=this._$AH,s=t===c&&i!==c||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,o=t!==c&&(i===c||s);s&&this.element.removeEventListener(this.name,this,i),o&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){var e,i;typeof this._$AH=="function"?this._$AH.call((i=(e=this.options)==null?void 0:e.host)!=null?i:this.element,t):this._$AH.handleEvent(t)}},st=class{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){C(this,t)}};var X=T.litHtmlPolyfillSupport,At;X==null||X(N,L),((At=T.litHtmlVersions)!=null?At:T.litHtmlVersions=[]).push("3.3.3");var Pt=(r,t,e)=>{var o,n;let i=(o=e==null?void 0:e.renderBefore)!=null?o:t,s=i._$litPart$;if(s===void 0){let l=(n=e==null?void 0:e.renderBefore)!=null?n:null;i._$litPart$=s=new L(t.insertBefore(M(),l),l,void 0,e!=null?e:{})}return s._$AI(r),s};var E=globalThis,y=class extends m{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){var e,i;let t=super.createRenderRoot();return(i=(e=this.renderOptions).renderBefore)!=null||(e.renderBefore=t.firstChild),t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Pt(e,this.renderRoot,this.renderOptions)}connectedCallback(){var t;super.connectedCallback(),(t=this._$Do)==null||t.setConnected(!0)}disconnectedCallback(){var t;super.disconnectedCallback(),(t=this._$Do)==null||t.setConnected(!1)}render(){return S}},zt;y._$litElement$=!0,y.finalized=!0,(zt=E.litElementHydrateSupport)==null||zt.call(E,{LitElement:y});var ot=E.litElementPolyfillSupport;ot==null||ot({LitElement:y});var Ut;((Ut=E.litElementVersions)!=null?Ut:E.litElementVersions=[]).push("4.2.2");var Jt=((new Error().stack||"").match(/\/(\d+\.\d+\.\d+)\//)||[])[1]||"dev";console.info(`hubbubb-recipes ${Jt}`);var at=["Breakfast","Mains","Soups","Sides & Salads","Snacks","Desserts","Drinks","Other"],f="All",H={[f]:"#5a4636",Breakfast:"#8f6012",Mains:"#a4452c",Soups:"#a3541c","Sides & Salads":"#4e6f3f",Snacks:"#3d6887",Desserts:"#a14563",Drinks:"#5f4f8f",Other:"#6b6052"},Tt=r=>String(r||"").split(`
`).map(t=>t.replace(/^\s*(?:[-*•]|\d+[.)])\s*/,"").trim()).filter(Boolean),Mt=(r,t,e=f)=>{let i=(t||"").trim().toLowerCase();return r.filter(o=>(e===f||(o.category||"Other")===e)&&(!i||o.title.toLowerCase().includes(i)||(o.ingredients||[]).some(n=>n.toLowerCase().includes(i)))).sort((o,n)=>o.title.localeCompare(n.title))},Xt=r=>[f,...at.filter(t=>t!=="Other"||r.some(e=>(e.category||"Other")==="Other"))],Qt=r=>_(b({},r.id?{id:r.id}:{}),{title:(r.title||"").trim(),ingredients:Tt(r.ingredients),steps:Tt(r.steps),source:(r.source||"").trim(),category:r.category||"Other",image:(r.image||"").trim()}),te=r=>{let t=(String(r||"").match(/https?:\/\/[^\s)]+/)||[])[0];if(!t)return{text:String(r||"").trim()};try{return{url:t,host:new URL(t).hostname.replace(/^www\./,"")}}catch(e){return{text:r}}},ee=r=>({id:null,title:"",ingredients:"",steps:"",source:"",category:r,image:""}),Rt=r=>r.target.style.display="none",ie=r=>{let t=new Date(`${r}T12:00:00`);return isNaN(t)?r:t.toLocaleDateString(void 0,{month:"long",day:"numeric",year:"numeric"})},se="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400;1,9..144,500&display=swap",D=class extends y{constructor(){super(),this._recipes=[],this._q="",this._tab=f,this._sel=null,this._form=null,this._err="",this._busy=!1,this._confirm=!1,this._find=null,this._got=new Set}connectedCallback(){if(super.connectedCallback(),!document.getElementById("hubbubb-cookbook-fonts")){let t=Object.assign(document.createElement("link"),{id:"hubbubb-cookbook-fonts",rel:"stylesheet",href:se});document.head.appendChild(t)}this._onVisible=()=>document.visibilityState==="visible"&&this._load(),document.addEventListener("visibilitychange",this._onVisible),this._unsub=this.hass.connection.subscribeEvents(()=>this._load(),"hubbubb_home_recipes"),this._load()}disconnectedCallback(){var t;document.removeEventListener("visibilitychange",this._onVisible),(t=this._unsub)==null||t.then(e=>e()).catch(()=>{}),super.disconnectedCallback()}updated(){var t,e;this.toggleAttribute("dark",!!((e=(t=this.hass)==null?void 0:t.themes)!=null&&e.darkMode))}async _call(t,e={}){let i=await this.hass.callWS({type:"call_service",domain:"hubbubb_home",service:t,service_data:e,return_response:!0});return(i==null?void 0:i.response)||{}}async _try(t){this._busy=!0,this._err="";try{return await t()}catch(e){this._err=(e==null?void 0:e.message)||String(e);return}finally{this._busy=!1}}async _load(){let t=await this._try(()=>this._call("recipe_list"));t&&(this._recipes=t.recipes||[])}get _current(){return this._recipes.find(t=>t.id===this._sel)||null}get _newCategory(){return this._tab===f?"Mains":this._tab}_pageOf(t){return Mt(this._recipes,"").indexOf(t)+1}_close(){this._sel=null,this._form=null,this._find=null}_pickTab(t){this._tab=t,this._q="",this.narrow&&this._close()}_open(t){var e,i;this._sel=t.id,this._form=null,this._find=null,this._confirm=!1,this._got=new Set,(i=(e=this.renderRoot.querySelector(".right"))==null?void 0:e.scrollIntoView)==null||i.call(e,{block:"nearest"})}_edit(t){this._form=t?{id:t.id,title:t.title,ingredients:t.ingredients.join(`
`),steps:t.steps.join(`
`),source:t.source,category:t.category||"Other",image:t.image||""}:ee(this._newCategory),this._find=null,this._confirm=!1}_tick(t){let e=new Set(this._got);e.has(t)?e.delete(t):e.add(t),this._got=e}async _search(){let t=this._find.q.trim();if(!t)return;this._find=_(b({},this._find),{results:null,open:null});let e=await this._try(()=>this._call("recipe_web",{query:t}));this._find&&(this._find=_(b({},this._find),{results:(e==null?void 0:e.recipes)||[],searched:e?t:""}))}async _add(t){let{title:e,ingredients:i,steps:s,source:o,image:n}=t,l=this._find.category,a=await this._try(()=>this._call("recipe_save",{title:e,ingredients:i,steps:s,source:o,category:l,image:n}));a&&(await this._load(),this._find=null,this._sel=a.recipe.id)}async _save(){let t=Qt(this._form);if(!t.title)return this._err="Give it a title.";let e=await this._try(()=>this._call("recipe_save",t));e&&(await this._load(),this._sel=e.recipe.id,this._form=null)}async _delete(t){if(!this._confirm)return this._confirm=!0;await this._try(()=>this._call("recipe_delete",{id:t.id}))&&(this._sel=null,this._confirm=!1,await this._load())}_set(t){return e=>this._form=_(b({},this._form),{[t]:e.target.value})}render(){let t=Xt(this._recipes),e=H[this._tab],i=this._current||this._form||this._find,s=!this.narrow||!i,o=!this.narrow||i;return p`
      <div class="bar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        ${this.narrow&&i?p`<button class="back" aria-label="Back to contents" @click=${()=>this._close()}>‹</button>`:this.narrow?c:p`<div class="title">Cookbook</div>`}
        <label class="search">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 0 4 11.6l4.2 4.2 1.4-1.4-4.2-4.2A6.5 6.5 0 0 0 10.5 4Zm0 2a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Z" /></svg>
          <input
            type="search"
            placeholder="Search every recipe or ingredient…"
            aria-label="Search the whole cookbook"
            .value=${this._q}
            @input=${n=>{this._q=n.target.value,this.narrow&&this._close()}}
            @keydown=${n=>n.key==="Escape"&&(this._q="")}
          />
        </label>
        <button
          class="add"
          aria-label="Add a recipe"
          ?disabled=${this._busy}
          @click=${()=>{this._form=null,this._sel=null,this._find={q:"",results:[],open:null,category:this._newCategory}}}
        >
          +<span class="wide"> Add a recipe</span>
        </button>
      </div>
      ${this._err?p`<div class="err" role="alert" @click=${()=>this._err=""}>${this._err}<span class="x">dismiss</span></div>`:c}
      <div class="desk">
        <nav class="tabs" role="tablist" aria-label="Chapters">
          ${t.map(n=>{let l=n===f?this._recipes.length:this._recipes.filter(a=>(a.category||"Other")===n).length;return p`<button
              role="tab"
              class="tab ${n===this._tab?"on":""} ${l?"":"none"}"
              style="--hue:${H[n]}"
              aria-selected=${n===this._tab}
              @click=${()=>this._pickTab(n)}
            >
              ${n}<span class="n">${l}</span>
            </button>`})}
        </nav>
        <div class="book ${this.narrow?"single":""}" style="--hue:${e}">
          ${s?p`<section class="page left">${this._renderContents()}</section>`:c}
          ${o?p`<section class="page right">
                ${this._find?this._renderFind():this._form?this._renderForm():this._current?this._renderRecipe(this._current):this._renderTitlePage()}
              </section>`:c}
        </div>
      </div>
    `}_renderContents(){let t=!!this._q.trim(),e=t||this._tab===f,i=Mt(this._recipes,this._q,t?f:this._tab),s=t?i.length:e?this._recipes.length:i.length;return p`
      <div class="kicker">${t?"Searching the whole book":e?"The whole book":"Chapter"}</div>
      <h2 class="chapter">${t?"Results":e?"Contents":this._tab}</h2>
      <div class="count">
        ${t?p`${s} ${s===1?"match":"matches"} for “${this._q.trim()}” ·
              <button class="clear" @click=${()=>this._q=""}>clear</button>`:p`${s} ${s===1?"recipe":"recipes"}`}
      </div>
      <div class="toc">
        ${i.length?i.map(o=>p`<button class="entry ${o.id===this._sel?"on":""}" @click=${()=>this._open(o)}>
                <span class="thumb" style="--hue:${H[o.category||"Other"]}" aria-hidden="true">
                  ${o.image?p`<img src=${o.image} alt="" loading="lazy" referrerpolicy="no-referrer" @error=${Rt} />`:c}
                </span>
                <span class="text"><span class="line">
                  <span class="name">${o.title}</span>
                  <span class="dots" aria-hidden="true"></span>
                  <span class="pg">${this._pageOf(o)}</span>
                </span>
                <span class="sub">
                  ${e?p`<span class="chip" style="--hue:${H[o.category||"Other"]}">${o.category||"Other"}</span>`:c}
                  ${o.ingredients.length} ingredients · ${o.steps.length} steps
                </span></span>
              </button>`):p`<div class="empty">
              ${this._q?"Nothing on these pages matches.":this._recipes.length?p`No ${this._tab.toLowerCase()} yet.<br /><span>Use “Add a recipe” to start this chapter.</span>`:p`An empty book.<br /><span>Add a recipe, or ask the house for a dish and say yes when it offers to save it.</span>`}
            </div>`}
      </div>
    `}_renderTitlePage(){let t=new Set(this._recipes.map(e=>e.category||"Other")).size;return p`
      <div class="titlepage">
        <div class="orn big" aria-hidden="true">❦</div>
        <h1>${this._tab===f?"The House Cookbook":this._tab}</h1>
        <div class="rule-orn" aria-hidden="true"><span></span>✦<span></span></div>
        <p>
          ${this._recipes.length} recipes${this._tab===f?p` across ${t} ${t===1?"chapter":"chapters"}`:c}
        </p>
        <p class="hint">Choose a recipe from the contents.</p>
      </div>
    `}_renderRecipe(t){let e=te(t.source),i=t.category||"Other";return p`
      <article class="recipe" style="--hue:${H[i]}">
        ${t.image?p`<figure class="photo">
              <img src=${t.image} alt=${t.title} referrerpolicy="no-referrer" @error=${s=>s.target.parentElement.style.display="none"} />
            </figure>`:c}
        <div class="top">
          <button class="kicker link" @click=${()=>this._tab=i}>${i}</button>
          <div class="tools">
            <button ?disabled=${this._busy} @click=${()=>this._edit(t)}>Edit</button>
            <button class="danger" ?disabled=${this._busy} @click=${()=>this._delete(t)}>
              ${this._confirm?"Really delete?":"Delete"}
            </button>
          </div>
        </div>
        <h1>${t.title}</h1>
        <div class="byline">
          ${e.url?p`from <a href=${e.url} target="_blank" rel="noopener" title=${t.source}>${e.host}</a> · `:e.text?p`${e.text} · `:c}added ${ie(t.created)}
        </div>
        <div class="rule-orn" aria-hidden="true"><span></span>❦<span></span></div>
        <div class="cols">
          <section class="ingredients">
            <h3>Ingredients</h3>
            <ul>
              ${t.ingredients.map((s,o)=>p`<li>
                  <label class=${this._got.has(o)?"got":""}>
                    <input type="checkbox" .checked=${this._got.has(o)} @change=${()=>this._tick(o)} />
                    <span class="box" aria-hidden="true"></span>
                    <span>${s}</span>
                  </label>
                </li>`)}
            </ul>
          </section>
          <section class="method">
            <h3>Method</h3>
            <ol>
              ${t.steps.map(s=>p`<li><p>${s}</p></li>`)}
            </ol>
          </section>
        </div>
        <div class="folio">— ${this._pageOf(t)} —</div>
      </article>
    `}_renderFind(){let t=this._find;return p`
      <div class="kicker">A new page</div>
      <h1 class="h-sm">What would you like to make?</h1>
      <form class="find" @submit=${e=>{e.preventDefault(),this._search()}}>
        <input
          autofocus
          placeholder="e.g. lemon cheesecake cookies"
          aria-label="Dish to look for"
          .value=${t.q}
          @input=${e=>this._find=_(b({},this._find),{q:e.target.value})}
        />
        <button class="primary" ?disabled=${this._busy||!t.q.trim()}>Find</button>
      </form>
      <div class="findopts">
        <label>File under
          <select @change=${e=>this._find=_(b({},this._find),{category:e.target.value})}>
            ${at.map(e=>p`<option ?selected=${e===t.category}>${e}</option>`)}
          </select>
        </label>
        <span>or <a href="#" @click=${e=>{e.preventDefault(),this._edit(null)}}>write one in by hand</a></span>
      </div>
      ${t.results===null?p`<div class="empty">Leafing through recipes…</div>`:t.results.map((e,i)=>p`
              <div class="hit">
                ${e.image?p`<img src=${e.image} alt="" loading="lazy" referrerpolicy="no-referrer" />`:c}
                <div class="body">
                  <div class="name">${e.title}</div>
                  <div class="sub">
                    ${[e.site,e.time,e.serves&&`serves ${e.serves}`,e.rating&&`\u2605 ${e.rating}${e.reviews?` (${e.reviews})`:""}`].filter(Boolean).join(" \xB7 ")}
                  </div>
                  <div class="sub">${e.ingredients.length} ingredients · ${e.steps.length} steps</div>
                  <div class="tools">
                    <button class="primary" ?disabled=${this._busy} @click=${()=>this._add(e)}>Add to ${t.category}</button>
                    <button @click=${()=>this._find=_(b({},t),{open:t.open===i?null:i})}>${t.open===i?"Hide":"Preview"}</button>
                    <a href=${e.source} target="_blank" rel="noopener">Open page</a>
                  </div>
                  ${t.open===i?p`<h3>Ingredients</h3>
                        <ul class="plain">${e.ingredients.map(s=>p`<li>${s}</li>`)}</ul>
                        <h3>Method</h3>
                        <ol class="plain">${e.steps.map(s=>p`<li>${s}</li>`)}</ol>`:c}
                </div>
              </div>
            `)}
      ${t.searched&&t.results&&!t.results.length?p`<div class="empty">No recipes found for “${t.searched}”. Try different words.</div>`:c}
    `}_renderForm(){let t=this._form;return p`
      <div class="kicker">${t.id?"Revising":"A new page"}</div>
      <h1 class="h-sm">${t.id?t.title||"Edit recipe":"Write a recipe"}</h1>
      <div class="form">
        <label>Title<input .value=${t.title} @input=${this._set("title")} /></label>
        <div class="pair">
          <label>Chapter
            <select @change=${this._set("category")}>
              ${at.map(e=>p`<option ?selected=${e===t.category}>${e}</option>`)}
            </select>
          </label>
          <label>Source<input .value=${t.source} placeholder="URL or where it came from" @input=${this._set("source")} /></label>
        </div>
        <label>Photo <span class="hint">link to a picture</span>
          <input .value=${t.image} placeholder="https://…/photo.jpg" @input=${this._set("image")} />
        </label>
        ${t.image?p`<img class="formpic" src=${t.image} alt="" referrerpolicy="no-referrer" @error=${Rt} />`:c}
        <label>Ingredients <span class="hint">one per line</span>
          <textarea class="lined" rows="8" .value=${t.ingredients} @input=${this._set("ingredients")}></textarea>
        </label>
        <label>Method <span class="hint">one step per line</span>
          <textarea class="lined" rows="10" .value=${t.steps} @input=${this._set("steps")}></textarea>
        </label>
        <div class="tools">
          <button class="primary" ?disabled=${this._busy} @click=${()=>this._save()}>Save to the book</button>
          <button ?disabled=${this._busy} @click=${()=>this._form=null}>Cancel</button>
        </div>
      </div>
    `}};V(D,"properties",{hass:{attribute:!1},narrow:{type:Boolean},_recipes:{state:!0},_q:{state:!0},_tab:{state:!0},_sel:{state:!0},_form:{state:!0},_err:{state:!0},_busy:{state:!0},_confirm:{state:!0},_find:{state:!0},_got:{state:!0}}),V(D,"styles",G`
    :host {
      --desk: #e7ddcc;
      --desk-2: #ddd1bc;
      --paper: #fcf8f0;
      --paper-2: #f6efe2;
      --edge: #e4d8c3;
      --ink: #2e2620;
      --ink-soft: #75685a;
      --rule: #dccfb8;
      --accent: #a4452c;
      --shadow: rgba(60, 40, 20, 0.18);
      --tint: 100%; /* chapter colours used as text; dark pages lighten them */
      --serif: "EB Garamond", "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif;
      --display: "Fraunces", "Iowan Old Style", Georgia, serif;
      display: block;
      height: 100%;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      color: var(--ink);
      background:
        radial-gradient(ellipse at 50% 0%, rgba(255, 255, 255, 0.35), transparent 60%),
        linear-gradient(var(--desk), var(--desk-2));
      font-family: var(--serif);
      font-size: 17px;
      line-height: 1.5;
    }
    :host([dark]) {
      --desk: #1b1612;
      --desk-2: #120e0b;
      --paper: #2a231d;
      --paper-2: #241e19;
      --edge: #191410;
      --ink: #efe5d4;
      --ink-soft: #b1a28f;
      --rule: #4a3f34;
      --accent: #e08a68;
      --shadow: rgba(0, 0, 0, 0.5);
      --tint: 58%;
    }
    button { font: inherit; color: inherit; }
    a { color: var(--accent); }

    /* ---- header ---- */
    .bar {
      display: flex;
      align-items: center;
      gap: 8px;
      height: 56px;
      padding: 0 12px;
      color: var(--ink);
      position: sticky;
      top: 0;
      z-index: 3;
      background: color-mix(in srgb, var(--desk) 88%, transparent);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
    }
    .title {
      font-family: var(--display);
      font-style: italic;
      font-size: 24px;
      letter-spacing: 0.01em;
      min-width: 160px;
    }
    .bar .back {
      text-align: left;
      font-size: 26px !important;
      line-height: 1;
      background: none;
      border: 0;
      font-size: 17px;
      cursor: pointer;
      padding: 6px 4px;
    }
    .bar .search {
      flex: 0 1 460px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0 14px;
      height: 38px;
      border-radius: 999px;
      background: var(--paper);
      border: 1px solid var(--rule);
      box-shadow: inset 0 1px 2px rgba(60, 40, 20, 0.06);
      cursor: text;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .bar .search:focus-within { border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 18%, transparent); }
    .bar .search svg { width: 18px; height: 18px; fill: var(--ink-soft); flex: none; }
    .bar .search input {
      flex: 1;
      min-width: 0;
      border: 0;
      background: none;
      color: var(--ink);
      font: inherit;
      font-size: 16px;
      font-style: italic;
      outline: none;
    }
    .title { flex: 0 0 auto; }
    @media (max-width: 760px) {
      .bar .search { flex: 1; }
      .bar .wide { display: none; }
      .bar .add { padding: 8px 14px; }
    }
    .bar .add {
      background: var(--accent);
      color: #fff8ee;
      border: 0;
      border-radius: 999px;
      padding: 8px 16px;
      font-size: 15px;
      font-weight: 500;
      cursor: pointer;
      box-shadow: 0 2px 6px var(--shadow);
      transition: transform 0.15s ease, box-shadow 0.15s ease;
    }
    .bar .add:hover { transform: translateY(-1px); box-shadow: 0 4px 10px var(--shadow); }
    .err {
      margin: 0 auto 8px;
      max-width: 1180px;
      padding: 10px 14px;
      border-radius: 8px;
      background: rgba(219, 68, 55, 0.14);
      color: #c0392b;
      cursor: pointer;
      display: flex;
      justify-content: space-between;
      gap: 12px;
      box-sizing: border-box;
    }
    .err .x { opacity: 0.7; font-size: 13px; white-space: nowrap; }

    /* ---- the book ---- */
    .desk { max-width: 1180px; margin: 0 auto; padding: 8px 20px 40px; box-sizing: border-box; }
    .tabs {
      display: flex;
      gap: 4px;
      padding: 0 18px;
      overflow-x: auto;
      scrollbar-width: none;
      position: relative;
      z-index: 1;
    }
    .tabs::-webkit-scrollbar { display: none; }
    .tab {
      flex: none;
      border: 0;
      cursor: pointer;
      padding: 9px 16px 14px;
      margin-bottom: -6px;
      border-radius: 10px 10px 0 0;
      background: color-mix(in srgb, var(--hue) 94%, var(--paper));
      color: #fffaf2;
      font-family: var(--display);
      font-size: 15px;
      letter-spacing: 0.02em;
      transform: translateY(6px);
      transition: transform 0.18s ease, background 0.18s ease;
      box-shadow: inset 0 -6px 8px -6px rgba(0, 0, 0, 0.25);
    }
    .tab:hover { transform: translateY(2px); }
    .tab.on { transform: none; background: var(--hue); box-shadow: 0 -2px 6px var(--shadow); }
    .tab .n {
      font-family: var(--serif);
      font-size: 12px;
      margin-left: 7px;
      opacity: 0.85;
      font-variant-numeric: oldstyle-nums;
    }
    .book {
      position: relative;
      display: grid;
      grid-template-columns: minmax(280px, 5fr) minmax(0, 7fr);
      border-top: 5px solid var(--hue);
      border-radius: 4px 4px 6px 6px;
      background: var(--paper);
      min-height: 640px;
      /* stacked page edges along the bottom, then the cast shadow */
      box-shadow:
        0 1px 0 var(--edge),
        0 3px 0 -1px var(--paper-2),
        0 4px 0 -1px var(--edge),
        0 6px 0 -2px var(--paper-2),
        0 7px 0 -2px var(--edge),
        0 18px 40px -8px var(--shadow);
      transition: border-color 0.2s ease;
    }
    .book.single { grid-template-columns: minmax(0, 1fr); min-height: 0; }
    .page { padding: 36px 44px 48px; min-width: 0; box-sizing: border-box; }
    .left {
      background: linear-gradient(to left, rgba(80, 50, 20, 0.1), transparent 40px), var(--paper);
      border-right: 1px solid var(--rule);
    }
    .right { background: linear-gradient(to right, rgba(80, 50, 20, 0.12), transparent 48px), var(--paper); }
    .single .left, .single .right { background: var(--paper); border-right: 0; }
    @media (max-width: 760px) {
      .desk { padding: 4px 10px 28px; }
      .tabs { padding: 0 6px; }
      .page { padding: 24px 20px 32px; }
      .tab { padding: 8px 12px 13px; font-size: 14px; }
    }

    /* ---- shared type ---- */
    .kicker {
      font-variant: small-caps;
      letter-spacing: 0.12em;
      font-size: 15px;
      color: color-mix(in srgb, var(--hue, var(--accent)) var(--tint), #fff);
      text-transform: lowercase;
    }
    .kicker.link { background: none; border: 0; padding: 0; cursor: pointer; }
    .kicker.link:hover { text-decoration: underline; }
    h1, h2 {
      font-family: var(--display);
      font-weight: 400;
      font-style: italic;
      margin: 0;
      line-height: 1.1;
      font-variation-settings: "SOFT" 50;
    }
    h1 { font-size: clamp(32px, 4.2vw, 48px); margin: 6px 0 10px; text-wrap: balance; }
    h1.h-sm { font-size: clamp(26px, 3vw, 34px); }
    h2.chapter { font-size: 40px; margin-top: 2px; }
    h3 {
      font-variant: small-caps;
      text-transform: lowercase;
      letter-spacing: 0.14em;
      font-weight: 600;
      font-size: 16px;
      margin: 0 0 12px;
      color: var(--ink-soft);
    }
    .count { color: var(--ink-soft); font-style: italic; margin: 4px 0 18px; }
    .empty { color: var(--ink-soft); font-style: italic; padding: 28px 8px; text-align: center; }
    .empty span { font-size: 15px; }
    .rule-orn {
      display: flex;
      align-items: center;
      gap: 14px;
      color: color-mix(in srgb, var(--hue, var(--accent)) var(--tint), #fff);
      margin: 18px 0 26px;
      font-size: 18px;
    }
    .rule-orn span { flex: 1; height: 1px; background: var(--rule); }

    /* ---- contents page ---- */
    .count .clear {
      background: none;
      border: 0;
      padding: 0;
      color: var(--accent);
      font-style: italic;
      cursor: pointer;
      text-decoration: underline;
      text-underline-offset: 3px;
    }
    .entry { display: flex; gap: 12px; align-items: center; }
    .entry .text { display: block; flex: 1; min-width: 0; }
    /* the photo, or a tinted tile with the chapter's ornament when there is none */
    .thumb {
      flex: none;
      position: relative;
      width: 48px;
      height: 48px;
      border-radius: 6px;
      overflow: hidden;
      display: grid;
      place-items: center;
      background: color-mix(in srgb, var(--hue) 14%, var(--paper));
      color: color-mix(in srgb, color-mix(in srgb, var(--hue) var(--tint), #fff) 70%, var(--paper));
      font-size: 20px;
    }
    .thumb::before { content: "❦"; }
    .thumb img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .toc { display: flex; flex-direction: column; }
    .entry {
      text-align: left;
      background: none;
      border: 0;
      padding: 9px 10px;
      margin: 0 -10px;
      width: calc(100% + 20px);
      border-radius: 6px;
      cursor: pointer;
      transition: background 0.15s ease;
    }
    .entry:hover { background: color-mix(in srgb, var(--hue) 8%, transparent); }
    .entry.on { background: color-mix(in srgb, var(--hue) 14%, transparent); }
    .entry .line { display: flex; align-items: baseline; gap: 6px; }
    .entry .name { font-size: 18px; line-height: 1.3; }
    .entry.on .name { font-weight: 500; }
    .entry .dots {
      flex: 1;
      min-width: 16px;
      border-bottom: 2px dotted var(--rule);
      transform: translateY(-4px);
    }
    .entry .pg { font-variant-numeric: oldstyle-nums; color: var(--ink-soft); }
    .entry .sub { display: block; font-size: 13.5px; color: var(--ink-soft); font-style: italic; margin-top: 1px; }
    .chip {
      font-style: normal;
      font-variant: small-caps;
      text-transform: lowercase;
      letter-spacing: 0.08em;
      color: color-mix(in srgb, var(--hue, var(--accent)) var(--tint), #fff);
      margin-right: 6px;
    }

    /* ---- title page ---- */
    .titlepage {
      min-height: 520px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      color: var(--ink);
    }
    .titlepage .rule-orn { width: 220px; margin: 14px 0; }
    .titlepage p { margin: 4px 0; font-style: italic; color: var(--ink-soft); }
    .titlepage .hint { font-size: 15px; margin-top: 18px; }
    .orn.big { font-size: 56px; color: color-mix(in srgb, var(--hue, var(--accent)) var(--tint), #fff); line-height: 1; margin-bottom: 14px; }

    /* ---- a recipe ---- */
    .recipe { animation: turn 0.35s ease; }
    .photo {
      margin: 0 0 22px;
      padding: 8px;
      background: #fffdf8;
      box-shadow: 0 2px 10px var(--shadow);
      transform: rotate(-0.6deg);
      position: relative;
    }
    /* a strip of tape holding the photo to the page */
    .photo::before {
      content: "";
      position: absolute;
      top: -12px;
      left: 50%;
      width: 110px;
      height: 26px;
      transform: translateX(-50%) rotate(2deg);
      background: color-mix(in srgb, var(--hue) 30%, rgba(255, 250, 235, 0.75));
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
    }
    .photo img { display: block; width: 100%; aspect-ratio: 16 / 9; max-height: 360px; object-fit: cover; }
    :host([dark]) .photo { background: #3a322a; }
    .formpic { display: block; margin-top: 10px; max-width: 220px; max-height: 140px; object-fit: cover; border-radius: 6px; }
    @keyframes turn {
      from { opacity: 0; transform: translateX(10px); }
      to { opacity: 1; transform: none; }
    }
    @media (prefers-reduced-motion: reduce) { .recipe { animation: none; } }
    .top { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .tools { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
    .tools button, .tools a {
      background: none;
      border: 1px solid transparent;
      border-radius: 999px;
      padding: 4px 12px;
      cursor: pointer;
      font-size: 15px;
      color: var(--ink-soft);
      text-decoration: none;
    }
    .tools button:hover, .tools a:hover { border-color: var(--rule); color: var(--ink); }
    .tools .danger { color: #b3402e; }
    .tools .primary, .find .primary {
      background: var(--accent);
      color: #fff8ee;
      border-color: transparent;
      padding: 7px 18px;
    }
    .tools .primary:hover { color: #fff8ee; filter: brightness(1.06); }
    button:disabled { opacity: 0.5; cursor: default; }
    .byline { font-style: italic; color: var(--ink-soft); }
    .byline a { text-decoration-thickness: 1px; text-underline-offset: 3px; }
    .cols { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); gap: 40px; }
    @media (max-width: 1000px) { .cols { grid-template-columns: minmax(0, 1fr); gap: 28px; } }
    .ingredients ul { list-style: none; margin: 0; padding: 0; }
    .ingredients li + li { border-top: 1px dashed var(--rule); }
    .ingredients label { display: flex; gap: 10px; align-items: baseline; padding: 6px 0; cursor: pointer; }
    .ingredients input { position: absolute; opacity: 0; pointer-events: none; }
    .ingredients .box {
      flex: none;
      width: 13px;
      height: 13px;
      border: 1.5px solid color-mix(in srgb, var(--hue, var(--accent)) var(--tint), #fff);
      border-radius: 50%;
      transform: translateY(1px);
      transition: background 0.15s ease;
    }
    .ingredients input:focus-visible + .box { outline: 2px solid var(--hue); outline-offset: 2px; }
    .ingredients .got .box { background: color-mix(in srgb, var(--hue, var(--accent)) var(--tint), #fff); }
    .ingredients .got span:last-child { text-decoration: line-through; color: var(--ink-soft); }
    .method ol { list-style: none; counter-reset: step; margin: 0; padding: 0; }
    .method li {
      counter-increment: step;
      display: grid;
      grid-template-columns: 40px minmax(0, 1fr);
      margin-bottom: 14px;
    }
    .method li::before {
      content: counter(step);
      font-family: var(--display);
      font-style: italic;
      font-size: 28px;
      line-height: 1;
      color: color-mix(in srgb, var(--hue, var(--accent)) var(--tint), #fff);
    }
    .method p { margin: 0; }
    .folio { text-align: center; color: var(--ink-soft); font-variant-numeric: oldstyle-nums; margin-top: 36px; font-size: 15px; }

    /* ---- find online + the form ---- */
    .find { display: flex; gap: 8px; margin: 12px 0 6px; }
    .find input, .form input, .form select, .findopts select, .form textarea {
      font: inherit;
      color: var(--ink);
      background: var(--paper-2);
      border: 1px solid var(--rule);
      border-radius: 8px;
      padding: 8px 12px;
      box-sizing: border-box;
      outline: none;
    }
    .find input { flex: 1; min-width: 0; }
    .find input:focus, .form input:focus, .form textarea:focus, .form select:focus { border-color: var(--accent); }
    .find .primary { border: 0; border-radius: 999px; cursor: pointer; padding: 8px 20px; }
    .findopts { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px 16px; align-items: center; color: var(--ink-soft); font-style: italic; margin-bottom: 10px; }
    .findopts select { margin-left: 6px; font-style: normal; padding: 4px 8px; }
    .hit {
      display: flex;
      gap: 18px;
      margin-top: 18px;
      padding-top: 18px;
      border-top: 1px solid var(--rule);
      align-items: flex-start;
    }
    .hit img {
      width: 120px;
      height: 120px;
      object-fit: cover;
      flex: none;
      padding: 6px 6px 16px;
      background: #fffdf8;
      box-shadow: 0 3px 8px var(--shadow);
      transform: rotate(-1.5deg);
    }
    .hit .body { flex: 1; min-width: 0; }
    .hit .name { font-family: var(--display); font-size: 21px; line-height: 1.2; }
    .hit .sub { font-size: 14px; color: var(--ink-soft); font-style: italic; }
    .hit .tools { margin: 10px 0 0 -12px; }
    .hit h3 { margin-top: 16px; }
    .plain { margin: 0; padding-left: 22px; }
    @media (max-width: 500px) {
      .hit { flex-direction: column; }
      .hit img { width: calc(100% - 12px); height: 180px; }
    }
    .form label { display: block; margin: 14px 0 0; color: var(--ink-soft); font-size: 15px; }
    .form input, .form select, .form textarea { display: block; width: 100%; margin-top: 4px; font-size: 16px; }
    .form .pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); gap: 12px; }
    @media (max-width: 600px) { .form .pair { grid-template-columns: minmax(0, 1fr); } }
    .hint { font-style: italic; opacity: 0.8; }
    textarea.lined {
      line-height: 28px;
      padding: 0 12px;
      background:
        repeating-linear-gradient(transparent 0 27px, var(--rule) 27px 28px) local,
        var(--paper-2);
      resize: vertical;
    }
    .form .tools { margin-top: 20px; }
  `);customElements.define("hubbubb-recipes",D);export{at as CATEGORIES,Mt as filterRecipes,Qt as formData,Tt as parseLines,te as sourceOf,Xt as tabsFor};
/*! Bundled license information:

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/lit-html.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-element/lit-element.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
