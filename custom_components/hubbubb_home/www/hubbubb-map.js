var It=Object.defineProperty,Dt=Object.defineProperties;var jt=Object.getOwnPropertyDescriptors;var at=Object.getOwnPropertySymbols;var zt=Object.prototype.hasOwnProperty,Bt=Object.prototype.propertyIsEnumerable;var lt=(o,t,e)=>t in o?It(o,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):o[t]=e,H=(o,t)=>{for(var e in t||(t={}))zt.call(t,e)&&lt(o,e,t[e]);if(at)for(var e of at(t))Bt.call(t,e)&&lt(o,e,t[e]);return o},ct=(o,t)=>Dt(o,jt(t));var I=globalThis,D=I.ShadowRoot&&(I.ShadyCSS===void 0||I.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,F=Symbol(),ht=new WeakMap,C=class{constructor(t,e,s){if(this._$cssResult$=!0,s!==F)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(D&&t===void 0){let s=e!==void 0&&e.length===1;s&&(t=ht.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&ht.set(e,t))}return t}toString(){return this.cssText}},dt=o=>new C(typeof o=="string"?o:o+"",void 0,F),W=(o,...t)=>{let e=o.length===1?o[0]:t.reduce((s,i,r)=>s+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+o[r+1],o[0]);return new C(e,o,F)},pt=(o,t)=>{if(D)o.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let s=document.createElement("style"),i=I.litNonce;i!==void 0&&s.setAttribute("nonce",i),s.textContent=e.cssText,o.appendChild(s)}},q=D?o=>o:o=>o instanceof CSSStyleSheet?(t=>{let e="";for(let s of t.cssRules)e+=s.cssText;return dt(e)})(o):o;var{is:Ft,defineProperty:Wt,getOwnPropertyDescriptor:qt,getOwnPropertyNames:Gt,getOwnPropertySymbols:Vt,getPrototypeOf:Zt}=Object,g=globalThis,ut=g.trustedTypes,Kt=ut?ut.emptyScript:"",G=g.reactiveElementPolyfillSupport,M=(o,t)=>o,V={toAttribute(o,t){switch(t){case Boolean:o=o?Kt:null;break;case Object:case Array:o=o==null?o:JSON.stringify(o)}return o},fromAttribute(o,t){let e=o;switch(t){case Boolean:e=o!==null;break;case Number:e=o===null?null:Number(o);break;case Object:case Array:try{e=JSON.parse(o)}catch(s){e=null}}return e}},gt=(o,t)=>!Ft(o,t),ft={attribute:!0,type:String,converter:V,reflect:!1,useDefault:!1,hasChanged:gt},mt,$t;(mt=Symbol.metadata)!=null||(Symbol.metadata=Symbol("metadata")),($t=g.litPropertyMetadata)!=null||(g.litPropertyMetadata=new WeakMap);var $=class extends HTMLElement{static addInitializer(t){var e;this._$Ei(),((e=this.l)!=null?e:this.l=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=ft){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let s=Symbol(),i=this.getPropertyDescriptor(t,s,e);i!==void 0&&Wt(this.prototype,t,i)}}static getPropertyDescriptor(t,e,s){var n;let{get:i,set:r}=(n=qt(this.prototype,t))!=null?n:{get(){return this[e]},set(c){this[e]=c}};return{get:i,set(c){let a=i==null?void 0:i.call(this);r==null||r.call(this,c),this.requestUpdate(t,a,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){var e;return(e=this.elementProperties.get(t))!=null?e:ft}static _$Ei(){if(this.hasOwnProperty(M("elementProperties")))return;let t=Zt(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(M("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(M("properties"))){let e=this.properties,s=[...Gt(e),...Vt(e)];for(let i of s)this.createProperty(i,e[i])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[s,i]of e)this.elementProperties.set(s,i)}this._$Eh=new Map;for(let[e,s]of this.elementProperties){let i=this._$Eu(e,s);i!==void 0&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let s=new Set(t.flat(1/0).reverse());for(let i of s)e.unshift(q(i))}else t!==void 0&&e.push(q(t));return e}static _$Eu(t,e){let s=e.attribute;return s===!1?void 0:typeof s=="string"?s:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){var t;this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),(t=this.constructor.l)==null||t.forEach(e=>e(this))}addController(t){var e,s;((e=this._$EO)!=null?e:this._$EO=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&((s=t.hostConnected)==null||s.call(t))}removeController(t){var e;(e=this._$EO)==null||e.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let s of e.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){var e;let t=(e=this.shadowRoot)!=null?e:this.attachShadow(this.constructor.shadowRootOptions);return pt(t,this.constructor.elementStyles),t}connectedCallback(){var t,e;(t=this.renderRoot)!=null||(this.renderRoot=this.createRenderRoot()),this.enableUpdating(!0),(e=this._$EO)==null||e.forEach(s=>{var i;return(i=s.hostConnected)==null?void 0:i.call(s)})}enableUpdating(t){}disconnectedCallback(){var t;(t=this._$EO)==null||t.forEach(e=>{var s;return(s=e.hostDisconnected)==null?void 0:s.call(e)})}attributeChangedCallback(t,e,s){this._$AK(t,s)}_$ET(t,e){var r;let s=this.constructor.elementProperties.get(t),i=this.constructor._$Eu(t,s);if(i!==void 0&&s.reflect===!0){let n=(((r=s.converter)==null?void 0:r.toAttribute)!==void 0?s.converter:V).toAttribute(e,s.type);this._$Em=t,n==null?this.removeAttribute(i):this.setAttribute(i,n),this._$Em=null}}_$AK(t,e){var r,n,c;let s=this.constructor,i=s._$Eh.get(t);if(i!==void 0&&this._$Em!==i){let a=s.getPropertyOptions(i),h=typeof a.converter=="function"?{fromAttribute:a.converter}:((r=a.converter)==null?void 0:r.fromAttribute)!==void 0?a.converter:V;this._$Em=i;let d=h.fromAttribute(e,a.type);this[i]=(c=d!=null?d:(n=this._$Ej)==null?void 0:n.get(i))!=null?c:d,this._$Em=null}}requestUpdate(t,e,s,i=!1,r){var n,c;if(t!==void 0){let a=this.constructor;if(i===!1&&(r=this[t]),s!=null||(s=a.getPropertyOptions(t)),!(((n=s.hasChanged)!=null?n:gt)(r,e)||s.useDefault&&s.reflect&&r===((c=this._$Ej)==null?void 0:c.get(t))&&!this.hasAttribute(a._$Eu(t,s))))return;this.C(t,e,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:s,reflect:i,wrapped:r},n){var c,a,h;s&&!((c=this._$Ej)!=null?c:this._$Ej=new Map).has(t)&&(this._$Ej.set(t,(a=n!=null?n:e)!=null?a:this[t]),r!==!0||n!==void 0)||(this._$AL.has(t)||(this.hasUpdated||s||(e=void 0),this._$AL.set(t,e)),i===!0&&this._$Em!==t&&((h=this._$Eq)!=null?h:this._$Eq=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){var s,i;if(!this.isUpdatePending)return;if(!this.hasUpdated){if((s=this.renderRoot)!=null||(this.renderRoot=this.createRenderRoot()),this._$Ep){for(let[n,c]of this._$Ep)this[n]=c;this._$Ep=void 0}let r=this.constructor.elementProperties;if(r.size>0)for(let[n,c]of r){let{wrapped:a}=c,h=this[n];a!==!0||this._$AL.has(n)||h===void 0||this.C(n,void 0,c,h)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),(i=this._$EO)==null||i.forEach(r=>{var n;return(n=r.hostUpdate)==null?void 0:n.call(r)}),this.update(e)):this._$EM()}catch(r){throw t=!1,this._$EM(),r}t&&this._$AE(e)}willUpdate(t){}_$AE(t){var e;(e=this._$EO)==null||e.forEach(s=>{var i;return(i=s.hostUpdated)==null?void 0:i.call(s)}),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&(this._$Eq=this._$Eq.forEach(e=>this._$ET(e,this[e]))),this._$EM()}updated(t){}firstUpdated(t){}},_t;$.elementStyles=[],$.shadowRootOptions={mode:"open"},$[M("elementProperties")]=new Map,$[M("finalized")]=new Map,G==null||G({ReactiveElement:$}),((_t=g.reactiveElementVersions)!=null?_t:g.reactiveElementVersions=[]).push("2.1.2");var U=globalThis,yt=o=>o,j=U.trustedTypes,bt=j?j.createPolicy("lit-html",{createHTML:o=>o}):void 0,kt="$lit$",y=`lit$${Math.random().toFixed(9).slice(2)}$`,Ct="?"+y,Jt=`<${Ct}>`,v=document,O=()=>v.createComment(""),T=o=>o===null||typeof o!="object"&&typeof o!="function",et=Array.isArray,Yt=o=>et(o)||typeof(o==null?void 0:o[Symbol.iterator])=="function",Z=`[ 	
\f\r]`,P=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,At=/-->/g,xt=/>/g,A=RegExp(`>|${Z}(?:([^\\s"'>=/]+)(${Z}*=${Z}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),vt=/'/g,wt=/"/g,Mt=/^(?:script|style|textarea|title)$/i,st=o=>(t,...e)=>({_$litType$:o,strings:t,values:e}),Pt=st(1),_=st(2),fe=st(3),w=Symbol.for("lit-noChange"),f=Symbol.for("lit-nothing"),Et=new WeakMap,x=v.createTreeWalker(v,129);function Ut(o,t){if(!et(o)||!o.hasOwnProperty("raw"))throw Error("invalid template strings array");return bt!==void 0?bt.createHTML(t):t}var Qt=(o,t)=>{let e=o.length-1,s=[],i,r=t===2?"<svg>":t===3?"<math>":"",n=P;for(let c=0;c<e;c++){let a=o[c],h,d,l=-1,p=0;for(;p<a.length&&(n.lastIndex=p,d=n.exec(a),d!==null);)p=n.lastIndex,n===P?d[1]==="!--"?n=At:d[1]!==void 0?n=xt:d[2]!==void 0?(Mt.test(d[2])&&(i=RegExp("</"+d[2],"g")),n=A):d[3]!==void 0&&(n=A):n===A?d[0]===">"?(n=i!=null?i:P,l=-1):d[1]===void 0?l=-2:(l=n.lastIndex-d[2].length,h=d[1],n=d[3]===void 0?A:d[3]==='"'?wt:vt):n===wt||n===vt?n=A:n===At||n===xt?n=P:(n=A,i=void 0);let u=n===A&&o[c+1].startsWith("/>")?" ":"";r+=n===P?a+Jt:l>=0?(s.push(h),a.slice(0,l)+kt+a.slice(l)+y+u):a+y+(l===-2?c:u)}return[Ut(o,r+(o[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),s]},L=class o{constructor({strings:t,_$litType$:e},s){let i;this.parts=[];let r=0,n=0,c=t.length-1,a=this.parts,[h,d]=Qt(t,e);if(this.el=o.createElement(h,s),x.currentNode=this.el.content,e===2||e===3){let l=this.el.content.firstChild;l.replaceWith(...l.childNodes)}for(;(i=x.nextNode())!==null&&a.length<c;){if(i.nodeType===1){if(i.hasAttributes())for(let l of i.getAttributeNames())if(l.endsWith(kt)){let p=d[n++],u=i.getAttribute(l).split(y),m=/([.?@])?(.*)/.exec(p);a.push({type:1,index:r,name:m[2],strings:u,ctor:m[1]==="."?Y:m[1]==="?"?Q:m[1]==="@"?X:k}),i.removeAttribute(l)}else l.startsWith(y)&&(a.push({type:6,index:r}),i.removeAttribute(l));if(Mt.test(i.tagName)){let l=i.textContent.split(y),p=l.length-1;if(p>0){i.textContent=j?j.emptyScript:"";for(let u=0;u<p;u++)i.append(l[u],O()),x.nextNode(),a.push({type:2,index:++r});i.append(l[p],O())}}}else if(i.nodeType===8)if(i.data===Ct)a.push({type:2,index:r});else{let l=-1;for(;(l=i.data.indexOf(y,l+1))!==-1;)a.push({type:7,index:r}),l+=y.length-1}r++}}static createElement(t,e){let s=v.createElement("template");return s.innerHTML=t,s}};function S(o,t,e=o,s){var n,c,a;if(t===w)return t;let i=s!==void 0?(n=e._$Co)==null?void 0:n[s]:e._$Cl,r=T(t)?void 0:t._$litDirective$;return(i==null?void 0:i.constructor)!==r&&((c=i==null?void 0:i._$AO)==null||c.call(i,!1),r===void 0?i=void 0:(i=new r(o),i._$AT(o,e,s)),s!==void 0?((a=e._$Co)!=null?a:e._$Co=[])[s]=i:e._$Cl=i),i!==void 0&&(t=S(o,i._$AS(o,t.values),i,s)),t}var J=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){var h;let{el:{content:e},parts:s}=this._$AD,i=((h=t==null?void 0:t.creationScope)!=null?h:v).importNode(e,!0);x.currentNode=i;let r=x.nextNode(),n=0,c=0,a=s[0];for(;a!==void 0;){if(n===a.index){let d;a.type===2?d=new N(r,r.nextSibling,this,t):a.type===1?d=new a.ctor(r,a.name,a.strings,this,t):a.type===6&&(d=new tt(r,this,t)),this._$AV.push(d),a=s[++c]}n!==(a==null?void 0:a.index)&&(r=x.nextNode(),n++)}return x.currentNode=v,i}p(t){let e=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(t,s,e),e+=s.strings.length-2):s._$AI(t[e])),e++}},N=class o{get _$AU(){var t,e;return(e=(t=this._$AM)==null?void 0:t._$AU)!=null?e:this._$Cv}constructor(t,e,s,i){var r;this.type=2,this._$AH=f,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=s,this.options=i,this._$Cv=(r=i==null?void 0:i.isConnected)!=null?r:!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&(t==null?void 0:t.nodeType)===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=S(this,t,e),T(t)?t===f||t==null||t===""?(this._$AH!==f&&this._$AR(),this._$AH=f):t!==this._$AH&&t!==w&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Yt(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==f&&T(this._$AH)?this._$AA.nextSibling.data=t:this.T(v.createTextNode(t)),this._$AH=t}$(t){var r;let{values:e,_$litType$:s}=t,i=typeof s=="number"?this._$AC(t):(s.el===void 0&&(s.el=L.createElement(Ut(s.h,s.h[0]),this.options)),s);if(((r=this._$AH)==null?void 0:r._$AD)===i)this._$AH.p(e);else{let n=new J(i,this),c=n.u(this.options);n.p(e),this.T(c),this._$AH=n}}_$AC(t){let e=Et.get(t.strings);return e===void 0&&Et.set(t.strings,e=new L(t)),e}k(t){et(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,s,i=0;for(let r of t)i===e.length?e.push(s=new o(this.O(O()),this.O(O()),this,this.options)):s=e[i],s._$AI(r),i++;i<e.length&&(this._$AR(s&&s._$AB.nextSibling,i),e.length=i)}_$AR(t=this._$AA.nextSibling,e){var s;for((s=this._$AP)==null?void 0:s.call(this,!1,!0,e);t!==this._$AB;){let i=yt(t).nextSibling;yt(t).remove(),t=i}}setConnected(t){var e;this._$AM===void 0&&(this._$Cv=t,(e=this._$AP)==null||e.call(this,t))}},k=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,s,i,r){this.type=1,this._$AH=f,this._$AN=void 0,this.element=t,this.name=e,this._$AM=i,this.options=r,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=f}_$AI(t,e=this,s,i){let r=this.strings,n=!1;if(r===void 0)t=S(this,t,e,0),n=!T(t)||t!==this._$AH&&t!==w,n&&(this._$AH=t);else{let c=t,a,h;for(t=r[0],a=0;a<r.length-1;a++)h=S(this,c[s+a],e,a),h===w&&(h=this._$AH[a]),n||(n=!T(h)||h!==this._$AH[a]),h===f?t=f:t!==f&&(t+=(h!=null?h:"")+r[a+1]),this._$AH[a]=h}n&&!i&&this.j(t)}j(t){t===f?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t!=null?t:"")}},Y=class extends k{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===f?void 0:t}},Q=class extends k{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==f)}},X=class extends k{constructor(t,e,s,i,r){super(t,e,s,i,r),this.type=5}_$AI(t,e=this){var n;if((t=(n=S(this,t,e,0))!=null?n:f)===w)return;let s=this._$AH,i=t===f&&s!==f||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,r=t!==f&&(s===f||i);i&&this.element.removeEventListener(this.name,this,s),r&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){var e,s;typeof this._$AH=="function"?this._$AH.call((s=(e=this.options)==null?void 0:e.host)!=null?s:this.element,t):this._$AH.handleEvent(t)}},tt=class{constructor(t,e,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){S(this,t)}};var K=U.litHtmlPolyfillSupport,St;K==null||K(L,N),((St=U.litHtmlVersions)!=null?St:U.litHtmlVersions=[]).push("3.3.3");var Ot=(o,t,e)=>{var r,n;let s=(r=e==null?void 0:e.renderBefore)!=null?r:t,i=s._$litPart$;if(i===void 0){let c=(n=e==null?void 0:e.renderBefore)!=null?n:null;s._$litPart$=i=new N(t.insertBefore(O(),c),c,void 0,e!=null?e:{})}return i._$AI(o),i};var E=globalThis,b=class extends ${constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){var e,s;let t=super.createRenderRoot();return(s=(e=this.renderOptions).renderBefore)!=null||(e.renderBefore=t.firstChild),t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Ot(e,this.renderRoot,this.renderOptions)}connectedCallback(){var t;super.connectedCallback(),(t=this._$Do)==null||t.setConnected(!0)}disconnectedCallback(){var t;super.disconnectedCallback(),(t=this._$Do)==null||t.setConnected(!1)}render(){return w}},Tt;b._$litElement$=!0,b.finalized=!0,(Tt=E.litElementHydrateSupport)==null||Tt.call(E,{LitElement:b});var it=E.litElementPolyfillSupport;it==null||it({LitElement:b});var Lt;((Lt=E.litElementVersions)!=null?Lt:E.litElementVersions=[]).push("4.2.2");var Xt=((new Error().stack||"").match(/\/(\d+\.\d+\.\d+)\//)||[])[1]||"dev";console.info(`hubbubb-map ${Xt}`);var Nt={title:"The Landes House",rooms:[{area:"living_room",x:60,y:60,w:380,h:250},{area:"kitchen",x:440,y:60,w:260,h:250},{area:"office",x:60,y:310,w:250,h:190},{area:"bedroom",x:310,y:310,w:390,h:190},{area:"outside",label:"The Grounds",x:60,y:520,w:640,h:140},{area:"heather_s_house",x:760,y:60,w:200,h:250}],lights:{},sensors:{"binary_sensor.hue_outdoor_motion_sensor_1_motion":"outside"},camera:{entity:"camera.jarvis_camera",area:"living_room"},hide:[]},te=["motion","occupancy","presence"],ee=90*1e3,Rt=60*1e3,se=(o,t)=>{let e=o.entities&&o.entities[t];return e&&(e.area_id||(o.devices&&o.devices[e.device_id]||{}).area_id)||null},ie=(o,t)=>o.startsWith("light.")&&!/_segment_\d/.test(o)&&!Array.isArray(t.attributes.entity_id)&&!t.attributes.is_hue_group,oe=(o,t)=>{if(!o)return[];let e=Math.ceil(Math.sqrt(o*t.w/t.h)),s=Math.ceil(o/e),i=[];for(let r=0;r<o;r++){let n=r%e,c=Math.floor(r/e);i.push([t.x+t.w*(n+.5)/e,t.y+34+(t.h-44)*(c+.5)/s])}return i},ne=o=>{let t=0;for(let e of o)t=t*31+e.charCodeAt(0)>>>0;return()=>(t=t*1664525+1013904223>>>0)/4294967296},re=(o,t,e,s)=>{let i=ne(o),r=()=>[t.x+30+i()*(t.w-60),t.y+40+i()*(t.h-60)],n=e?[e,s]:[r(),r(),r()],c=[],a=!0;for(let h=0;h<n.length-1;h++){let[d,l]=n[h],[p,u]=n[h+1],m=Math.hypot(p-d,u-l),R=Math.max(2,Math.floor(m/22)),z=Math.atan2(u-l,p-d);for(let B=0;B<R;B++){let nt=B/R,rt=a?-5:5;c.push([d+(p-d)*nt-Math.sin(z)*rt,l+(u-l)*nt+Math.cos(z)*rt,z*180/Math.PI+90,a]),a=!a}}return c},ae=(o,t,e,s={})=>{let i=new Set(t.hide||[]),r=t.rooms.map(l=>ct(H({},l),{label:l.label||(o.areas&&o.areas[l.area]||{}).name||l.area,lights:[],active:!1,since:0,names:[],pets:[]})),n=Object.fromEntries(r.map(l=>[l.area,l])),c=t.camera&&t.camera.area;for(let[l,p]of Object.entries(o.states)){if(i.has(l))continue;let u=n[(t.sensors||{})[l]||se(o,l)];if(u){if(ie(l,p))u.lights.push({eid:l,on:p.state==="on",dead:p.state==="unavailable",name:p.attributes.friendly_name||l});else if(l.startsWith("binary_sensor.")&&te.includes(p.attributes.device_class)){let m=Date.parse(p.last_changed)||0;(p.state==="on"||e-m<ee)&&(u.active=!0,u.since=Math.max(u.since,p.state==="on"?m:0),p.state!=="on"&&(u.fading=!0))}}}let a=t.camera&&o.states[t.camera.entity];if(a&&n[c]){let l=n[c];l.names=a.attributes.people||[],l.pets=a.attributes.animals||[],(l.names.length||l.pets.length)&&Object.assign(l,{active:!0,fading:!1})}for(let l of r){let p=l.lights.filter(m=>(t.lights||{})[m.eid]),u=l.lights.filter(m=>!(t.lights||{})[m.eid]);p.forEach(m=>m.at=t.lights[m.eid]),oe(u.length,l).forEach((m,R)=>u[R].at=m)}let h=r.filter(l=>l.active&&l.since).sort((l,p)=>p.since-l.since),d=[];if(h.length>1&&h[0].since-h[1].since<Rt)d.push([h[1],h[0]]);else if(s.last&&h[0]&&s.last.area!==h[0].area&&h[0].since-s.last.since<Rt){let l=n[s.last.area];l&&d.push([l,h[0]])}return h[0]&&(s.last={area:h[0].area,since:h[0].since}),{rooms:r,trails:d}},Ht=o=>[o.x+o.w/2,o.y+o.h/2+10],le=()=>{if(document.getElementById("hubbubb-map-font"))return;let o=document.createElement("link");o.id="hubbubb-map-font",o.rel="stylesheet",o.href="https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&family=IM+Fell+English+SC&display=swap",document.head.appendChild(o)},ot=class extends b{static get properties(){return{hass:{attribute:!1},narrow:{type:Boolean},_layout:{state:!0},_open:{state:!0},_tick:{state:!0}}}constructor(){super(),this._layout=Nt,this._open=!0,this._tick=0,this._memory={},this._walks=new Map}connectedCallback(){super.connectedCallback(),le(),fetch("/local/hubbubb-map.json",{cache:"no-store"}).then(t=>t.ok?t.json():null).then(t=>t&&(this._layout=H(H({},Nt),t))).catch(()=>{}),this._timer=setInterval(()=>this._tick+=1,5e3)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._timer)}_walk(t,...e){return this._walks.has(t)||this._walks.set(t,re(t,...e)),this._walks.get(t)}_toggle(t){t.dead||this.hass.callService("light",t.on?"turn_off":"turn_on",{entity_id:t.eid})}_prints(t,e,s){let i=t.length;return t.map(([r,n,c,a],h)=>_`
      <g class="print ${e}" style="animation-delay:${(h*2.4/i).toFixed(2)}s"
         transform="translate(${r.toFixed(1)} ${n.toFixed(1)}) rotate(${c.toFixed(0)}) scale(${a?-1:1} 1)">
        ${s?_`<circle r="2.6"/><circle cx="-3" cy="-4" r="1.2"/><circle cx="0" cy="-5" r="1.2"/><circle cx="3" cy="-4" r="1.2"/>`:_`<path d="M-2.6 1 C-3.6 -4 -2 -8 0.4 -8 C2.6 -8 3 -4 2 1 Z"/><ellipse cx="0" cy="5" rx="2.2" ry="2.6"/>`}
      </g>`)}_banner(t,e,s){let i=s.length*7.2+22;return _`<g class="banner" transform="translate(${t} ${e})">
      <path d="M${-i/2-8} -9 L${-i/2} 0 L${-i/2-8} 9 L${i/2+8} 9 L${i/2} 0 L${i/2+8} -9 Z"/>
      <text y="4">${s}</text></g>`}_room(t){let e=[];return t.active&&(t.names.length||t.pets.length?[...t.names.map(i=>[i,!1]),...t.pets.map(i=>[i,!0])]:[["",!1]]).forEach(([i,r],n)=>{let c=this._walk(`${t.area}:${i||"someone"}:${t.since}`,t);e.push(_`<g class="${t.fading?"fading":""}">${this._prints(c,r?"paw":"",r)}
          ${i?this._banner(c[c.length-1][0],c[c.length-1][1]-18-n*22,i):f}</g>`)}),_`
      <g class="room">
        <rect class="floor" x=${t.x} y=${t.y} width=${t.w} height=${t.h} fill="url(#boards)"/>
        <rect class="wall" x=${t.x} y=${t.y} width=${t.w} height=${t.h} pathLength="1"/>
        ${this._banner(t.x+t.w/2,t.y+20,t.label.toUpperCase())}
        ${e}
        ${t.lights.map(s=>this._candle(s))}
      </g>`}_candle(t){let[e,s]=t.at;return _`
      <g class="candle ${t.on?"lit":"out"} ${t.dead?"dead":""}" transform="translate(${e} ${s})"
         role="button" tabindex="0" aria-label="${t.name}, ${t.on?"on":"off"}"
         @click=${()=>this._toggle(t)} @keydown=${i=>(i.key==="Enter"||i.key===" ")&&this._toggle(t)}>
        <title>${t.name}</title>
        <circle class="hit" r="18"/>
        <circle class="glow" cy="-12" r="16"/>
        <rect class="wax" x="-4" y="-6" width="8" height="16" rx="1.5"/>
        <path class="dish" d="M-9 10 Q0 15 9 10"/>
        <line class="wick" x1="0" y1="-6" x2="0" y2="-9"/>
        <path class="flame" d="M0 -22 C4 -16 4 -11 0 -9 C-4 -11 -4 -16 0 -22 Z"/>
        <path class="smoke" d="M0 -10 C-3 -15 3 -19 0 -24 C-3 -29 2 -32 0 -36"/>
      </g>`}render(){if(!this.hass)return f;let{rooms:t,trails:e}=ae(this.hass,this._layout,Date.now(),this._memory);return Pt`
      <div class="top">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <button class="oath" @click=${()=>this._open=!this._open}>
          ${this._open?"Mischief managed":"I solemnly swear that I am up to no good"}
        </button>
      </div>
      <div class="sheet">
        <svg class="map ${this._open?"open":"closed"}" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid meet">
          <defs>
            <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="4"/>
              <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.32  0 0 0 0 0.16  0 0 0 0.22 0"/>
              <feComposite in2="SourceGraphic" operator="in"/></filter>
            <filter id="ink"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="7"/>
              <feDisplacementMap in="SourceGraphic" scale="3"/></filter>
            <pattern id="boards" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(90)">
              <line x1="0" y1="0" x2="0" y2="22" class="grain"/></pattern>
            <radialGradient id="flame-glow"><stop offset="0" stop-color="#ffcf5a" stop-opacity=".7"/><stop offset="1" stop-color="#ffcf5a" stop-opacity="0"/></radialGradient>
          </defs>
          <rect width="1000" height="700" class="parchment"/>
          <rect width="1000" height="700" filter="url(#paper)" fill="#000"/>
          <g class="ink" filter="url(#ink)">
            ${t.map(s=>this._room(s))}
            ${e.map(([s,i])=>_`<g>${this._prints(this._walk(`${s.area}>${i.area}:${i.since}`,i,Ht(s),Ht(i)),"trail")}</g>`)}
            <g class="cartouche" transform="translate(860 470)">
              <text class="sc" y="-70">Messrs Moony, Wormtail,</text>
              <text class="sc" y="-50">Padfoot & Jarvis</text>
              <text class="it" y="-26">are proud to present</text>
              <text class="title" y="8">${this._layout.title}</text>
              <g class="compass" transform="translate(0 110)">
                <circle r="38"/><path d="M0 -50 L8 0 L0 50 L-8 0 Z M-50 0 L0 -8 L50 0 L0 8 Z"/>
                <text y="-56">N</text></g>
            </g>
          </g>
        </svg>
      </div>`}static get styles(){return W`
      :host { display: flex; flex-direction: column; height: 100%; background: #2b2118; color: #3b2a1a;
        font-family: "IM Fell English", Georgia, serif; }
      .top { display: flex; align-items: center; gap: 8px; padding: 4px 12px; color: #e8d9b5; }
      .oath { margin-left: auto; font: italic 16px "IM Fell English", Georgia, serif; color: #f1e3c0;
        background: none; border: 1px solid #7a6040; border-radius: 4px; padding: 6px 14px; cursor: pointer; }
      .sheet { flex: 1; min-height: 0; display: flex; padding: 0 12px 12px; }
      .map { width: 100%; height: 100%; border-radius: 6px; box-shadow: 0 6px 30px #000a; }
      .parchment { fill: #e9d8af; }
      .grain { stroke: #6b4a2a; stroke-width: 0.5; opacity: 0.25; }
      .floor { opacity: 0.9; }
      .wall { fill: none; stroke: #3b2a1a; stroke-width: 3.5; stroke-linejoin: round;
        stroke-dasharray: 1; stroke-dashoffset: 0; transition: stroke-dashoffset 2.4s ease-in-out; }
      .closed .wall { stroke-dashoffset: 1; }
      .ink > g { transition: opacity 1.4s ease 0.6s; }
      .closed .ink > g:not(.room), .closed .floor, .closed .banner, .closed .candle, .closed .print { opacity: 0; }
      .closed .ink > g { transition-delay: 0s; }
      .floor, .banner, .candle { transition: opacity 1.2s ease 1.2s; }
      .banner path { fill: #efe0bb; stroke: #3b2a1a; stroke-width: 1.2; }
      .banner text, .cartouche text, .compass text { text-anchor: middle; fill: #3b2a1a; font-size: 12px; letter-spacing: 1px; }
      .cartouche .sc { font-family: "IM Fell English SC", Georgia, serif; font-size: 15px; }
      .cartouche .it { font-style: italic; font-size: 14px; }
      .cartouche .title { font-family: "IM Fell English SC", Georgia, serif; font-size: 24px; }
      .compass circle { fill: none; stroke: #3b2a1a; }
      .compass path { fill: #3b2a1a55; stroke: #3b2a1a; }
      .print { fill: #2a1d10; opacity: 0; animation: step 2.4s linear infinite; }
      .print.trail { fill: #5a2a10; }
      .fading .print { animation-duration: 3.6s; fill: #2a1d1088; }
      @keyframes step { 0% { opacity: 0; } 8% { opacity: 0.9; } 55% { opacity: 0.5; } 100% { opacity: 0; } }
      .candle { cursor: pointer; outline: none; }
      .candle .hit { fill: transparent; }
      .candle:focus-visible .hit { stroke: #3b2a1a; stroke-dasharray: 2 3; }
      .candle .wax { fill: #f6ecd2; stroke: #3b2a1a; stroke-width: 1.2; }
      .candle .dish, .candle .wick { fill: none; stroke: #3b2a1a; stroke-width: 1.4; }
      .candle .glow { fill: url(#flame-glow); transition: opacity 0.4s; }
      .candle .flame { fill: #f0a030; stroke: #8a3a10; stroke-width: 0.8; transform-origin: 0 -9px;
        animation: flicker 1.6s ease-in-out infinite alternate; transition: transform 0.35s ease-in, opacity 0.35s; }
      .candle .smoke { fill: none; stroke: #6b5a48; stroke-width: 1.2; opacity: 0; stroke-dasharray: 40; stroke-dashoffset: 40; }
      .candle.out .flame { transform: scale(0.1, 0.2) skewX(25deg); opacity: 0; animation: none; }
      .candle.out .glow { opacity: 0; }
      .candle.out .smoke { animation: smoke 1.6s ease-out 1; }
      .candle.dead { cursor: default; opacity: 0.35; }
      @keyframes flicker { from { transform: scale(1, 1) rotate(-3deg); } to { transform: scale(0.9, 1.1) rotate(3deg); } }
      @keyframes smoke { 0% { opacity: 0.8; stroke-dashoffset: 40; } 100% { opacity: 0; stroke-dashoffset: 0; transform: translateY(-8px); } }
      @media (prefers-reduced-motion: reduce) {
        .print { animation: none; opacity: 0.7; }
        .candle .flame { animation: none; }
        .wall { transition: none; }
      }
    `}};customElements.get("hubbubb-map")||customElements.define("hubbubb-map",ot);export{Nt as LAYOUT,se as areaOf,ae as buildScene,ie as isCandle,oe as spread,re as walk};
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
