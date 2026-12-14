var Ne=Object.defineProperty,Le=Object.defineProperties;var He=Object.getOwnPropertyDescriptors;var le=Object.getOwnPropertySymbols;var De=Object.prototype.hasOwnProperty,je=Object.prototype.propertyIsEnumerable;var F=(r,e,t)=>e in r?Ne(r,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):r[e]=t,x=(r,e)=>{for(var t in e||(e={}))De.call(e,t)&&F(r,t,e[t]);if(le)for(var t of le(e))je.call(e,t)&&F(r,t,e[t]);return r},_=(r,e)=>Le(r,He(e));var V=(r,e,t)=>F(r,typeof e!="symbol"?e+"":e,t);var q=globalThis,B=q.ShadowRoot&&(q.ShadyCSS===void 0||q.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,W=Symbol(),pe=new WeakMap,P=class{constructor(e,t,i){if(this._$cssResult$=!0,i!==W)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(B&&e===void 0){let i=t!==void 0&&t.length===1;i&&(e=pe.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),i&&pe.set(t,e))}return e}toString(){return this.cssText}},ce=r=>new P(typeof r=="string"?r:r+"",void 0,W),G=(r,...e)=>{let t=r.length===1?r[0]:e.reduce((i,s,o)=>i+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+r[o+1],r[0]);return new P(t,r,W)},he=(r,e)=>{if(B)r.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let i=document.createElement("style"),s=q.litNonce;s!==void 0&&i.setAttribute("nonce",s),i.textContent=t.cssText,r.appendChild(i)}},K=B?r=>r:r=>r instanceof CSSStyleSheet?(e=>{let t="";for(let i of e.cssRules)t+=i.cssText;return ce(t)})(r):r;var{is:qe,defineProperty:Be,getOwnPropertyDescriptor:Ie,getOwnPropertyNames:Fe,getOwnPropertySymbols:Ve,getPrototypeOf:We}=Object,$=globalThis,de=$.trustedTypes,Ge=de?de.emptyScript:"",Y=$.reactiveElementPolyfillSupport,z=(r,e)=>r,Z={toAttribute(r,e){switch(e){case Boolean:r=r?Ge:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,e){let t=r;switch(e){case Boolean:t=r!==null;break;case Number:t=r===null?null:Number(r);break;case Object:case Array:try{t=JSON.parse(r)}catch(i){t=null}}return t}},be=(r,e)=>!qe(r,e),ue={attribute:!0,type:String,converter:Z,reflect:!1,useDefault:!1,hasChanged:be},fe,ge;(fe=Symbol.metadata)!=null||(Symbol.metadata=Symbol("metadata")),(ge=$.litPropertyMetadata)!=null||($.litPropertyMetadata=new WeakMap);var m=class extends HTMLElement{static addInitializer(e){var t;this._$Ei(),((t=this.l)!=null?t:this.l=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=ue){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let i=Symbol(),s=this.getPropertyDescriptor(e,i,t);s!==void 0&&Be(this.prototype,e,s)}}static getPropertyDescriptor(e,t,i){var n;let{get:s,set:o}=(n=Ie(this.prototype,e))!=null?n:{get(){return this[t]},set(l){this[t]=l}};return{get:s,set(l){let a=s==null?void 0:s.call(this);o==null||o.call(this,l),this.requestUpdate(e,a,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){var t;return(t=this.elementProperties.get(e))!=null?t:ue}static _$Ei(){if(this.hasOwnProperty(z("elementProperties")))return;let e=We(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(z("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(z("properties"))){let t=this.properties,i=[...Fe(t),...Ve(t)];for(let s of i)this.createProperty(s,t[s])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[i,s]of t)this.elementProperties.set(i,s)}this._$Eh=new Map;for(let[t,i]of this.elementProperties){let s=this._$Eu(t,i);s!==void 0&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let i=new Set(e.flat(1/0).reverse());for(let s of i)t.unshift(K(s))}else e!==void 0&&t.push(K(e));return t}static _$Eu(e,t){let i=t.attribute;return i===!1?void 0:typeof i=="string"?i:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){var e;this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),(e=this.constructor.l)==null||e.forEach(t=>t(this))}addController(e){var t,i;((t=this._$EO)!=null?t:this._$EO=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&((i=e.hostConnected)==null||i.call(e))}removeController(e){var t;(t=this._$EO)==null||t.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let i of t.keys())this.hasOwnProperty(i)&&(e.set(i,this[i]),delete this[i]);e.size>0&&(this._$Ep=e)}createRenderRoot(){var t;let e=(t=this.shadowRoot)!=null?t:this.attachShadow(this.constructor.shadowRootOptions);return he(e,this.constructor.elementStyles),e}connectedCallback(){var e,t;(e=this.renderRoot)!=null||(this.renderRoot=this.createRenderRoot()),this.enableUpdating(!0),(t=this._$EO)==null||t.forEach(i=>{var s;return(s=i.hostConnected)==null?void 0:s.call(i)})}enableUpdating(e){}disconnectedCallback(){var e;(e=this._$EO)==null||e.forEach(t=>{var i;return(i=t.hostDisconnected)==null?void 0:i.call(t)})}attributeChangedCallback(e,t,i){this._$AK(e,i)}_$ET(e,t){var o;let i=this.constructor.elementProperties.get(e),s=this.constructor._$Eu(e,i);if(s!==void 0&&i.reflect===!0){let n=(((o=i.converter)==null?void 0:o.toAttribute)!==void 0?i.converter:Z).toAttribute(t,i.type);this._$Em=e,n==null?this.removeAttribute(s):this.setAttribute(s,n),this._$Em=null}}_$AK(e,t){var o,n,l;let i=this.constructor,s=i._$Eh.get(e);if(s!==void 0&&this._$Em!==s){let a=i.getPropertyOptions(s),h=typeof a.converter=="function"?{fromAttribute:a.converter}:((o=a.converter)==null?void 0:o.fromAttribute)!==void 0?a.converter:Z;this._$Em=s;let d=h.fromAttribute(t,a.type);this[s]=(l=d!=null?d:(n=this._$Ej)==null?void 0:n.get(s))!=null?l:d,this._$Em=null}}requestUpdate(e,t,i,s=!1,o){var n,l;if(e!==void 0){let a=this.constructor;if(s===!1&&(o=this[e]),i!=null||(i=a.getPropertyOptions(e)),!(((n=i.hasChanged)!=null?n:be)(o,t)||i.useDefault&&i.reflect&&o===((l=this._$Ej)==null?void 0:l.get(e))&&!this.hasAttribute(a._$Eu(e,i))))return;this.C(e,t,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:i,reflect:s,wrapped:o},n){var l,a,h;i&&!((l=this._$Ej)!=null?l:this._$Ej=new Map).has(e)&&(this._$Ej.set(e,(a=n!=null?n:t)!=null?a:this[e]),o!==!0||n!==void 0)||(this._$AL.has(e)||(this.hasUpdated||i||(t=void 0),this._$AL.set(e,t)),s===!0&&this._$Em!==e&&((h=this._$Eq)!=null?h:this._$Eq=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){var i,s;if(!this.isUpdatePending)return;if(!this.hasUpdated){if((i=this.renderRoot)!=null||(this.renderRoot=this.createRenderRoot()),this._$Ep){for(let[n,l]of this._$Ep)this[n]=l;this._$Ep=void 0}let o=this.constructor.elementProperties;if(o.size>0)for(let[n,l]of o){let{wrapped:a}=l,h=this[n];a!==!0||this._$AL.has(n)||h===void 0||this.C(n,void 0,l,h)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),(s=this._$EO)==null||s.forEach(o=>{var n;return(n=o.hostUpdate)==null?void 0:n.call(o)}),this.update(t)):this._$EM()}catch(o){throw e=!1,this._$EM(),o}e&&this._$AE(t)}willUpdate(e){}_$AE(e){var t;(t=this._$EO)==null||t.forEach(i=>{var s;return(s=i.hostUpdated)==null?void 0:s.call(i)}),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&(this._$Eq=this._$Eq.forEach(t=>this._$ET(t,this[t]))),this._$EM()}updated(e){}firstUpdated(e){}},me;m.elementStyles=[],m.shadowRootOptions={mode:"open"},m[z("elementProperties")]=new Map,m[z("finalized")]=new Map,Y==null||Y({ReactiveElement:m}),((me=$.reactiveElementVersions)!=null?me:$.reactiveElementVersions=[]).push("2.1.2");var U=globalThis,xe=r=>r,I=U.trustedTypes,_e=I?I.createPolicy("lit-html",{createHTML:r=>r}):void 0,Se="$lit$",v=`lit$${Math.random().toFixed(9).slice(2)}$`,Ee="?"+v,Ke=`<${Ee}>`,A=document,M=()=>A.createComment(""),R=r=>r===null||typeof r!="object"&&typeof r!="function",re=Array.isArray,Ye=r=>re(r)||typeof(r==null?void 0:r[Symbol.iterator])=="function",J=`[ 	
\f\r]`,T=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,$e=/-->/g,ve=/>/g,w=RegExp(`>|${J}(?:([^\\s"'>=/]+)(${J}*=${J}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ye=/'/g,we=/"/g,Ce=/^(?:script|style|textarea|title)$/i,ne=r=>(e,...t)=>({_$litType$:r,strings:e,values:t}),p=ne(1),pt=ne(2),ct=ne(3),S=Symbol.for("lit-noChange"),c=Symbol.for("lit-nothing"),ke=new WeakMap,k=A.createTreeWalker(A,129);function Oe(r,e){if(!re(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return _e!==void 0?_e.createHTML(e):e}var Ze=(r,e)=>{let t=r.length-1,i=[],s,o=e===2?"<svg>":e===3?"<math>":"",n=T;for(let l=0;l<t;l++){let a=r[l],h,d,u=-1,g=0;for(;g<a.length&&(n.lastIndex=g,d=n.exec(a),d!==null);)g=n.lastIndex,n===T?d[1]==="!--"?n=$e:d[1]!==void 0?n=ve:d[2]!==void 0?(Ce.test(d[2])&&(s=RegExp("</"+d[2],"g")),n=w):d[3]!==void 0&&(n=w):n===w?d[0]===">"?(n=s!=null?s:T,u=-1):d[1]===void 0?u=-2:(u=n.lastIndex-d[2].length,h=d[1],n=d[3]===void 0?w:d[3]==='"'?we:ye):n===we||n===ye?n=w:n===$e||n===ve?n=T:(n=w,s=void 0);let b=n===w&&r[l+1].startsWith("/>")?" ":"";o+=n===T?a+Ke:u>=0?(i.push(h),a.slice(0,u)+Se+a.slice(u)+v+b):a+v+(u===-2?l:b)}return[Oe(r,o+(r[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),i]},N=class r{constructor({strings:e,_$litType$:t},i){let s;this.parts=[];let o=0,n=0,l=e.length-1,a=this.parts,[h,d]=Ze(e,t);if(this.el=r.createElement(h,i),k.currentNode=this.el.content,t===2||t===3){let u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(s=k.nextNode())!==null&&a.length<l;){if(s.nodeType===1){if(s.hasAttributes())for(let u of s.getAttributeNames())if(u.endsWith(Se)){let g=d[n++],b=s.getAttribute(u).split(v),j=/([.?@])?(.*)/.exec(g);a.push({type:1,index:o,name:j[2],strings:b,ctor:j[1]==="."?ee:j[1]==="?"?te:j[1]==="@"?ie:O}),s.removeAttribute(u)}else u.startsWith(v)&&(a.push({type:6,index:o}),s.removeAttribute(u));if(Ce.test(s.tagName)){let u=s.textContent.split(v),g=u.length-1;if(g>0){s.textContent=I?I.emptyScript:"";for(let b=0;b<g;b++)s.append(u[b],M()),k.nextNode(),a.push({type:2,index:++o});s.append(u[g],M())}}}else if(s.nodeType===8)if(s.data===Ee)a.push({type:2,index:o});else{let u=-1;for(;(u=s.data.indexOf(v,u+1))!==-1;)a.push({type:7,index:o}),u+=v.length-1}o++}}static createElement(e,t){let i=A.createElement("template");return i.innerHTML=e,i}};function C(r,e,t=r,i){var n,l,a;if(e===S)return e;let s=i!==void 0?(n=t._$Co)==null?void 0:n[i]:t._$Cl,o=R(e)?void 0:e._$litDirective$;return(s==null?void 0:s.constructor)!==o&&((l=s==null?void 0:s._$AO)==null||l.call(s,!1),o===void 0?s=void 0:(s=new o(r),s._$AT(r,t,i)),i!==void 0?((a=t._$Co)!=null?a:t._$Co=[])[i]=s:t._$Cl=s),s!==void 0&&(e=C(r,s._$AS(r,e.values),s,i)),e}var Q=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){var h;let{el:{content:t},parts:i}=this._$AD,s=((h=e==null?void 0:e.creationScope)!=null?h:A).importNode(t,!0);k.currentNode=s;let o=k.nextNode(),n=0,l=0,a=i[0];for(;a!==void 0;){if(n===a.index){let d;a.type===2?d=new L(o,o.nextSibling,this,e):a.type===1?d=new a.ctor(o,a.name,a.strings,this,e):a.type===6&&(d=new se(o,this,e)),this._$AV.push(d),a=i[++l]}n!==(a==null?void 0:a.index)&&(o=k.nextNode(),n++)}return k.currentNode=A,s}p(e){let t=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(e,i,t),t+=i.strings.length-2):i._$AI(e[t])),t++}},L=class r{get _$AU(){var e,t;return(t=(e=this._$AM)==null?void 0:e._$AU)!=null?t:this._$Cv}constructor(e,t,i,s){var o;this.type=2,this._$AH=c,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=i,this.options=s,this._$Cv=(o=s==null?void 0:s.isConnected)!=null?o:!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&(e==null?void 0:e.nodeType)===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=C(this,e,t),R(e)?e===c||e==null||e===""?(this._$AH!==c&&this._$AR(),this._$AH=c):e!==this._$AH&&e!==S&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):Ye(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==c&&R(this._$AH)?this._$AA.nextSibling.data=e:this.T(A.createTextNode(e)),this._$AH=e}$(e){var o;let{values:t,_$litType$:i}=e,s=typeof i=="number"?this._$AC(e):(i.el===void 0&&(i.el=N.createElement(Oe(i.h,i.h[0]),this.options)),i);if(((o=this._$AH)==null?void 0:o._$AD)===s)this._$AH.p(t);else{let n=new Q(s,this),l=n.u(this.options);n.p(t),this.T(l),this._$AH=n}}_$AC(e){let t=ke.get(e.strings);return t===void 0&&ke.set(e.strings,t=new N(e)),t}k(e){re(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,i,s=0;for(let o of e)s===t.length?t.push(i=new r(this.O(M()),this.O(M()),this,this.options)):i=t[s],i._$AI(o),s++;s<t.length&&(this._$AR(i&&i._$AB.nextSibling,s),t.length=s)}_$AR(e=this._$AA.nextSibling,t){var i;for((i=this._$AP)==null?void 0:i.call(this,!1,!0,t);e!==this._$AB;){let s=xe(e).nextSibling;xe(e).remove(),e=s}}setConnected(e){var t;this._$AM===void 0&&(this._$Cv=e,(t=this._$AP)==null||t.call(this,e))}},O=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,i,s,o){this.type=1,this._$AH=c,this._$AN=void 0,this.element=e,this.name=t,this._$AM=s,this.options=o,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=c}_$AI(e,t=this,i,s){let o=this.strings,n=!1;if(o===void 0)e=C(this,e,t,0),n=!R(e)||e!==this._$AH&&e!==S,n&&(this._$AH=e);else{let l=e,a,h;for(e=o[0],a=0;a<o.length-1;a++)h=C(this,l[i+a],t,a),h===S&&(h=this._$AH[a]),n||(n=!R(h)||h!==this._$AH[a]),h===c?e=c:e!==c&&(e+=(h!=null?h:"")+o[a+1]),this._$AH[a]=h}n&&!s&&this.j(e)}j(e){e===c?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e!=null?e:"")}},ee=class extends O{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===c?void 0:e}},te=class extends O{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==c)}},ie=class extends O{constructor(e,t,i,s,o){super(e,t,i,s,o),this.type=5}_$AI(e,t=this){var n;if((e=(n=C(this,e,t,0))!=null?n:c)===S)return;let i=this._$AH,s=e===c&&i!==c||e.capture!==i.capture||e.once!==i.once||e.passive!==i.passive,o=e!==c&&(i===c||s);s&&this.element.removeEventListener(this.name,this,i),o&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){var t,i;typeof this._$AH=="function"?this._$AH.call((i=(t=this.options)==null?void 0:t.host)!=null?i:this.element,e):this._$AH.handleEvent(e)}},se=class{constructor(e,t,i){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(e){C(this,e)}};var X=U.litHtmlPolyfillSupport,Ae;X==null||X(N,L),((Ae=U.litHtmlVersions)!=null?Ae:U.litHtmlVersions=[]).push("3.3.3");var Pe=(r,e,t)=>{var o,n;let i=(o=t==null?void 0:t.renderBefore)!=null?o:e,s=i._$litPart$;if(s===void 0){let l=(n=t==null?void 0:t.renderBefore)!=null?n:null;i._$litPart$=s=new L(e.insertBefore(M(),l),l,void 0,t!=null?t:{})}return s._$AI(r),s};var E=globalThis,y=class extends m{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){var t,i;let e=super.createRenderRoot();return(i=(t=this.renderOptions).renderBefore)!=null||(t.renderBefore=e.firstChild),e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Pe(t,this.renderRoot,this.renderOptions)}connectedCallback(){var e;super.connectedCallback(),(e=this._$Do)==null||e.setConnected(!0)}disconnectedCallback(){var e;super.disconnectedCallback(),(e=this._$Do)==null||e.setConnected(!1)}render(){return S}},ze;y._$litElement$=!0,y.finalized=!0,(ze=E.litElementHydrateSupport)==null||ze.call(E,{LitElement:y});var oe=E.litElementPolyfillSupport;oe==null||oe({LitElement:y});var Te;((Te=E.litElementVersions)!=null?Te:E.litElementVersions=[]).push("4.2.2");var Je=((new Error().stack||"").match(/\/(\d+\.\d+\.\d+)\//)||[])[1]||"dev";console.info(`hubbubb-recipes ${Je}`);var ae=["Breakfast","Mains","Soups","Sides & Salads","Snacks","Desserts","Drinks","Other"],f="All",H={[f]:"#5a4636",Breakfast:"#8f6012",Mains:"#a4452c",Soups:"#a3541c","Sides & Salads":"#4e6f3f",Snacks:"#3d6887",Desserts:"#a14563",Drinks:"#5f4f8f",Other:"#6b6052"},Ue=r=>String(r||"").split(`
`).map(e=>e.replace(/^\s*(?:[-*•]|\d+[.)])\s*/,"").trim()).filter(Boolean),Me=(r,e,t=f)=>{let i=(e||"").trim().toLowerCase();return r.filter(o=>(t===f||(o.category||"Other")===t)&&(!i||o.title.toLowerCase().includes(i)||(o.ingredients||[]).some(n=>n.toLowerCase().includes(i)))).sort((o,n)=>o.title.localeCompare(n.title))},Xe=r=>[f,...ae.filter(e=>e!=="Other"||r.some(t=>(t.category||"Other")==="Other"))],Qe=r=>_(x({},r.id?{id:r.id}:{}),{title:(r.title||"").trim(),ingredients:Ue(r.ingredients),steps:Ue(r.steps),source:(r.source||"").trim(),category:r.category||"Other",image:(r.image||"").trim()}),et=r=>{let e=(String(r||"").match(/https?:\/\/[^\s)]+/)||[])[0];if(!e)return{text:String(r||"").trim()};try{return{url:e,host:new URL(e).hostname.replace(/^www\./,"")}}catch(t){return{text:r}}},tt=r=>({id:null,title:"",ingredients:"",steps:"",source:"",category:r,image:""}),Re=r=>r.target.style.display="none",it=r=>{let e=new Date(`${r}T12:00:00`);return isNaN(e)?r:e.toLocaleDateString(void 0,{month:"long",day:"numeric",year:"numeric"})},st="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400;1,9..144,500&display=swap",D=class extends y{constructor(){super(),this._recipes=[],this._q="",this._tab=f,this._sel=null,this._form=null,this._err="",this._busy=!1,this._confirm=!1,this._find=null,this._got=new Set}connectedCallback(){if(super.connectedCallback(),!document.getElementById("hubbubb-cookbook-fonts")){let e=Object.assign(document.createElement("link"),{id:"hubbubb-cookbook-fonts",rel:"stylesheet",href:st});document.head.appendChild(e)}this._onVisible=()=>document.visibilityState==="visible"&&this._load(),document.addEventListener("visibilitychange",this._onVisible),this._unsub=this.hass.connection.subscribeEvents(()=>this._load(),"hubbubb_home_recipes"),this._load()}disconnectedCallback(){var e;document.removeEventListener("visibilitychange",this._onVisible),(e=this._unsub)==null||e.then(t=>t()).catch(()=>{}),super.disconnectedCallback()}updated(){var e,t;this.toggleAttribute("dark",!!((t=(e=this.hass)==null?void 0:e.themes)!=null&&t.darkMode))}async _call(e,t={}){let i=await this.hass.callWS({type:"call_service",domain:"hubbubb_home",service:e,service_data:t,return_response:!0});return(i==null?void 0:i.response)||{}}async _try(e){this._busy=!0,this._err="";try{return await e()}catch(t){this._err=(t==null?void 0:t.message)||String(t);return}finally{this._busy=!1}}async _load(){let e=await this._try(()=>this._call("recipe_list"));e&&(this._recipes=e.recipes||[])}get _current(){return this._recipes.find(e=>e.id===this._sel)||null}get _newCategory(){return this._tab===f?"Mains":this._tab}_pageOf(e){return Me(this._recipes,"").indexOf(e)+1}_close(){this._sel=null,this._form=null,this._find=null}_pickTab(e){this._tab=e,this._q="",this.updateComplete.then(()=>{var t;return(t=this.renderRoot.querySelector(".tab.on"))==null?void 0:t.scrollIntoView({inline:"nearest",block:"nearest",behavior:"smooth"})}),this.narrow&&this._close()}_open(e){var t,i;this._sel=e.id,this._form=null,this._find=null,this._confirm=!1,this._got=new Set,(i=(t=this.renderRoot.querySelector(".right"))==null?void 0:t.scrollIntoView)==null||i.call(t,{block:"nearest"})}_edit(e){this._form=e?{id:e.id,title:e.title,ingredients:e.ingredients.join(`
`),steps:e.steps.join(`
`),source:e.source,category:e.category||"Other",image:e.image||""}:tt(this._newCategory),this._find=null,this._confirm=!1}_tick(e){let t=new Set(this._got);t.has(e)?t.delete(e):t.add(e),this._got=t}async _search(){let e=this._find.q.trim();if(!e)return;this._find=_(x({},this._find),{results:null,open:null});let t=await this._try(()=>this._call("recipe_web",{query:e}));this._find&&(this._find=_(x({},this._find),{results:(t==null?void 0:t.recipes)||[],searched:t?e:""}))}async _add(e){let{title:t,ingredients:i,steps:s,source:o,image:n}=e,l=this._find.category,a=await this._try(()=>this._call("recipe_save",{title:t,ingredients:i,steps:s,source:o,category:l,image:n}));a&&(await this._load(),this._find=null,this._sel=a.recipe.id)}async _save(){let e=Qe(this._form);if(!e.title)return this._err="Give it a title.";let t=await this._try(()=>this._call("recipe_save",e));t&&(await this._load(),this._sel=t.recipe.id,this._form=null)}async _delete(e){if(!this._confirm)return this._confirm=!0;await this._try(()=>this._call("recipe_delete",{id:e.id}))&&(this._sel=null,this._confirm=!1,await this._load())}_set(e){return t=>this._form=_(x({},this._form),{[e]:t.target.value})}render(){let e=Xe(this._recipes),t=H[this._tab],i=this._current||this._form||this._find,s=!this.narrow||!i,o=!this.narrow||i;return p`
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
          ${e.map(n=>{let l=n===f?this._recipes.length:this._recipes.filter(a=>(a.category||"Other")===n).length;return p`<button
              role="tab"
              class="tab ${n===this._tab?"on":""} ${l?"":"none"}"
              style="--hue:${H[n]}"
              aria-selected=${n===this._tab}
              @click=${()=>this._pickTab(n)}
            >
              ${n}<span class="n">${l}</span>
            </button>`})}
        </nav>
        <div class="book ${this.narrow?"single":""}" style="--hue:${t}">
          ${s?p`<section class="page left">${this._renderContents()}</section>`:c}
          ${o?p`<section class="page right">
                ${this._find?this._renderFind():this._form?this._renderForm():this._current?this._renderRecipe(this._current):this._renderTitlePage()}
              </section>`:c}
        </div>
      </div>
    `}_renderContents(){let e=!!this._q.trim(),t=e||this._tab===f,i=Me(this._recipes,this._q,e?f:this._tab),s=e?i.length:t?this._recipes.length:i.length;return p`
      <div class="kicker">${e?"Searching the whole book":t?"The whole book":"Chapter"}</div>
      <h2 class="chapter">${e?"Results":t?"Contents":this._tab}</h2>
      <div class="count">
        ${e?p`${s} ${s===1?"match":"matches"} for “${this._q.trim()}” ·
              <button class="clear" @click=${()=>this._q=""}>clear</button>`:p`${s} ${s===1?"recipe":"recipes"}`}
      </div>
      <div class="toc">
        ${i.length?i.map(o=>p`<button class="entry ${o.id===this._sel?"on":""}" @click=${()=>this._open(o)}>
                <span class="thumb" style="--hue:${H[o.category||"Other"]}" aria-hidden="true">
                  ${o.image?p`<img src=${o.image} alt="" loading="lazy" referrerpolicy="no-referrer" @error=${Re} />`:c}
                </span>
                <span class="text"><span class="line">
                  <span class="name">${o.title}</span>
                  <span class="dots" aria-hidden="true"></span>
                  <span class="pg">${this._pageOf(o)}</span>
                </span>
                <span class="sub">
                  ${t?p`<span class="chip" style="--hue:${H[o.category||"Other"]}">${o.category||"Other"}</span>`:c}
                  ${o.ingredients.length} ingredients · ${o.steps.length} steps
                </span></span>
              </button>`):p`<div class="empty">
              ${this._q?"Nothing on these pages matches.":this._recipes.length?p`No ${this._tab.toLowerCase()} yet.<br /><span>Use “Add a recipe” to start this chapter.</span>`:p`An empty book.<br /><span>Add a recipe, or ask the house for a dish and say yes when it offers to save it.</span>`}
            </div>`}
      </div>
    `}_renderTitlePage(){let e=new Set(this._recipes.map(t=>t.category||"Other")).size;return p`
      <div class="titlepage">
        <div class="orn big" aria-hidden="true">❦</div>
        <h1>${this._tab===f?"The House Cookbook":this._tab}</h1>
        <div class="rule-orn" aria-hidden="true"><span></span>✦<span></span></div>
        <p>
          ${this._recipes.length} recipes${this._tab===f?p` across ${e} ${e===1?"chapter":"chapters"}`:c}
        </p>
        <p class="hint">Choose a recipe from the contents.</p>
      </div>
    `}_renderRecipe(e){let t=et(e.source),i=e.category||"Other";return p`
      <article class="recipe" style="--hue:${H[i]}">
        ${e.image?p`<figure class="photo">
              <img src=${e.image} alt=${e.title} referrerpolicy="no-referrer" @error=${s=>s.target.parentElement.style.display="none"} />
            </figure>`:c}
        <div class="top">
          <button class="kicker link" @click=${()=>this._tab=i}>${i}</button>
          <div class="tools">
            <button ?disabled=${this._busy} @click=${()=>this._edit(e)}>Edit</button>
            <button class="danger" ?disabled=${this._busy} @click=${()=>this._delete(e)}>
              ${this._confirm?"Really delete?":"Delete"}
            </button>
          </div>
        </div>
        <h1>${e.title}</h1>
        <div class="byline">
          ${t.url?p`from <a href=${t.url} target="_blank" rel="noopener" title=${e.source}>${t.host}</a> · `:t.text?p`${t.text} · `:c}added ${it(e.created)}
        </div>
        <div class="rule-orn" aria-hidden="true"><span></span>❦<span></span></div>
        <div class="cols">
          <section class="ingredients">
            <h3>Ingredients</h3>
            <ul>
              ${e.ingredients.map((s,o)=>p`<li>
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
              ${e.steps.map(s=>p`<li><p>${s}</p></li>`)}
            </ol>
          </section>
        </div>
        <div class="folio">— ${this._pageOf(e)} —</div>
      </article>
    `}_renderFind(){let e=this._find;return p`
      <div class="kicker">A new page</div>
      <h1 class="h-sm">What would you like to make?</h1>
      <form class="find" @submit=${t=>{t.preventDefault(),this._search()}}>
        <input
          autofocus
          placeholder="e.g. lemon cheesecake cookies"
          aria-label="Dish to look for"
          .value=${e.q}
          @input=${t=>this._find=_(x({},this._find),{q:t.target.value})}
        />
        <button class="primary" ?disabled=${this._busy||!e.q.trim()}>Find</button>
      </form>
      <div class="findopts">
        <label>File under
          <select @change=${t=>this._find=_(x({},this._find),{category:t.target.value})}>
            ${ae.map(t=>p`<option ?selected=${t===e.category}>${t}</option>`)}
          </select>
        </label>
        <span>or <a href="#" @click=${t=>{t.preventDefault(),this._edit(null)}}>write one in by hand</a></span>
      </div>
      ${e.results===null?p`<div class="empty">Leafing through recipes…</div>`:e.results.map((t,i)=>p`
              <div class="hit">
                ${t.image?p`<img src=${t.image} alt="" loading="lazy" referrerpolicy="no-referrer" />`:c}
                <div class="body">
                  <div class="name">${t.title}</div>
                  <div class="sub">
                    ${[t.site,t.time,t.serves&&`serves ${t.serves}`,t.rating&&`\u2605 ${t.rating}${t.reviews?` (${t.reviews})`:""}`].filter(Boolean).join(" \xB7 ")}
                  </div>
                  <div class="sub">${t.ingredients.length} ingredients · ${t.steps.length} steps</div>
                  <div class="tools">
                    <button class="primary" ?disabled=${this._busy} @click=${()=>this._add(t)}>Add to ${e.category}</button>
                    <button @click=${()=>this._find=_(x({},e),{open:e.open===i?null:i})}>${e.open===i?"Hide":"Preview"}</button>
                    <a href=${t.source} target="_blank" rel="noopener">Open page</a>
                  </div>
                  ${e.open===i?p`<h3>Ingredients</h3>
                        <ul class="plain">${t.ingredients.map(s=>p`<li>${s}</li>`)}</ul>
                        <h3>Method</h3>
                        <ol class="plain">${t.steps.map(s=>p`<li>${s}</li>`)}</ol>`:c}
                </div>
              </div>
            `)}
      ${e.searched&&e.results&&!e.results.length?p`<div class="empty">No recipes found for “${e.searched}”. Try different words.</div>`:c}
    `}_renderForm(){let e=this._form;return p`
      <div class="kicker">${e.id?"Revising":"A new page"}</div>
      <h1 class="h-sm">${e.id?e.title||"Edit recipe":"Write a recipe"}</h1>
      <div class="form">
        <label>Title<input .value=${e.title} @input=${this._set("title")} /></label>
        <div class="pair">
          <label>Chapter
            <select @change=${this._set("category")}>
              ${ae.map(t=>p`<option ?selected=${t===e.category}>${t}</option>`)}
            </select>
          </label>
          <label>Source<input .value=${e.source} placeholder="URL or where it came from" @input=${this._set("source")} /></label>
        </div>
        <label>Photo <span class="hint">link to a picture</span>
          <input .value=${e.image} placeholder="https://…/photo.jpg" @input=${this._set("image")} />
        </label>
        ${e.image?p`<img class="formpic" src=${e.image} alt="" referrerpolicy="no-referrer" @error=${Re} />`:c}
        <label>Ingredients <span class="hint">one per line</span>
          <textarea class="lined" rows="8" .value=${e.ingredients} @input=${this._set("ingredients")}></textarea>
        </label>
        <label>Method <span class="hint">one step per line</span>
          <textarea class="lined" rows="10" .value=${e.steps} @input=${this._set("steps")}></textarea>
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
      background: var(--desk);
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
      background: var(--desk);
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
    /* Tabs share one bottom edge; the open one stands taller. Nothing
       pokes past the strip, so on a phone it scrolls sideways only. */
    .tabs {
      display: flex;
      align-items: flex-end;
      gap: 4px;
      padding: 6px 18px 0;
      overflow-x: auto;
      overflow-y: hidden;
      overscroll-behavior-x: contain;
      scrollbar-width: none;
      position: relative;
      z-index: 1;
    }
    .tabs::-webkit-scrollbar { display: none; }
    .tab {
      flex: none;
      border: 0;
      cursor: pointer;
      padding: 8px 16px;
      border-radius: 10px 10px 0 0;
      background: color-mix(in srgb, var(--hue) 94%, var(--paper));
      color: #fffaf2;
      font-family: var(--display);
      font-size: 15px;
      letter-spacing: 0.02em;
      transition: padding 0.18s ease, background 0.18s ease;
      box-shadow: inset 0 -6px 8px -6px rgba(0, 0, 0, 0.25);
    }
    .tab:hover { padding-top: 10px; }
    .tab.on { padding-top: 12px; background: var(--hue); box-shadow: 0 -2px 6px var(--shadow); }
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
      /* fade the cut-off end so it reads as "more this way" */
      .tabs {
        padding: 6px 6px 0;
        -webkit-mask-image: linear-gradient(to right, #000 85%, transparent);
        mask-image: linear-gradient(to right, #000 85%, transparent);
      }
      .page { padding: 24px 20px 32px; }
      .tab { padding: 7px 12px; font-size: 14px; }
      .tab.on { padding-top: 10px; }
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
  `);customElements.define("hubbubb-recipes",D);export{ae as CATEGORIES,Me as filterRecipes,Qe as formData,Ue as parseLines,et as sourceOf,Xe as tabsFor};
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
