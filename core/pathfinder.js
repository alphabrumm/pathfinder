/* pathfinder – Lernpfade bauen, im Browser, ohne Server.
 *
 * Ein Lernpfad ist ein Dokument (JSON) aus Stationen mit Bausteinen. Daraus entsteht die Seite –
 * im Bearbeiten-Modus mit Werkzeugen, in der Vorschau genau so, wie sie Schüler sehen.
 * Gespeichert wird lokal im Browser (localStorage).
 *
 * Der Kern kennt keine App. Apps wie FlowPad, JPad oder QPad stecken eigene Bausteine als
 * Erweiterung dazu:  startPathFinder({ plugins: [flowpadPlugin], host: { … } })
 *
 * Eine Erweiterung ist ein Objekt
 *   { id, name, blocks: { typ: Baustein }, fields: { feldtyp: Feld }, migrate(block), css }
 * Ein Baustein: { n: Name, ic: Symbol, g: Gruppe, h: Hinweis, make(): Startwerte, alias?: gespeicherter Typ,
 *   render(b, ctx) → HTML, form: [Felder für ⚙], check?(b) → zählt als Aufgabe, run?(aktion, b, ctx), label?(b) }
 * Ein Feld (für ⚙): { html(f, wert, b, ctx), input?(ziel, b, neuZeichnen), click?(dataset, b, neuZeichnen) }
 * host (Verbindung zur App, alles optional): u. a. adopt(html, titel) → „In dieses Projekt übernehmen“,
 *   exportProject(html, titel) → Export „Als App-Projekt exportieren“ (Projektdatei mit Lernpfad und Code), exportProjectHelp
 */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Tags entfernen, ohne das HTML auszuführen: <template> ist „tot“ (lädt keine Bilder, startet keine Skripte) – ein loses <div> würde z. B. <img onerror> ausführen
const plain = h => { const d = document.createElement('template'); d.innerHTML = h || ''; return d.content.textContent; };

/* ---------- Anzeige-Filter für Dokument-HTML ----------
 * Lernpfade kommen auch von anderen (geteilt, importiert, vom Server): Ihr HTML wird nie ungefiltert in die Seite gesetzt.
 * DOMPurify steckt direkt in dieser Datei, weil pathfinder.js als Ganzes in exportierte Lernpfade eingebettet wird (keine festen Importe). */
/*! @license DOMPurify 3.5.1 | (c) Cure53 and other contributors | Released under the Apache license 2.0 and Mozilla Public License 2.0 | github.com/cure53/DOMPurify/blob/3.5.1/LICENSE */
const DOMPurify = (() => { const module = { exports: {} }, exports = module.exports; (function(e,t){typeof exports==`object`&&typeof module<`u`?module.exports=t():typeof define==`function`&&define.amd?define([],t):(e=typeof globalThis<`u`?globalThis:e||self,e.DOMPurify=t())})(this,function(){"use strict";function e(e,t){this.v=e,this.k=t}function t(e,t){(t==null||t>e.length)&&(t=e.length);for(var n=0,r=Array(t);n<t;n++)r[n]=e[n];return r}function n(e,t){var n=e==null?null:typeof Symbol<`u`&&e[Symbol.iterator]||e[`@@iterator`];if(Array.isArray(e)&&(n==null||n===(typeof Symbol<`u`&&[][Symbol.iterator])||n===[][`@@iterator`]))return e;if(n!=null){var r,i,a,o,s=[],c=!0,l=!1;try{if(a=(n=n.call(e)).next,t===0){if(Object(n)!==n)return;c=!1}else for(;!(c=(r=a.call(n)).done)&&(s.push(r.value),s.length!==t);c=!0);}catch(e){l=!0,i=e}finally{try{if(!c&&n.return!=null&&(o=n.return(),Object(o)!==o))return}finally{if(l)throw i}}return s}}function r(){throw TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}
/*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */
function i(e,t){return n(e,t)||a(e,t)||r()}function a(e,n){if(e){if(typeof e==`string`)return t(e,n);var r={}.toString.call(e).slice(8,-1);return r===`Object`&&e.constructor&&(r=e.constructor.name),r===`Map`||r===`Set`?Array.from(e):r===`Arguments`||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(r)?t(e,n):void 0}}function o(t){var n,r;function i(n,r){try{var o=t[n](r),s=o.value,c=s instanceof e;Promise.resolve(c?s.v:s).then(function(e){if(c){var r=n===`return`&&s.k?n:`next`;if(!s.k||e.done)return i(r,e);e=t[r](e).value}a(!!o.done,e)},function(e){i(`throw`,e)})}catch(e){a(2,e)}}function a(e,t){e===2?n.reject(t):n.resolve({value:t,done:e}),(n=n.next)?i(n.key,n.arg):r=null}this._invoke=function(e,t){return new Promise(function(a,o){var s={key:e,arg:t,resolve:a,reject:o,next:null};r?r=r.next=s:(n=r=s,i(e,t))})},typeof t.return!=`function`&&(this.return=void 0)}o.prototype[typeof Symbol==`function`&&Symbol.asyncIterator||`@@asyncIterator`]=function(){return this},o.prototype.next=function(e){return this._invoke(`next`,e)},o.prototype.throw=function(e){return this._invoke(`throw`,e)},o.prototype.return=function(e){return this._invoke(`return`,e)};let s=Object.entries,c=Object.keys,l=Object.setPrototypeOf,u=Object.isFrozen,d=Object.getPrototypeOf,f=Object.getOwnPropertyDescriptor,p=Object.freeze,m=Object.seal,h=Object.create,g=typeof Reflect<`u`&&Reflect,_=g.apply,ee=g.construct;p||(p=function(e){return e}),m||(m=function(e){return e}),_||(_=function(e,t){var n=[...arguments].slice(2);return e.apply(t,n)}),ee||(ee=function(e){return new e(...[...arguments].slice(1))});let v=D(Array.prototype.forEach),te=D(Array.prototype.lastIndexOf),ne=D(Array.prototype.pop),re=D(Array.prototype.push),ie=D(Array.prototype.slice),ae=D(Array.prototype.splice),y=Array.isArray,oe=O(Set),se=D(Set.prototype.add),ce=D(Set.prototype.has),le=D(Set.prototype.delete),ue=O(Map),de=D(Map.prototype.get),fe=D(Map.prototype.set),b=D(String.prototype.toLowerCase),pe=D(String.prototype.toString),me=D(String.prototype.match),he=D(String.prototype.replace),ge=D(String.prototype.indexOf),_e=D(String.prototype.trim),ve=D(Number.prototype.toString),ye=D(Boolean.prototype.toString),x=typeof BigInt>`u`?null:D(BigInt.prototype.toString),S=typeof Symbol>`u`?null:D(Symbol.prototype.toString),C=D(Object.prototype.hasOwnProperty),w=D(Object.prototype.toString),be=RegExp.prototype.test,T=function(e,t){return e instanceof RegExp&&(e.lastIndex=0),_(be,e,[t])},E=O(TypeError);function D(e){return function(t){var n=[...arguments].slice(1);return _(e,t,n)}}function O(e){return function(){return ee(e,[...arguments])}}function k(e,t){let n=arguments.length>2&&arguments[2]!==void 0?arguments[2]:b;if(l&&l(e,null),!y(t))return e;let r=t.length;for(;r--;){let i=t[r];if(typeof i==`string`){let e=n(i);e!==i&&(u(t)||(t[r]=e),i=e)}e[i]=!0}return e}function xe(e){for(let t=0;t<e.length;t++)C(e,t)||(e[t]=null);return e}function Se(e){let t=h(null);for(let r of s(e)){var n=i(r,2);let a=n[0],o=n[1];C(e,a)&&(t[a]=y(o)?xe(o):o&&typeof o==`object`&&o.constructor===Object?Se(o):o)}return t}function Ce(e){let t=h(null),n=c(e),r=n.length;for(;r--;)t[n[r]]=e[n[r]];return t}function we(e){switch(typeof e){case`string`:return e;case`number`:return ve(e);case`boolean`:return ye(e);case`bigint`:return x?x(e):`0`;case`symbol`:return S?S(e):`Symbol()`;case`undefined`:return w(e);case`function`:case`object`:{if(e===null)return w(e);let t=e,n=A(t,`toString`);if(typeof n==`function`){let e=n(t);return typeof e==`string`?e:w(e)}return w(e)}default:return w(e)}}function A(e,t){for(;e!==null;){let n=f(e,t);if(n){if(n.get)return D(n.get);if(typeof n.value==`function`)return D(n.value)}e=d(e)}function n(){return null}return n}function Te(e,t){for(;e!==null;){let n=f(e,t);if(n)return n.get?D(n.get):null;e=d(e)}return null}function Ee(e){if(!e)return!1;try{return T(e,``),!0}catch(e){return!1}}let De=p(/* @__PURE__ */ `a.abbr.acronym.address.area.article.aside.audio.b.bdi.bdo.big.blink.blockquote.body.br.button.canvas.caption.center.cite.code.col.colgroup.content.data.datalist.dd.decorator.del.details.dfn.dialog.dir.div.dl.dt.element.em.fieldset.figcaption.figure.font.footer.form.h1.h2.h3.h4.h5.h6.head.header.hgroup.hr.html.i.img.input.ins.kbd.label.legend.li.main.map.mark.marquee.menu.menuitem.meter.nav.nobr.ol.optgroup.option.output.p.picture.pre.progress.q.rp.rt.ruby.s.samp.search.section.select.shadow.slot.small.source.spacer.span.strike.strong.style.sub.summary.sup.table.tbody.td.template.textarea.tfoot.th.thead.time.tr.track.tt.u.ul.var.video.wbr`.split(`.`)),Oe=p(/* @__PURE__ */ `svg.a.altglyph.altglyphdef.altglyphitem.animatecolor.animatemotion.animatetransform.circle.clippath.defs.desc.ellipse.filter.font.g.glyph.glyphref.hkern.image.line.lineargradient.marker.mask.metadata.mpath.path.pattern.polygon.polyline.radialgradient.rect.stop.style.switch.symbol.text.textpath.title.tref.tspan.view.vkern`.split(`.`)),ke=p([`feBlend`,`feColorMatrix`,`feComponentTransfer`,`feComposite`,`feConvolveMatrix`,`feDiffuseLighting`,`feDisplacementMap`,`feDistantLight`,`feDropShadow`,`feFlood`,`feFuncA`,`feFuncB`,`feFuncG`,`feFuncR`,`feGaussianBlur`,`feImage`,`feMerge`,`feMergeNode`,`feMorphology`,`feOffset`,`fePointLight`,`feSpecularLighting`,`feSpotLight`,`feTile`,`feTurbulence`]),Ae=p([`animate`,`color-profile`,`cursor`,`discard`,`font-face`,`font-face-format`,`font-face-name`,`font-face-src`,`font-face-uri`,`foreignobject`,`hatch`,`hatchpath`,`mesh`,`meshgradient`,`meshpatch`,`meshrow`,`missing-glyph`,`script`,`set`,`solidcolor`,`unknown`,`use`]),je=p(/* @__PURE__ */ `math.menclose.merror.mfenced.mfrac.mglyph.mi.mlabeledtr.mmultiscripts.mn.mo.mover.mpadded.mphantom.mroot.mrow.ms.mspace.msqrt.mstyle.msub.msup.msubsup.mtable.mtd.mtext.mtr.munder.munderover.mprescripts`.split(`.`)),Me=p([`maction`,`maligngroup`,`malignmark`,`mlongdiv`,`mscarries`,`mscarry`,`msgroup`,`mstack`,`msline`,`msrow`,`semantics`,`annotation`,`annotation-xml`,`mprescripts`,`none`]),Ne=p([`#text`]),Pe=p(/* @__PURE__ */ `accept.action.align.alt.autocapitalize.autocomplete.autopictureinpicture.autoplay.background.bgcolor.border.capture.cellpadding.cellspacing.checked.cite.class.clear.color.cols.colspan.command.commandfor.controls.controlslist.coords.crossorigin.datetime.decoding.default.dir.disabled.disablepictureinpicture.disableremoteplayback.download.draggable.enctype.enterkeyhint.exportparts.face.for.headers.height.hidden.high.href.hreflang.id.inert.inputmode.integrity.ismap.kind.label.lang.list.loading.loop.low.max.maxlength.media.method.min.minlength.multiple.muted.name.nonce.noshade.novalidate.nowrap.open.optimum.part.pattern.placeholder.playsinline.popover.popovertarget.popovertargetaction.poster.preload.pubdate.radiogroup.readonly.rel.required.rev.reversed.role.rows.rowspan.spellcheck.scope.selected.shape.size.sizes.slot.span.srclang.start.src.srcset.step.style.summary.tabindex.title.translate.type.usemap.valign.value.width.wrap.xmlns`.split(`.`)),Fe=p(/* @__PURE__ */ `accent-height.accumulate.additive.alignment-baseline.amplitude.ascent.attributename.attributetype.azimuth.basefrequency.baseline-shift.begin.bias.by.class.clip.clippathunits.clip-path.clip-rule.color.color-interpolation.color-interpolation-filters.color-profile.color-rendering.cx.cy.d.dx.dy.diffuseconstant.direction.display.divisor.dominant-baseline.dur.edgemode.elevation.end.exponent.fill.fill-opacity.fill-rule.filter.filterunits.flood-color.flood-opacity.font-family.font-size.font-size-adjust.font-stretch.font-style.font-variant.font-weight.fx.fy.g1.g2.glyph-name.glyphref.gradientunits.gradienttransform.height.href.id.image-rendering.in.in2.intercept.k.k1.k2.k3.k4.kerning.keypoints.keysplines.keytimes.lang.lengthadjust.letter-spacing.kernelmatrix.kernelunitlength.lighting-color.local.marker-end.marker-mid.marker-start.markerheight.markerunits.markerwidth.maskcontentunits.maskunits.max.mask.mask-type.media.method.mode.min.name.numoctaves.offset.operator.opacity.order.orient.orientation.origin.overflow.paint-order.path.pathlength.patterncontentunits.patterntransform.patternunits.pointer-events.points.preservealpha.preserveaspectratio.primitiveunits.r.rx.ry.radius.refx.refy.repeatcount.repeatdur.restart.result.rotate.scale.seed.shape-rendering.slope.specularconstant.specularexponent.spreadmethod.startoffset.stddeviation.stitchtiles.stop-color.stop-opacity.stroke-dasharray.stroke-dashoffset.stroke-linecap.stroke-linejoin.stroke-miterlimit.stroke-opacity.stroke.stroke-width.style.surfacescale.systemlanguage.tabindex.tablevalues.targetx.targety.transform.transform-origin.text-anchor.text-decoration.text-orientation.text-rendering.textlength.type.u1.u2.unicode.values.vector-effect.viewbox.visibility.version.vert-adv-y.vert-origin-x.vert-origin-y.width.word-spacing.wrap.writing-mode.xchannelselector.ychannelselector.x.x1.x2.xmlns.y.y1.y2.z.zoomandpan`.split(`.`)),Ie=p(/* @__PURE__ */ `accent.accentunder.align.bevelled.close.columnalign.columnlines.columnspacing.columnspan.denomalign.depth.dir.display.displaystyle.encoding.fence.frame.height.href.id.largeop.length.linethickness.lquote.lspace.mathbackground.mathcolor.mathsize.mathvariant.maxsize.minsize.movablelimits.notation.numalign.open.rowalign.rowlines.rowspacing.rowspan.rspace.rquote.scriptlevel.scriptminsize.scriptsizemultiplier.selection.separator.separators.stretchy.subscriptshift.supscriptshift.symmetric.voffset.width.xmlns`.split(`.`)),Le=p([`xlink:href`,`xml:id`,`xlink:title`,`xml:space`,`xmlns:xlink`]),Re=m(/{{[\w\W]*|^[\w\W]*}}/g),ze=m(/<%[\w\W]*|^[\w\W]*%>/g),Be=m(/\${[\w\W]*/g),Ve=m(/{{|}}|\${|<%|%>/),He=m(/[^\t\n\f\r ]/),Ue=m(/\u0000/g),We=m(/^data-[\-\w.\u00B7-\uFFFF]+$/),Ge=m(/^aria-[\-\w]+$/),Ke=m(/^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|matrix):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i),qe=m(/^(?:\w+script|data):/i),Je=m(/[\u0000-\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]/g),Ye=m(/^html$/i),Xe=m(/^[a-z][.\w]*(-[.\w]+)+$/i),Ze=m(/<[/\w!]/g),Qe=m(/<[/\w]/g),$e=m(/<[/\w]|^-?>|--!?>|<!-$/g),et=m(/<\/no(script|embed|frames)/i),tt=m(/\/>/i),nt=m(/((--!?|])>)|<\/(style|script|title|xmp|textarea|noscript|iframe|noembed|noframes)/i),rt=m(/^[\r\n\t ]+/),j={element:1,text:3,processingInstruction:7,comment:8,document:9,documentFragment:11},it=p(k({},[`style`,`script`,`xmp`,`iframe`,`noembed`,`noframes`,`plaintext`,`noscript`])),at=p(k({},[`textarea`,`title`])),ot=p(k({},[`area`,`base`,`basefont`,`bgsound`,`br`,`col`,`embed`,`frame`,`hr`,`img`,`input`,`keygen`,`link`,`meta`,`param`,`source`,`track`,`wbr`])),st=function(){return typeof window>`u`?null:window},ct=function(e,t){if(typeof e!=`object`||typeof e.createPolicy!=`function`)return null;let n=null,r=`data-tt-policy-suffix`;t&&t.hasAttribute(r)&&(n=t.getAttribute(r));let i=`dompurify`+(n?`#`+n:``);try{return e.createPolicy(i,{createHTML(e){return e},createScriptURL(e){return e}})}catch(e){return console.warn(`TrustedTypes policy `+i+` could not be created.`),null}},lt=function(){return{afterSanitizeAttributes:[],afterSanitizeElements:[],afterSanitizeShadowDOM:[],beforeSanitizeAttributes:[],beforeSanitizeElements:[],beforeSanitizeShadowDOM:[],uponSanitizeAttribute:[],uponSanitizeElement:[],uponSanitizeShadowNode:[]}},M=function(e,t,n,r){return C(e,t)&&y(e[t])?k(r.base?Ce(r.base):{},e[t],r.transform):n},ut=function(e,t,n){let r=C(e,t)?e[t]:void 0;return r&&typeof r==`object`?Se(r):n};function dt(){let e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:st(),t=e=>dt(e);if(t.version=`3.5.1`,t.removed=[],!e||!e.document||e.document.nodeType!==j.document||!e.Element)return t.isSupported=!1,t;let n=e.document,r=n,i=r.currentScript,a=e.HTMLTemplateElement,o=e.Node,c=e.Element,l=e.NodeFilter,u=e.DOMParser,d=e.MutationObserver,f=e.trustedTypes,g=c.prototype,_=A(g,`remove`),ee=A(g,`removeChild`),ve=A(g,`removeAttributeNode`),ye=A(g,`nextSibling`),x=A(g,`childNodes`),S=A(g,`parentNode`),w=A(g,`shadowRoot`),be=A(g,`attributes`),D=o&&o.prototype?A(o.prototype,`nodeType`):null,O=o&&o.prototype?A(o.prototype,`nodeName`):null,xe=o&&o.prototype?A(o.prototype,`ownerDocument`):null,N=function(e){return D?D(e):e.nodeType},P=function(e){return O?O(e):e.nodeName},ft=Te(g,`namespaceURI`),pt=function(e){return ft?ft(e):e.namespaceURI},mt=function(e){return N(e)===j.element?be(e):null};if(typeof a==`function`){let e=n.createElement(`template`);e.content&&e.content.ownerDocument&&(n=e.content.ownerDocument)}let F,I=``,ht,gt=!1,_t=0,vt=function(){if(_t>0)throw E(`A configured TRUSTED_TYPES_POLICY callback (createHTML or createScriptURL) must not call DOMPurify.sanitize, as that causes infinite recursion. Do not pass a policy whose callbacks wrap DOMPurify as TRUSTED_TYPES_POLICY; see the "DOMPurify and Trusted Types" section of the README.`)},yt=function(e){vt(),_t++;try{return F.createHTML(e)}finally{_t--}},bt=function(e){return F&&Zt?yt(e):e},xt=function(e){vt(),_t++;try{return F.createScriptURL(e)}finally{_t--}},St=function(){return gt||(ht=ct(f,i),gt=!0),ht},Ct=n,wt=Ct.implementation,Tt=Ct.createNodeIterator,Et=Ct.createDocumentFragment,Dt=Ct.getElementsByTagName,Ot=r.importNode,L=lt();t.isSupported=typeof s==`function`&&typeof S==`function`&&wt&&wt.createHTMLDocument!==void 0;let kt=Re,At=ze,jt=Be,Mt=We,Nt=Ge,Pt=qe,Ft=Je,It=Xe,Lt=Ke,R=null,Rt=k({},[...De,...Oe,...ke,...je,...Ne]),z=null,zt=k({},[...Pe,...Fe,...Ie,...Le]),B=null,Bt=null,Vt=null,V=Object.seal(h(null,{tagCheck:{writable:!0,configurable:!1,enumerable:!0,value:null},attributeCheck:{writable:!0,configurable:!1,enumerable:!0,value:null}})),Ht=!0,Ut=!0,Wt=!1,Gt=!0,H=!1,U=!0,W=!1,Kt=!1,qt=null,Jt=null,Yt=!1,G=!1,Xt=!1,Zt=!1,Qt=!0,$t=!1,en=`user-content-`,tn=!0,nn=!1,K=null,q=null,J=!1,Y=null,rn=k({},/* @__PURE__ */ `annotation-xml.audio.colgroup.desc.foreignobject.head.iframe.math.mi.mn.mo.ms.mtext.noembed.noframes.noscript.plaintext.script.selectedcontent.style.svg.template.thead.title.video.xmp`.split(`.`)),an=null,on=k({},[`audio`,`video`,`img`,`source`,`image`,`track`]),sn=null,cn=k({},[`alt`,`class`,`for`,`id`,`label`,`name`,`pattern`,`placeholder`,`role`,`summary`,`title`,`value`,`style`,`xmlns`]),ln=`http://www.w3.org/1998/Math/MathML`,un=`http://www.w3.org/2000/svg`,X=`http://www.w3.org/1999/xhtml`,dn=X,fn=!1,pn=null,mn=k({},[ln,un,X],pe),hn=p(k({},[`mi`,`mo`,`mn`,`ms`,`mtext`])),gn=null,_n=p(k({},[`annotation-xml`])),vn=null,yn=p(h(null)),bn=k({},[`title`,`style`,`font`,`a`,`script`]),xn=null,Sn=[`application/xhtml+xml`,`text/html`],Z=null,Cn=null,wn=null,Tn=n.createElement(`form`),En=function(e){return e instanceof RegExp||e instanceof Function},Dn=function(){let e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};e&&typeof e==`object`||(e={}),e=Se(e),xn=Sn.indexOf(e.PARSER_MEDIA_TYPE)===-1?`text/html`:e.PARSER_MEDIA_TYPE,Z=xn===`application/xhtml+xml`?pe:b,R=M(e,`ALLOWED_TAGS`,Rt,{transform:Z}),z=M(e,`ALLOWED_ATTR`,zt,{transform:Z}),pn=M(e,`ALLOWED_NAMESPACES`,mn,{transform:pe}),sn=M(e,`ADD_URI_SAFE_ATTR`,cn,{transform:Z,base:cn}),an=M(e,`ADD_DATA_URI_TAGS`,on,{transform:Z,base:on}),Y=M(e,`FORBID_CONTENTS`,rn,{transform:Z}),Bt=M(e,`FORBID_TAGS`,h(null),{transform:Z}),Vt=M(e,`FORBID_ATTR`,h(null),{transform:Z}),J=C(e,`USE_PROFILES`)?e.USE_PROFILES&&typeof e.USE_PROFILES==`object`?Se(e.USE_PROFILES):e.USE_PROFILES:!1,Ht=e.ALLOW_ARIA_ATTR!==!1,Ut=e.ALLOW_DATA_ATTR!==!1,Wt=e.ALLOW_UNKNOWN_PROTOCOLS||!1,Gt=e.ALLOW_SELF_CLOSE_IN_ATTR!==!1,H=e.SAFE_FOR_TEMPLATES||!1,U=e.SAFE_FOR_XML!==!1,W=e.WHOLE_DOCUMENT||!1,G=e.RETURN_DOM||!1,Xt=e.RETURN_DOM_FRAGMENT||!1,Zt=e.RETURN_TRUSTED_TYPE||!1,Yt=e.FORCE_BODY||!1,Qt=e.SANITIZE_DOM!==!1,$t=e.SANITIZE_NAMED_PROPS||!1,tn=e.KEEP_CONTENT!==!1,nn=e.IN_PLACE||!1,Lt=Ee(e.ALLOWED_URI_REGEXP)?e.ALLOWED_URI_REGEXP:Ke,dn=typeof e.NAMESPACE==`string`?e.NAMESPACE:X,gn=ut(e,`MATHML_TEXT_INTEGRATION_POINTS`,hn),vn=ut(e,`HTML_INTEGRATION_POINTS`,_n);let t=ut(e,`CUSTOM_ELEMENT_HANDLING`,yn);if(B=h(null),C(t,`tagNameCheck`)&&En(t.tagNameCheck)&&(B.tagNameCheck=t.tagNameCheck),C(t,`attributeNameCheck`)&&En(t.attributeNameCheck)&&(B.attributeNameCheck=t.attributeNameCheck),C(t,`allowCustomizedBuiltInElements`)&&typeof t.allowCustomizedBuiltInElements==`boolean`&&(B.allowCustomizedBuiltInElements=t.allowCustomizedBuiltInElements),m(B),H&&(Ut=!1),Xt&&(G=!0),J&&((C(e,`ALLOWED_TAGS`)||C(e,`ALLOWED_ATTR`))&&typeof console<`u`&&typeof console.warn==`function`&&console.warn(`DOMPurify: USE_PROFILES overrides ALLOWED_TAGS and ALLOWED_ATTR. Do not use these options together.`),R=k({},Ne),z=h(null),J.html===!0&&(k(R,De),k(z,Pe)),J.svg===!0&&(k(R,Oe),k(z,Fe),k(z,Le)),J.svgFilters===!0&&(k(R,ke),k(z,Fe),k(z,Le)),J.mathMl===!0&&(k(R,je),k(z,Ie),k(z,Le))),V.tagCheck=null,V.attributeCheck=null,C(e,`ADD_TAGS`)&&(typeof e.ADD_TAGS==`function`?V.tagCheck=e.ADD_TAGS:y(e.ADD_TAGS)&&(R===Rt&&(R=Ce(R)),k(R,e.ADD_TAGS,Z))),C(e,`ADD_ATTR`)&&(typeof e.ADD_ATTR==`function`?V.attributeCheck=e.ADD_ATTR:y(e.ADD_ATTR)&&(z===zt&&(z=Ce(z)),k(z,e.ADD_ATTR,Z))),C(e,`ADD_FORBID_CONTENTS`)&&y(e.ADD_FORBID_CONTENTS)&&(Y===rn&&(Y=Ce(Y)),k(Y,e.ADD_FORBID_CONTENTS,Z)),tn&&(R[`#text`]=!0),W&&k(R,[`html`,`head`,`body`]),R.table&&(R.tbody=!0,delete Bt.tbody),e.TRUSTED_TYPES_POLICY){if(typeof e.TRUSTED_TYPES_POLICY.createHTML!=`function`)throw E(`TRUSTED_TYPES_POLICY configuration option must provide a "createHTML" hook.`);if(typeof e.TRUSTED_TYPES_POLICY.createScriptURL!=`function`)throw E(`TRUSTED_TYPES_POLICY configuration option must provide a "createScriptURL" hook.`);let t=F;F=e.TRUSTED_TYPES_POLICY;try{I=yt(``)}catch(e){throw F=t,e}}else e.TRUSTED_TYPES_POLICY===null?(F=void 0,I=``):(F===void 0&&(F=St()),F&&typeof I==`string`&&(I=yt(``)));Cn=p(e)},On=k({},[...Oe,...ke,...Ae]),kn=k({},[...je,...Me]),An=function(e,t,n){return t===X?e===`svg`:t===ln?e===`svg`&&(n===`annotation-xml`||gn[n]):!!On[e]},jn=function(e,t,n){return t===X?e===`math`:t===un?e===`math`&&vn[n]:!!kn[e]},Mn=function(e,t,n){return t===un&&!vn[n]||t===ln&&!gn[n]?!1:!kn[e]&&(bn[e]||!On[e])},Nn=function(e){let t=pt(e),n=b(P(e)),r=S(e),i=dn,a=`template`;return r&&N(r)===j.element&&(i=pt(r),a=b(P(r))),pn[t]?t===un?An(n,i,a):t===ln?jn(n,i,a):t===X?Mn(n,i,a):xn===`application/xhtml+xml`:!1},Q=function(e){re(t.removed,{element:e}),Yn(e);try{S(e).removeChild(e)}catch(t){if(_(e),!S(e))throw E(`a node selected for removal could not be detached from its tree and cannot be safely returned; refusing to sanitize in place`)}},Pn=function(e,t,n){try{ve(e,t)}catch(t){try{e.removeAttribute(n)}catch(e){}}},Fn=function(e){zn(e);let t=x(e);t&&v(ie(t),t=>{try{ee(e,t)}catch(e){}}),N(e)===j.element&&Ln(e,!1)},In=function(e,n,r){if(!r)try{r=n.getAttributeNode(e)}catch(e){r=null}if(re(t.removed,{attribute:r||null,from:n}),r)Pn(n,r,e);else try{n.removeAttribute(e)}catch(e){}if(e===`is`){if(G||Xt)try{Q(n)}catch(e){}else try{n.setAttribute(e,``)}catch(e){}}},Ln=function(e,t){let n=be(e);if(n)for(let r=n.length-1;r>=0;--r){let i=n[r],a=i&&i.name;typeof a==`string`&&!(t&&z[Z(a)])&&Pn(e,i,a)}},Rn=function(e,t){let n=arguments.length>2&&arguments[2]!==void 0&&arguments[2],r=[e];for(;r.length>0;){let e=r.pop();if(t(e)===!1)continue;if(n&&N(e)===j.element){let t=w(e);sr(t)&&r.push(t)}let i=x(e);if(i)for(let e=i.length-1;e>=0;--e)r.push(i[e])}},zn=function(e){Rn(e,e=>{N(e)===j.element&&Ln(e,!0)})},Bn=function(e){let t=[];return Rn(e,e=>{t.push(e)},!0),t},Vn=function(e){let t=null;return d&&v(e,e=>{N(e)===j.element&&Z(P(e))===`selectedcontent`&&(t=t||new d(()=>void 0),t.observe(e,{childList:!0}))}),t},Hn=function(e){v(e.takeRecords(),e=>{v(e.addedNodes,zn),v(e.removedNodes,zn)}),e.disconnect()},Un=function(e,t){let n=oe();v(Bn(e),e=>{N(e)===j.element&&se(n,e)}),v(t,e=>{N(e)===j.element&&!ce(n,e)&&Ln(e,!0)})},Wn=function(e,n){let r=!1;return v(t.removed,t=>{t.element&&(r=r||t.element===e,zn(t.element))}),Un(e,n),r},Gn=function(e,t){Fn(e),Wn(e,t)},Kn=function(e,t){let n=K,r=null,i=()=>(r||(r=oe(),v(t,e=>{se(r,e)})),r);for(let t=0;;t++){let r=Bn(e),a=[e],o=!1;if(v(r,e=>{N(e)===j.documentFragment?re(a,e):!o&&!ce(n,e)&&(o=ce(i(),e))}),!o)return;if(t>=8)throw E(`the tree kept changing during in-place sanitization; refusing to return it`);v(a,(t,n)=>{qn(t,n>0,e,i())})}},qn=function(e,t,n,r){let i=$n(e),a;for(;a=i.nextNode();)ce(r,a)&&!ce(K,a)&&(t&&$(L.uponSanitizeShadowNode,a,null),Cr(a,n))},Jn=function(e){if(!K)return;se(K,e);let t=de(q,e);if(t!==void 0){if(t>=8)throw E(`the tree kept changing during in-place sanitization; refusing to return it`);fe(q,e,t+1)}},Yn=function(e){K&&(le(K,e),de(q,e)===void 0&&fe(q,e,0))},Xn=function(e,t){return U?e===`patchsrc`||e===`for`&&t!==`label`&&t!==`output`:!1},Zn=function(e){U&&Rn(e,e=>{let t=N(e);if(t===j.processingInstruction||t===j.comment&&T(Qe,e.data)){try{_(e)}catch(e){}return!1}if(t===j.element){let t=e,n=Z(P(e));try{t.hasAttribute&&t.hasAttribute(`patchsrc`)&&t.removeAttribute(`patchsrc`),t.hasAttribute&&t.hasAttribute(`for`)&&Xn(`for`,n)&&t.removeAttribute(`for`)}catch(e){}}return!0})},Qn=function(e){let t=null,r=null;if(Yt)e=`<remove></remove>`+e;else{let t=me(e,rt);r=t&&t[0]}xn===`application/xhtml+xml`&&dn===X&&(e=`<html xmlns="http://www.w3.org/1999/xhtml"><head></head><body>`+e+`</body></html>`);let i=F?yt(e):e;if(dn===X)try{t=new u().parseFromString(i,xn)}catch(e){}if(!t||!t.documentElement){t=wt.createDocument(dn,`template`,null);try{t.documentElement.innerHTML=fn?I:i}catch(e){}}let a=t.body||t.documentElement;return e&&r&&a.insertBefore(n.createTextNode(r),a.childNodes[0]||null),dn===X?Dt.call(t,W?`html`:`body`)[0]:W?t.documentElement:a},$n=function(e){let t=arguments.length>1&&arguments[1]!==void 0&&arguments[1],n=xe?xe(e):e.ownerDocument;return Tt.call(n||e,e,(t?0:l.SHOW_ELEMENT)|l.SHOW_COMMENT|l.SHOW_TEXT|l.SHOW_PROCESSING_INSTRUCTION|l.SHOW_CDATA_SECTION,null)},er=function(e){return e=he(e,kt,` `),e=he(e,At,` `),e=he(e,jt,` `),e},tr=function(e){var t;ir(e);let n=(t=e.querySelectorAll)==null?void 0:t.call(e,`template`);n&&v(n,e=>{sr(e.content)&&tr(e.content)})},nr=k({},[`caption`,`colgroup`,`col`,`thead`,`tbody`,`tfoot`,`tr`,`td`,`th`,`style`,`script`,`template`]),rr=function(e){var t;if(xn===`application/xhtml+xml`)return;let n=(t=e.querySelectorAll)==null?void 0:t.call(e,`table,tbody,thead,tfoot,tr,colgroup`);n&&n.length!==0&&v(n,t=>{v(ie(x(t)),n=>{let r=N(n);if(!(r===j.text?T(He,n.data):r===j.element&&!nr[b(P(n))]))return;let i=t;for(;i&&b(P(i))!==`table`;)i=i===e?null:S(i);let a=i&&i!==e?S(i):null;if(a)try{a.insertBefore(n,i)}catch(e){}})})},ir=function(e){rr(e),e.normalize();let t=$n(e,!0),n=null,r=t.nextNode();for(;r;){let e=r.data;if(T(Ue,e)&&(e=he(e,Ue,``),r.data=e),T(Ve,e)&&(e=er(e),r.data=e),e&&N(r)===j.text){if(n){let t=n.data,r=t[t.length-1]+e[0];T(Ve,r)&&(n.data=er(t+e[0]))}n=r}r=t.nextNode()}},ar=function(e){let t=O?O(e):null;return typeof t!=`string`||Z(t)!==`form`?!1:typeof e.nodeName!=`string`||typeof e.textContent!=`string`||typeof e.removeChild!=`function`||e.attributes!==be(e)||typeof e.removeAttribute!=`function`||typeof e.removeAttributeNode!=`function`||typeof e.getAttributeNode!=`function`||typeof e.setAttribute!=`function`||typeof e.namespaceURI!=`string`||typeof e.insertBefore!=`function`||typeof e.hasChildNodes!=`function`||e.nodeType!==D(e)||e.childNodes!==x(e)},or=function(e){if(!D||typeof e!=`object`||!e)return null;try{let t=D(e);return typeof t==`number`?t:null}catch(e){return null}},sr=function(e){return or(e)===j.documentFragment},cr=function(e){return or(e)!==null};function $(e,n,r){e.length!==0&&v(e,e=>{e.call(t,n,r,Cn)})}let lr=function(e,t){let n=!!ot[t],r=!!it[t];return!n&&!r&&!at[t]||pt(e)!==X?!1:n?e.hasChildNodes():cr(e.firstElementChild)?!0:r&&typeof e.textContent==`string`&&T(Ze,e.textContent)},ur=function(e,t,n,r){return!!(U&&n===j.element&&(t!==`body`||S(e)!==r)&&e.hasChildNodes()&&!cr(e.firstElementChild)&&T(Ze,e.textContent)&&T(Ze,e.innerHTML)||U&&n===j.element&&lr(e,t)||n===j.processingInstruction||U&&n===j.comment&&T($e,e.data))},dr=function(e,t){return e instanceof RegExp?T(e,t):e instanceof Function&&!!e(t,...[...arguments].slice(2))},fr=function(e,t,n){if(!Bt[t]&&vr(t)&&dr(B.tagNameCheck,t))return!1;if(tn&&!Y[t]&&!Y[b(t)]){let t=S(e),r=x(e);if(r&&t&&e!==n){let n=r.length;for(let i=n-1;i>=0;--i)t.insertBefore(r[i],ye(e))}}return Q(e),!0},pr=function(e,t,n,r){return e.length===0?t:t===n||t===r?Ce(t):t},mr=function(e,t){return e===t||S(e)!==null?!1:(nn&&zn(e),Yn(e),!0)},hr=function(e,n){if(Jn(e),$(L.beforeSanitizeElements,e,null),mr(e,n))return!0;if(ar(e))return Q(e),!0;let r=Z(P(e)),i=N(e);if(R=pr(L.uponSanitizeElement,R,Rt,qt),$(L.uponSanitizeElement,e,{tagName:r,allowedTags:R}),mr(e,n))return!0;if(ur(e,r,i,n))return Q(e),!0;if((Bt[r]||!(V.tagCheck instanceof Function&&V.tagCheck(r))&&!R[r])&&fr(e,r,n))return!0;if(i===j.element&&!Nn(e)||(r===`noscript`||r===`noembed`||r===`noframes`)&&T(et,e.innerHTML))return Q(e),!0;if(H&&i===j.text){let n=e.textContent,r=er(n);n!==r&&(re(t.removed,{element:e.cloneNode()}),e.textContent=r)}return $(L.afterSanitizeElements,e,null),mr(e,n)},gr=function(e,t,r){if(Vt[t]||Xn(t,e)||Qt&&(t===`id`||t===`name`)&&(r in n||r in Tn))return!1;let i=z[t]||V.attributeCheck instanceof Function&&V.attributeCheck(t,e);if(Ut&&T(Mt,t)||Ht&&T(Nt,t))return!0;if(!i)return vr(e)&&dr(B.tagNameCheck,e)&&dr(B.attributeNameCheck,t,e)||t===`is`&&B.allowCustomizedBuiltInElements&&dr(B.tagNameCheck,r);if(sn[t])return!0;let a=he(r,Ft,``);return T(Lt,a)||(t===`src`||t===`xlink:href`||t===`href`)&&e!==`script`&&ge(r,`data:`)===0&&an[e]||Wt&&!T(Pt,a)?!0:!r},_r=k({},[`annotation-xml`,`color-profile`,`font-face`,`font-face-format`,`font-face-name`,`font-face-src`,`font-face-uri`,`missing-glyph`]),vr=function(e){return!_r[b(e)]&&T(It,e)},yr=function(e,t,n,r){if(F&&typeof f==`object`&&typeof f.getAttributeType==`function`&&!n)switch(f.getAttributeType(e,t)){case`TrustedHTML`:return yt(r);case`TrustedScriptURL`:return xt(r)}return r},br=function(e,t,n,r){try{return n?e.setAttributeNS(n,t,r):e.setAttribute(t,r),!ar(e)||(Q(e),!1)}catch(n){return In(t,e),!1}},xr=function(e,t){return U&&T(nt,t)?!0:b(e)===`attributename`&&ge(t,`href`)!==-1},Sr=function(e,n){if($(L.beforeSanitizeAttributes,e,null),mr(e,n))return;let r=mt(e);if(!r||ar(e))return;z=pr(L.uponSanitizeAttribute,z,zt,Jt);let i={attrName:``,attrValue:``,keepAttr:!0,allowedAttributes:z,forceKeepAttr:void 0},a=r.length,o=Z(P(e));for(;a--;){let n=r[a];if(!n)continue;let s=n.name,c=n.namespaceURI,l=n.value,u=Z(s),d=l,f=s===`value`?d:_e(d),p=!1;i.attrName=u,i.attrValue=f,i.keepAttr=!0,i.forceKeepAttr=void 0,$(L.uponSanitizeAttribute,e,i),f=i.attrValue,$t&&(u===`id`||u===`name`)&&ge(f,en)!==0&&(In(s,e,n),f=en+f,p=!0),xr(s,f)?In(s,e,n):i.forceKeepAttr||(i.keepAttr?!Gt&&T(tt,f)?In(s,e,n):(H&&(f=er(f)),gr(o,u,f)?(f=yr(o,u,c,f),f!==d&&br(e,s,c,f)&&p&&ne(t.removed)):In(s,e,n)):In(s,e,n))}$(L.afterSanitizeAttributes,e,null),mr(e,n)},Cr=function(e,t){hr(e,t),Sr(e,t),sr(e.content)&&wr(e.content)},wr=function(e){let t=null,n=$n(e);for($(L.beforeSanitizeShadowDOM,e,null);t=n.nextNode();)if($(L.uponSanitizeShadowNode,t,null),Cr(t,e),N(t)===j.element){let e=w(t);sr(e)&&(Tr(e),wr(e))}H&&ir(e),$(L.afterSanitizeShadowDOM,e,null)},Tr=function(e){let t=[{node:e,shadow:null}];for(;t.length>0;){let e=t.pop();if(e.shadow){wr(e.shadow);continue}let n=e.node,r=N(n)===j.element,i=x(n);if(i)for(let e=i.length-1;e>=0;--e)t.push({node:i[e],shadow:null});if(r){let e=O?O(n):null;if(typeof e==`string`&&Z(e)===`template`){let e=n.content;sr(e)&&t.push({node:e,shadow:null})}}if(r){let e=w(n);sr(e)&&t.push({node:null,shadow:e},{node:e,shadow:null})}}},Er=function(e){let n=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},i=null,a=null,o=null,s=null;if(fn=!e,fn&&(e=`<\!-->`),typeof e!=`string`&&!cr(e)&&(e=we(e),typeof e!=`string`))throw E(`dirty is not a string, aborting`);if(!t.isSupported)return e;Kt?(R=qt,z=Jt):Dn(n),wn=Cn,t.removed=[];let c=nn&&typeof e!=`string`&&cr(e),l=[],u=K,d=q;if(c){Zn(e),l=Bn(e);let t=P(e);if(typeof t==`string`){let n=Z(t);if(!R[n]||Bt[n])throw Gn(e,l),E(`root node is forbidden and cannot be sanitized in-place`)}if(ar(e))throw Gn(e,l),E(`root node is clobbered and cannot be sanitized in-place`);K=oe(),q=ue()}else if(cr(e)){i=Qn(`<\!---->`);let t=i.ownerDocument;a=t.importNode(e,!0);let n=a.nodeType===j.element&&pt(a)===X;n&&t.body&&a.nodeName===`BODY`?(t.documentElement.replaceChild(a,t.body),i=a):n&&a.nodeName===`HTML`?(t.replaceChild(a,t.documentElement),i=a):i.appendChild(a),Tr(i)}else{if(!G&&!H&&!W&&e.indexOf(`<`)===-1)return bt(e);if(i=Qn(e),!i)return G?null:Zt?I:``}i&&Yt&&Q(i.firstChild);let f=c?e:i,p=null;try{c&&(p=Vn(l),Tr(e));let t=$n(f);for(;o=t.nextNode();)Cr(o,f);c&&Kn(e,l)}catch(t){throw c&&Gn(e,l),t}finally{p&&Hn(p),K=u,q=d}if(c){if(Wn(e,l))throw E(`a node selected for removal could not be safely returned; refusing to sanitize in place`);return H&&tr(e),e}if(G){if(H&&tr(i),Xt)for(s=Et.call(i.ownerDocument);i.firstChild;)s.appendChild(i.firstChild);else s=i;return(z.shadowroot||z.shadowrootmode)&&(s=Ot.call(r,s,!0)),s}H&&ir(i);let m=W?i.outerHTML:i.innerHTML;return W&&R[`!doctype`]&&i.ownerDocument&&i.ownerDocument.doctype&&i.ownerDocument.doctype.name&&T(Ye,i.ownerDocument.doctype.name)&&(m=`<!DOCTYPE `+i.ownerDocument.doctype.name+`>
`+m),bt(m)};return t.sanitize=function(e){let n=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},r=wn,i=R,a=z,o=t.removed;wn=null;try{return Er(e,n)}finally{wn=r,r&&(Kt||Dn(r),R=i,z=a,t.removed=o)}},t.setConfig=function(){let e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};Dn(e),Kt=!0,qt=R,Jt=z},t.clearConfig=function(){Cn=null,Kt=!1,qt=null,Jt=null,F=ht,I=``},t.isValidAttribute=function(e,t,n){Cn||Dn({});let r=Z(e),i=Z(t);return typeof n==`string`&&(xr(t,n)||!Gt&&T(tt,n))?!1:gr(r,i,n)},t.addHook=function(e,t){typeof t==`function`&&C(L,e)&&re(L[e],t)},t.removeHook=function(e,t){if(C(L,e)){if(t!==void 0){let n=te(L[e],t);return n===-1?void 0:ae(L[e],n,1)[0]}return ne(L[e])}},t.removeHooks=function(e){C(L,e)&&(L[e]=[])},t.removeAllHooks=function(){L=lt()},t}return dt()});
  return module.exports; })();
// Eingebettete Seiten (nur HTML-Baustein/Originaldesign) laufen immer abgeschottet: Skripte ja, aber ohne Zugriff auf die Seite drumherum
DOMPurify.addHook('afterSanitizeAttributes', n => {
  if (n.nodeName === 'IFRAME') { n.setAttribute('sandbox', 'allow-scripts allow-forms allow-popups allow-modals'); if (n.hasAttribute('src') && !/^https:\/\//i.test(n.getAttribute('src') || '')) n.removeAttribute('src'); }
  if (n.nodeName === 'A' && n.hasAttribute('target')) n.setAttribute('rel', 'noopener noreferrer');
});
const PUR_TEXT = { ADD_ATTR: ['contenteditable', 'target'], FORBID_TAGS: ['style', 'form', 'input', 'textarea', 'select', 'option', 'button', 'dialog', 'audio', 'video'], FORBID_ATTR: ['style'] };
const PUR_FREI = { ADD_TAGS: ['iframe'], ADD_ATTR: ['contenteditable', 'target', 'srcdoc', 'sandbox', 'allowfullscreen', 'frameborder', 'scrolling', 'loading'], FORBID_TAGS: ['form'] };
const PUR_EDIT = { ADD_TAGS: ['iframe'], ADD_ATTR: [...PUR_FREI.ADD_ATTR, 'spellcheck', 'draggable', 'tabindex'], FORCE_BODY: true };
const purCache = new Map();
/** Dokument-HTML für die Anzeige: Formatierung, Formeln, Bilder, Tabellen bleiben – Skripte, on…-Attribute, javascript:-Links fliegen raus.
 *  frei = HTML-Baustein und Originaldesign (mehr erlaubt, eingebettete Seiten nur abgeschottet). Ohne „<“ kann kein Element entstehen. */
export function safeHtml(h, frei = false) {
  h = h == null ? '' : String(h); if (!h.includes('<')) return h;
  const k = (frei ? '1' : '0') + h; let r = purCache.get(k); if (r !== undefined) return r;
  r = DOMPurify.sanitize(h, frei ? PUR_FREI : PUR_TEXT);
  if (purCache.size > 4000) purCache.clear(); purCache.set(k, r); return r;
}
/** Bildadresse für src="…": nur eingebettete Bilder, https und Dateien neben der Seite – nie Anführungszeichen (Ausbruch aus dem Attribut) */
export const safeSrc = u => { u = u == null ? '' : String(u).trim(); return !u || u.includes('"') || !/^(data:image\/|https?:\/\/|blob:|\.{0,2}\/|[\w-][\w.\-\/%]*$)/i.test(u) ? '' : u; };
/** Baustein „Website“: nur vollständige Adressen; http wird zu https, alles andere ist leer (nie javascript: o. Ä.) */
export const webUrl = u => { u = String(u ?? '').trim(); if (!u) return ''; if (!/^[a-z][a-z\d+.-]*:/i.test(u)) u = 'https://' + u;
  try { const x = new URL(u); if (!/^https?:$/.test(x.protocol) || !x.hostname.includes('.') || x.username || x.password) return ''; x.protocol = 'https:'; return x.href; } catch (e) { return ''; } };
const webHost = u => { try { return new URL(webUrl(u)).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
/** „Ganze Website“ wäre hier fast das offene Internet (Suchmaschinen, Videoportale, soziale Netzwerke) */
const webWide = u => /(^|\.)(google|bing|duckduckgo|ecosia|yahoo|startpage|qwant|youtube|vimeo|tiktok|instagram|facebook|reddit|twitter|x|pinterest|twitch|discord)\.[a-z.]{2,6}$/i.test(webHost(u));
// Felder, deren Inhalt als HTML angezeigt wird (mit tools/test-xss.mjs ermittelt): beim Laden gefiltert – so ist auch gespeichert und weitergegeben nur Sauberes
const RICH_KEYS = new Set(['html', 't', 'fb', 'q', 'tips', 'solution', 'intro', 'items', 'goals', 'subtitle', 'rank', 'hyp', 'concl', 'evalHtml', 'rows', 'summary', 'alts']);
const SRC_KEYS = new Set(['img', 'src', 'heroImg']);
const FREI_TYPES = new Set(['html']); // HTML-Baustein: freies HTML ist gewollt
// Kennungen und Einstellungen (Art, Größe, Seite …) stehen in Attributen: nur Buchstaben, Ziffern und _ . : - (Ausbruch aus dem Attribut unmöglich)
const WORT_KEYS = new Set(['id', 'kind', 'size', 'side', 'ps', 'anim', 'font', 'shape', 'theme', 'hero', 'corner', 'frame', 'btn', 'btnStyle', 'pages', 'appSide', 'view', 'guide', 'need', 'k', 'ka', 'kb', 'after', 'lang', 'app', 'event', 'form', 'heftBg', 'heftFont', 'pattern', 'divider', 'fill', 'layout', 'ansForm', 'scope', 'type']);
const wort = v => /^[\p{L}\p{N}_.:\-]*$/u.test(v) ? v : v.replace(/[^\p{L}\p{N}_.:\-]/gu, '').slice(0, 80);
export function safeDoc(d) {
  const skin = !!(d && d.skin); // Originaldesign: Auszeichnung der Vorlage bleibt (freier Filter)
  const walk = (o, frei) => { if (!o || typeof o !== 'object') return;
    const t = !Array.isArray(o) && typeof o.type === 'string' ? o.type : null; if (t) frei = skin || FREI_TYPES.has(t);
    for (const k of Object.keys(o)) { const v = o[k];
      if (typeof v === 'string') { if (t === 'web' && k === 'url') o[k] = webUrl(v); else if (RICH_KEYS.has(k) || (t === 'widget' && k === 'title')) o[k] = safeHtml(v, frei); else if (SRC_KEYS.has(k)) o[k] = safeSrc(v); else if (WORT_KEYS.has(k)) o[k] = wort(v); }
      else if (Array.isArray(v) && (RICH_KEYS.has(k) || SRC_KEYS.has(k))) { const f = x => typeof x === 'string' ? (RICH_KEYS.has(k) ? safeHtml(x, frei) : safeSrc(x)) : Array.isArray(x) ? x.map(f) : (walk(x, frei), x); o[k] = v.map(f); }
      else if (v && typeof v === 'object' && k !== 'skin') walk(v, frei); } };
  if (d && typeof d === 'object') { for (const k of ['subtitle', 'rank', 'kicker']) if (typeof d[k] === 'string') d[k] = safeHtml(d[k], skin); if (Array.isArray(d.goals)) d.goals = d.goals.map(x => typeof x === 'string' ? safeHtml(x, skin) : x);
    if (d.design && typeof d.design === 'object') walk(d.design, false); if (d.anim && typeof d.anim === 'object') for (const k of Object.keys(d.anim)) if (typeof d.anim[k] === 'string') d.anim[k] = wort(d.anim[k]);
    for (const k of ['id', 'form', 'pages', 'appSide']) if (typeof d[k] === 'string') d[k] = wort(d[k]); walk(d.stations, skin); }
  return d;
}

const uid = () => Math.random().toString(36).slice(2, 9);
const clone = o => JSON.parse(JSON.stringify(o));
const LS = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }, del(k) { try { localStorage.removeItem(k); } catch (e) { } } };

/* ---------- Design ---------- */
/** Stand der Zusatzmodule: bei jeder Änderung an pftext/pfskin/pfexam erhöhen – sonst lädt der Browser evtl. eine alte Fassung aus dem Zwischenspeicher */
const PF_BUILD = '2026-12-16b';
const modUrl = f => new URL(f + (new URL(import.meta.url).search || '?v=' + PF_BUILD), import.meta.url).href;

/** Farbpaletten: l = heller, d = dunkler Modus (der Lernpfad folgt dem Gerät oder dem Modus, den die Lehrkraft festlegt) */
export const PALETTES = [
  { n: 'Pastell', l: { bg: '#fdf8f3', surface: '#fff', 'surface-2': '#f7edf2', ink: '#2a2340', 'ink-2': '#6c6280', line: '#eedbe4', a1: '#5b6fc2', a1s: '#b9cdf5', a2: '#c75a8c', a2s: '#f6c3d8', a3: '#f6bf3a', a3d: '#d99a0b', a3s: '#fdf0cf', a3ink: '#2b2300', g1: '#b9cdf5', g2: '#f6c3d8', g3: '#fbd98a', heroink: '#2a2340' }, d: { bg: '#1d1a26', surface: '#262233', 'surface-2': '#2e2838', ink: '#eee8f6', 'ink-2': '#b4aac6', line: '#3b3348', a1: '#9fb2f0', a1s: '#2c3560', a2: '#f08fbd', a2s: '#4d2840', a3: '#f6bf3a', a3d: '#c99412', a3s: '#3d3218', a3ink: '#2b2300', g1: '#2d3466', g2: '#55305a', g3: '#6a5326', heroink: '#f4f0fa' } },
  { n: 'Meer', l: { bg: '#f3f8fa', surface: '#fff', 'surface-2': '#e6f1f5', ink: '#14303d', 'ink-2': '#55707c', line: '#d3e5ec', a1: '#1f6f8b', a1s: '#a9dbe8', a2: '#0f9d8a', a2s: '#bfece5', a3: '#f2c879', a3d: '#c99a3c', a3s: '#fbf0d9', a3ink: '#33250a', g1: '#8fd3e8', g2: '#bfece5', g3: '#f7e2b3', heroink: '#10303b' }, d: { bg: '#0f1e24', surface: '#15282f', 'surface-2': '#1b333b', ink: '#e2f0f4', 'ink-2': '#9bb8c2', line: '#26414b', a1: '#5cc0de', a1s: '#163a47', a2: '#3fd0b8', a2s: '#123d37', a3: '#f2c879', a3d: '#c99a3c', a3s: '#3a3020', a3ink: '#33250a', g1: '#11465a', g2: '#125249', g3: '#4f4426', heroink: '#eaf6f9' } },
  { n: 'Wald', l: { bg: '#f6f7f0', surface: '#fff', 'surface-2': '#ecefe1', ink: '#22301f', 'ink-2': '#5f6b58', line: '#dde3cd', a1: '#3e7a3a', a1s: '#c4e0b5', a2: '#9a6b2f', a2s: '#ecd9b8', a3: '#e7c14f', a3d: '#b38f1c', a3s: '#f7efcf', a3ink: '#2c2400', g1: '#c4e0b5', g2: '#e3ebc4', g3: '#f3dfa0', heroink: '#22301f' }, d: { bg: '#161c14', surface: '#1e261b', 'surface-2': '#262f22', ink: '#e9eee2', 'ink-2': '#a7b39d', line: '#334030', a1: '#86c47f', a1s: '#24401f', a2: '#d6a466', a2s: '#45331b', a3: '#e7c14f', a3d: '#b38f1c', a3s: '#3a3216', a3ink: '#2c2400', g1: '#22411f', g2: '#3a4320', g3: '#5a4a1c', heroink: '#eef3e8' } },
  { n: 'Sonnenuntergang', l: { bg: '#fff7f1', surface: '#fff', 'surface-2': '#fdebe0', ink: '#3a1f2b', 'ink-2': '#7a5a62', line: '#f6d9c9', a1: '#c2410c', a1s: '#fdc9a8', a2: '#9d2b6b', a2s: '#f4bdd6', a3: '#fbbf24', a3d: '#d68f00', a3s: '#fff0c8', a3ink: '#2e2100', g1: '#fdba8c', g2: '#f9a8c9', g3: '#c4a5f0', heroink: '#3a1f2b' }, d: { bg: '#211419', surface: '#2b1b21', 'surface-2': '#35222a', ink: '#f8e9ec', 'ink-2': '#c4a3aa', line: '#4a2f37', a1: '#ff8a52', a1s: '#4d2412', a2: '#e77bb3', a2s: '#4d1f37', a3: '#fbbf24', a3d: '#d68f00', a3s: '#40310f', a3ink: '#2e2100', g1: '#6b2a14', g2: '#5e1f43', g3: '#3e2c6b', heroink: '#fff2ec' } },
  { n: 'Lavendel', l: { bg: '#f8f6fd', surface: '#fff', 'surface-2': '#efebfb', ink: '#2b2545', 'ink-2': '#6b6588', line: '#e2dcf5', a1: '#6d4fc4', a1s: '#d4c8f6', a2: '#2f9e86', a2s: '#c2eadf', a3: '#a6e3c7', a3d: '#4fae86', a3s: '#e4f6ee', a3ink: '#11372a', g1: '#d4c8f6', g2: '#e9d5f7', g3: '#c2eadf', heroink: '#2b2545' }, d: { bg: '#1b1828', surface: '#242035', 'surface-2': '#2c2740', ink: '#ece8fa', 'ink-2': '#aea7c8', line: '#3a3452', a1: '#a891f0', a1s: '#33295c', a2: '#5fd1b5', a2s: '#16403a', a3: '#a6e3c7', a3d: '#4fae86', a3s: '#1d3a31', a3ink: '#11372a', g1: '#3a2d6e', g2: '#4e2f63', g3: '#1f4d44', heroink: '#f2effc' } },
  { n: 'Bonbon', l: { bg: '#fff8fb', surface: '#fff', 'surface-2': '#ffeef6', ink: '#3b2340', 'ink-2': '#7d6283', line: '#fbdbe9', a1: '#e0458f', a1s: '#ffc6de', a2: '#16a3a3', a2s: '#bdf0ee', a3: '#fde047', a3d: '#d6b400', a3s: '#fff8c7', a3ink: '#332a00', g1: '#ffc6de', g2: '#bdf0ee', g3: '#fff19a', heroink: '#3b2340' }, d: { bg: '#21151c', surface: '#2c1c26', 'surface-2': '#36222f', ink: '#fbe9f2', 'ink-2': '#c9a5b8', line: '#4a2e3e', a1: '#ff7fb7', a1s: '#55203a', a2: '#4fd6d6', a2s: '#123f3f', a3: '#fde047', a3d: '#d6b400', a3s: '#403a12', a3ink: '#332a00', g1: '#6a2246', g2: '#14504f', g3: '#5a5214', heroink: '#fff1f7' } },
  { n: 'Papier', l: { bg: '#faf6ee', surface: '#fffdf8', 'surface-2': '#f3ecdf', ink: '#2f2a24', 'ink-2': '#6f6558', line: '#e7dccb', a1: '#8c3b2e', a1s: '#ead1c6', a2: '#2e5a6b', a2s: '#c9dde4', a3: '#d9b56a', a3d: '#a8822f', a3s: '#f5ead1', a3ink: '#2c2208', g1: '#efe3cc', g2: '#e8d6c4', g3: '#dfe6e0', heroink: '#2f2a24' }, d: { bg: '#1e1b16', surface: '#27231d', 'surface-2': '#2f2a22', ink: '#f1eadf', 'ink-2': '#bcae9b', line: '#40382d', a1: '#e08a74', a1s: '#4a2a22', a2: '#79b2c6', a2s: '#1f3a44', a3: '#d9b56a', a3d: '#a8822f', a3s: '#3c3220', a3ink: '#2c2208', g1: '#3d3324', g2: '#3e2e26', g3: '#2c3a36', heroink: '#f6efe3' } },
  { n: 'Schiefer', l: { bg: '#f4f6f8', surface: '#fff', 'surface-2': '#e9edf1', ink: '#1e2833', 'ink-2': '#5b6876', line: '#d9e0e7', a1: '#34506b', a1s: '#c4d3e2', a2: '#e0662f', a2s: '#fbd2bf', a3: '#f59e0b', a3d: '#c27c00', a3s: '#fdecc8', a3ink: '#2a1c00', g1: '#c4d3e2', g2: '#dde4ea', g3: '#fbd2bf', heroink: '#1e2833' }, d: { bg: '#151a20', surface: '#1d232b', 'surface-2': '#252c35', ink: '#e6ebf0', 'ink-2': '#9fadbb', line: '#323b46', a1: '#8fb2d6', a1s: '#24384d', a2: '#ff8a52', a2s: '#4a2615', a3: '#f59e0b', a3d: '#c27c00', a3s: '#3d2c10', a3ink: '#2a1c00', g1: '#273c52', g2: '#2a333d', g3: '#4d2e1f', heroink: '#eef2f6' } },
  { n: 'Retro-Arcade', l: { bg: '#f7f5ff', surface: '#fff', 'surface-2': '#eeeaff', ink: '#1d1840', 'ink-2': '#5e5785', line: '#ddd6fb', a1: '#0891b2', a1s: '#c5f1fb', a2: '#db2777', a2s: '#fbcfe5', a3: '#facc15', a3d: '#c9a000', a3s: '#fef6c3', a3ink: '#2a2200', g1: '#c4b5fd', g2: '#f9a8d4', g3: '#fdba74', heroink: '#1d1840' }, d: { bg: '#14112b', surface: '#1e1a3d', 'surface-2': '#2a2552', ink: '#f2eeff', 'ink-2': '#b3aad8', line: '#3a3470', a1: '#29e0ff', a1s: '#123d55', a2: '#ff3fb4', a2s: '#4a1440', a3: '#ffe23f', a3d: '#c9a800', a3s: '#3a3410', a3ink: '#1a1600', g1: '#3b1f7a', g2: '#9a1f7a', g3: '#e05a2a', heroink: '#ffffff' } },
  { n: 'Nacht', l: { bg: '#f4f6fb', surface: '#fff', 'surface-2': '#e8edf7', ink: '#18213a', 'ink-2': '#5a6684', line: '#d8dff0', a1: '#3b6fd8', a1s: '#c9d9fb', a2: '#8a4fd8', a2s: '#e2d3fb', a3: '#f5b83d', a3d: '#c98d12', a3s: '#fdf0d0', a3ink: '#2a1f00', g1: '#c9d9fb', g2: '#ddd0f7', g3: '#f3dcf0', heroink: '#18213a' }, d: { bg: '#161b26', surface: '#1f2533', 'surface-2': '#283042', ink: '#e8edf6', 'ink-2': '#a7b1c4', line: '#343d52', a1: '#7aa7ff', a1s: '#1f3358', a2: '#c79bff', a2s: '#3a2a57', a3: '#ffcc66', a3d: '#c99a2e', a3s: '#3d3220', a3ink: '#2a1f00', g1: '#1d2b4f', g2: '#2f2a5e', g3: '#4a2f5e', heroink: '#ffffff' } },
  { n: 'Tafel', l: { bg: '#f5f8f6', surface: '#fff', 'surface-2': '#e8f0eb', ink: '#1b2b24', 'ink-2': '#56695f', line: '#d5e3da', a1: '#2f8a63', a1s: '#c3e8d6', a2: '#d0544a', a2s: '#f6cfcb', a3: '#e9cf3c', a3d: '#b29a12', a3s: '#faf2c8', a3ink: '#2a2600', g1: '#c3e8d6', g2: '#dcefe3', g3: '#f6eebf', heroink: '#1b2b24' }, d: { bg: '#18241f', surface: '#1f2e28', 'surface-2': '#273a32', ink: '#eef3ea', 'ink-2': '#aebdb3', line: '#33493f', a1: '#8fd3b0', a1s: '#22433a', a2: '#f2a7a0', a2s: '#4a2d2b', a3: '#f4e27a', a3d: '#c2b14a', a3s: '#3b3a22', a3ink: '#2a2600', g1: '#1e3a30', g2: '#25463a', g3: '#2f5446', heroink: '#f4f7f1' } },
  { n: 'Terminal', l: { bg: '#f3f8f4', surface: '#fff', 'surface-2': '#e5f0e8', ink: '#0f2a1a', 'ink-2': '#4b6b57', line: '#cfe3d5', a1: '#15803d', a1s: '#c6efd4', a2: '#0369a1', a2s: '#c9e8f7', a3: '#84cc16', a3d: '#5b8c0e', a3s: '#ecf8d0', a3ink: '#0b1400', g1: '#c6efd4', g2: '#cfe9f2', g3: '#e3f5c0', heroink: '#0f2a1a' }, d: { bg: '#0d1410', surface: '#121c16', 'surface-2': '#18261d', ink: '#d9f7e3', 'ink-2': '#8fb79c', line: '#1f3328', a1: '#4ade80', a1s: '#143322', a2: '#38bdf8', a2s: '#0f2c3a', a3: '#a3e635', a3d: '#6c9d1a', a3s: '#1d2a10', a3ink: '#0b1400', g1: '#0f2e1c', g2: '#123b2a', g3: '#1d4a20', heroink: '#d9f7e3' } },
  { n: 'Comic', fx: 'comic', l: { bg: '#fffdf2', surface: '#fff', 'surface-2': '#fff6cc', ink: '#1a1a1a', 'ink-2': '#4d4a40', line: '#ece2b8', a1: '#d6002a', a1s: '#ffd0d7', a2: '#0070c0', a2s: '#cfe6fb', a3: '#ffd400', a3d: '#d1a800', a3s: '#fff3b0', a3ink: '#1a1a1a', g1: '#ffd400', g2: '#ff8a3d', g3: '#e4002b', heroink: '#111111' }, d: { bg: '#16130c', surface: '#211d12', 'surface-2': '#2b2616', ink: '#fff8e1', 'ink-2': '#d6cba3', line: '#3d3622', a1: '#ff6b7d', a1s: '#4a1a22', a2: '#5cb8ff', a2s: '#14324d', a3: '#ffd400', a3d: '#e0b800', a3s: '#3d3410', a3ink: '#1a1a1a', g1: '#7a6500', g2: '#8a3a16', g3: '#7a0019', heroink: '#fff8e1' } },
  { n: 'Bauplan', fx: 'bauplan', l: { bg: '#f2f6fb', surface: '#fff', 'surface-2': '#e5eef8', ink: '#0d2645', 'ink-2': '#4a6283', line: '#cddbec', a1: '#1f5fae', a1s: '#c8dbf4', a2: '#d9701a', a2s: '#fbdcc0', a3: '#ffd166', a3d: '#d9a520', a3s: '#fff1cc', a3ink: '#2a1f00', g1: '#174684', g2: '#1f5fae', g3: '#2a73c4', heroink: '#ffffff' }, d: { bg: '#0b1626', surface: '#122238', 'surface-2': '#182b45', ink: '#e6f0ff', 'ink-2': '#9fb4d3', line: '#24395a', a1: '#7fb2f0', a1s: '#1d3a63', a2: '#ffa45c', a2s: '#4a2a12', a3: '#ffd166', a3d: '#e0b347', a3s: '#3a3016', a3ink: '#2a1f00', g1: '#0f2c55', g2: '#123a6e', g3: '#1a4a85', heroink: '#e6f0ff' } },
  { n: 'Synthwave', fx: 'synth', l: { bg: '#fbf6ff', surface: '#fff', 'surface-2': '#f3e9ff', ink: '#22123a', 'ink-2': '#6a5584', line: '#e8daf7', a1: '#b5179e', a1s: '#f5c6fb', a2: '#0e7490', a2s: '#bdeefb', a3: '#fb923c', a3d: '#d9690f', a3s: '#ffe3cc', a3ink: '#2a1100', g1: '#240c46', g2: '#6d1a85', g3: '#e2507a', heroink: '#ffffff' }, d: { bg: '#120b1f', surface: '#1c1230', 'surface-2': '#25183d', ink: '#f6ecff', 'ink-2': '#bba7d6', line: '#352452', a1: '#f472f6', a1s: '#4a1650', a2: '#22d3ee', a2s: '#0f3a45', a3: '#fb923c', a3d: '#f07a1f', a3s: '#40220f', a3ink: '#2a1100', g1: '#170830', g2: '#45105a', g3: '#9a2c63', heroink: '#ffffff' } },
  { n: 'Aquarell', fx: 'aquarell', l: { bg: '#fbfaf7', surface: '#fff', 'surface-2': '#f1f4f6', ink: '#2b2e3a', 'ink-2': '#6b6f7e', line: '#e3e6ea', a1: '#2f6f96', a1s: '#cfe3f0', a2: '#c23f51', a2s: '#f6d0d5', a3: '#edae49', a3d: '#c88a1f', a3s: '#fbebcc', a3ink: '#2e2000', g1: '#e3eef5', g2: '#f8e3e6', g3: '#fbf0dc', heroink: '#2b2e3a' }, d: { bg: '#1a1c22', surface: '#23262e', 'surface-2': '#2b2f38', ink: '#eef0f4', 'ink-2': '#b0b5c2', line: '#363a45', a1: '#7fb8dc', a1s: '#1f3a4d', a2: '#ee8a98', a2s: '#4a2229', a3: '#f2c069', a3d: '#e0a43c', a3s: '#3d3018', a3ink: '#2e2000', g1: '#203445', g2: '#40262e', g3: '#3f3420', heroink: '#f4f5f8' } },
  { n: 'Weihnachten', fx: 'winter', l: { bg: '#fbf8f3', surface: '#fff', 'surface-2': '#f5eee6', ink: '#2b1d1d', 'ink-2': '#6e5a55', line: '#ecdcd2', a1: '#b3202f', a1s: '#f6c9cd', a2: '#1f6b45', a2s: '#c4e6d2', a3: '#e2b54a', a3d: '#b8891c', a3s: '#f8edcf', a3ink: '#2b1f00', g1: '#173f2f', g2: '#22604a', g3: '#a61d2c', heroink: '#ffffff' }, d: { bg: '#10161a', surface: '#18212a', 'surface-2': '#1f2a35', ink: '#f1f5f8', 'ink-2': '#a9b6c2', line: '#2b3846', a1: '#ff7a85', a1s: '#4a1b20', a2: '#6fd39c', a2s: '#173a2a', a3: '#f2cd6b', a3d: '#e3b341', a3s: '#3b3218', a3ink: '#2b1f00', g1: '#0b2433', g2: '#103a4d', g3: '#5a1520', heroink: '#ffffff' } },
];
/* Symbole für die Paletten mit eigenem Kopf-Effekt und für „Hack“ (statt der drei Farbstreifen) */
const PAL_ICONS = {
  comic: '<svg viewBox="0 0 32 32"><path d="M16 1l3 7 7-4-2 8 8 2-7 4 4 7-8-2-2 8-4-7-5 5v-8l-8-1 6-5-5-6 8 1z" fill="#ffd400" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/><text x="16" y="19.5" font-family="Arial Black,Impact,sans-serif" font-size="8.5" font-weight="900" text-anchor="middle" fill="#e4002b">POW</text></svg>',
  bauplan: '<svg viewBox="0 0 32 32"><rect width="32" height="32" rx="4" fill="#1f5fae"/><path d="M0 8h32M0 16h32M0 24h32M8 0v32M16 0v32M24 0v32" stroke="#fff" stroke-opacity=".25"/><circle cx="16" cy="17" r="9" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M16 3v6M16 3l-4 22M16 3l4 22" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><circle cx="16" cy="4" r="1.8" fill="#ffd166"/></svg>',
  synth: '<svg viewBox="0 0 32 32"><rect width="32" height="32" rx="4" fill="#2a0f4f"/><defs><linearGradient id="pfsun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe259"/><stop offset="1" stop-color="#ff4f9a"/></linearGradient></defs><path d="M7 17a9 9 0 0 1 18 0z" fill="url(#pfsun)"/><path d="M7.4 13.6h17.2M7.1 15.4h17.8" stroke="#2a0f4f" stroke-width="1"/><path d="M0 19h32M0 22h32M0 26h32M16 19v13M11 19l-6 13M21 19l6 13M6 19 -4 32M26 19l10 13" stroke="#ff5adc" stroke-width="1"/></svg>',
  aquarell: '<svg viewBox="0 0 32 32"><rect width="32" height="32" rx="4" fill="#fbfaf7"/><circle cx="10" cy="11" r="7" fill="#2f6f96" opacity=".45"/><circle cx="20" cy="9" r="6" fill="#c23f51" opacity=".4"/><circle cx="15" cy="20" r="7" fill="#edae49" opacity=".5"/><path d="M27 4 17 22" stroke="#7a5230" stroke-width="2.4" stroke-linecap="round"/><path d="M17 22c-2 1-3 4-5 5 3 0 6-1 7-3z" fill="#2b2e3a"/></svg>',
  winter: '<svg viewBox="0 0 32 32"><rect width="32" height="32" rx="4" fill="#e9f3fb"/><path d="M6 15c3-9 14-12 21-7l-3 3c-4-2-8-2-11 1z" fill="#c8102e"/><circle cx="26" cy="9" r="2.6" fill="#fff" stroke="#ccc" stroke-width=".6"/><rect x="5" y="14" width="22" height="4" rx="2" fill="#fff" stroke="#ddd" stroke-width=".6"/><circle cx="16" cy="21" r="6" fill="#f6c8a8"/><path d="M8 21c0 7 4 10 8 10s8-3 8-10c-2 2-4 3-8 3s-6-1-8-3z" fill="#fff" stroke="#ddd" stroke-width=".6"/><circle cx="13.5" cy="20" r="1" fill="#333"/><circle cx="18.5" cy="20" r="1" fill="#333"/><circle cx="16" cy="22.6" r="1.4" fill="#e8737a"/></svg>',
  notiz: '<svg viewBox="0 0 32 32"><rect width="32" height="32" rx="4" fill="#fffdf5"/><g fill="#d9d2bb"><circle cx="5" cy="5" r="1.2"/><circle cx="13" cy="5" r="1.2"/><circle cx="21" cy="5" r="1.2"/><circle cx="29" cy="5" r="1.2"/><circle cx="5" cy="13" r="1.2"/><circle cx="5" cy="21" r="1.2"/><circle cx="5" cy="29" r="1.2"/></g><g transform="rotate(-6 18 18)"><rect x="10" y="10" width="17" height="17" rx="2" fill="#1a1a2e"/><rect x="8" y="8" width="17" height="17" rx="2" fill="#ffd43b" stroke="#1a1a2e" stroke-width="1.8"/><path d="M12 14h9M12 18h6" stroke="#1a1a2e" stroke-width="1.6" stroke-linecap="round"/></g></svg>',
  zeitung: '<svg viewBox="0 0 32 32"><rect width="32" height="32" rx="4" fill="#f3efe4"/><path d="M5 6h22M5 11h22" stroke="#1b1a17" stroke-width="1.2"/><text x="16" y="10.2" font-family="Georgia,serif" font-size="5.2" font-weight="700" text-anchor="middle" fill="#1b1a17">TAGBLATT</text><g stroke="#1b1a17" stroke-width="1.1" opacity=".75"><path d="M5 15h10M5 18h10M5 21h10M5 24h10M5 27h7M17 15h10M17 18h10M17 21h10M17 24h10M17 27h8"/></g><rect x="17" y="14" width="10" height="7" fill="#9b1c1c" opacity=".85"/></svg>',
  chat: '<svg viewBox="0 0 32 32"><rect width="32" height="32" rx="4" fill="#e9eef3"/><rect x="3" y="5" width="18" height="8" rx="4" fill="#fff" stroke="#c9d3dc"/><rect x="11" y="15" width="18" height="8" rx="4" fill="#cdeedb"/><rect x="3" y="25" width="12" height="4" rx="2" fill="#fff" stroke="#c9d3dc"/><circle cx="25" cy="7" r="3" fill="#1a7f5a"/></svg>',
  album: '<svg viewBox="0 0 32 32"><rect width="32" height="32" rx="4" fill="#fdf3e3"/><circle cx="10" cy="11" r="6" fill="#ffcf3f" stroke="#fff" stroke-width="1.6"/><path d="M22 4.5l1.9 3.9 4.3.6-3.1 3 .7 4.3-3.8-2-3.8 2 .7-4.3-3.1-3 4.3-.6z" fill="#f15bb5" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/><circle cx="10" cy="23" r="5.5" fill="none" stroke="#c9b48f" stroke-width="1.3" stroke-dasharray="2 2"/><rect x="17" y="18" width="10" height="10" rx="3" fill="#7b4fe0" stroke="#fff" stroke-width="1.6" transform="rotate(8 22 23)"/></svg>',
  forscher: '<svg viewBox="0 0 32 32"><rect width="32" height="32" rx="4" fill="#f6f9fc"/><path d="M0 6h32M0 12h32M0 18h32M0 24h32M6 0v32M12 0v32M18 0v32M24 0v32" stroke="#c9d6e3" stroke-width=".8"/><rect x="5" y="6" width="17" height="22" rx="2" fill="#fff" stroke="#1f2a37" stroke-width="1.3"/><rect x="10" y="4" width="7" height="4" rx="1.5" fill="#9aa7b4" stroke="#1f2a37" stroke-width="1"/><rect x="22" y="9" width="6" height="5" rx="1" fill="#ffd54a" stroke="#1f2a37"/><rect x="22" y="15" width="6" height="5" rx="1" fill="#7db8f0" stroke="#1f2a37"/><rect x="22" y="21" width="6" height="5" rx="1" fill="#ff8f84" stroke="#1f2a37"/><path d="M8 13h10M8 17h8M8 21h10" stroke="#1d63a8" stroke-width="1.2" stroke-linecap="round"/></svg>',
  karte: '<svg viewBox="0 0 32 32"><rect width="32" height="32" rx="4" fill="#f1e2c2"/><path d="M5 27c6-2 3-9 9-11s5-8 12-9" fill="none" stroke="#8a5a2b" stroke-width="1.6" stroke-dasharray="2.2 2.2" stroke-linecap="round"/><circle cx="5" cy="27" r="2.4" fill="#2f5d50"/><circle cx="14" cy="16" r="2.4" fill="#2f5d50"/><path d="M23 4.5l4 4M27 4.5l-4 4" stroke="#a3271f" stroke-width="2" stroke-linecap="round"/></svg>',
  level: '<svg viewBox="0 0 32 32"><defs><linearGradient id="pflv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b5bdb"/><stop offset="1" stop-color="#ae3ec9"/></linearGradient></defs><rect width="32" height="32" rx="4" fill="url(#pflv)"/><g stroke="#13213a" stroke-width=".8"><rect x="4" y="5" width="10" height="10" rx="2.5" fill="#69db7c"/><rect x="18" y="5" width="10" height="10" rx="2.5" fill="#ffc43d"/><rect x="4" y="18" width="10" height="10" rx="2.5" fill="#fff"/><rect x="18" y="18" width="10" height="10" rx="2.5" fill="#c9d8ee"/></g><path d="M9 8.2l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" fill="#fff"/><path d="M21 24v-2.5a2 2 0 0 1 4 0V24" fill="none" stroke="#13213a" stroke-width="1.2"/><rect x="20" y="23.5" width="6" height="3.5" rx="1" fill="#13213a"/></svg>',
  hack: '<svg viewBox="0 0 32 32"><rect width="32" height="32" rx="4" fill="#050b06"/><g font-family="monospace" font-size="6" font-weight="700" fill="#5fe08a"><text x="3" y="7">1</text><text x="3" y="14" opacity=".7">0</text><text x="3" y="21" opacity=".4">ア</text><text x="11" y="11" opacity=".5">ﾊ</text><text x="11" y="18">1</text><text x="11" y="25" opacity=".7">0</text><text x="19" y="6" opacity=".4">0</text><text x="19" y="13" opacity=".8">ｼ</text><text x="19" y="20">1</text><text x="19" y="27" opacity=".5">1</text><text x="26" y="9">0</text><text x="26" y="16" opacity=".6">1</text><text x="26" y="30" opacity=".9">ﾂ</text></g></svg>'
};
/* Stil „Hack“ (intern 'grid'; wie die FlowPad-Challenges des Informatik-9-Kurses): immer dunkel, Raster-Kopf mit grün
   leuchtendem Pixel-Totenkopf (Standard-Kopfbild), Aufgabenkarten mit farbiger Kante und Pixel-Schild „#1 · FORMEL“.
   Ersetzt Farbpalette und Hell/Dunkel. */
/** Bild-Adresse für CSS url(…) ohne Anführungszeichen: Klammern, Anführungszeichen, Leerzeichen und \ prozent-kodieren –
 *  SVGs der KI enthalten fast immer „url(#verlauf)“, „translate(…)“ o. Ä., die sonst die CSS-Angabe vorzeitig beenden. */
const cssUrl = s => String(s).replace(/[()'"\s\\]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0'));
const HACK_SKULL = 'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="#5fe08a" d="M4 2h8v1h1v1h1v5h-1v2h-2v2H5v-2H3V9H2V4h1V3h1zM5 6v2h2V6zm4 0v2h2V6zM7 9v1h2V9zM6 12h1v1H6zm3 0h1v1H9z"/></svg>');
export const GRID_THEME = {
  hell: { bg: '#f5f3fb', surface: '#fff', 'surface-2': '#efebf8', ink: '#1d1a2e', 'ink-2': '#625c78', line: '#e2dcef', a1: '#3b63c4', a1s: '#c9d6f5', a2: '#c2477f', a2s: '#f5cfe0', a3: '#f6cf45', a3d: '#c99a06', a3s: '#fdf3c8', a3ink: '#2b2300', g1: '#15122a', g2: '#15122a', g3: '#15122a', heroink: '#eef', good: '#1f8f55', bad: '#c23b3b' },
  dunkel: { bg: '#12101f', surface: '#1d1a30', 'surface-2': '#26223d', ink: '#f1eefa', 'ink-2': '#b5aed0', line: '#36304f', a1: '#9db6f5', a1s: '#2c3a66', a2: '#f29cc2', a2s: '#4a2238', a3: '#f6cf45', a3d: '#e3b341', a3s: '#3d3112', a3ink: '#2b2300', g1: '#15122a', g2: '#15122a', g3: '#15122a', heroink: '#eef', good: '#78d29d', bad: '#ff8a8a' },
};
/* Stil „Lumi“ (Standard für Befragungen, wie die Lumi-Coaching-App): Nachtblau mit Pixel-Sternen, Inhalt auf einem
   Papierblatt mit hartem Schatten, als Kopfbild die animierte Pixel-Eule Lumi. Immer hell. */
export const LUMI_OWL = 'data:image/gif;base64,R0lGODlhGgAaAIcAAP/////2yf/yxf/liuXh/8vE///kjP/SP/+1R/+eu6mc/4588CskQAAAAAECAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACH/C05FVFNDQVBFMi4wAwEAAAAh+QQJDwA/ACwAAAAAGgAaAAAIwQB/CBxIUKCAgggTIhRg4KDChwshFjQgseIPAwco/mDAACJHhRo3LuiYkMHIiiZHclzJccFJgQQUpnRJs+ZLAgViFjQJoGdPlz5/ktS5c0FPBj+NAkAK4KVMoxyTLmXqtKRSnwgQBG1K8mmCmllrfu1qleaAs2hrkkVo0iTatwNGVmUrF27atggLDEzJwO5ZvgULKNAr0iXaAAHSulz7g3BhwwMSn1UrcaZNygJDsmXJ+aNFgVkJhv5MurTp06gtBgQAIfkECQ8APwAsAAAAABoAGgCH//////bJ/+WK5eH/y8T//+SM/9I//7VH/567qZz/jnzwKyRAAAAAAQIDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACLcAfwgcSLCgwYMIBRZIyLBhw4UOHxqAuGABw4oIIf5YoMDiQY4eLyroWLFkxZEhByDkOLKlS5QCBxBQWZAjgJs3R+LM6ZFmTQU3F+QECkAogI4iixrVWZFn0p0HDuw8GvKjAgQuo7rEWtUgy5ECwop12fUnR7FoBXREmhCkgrRjQRokMJDlArhh7RYkkIDuxpZiAwQYC3NvXZdhB4cl2/DrS8YK25qcjDGiwKgEMVvezLmz588RAwIAIfkECQ8APwAsAAAAABoAGgCH//////bJ/+WK5eH//+SMy8T//7VH/9I//567jnzwKyRAAAAAAQIDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACLYAfwgcSLCgwYMIBRJIyLBhw4UOHx6AqEABw4oIIf5QkMDiQY4eLyboWLFkxZEhByDkOLKlS5QCBxRQWZAjgJs3R+LM6ZFmzQQ3FeQECkAogI4iixrVWZFn0p0GDOw8GvJjAgQuo7rEWtUgy5ECwop12fUnR7FoBXREmhBkgrRjQRr0yVIB3LB1C8qk+VVsgABjYeod+PWtAMBhyTYs/LJlSI1eTUrGGFFgVIKXK2vezLmz54gBAQAh+QQJDwA/ACwAAAAAGgAaAIf/////9sn/5Yrl4f//5Iz/0j/LxP//tUf/nruOfPArJEAAAAABAgMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIsgB/CBxIsKDBgwgFEkjIsGHDhQ4fFoCoQAHDiggh/lCQwOJBjh4vJuhYsWTFkSETchzJsiXKgQY+JgBAk+bImjZTGuRIU4HNmQB8AugoMqjQmxVzFsV54ADOoToLckTQsmlLqlEJrhwpoKvXllkHgkzgtayAjkRVojX7FaTBAWJRsu26UucAA3A3svQaIMDXlwXz6t0rwG9XsA23ukSsUKXJxxgjCmxKkLLky5gza94cMSAAIfkECQ8APwAsAAAAABoAGgCH//////bJ//LF/+WK5eH//+SMy8T//7VH/567jnzwKyRAAAAAAQIDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACLQAfwgcSLCgwYMIBRZIyLBhQwEOHQooAPGHAgUMLyKsaDEBxoMKPDoM6fGiyYsJRDYkmbKlS5U/DIBMAKBmzZQ2b35EGLKmgps0AfwEAHOm0KE4L+rMGNTmgQM5ie6cicDlU5dVpxpkmWCA168utRYMGfKr2QEei25NexYsWYMEBpJU0Nbr3IIEDMTtmPJrgABgU4rdy7fvAMBew658yRjmQp4nI2uMKPApQcuUM2vezLlzxIAAIfkECQ8APwAsAAAAABoAGgCH//////bJ//LF/+WK/+SMy8T//7VH/567jnzwKyRAAAAAAQIDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACK4AfwgcSLCgwYMIBRJIyLBhQwEOHQogAPFHggQMLyKsaBEBxoMJPDoM6fGiyYsIRDYkmbKlS5U/CoBEAKBmzZQ2b35EGLJmgps0AfwEAHOm0KE4L+rMGNSmAQM5ie6cecDlU5dVpxpkiWCA168utRYMGfKr2QEei25NexYsWaYe23olKVamQJZfAwQAm1IsQa5e93oNu/KlYZgLeZ5crDGiwKcEITueTLmy5csRAwIAIfkECQ8APwAsAAAAABoAGgCH//////bJ//LF/+WK/+SMy8T//7VH/567jnzwKyRAAAAAAQIDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACLIAfwgcSLCgwYMIBRJIyLBhQwEOHQogAPFHggQMLyKsaBEBxoMJPDoM6fGiyYsIRDYkmbKlS5U/CoBEAKBmzZQ2b35EGLJmgps0AfwEAHOm0KE4L+rMGNSmAQM5ie6cecDlU5dVpxpkiWCA168utRYMGfKr2QEei25NexYsWaYe23olKVamQJZfAwQAm1IsQa5e93oNK5Dj2JeIVU40/PekY40DGRt8SpByxMuYM2vezDkgACH5BAkPAD8ALAAAAAAaABoAh//////2yf/yxf/liv/kjMvE//+1R/+eu4588CskQAAAAAECAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAivAH8IHEiwoMGDCAUSSMiwocOHDhcKTJCAIUWHCRBUPJhxo0UEGimKpAjSY8KMIFOqLDmwAEcEAGLGBClzpkmDGWMmmAkTwE4AGj/6/EmTok2hNQ0YqAn0ZsGMB1QqVRnVKUGUIAdo3arS6sCOCLaKHaAx6MmyY7l2/KgxrVaUTl1OTLk1QACuLM/SHXBXa1eBAhBiXfn3hwACgTmOXHxxYOKESglGhki5suXLmB8GBAAh+QQJDwA/ACwAAAAAGgAaAIf/////9sn/8sX/5Yr/5IzLxP//tUf/nruOfPArJEAAAAABAgMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIsQB/CBxIUKCAgggTIhRA4KDChwshSpyokMDABAkgYpyYAEHGhB0/akTgEaNJjCRFPuxIsqXLlAMLgEQAoGZNkjZvqkTYEUACmzh/6hyJEWhJoDsL9sxpwEBOAB5HHnDZ1OXUpARZkhzAtatLrBc9IuhKdoBYsAJDji3L9exIj2y5skwqM23LrgECeIW50iVXvW1bfnTI86XhqD8YElZ6svHGgYsTNiU4maLly5gza94cEAAh+QQJDwA/ACwAAAAAGgAaAIf/////9sn/8sX/5Yr/5IzLxP//0j//tUf/nruOfPArJEAAAAABAgMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIsAB/CBxIUKCAgggTIhRA4KDChwshSpyokMBABQogYpyoIEHGhB0/akzgEaNJjCRFPuxIsqXLlAMLgEwAoGZNkjZvqkTYEYACmzh/6hyJEWhJoDsL9sx54EBOAB5HInDZ1OXUpARZkhzAtatLrBc9JuhKdoBYsAJDji3L9exIj2y5skwqM23LrgECeIW50iVXvW1bfrQ486XhwQYI8zzJeONAxQqbEpRMsbLly5gzaw4IACH5BAkPAD8ALAAAAAAaABoAh//////2yf/yxf/liuXh///kjP/SP8vE//+1R/+eu4588CskQAAAAAECAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAi0AH8IHEhQoICCCBMiFFDgoMKHCyFKnKiwwMAFCyBinLhAQcaEHT9qVOARo0mMJEUSUNiRpMuXKQUSOLCyYEcAOHGSzKnzY02bCgAsyLlzaM+RGImWJCoSZFCeCBDwBOBxZIKXUV9ebYqwJckBYMO+5Aq0Y9izAzxWfRhSAVqxIUd6fAu2JdkDF12GDRBAbEy2L8H2BTtWoEWnMBN/LGDgcNeTkDcOdKwwKkHLFDNr3sy5s+eAACH5BAkPAD8ALAAAAAAaABoAh//////2yf/liuXh///kjMvE//+1R//SP/+eu4588CskQAAAAAECAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAiyAH8IHEhQIIGCCBMiJHDgoMKHCyFKnKjQ4Q8FCiBinKggQcaEHT9qTOARo0mMJEUOUNiRpMuXKQUOKLCyYEcAOHGSzKnzY02bCQAoyLlzaM+RGImWJCoSZFCeBgzwBOBxJIKXUV9ebYqwJUkBYMO+5Aq0Y9izAjxWfRgyAVqxIUd6fAu2JdkCA72GDRBAbEy2L8H2BTvWIEuYiNcytGjzpOONAxknjEqQMsXLmDNr3sw5IAAh+QQJDwA/ACwAAAAAGgAaAIf/////9sn/5Yrl4f//5IzLxP//0j//tUf/nruOfPArJEAAAAABAgMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAItwB/CBxIUCCBgggTIiRg4KDChwshSpyo0OEPBQogYpyoIEHGhB0/akzgEaNJjCRFDlDYkaTLlykFDiiwsmBHADhxksyp82NNmwkAKMi5c2jPkRiJliQqEmRQngcO8ATgcSSCl1FfXm2KsCVJAWDDvuQKtGPYswI8Vn0YMgFasSER/myp4C1YugVn1vQaNkAAsTHzDvTqVsBfsGMNsoTJeC1DizZPSt44EHLCqAQxU9zMubPnz6ADAgAh+QQJDwA/ACwAAAAAGgAaAIf/////9sn/5Yrl4f//5Iz/0j/LxP//tUf/nrupnP+OfPArJEAAAAABAgMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIuQB/CBxIUCCBgggTIiRQ4KDChwshSpyo0OGPBQsgYpy4QEHGhB0/alTgEaNJjCRFGlDYkaTLlykFGkiwsmBHADhxksyp82NNmwoALMi5c2jPkRiJliQqEmRQngcO8ATgcSSCl1FfXm2KsCVJAWDDvuQKtGPYswI8Vn0YUgFasSERDhjYcsFbsHULDjAw96LLsAECiI2pl+5LsILBjjXIEqbjtQwt2jxJeeNAyQmjEtRMsbPnz6BDiw4IACH5BAkPAD8ALAAAAAAaABoAh//////2yf/liuXh///kjP/SP8vE//+1R/+eu6mc/4588CskQAAAAAECAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAi7AH8IHEhQIIGCCBMiJFDgoMKHCyFKnKjQ4Y8FCyBinLhAQcaEHT9qVOARo0mMJEUaUNiRpMuXKQUaSLCyYEcAOHGSzKnzY02bCnAu0BkUwFAAHkcaPboTY0+lPA8c4IlUJEgFCF5KfZnVKsKWJAWIHfvSK9COY9MK8Jj0YUgFasmGRDhgYMsFccXeLTjAQN2LLscGCEA2Jl+7L8USFlvWIEuYkNsytGjzpOWNAyknlEqQM8XPoEOLHk06IAAh+QQJDwA/ACwAAAAAGgAaAIf/////9sn/8sX/5Yrl4f//5IzLxP//0j//tUf/nrupnP+OfPArJEAAAAABAgMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIwwB/CBxIUGCBgggTIixw4KDChwshFhQgseIPAQUo/mDAACJHhRo3LuiYkMHIiiZHclzJccFJgQYUpnRJs+ZLAwpiFjQJoGdPlz5/ktS5c0FPBj+NAkAK4KVMoxyTLmXqtKRSnwgQBG1K8mmCmllrfu1qleaAs2hrkkVo0iTatwNGVmUrF27atggJDEzJwO5ZvgUJGNAr0iXaAAHSulz7g3BhwwMSn1Vr8KnNyyQZOmTLsvPHgZsVZiU42qLp06hTq14dEAAh+QQJDwA/ACwAAAAAGgAaAIf/////9sn/8sX/5Yr/5IzLxP//0j//tUf/nrupnP+OfPArJEAAAAABAgMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIvwB/CBxIUCCBgggTIiRg4KDChwshFhQgseIPAQQo/liwACJHhRo3KuiYcMHIiiZHclzJUcFJgQUUpnRJs+bLAgliFjQJoGdPlz5/ktS5U0HPBT+NAkAK4KVMoxyTLmXqtKRSnwcOBG1K8imCmllrfu1qleaAs2hrkkVo0iTatwNGVmUrF27atgiJplxg9+zegjh1zkQbIEBal2t/6K151vBZtQaf2pxMkqFDtiwzfxx4WWFWgp8tih5NurTp0wEBACH5BAkPAD8ALAAAAAAaABoAh//////2yf/yxf/lisvE///kjP/SP/+1R/+eu6mc/4588CskQAAAAAECAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAjAAH8IHEhQYIGCCBMiLGDgoMKHCyEWFCCx4g8BBSj+WLAAIkeFGjcq6JhwwciKJkdyXMlRwUmBBBSmdEmz5ksCCWIWNAmgZ0+XPn+S1LlTQc8FP40CQArgpUyjHJMuZeq0pFKfBw4EbUryKYKaWWt+7WqV5oCzaGuSRWjSJNq3A0ZWZSsXbtq2CImmXGD37N6COHXORBsgQFqXa3/orXnW8Fm1AkMWtUmZJEbJBFlqXkkQM8KsBEFbHE26tOnTqAMCACH5BAkPAD8ALAAAAAAaABoAh//////2yf/yxf/liv/kjMvE///SP/+1R/+eu6mc/4588CskQAAAAAECAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAi/AH8IHEhQIIGCCBMiJGDgoMKHCyEWdChRIkOHCxZAzKiQ4gIFGhN+DLlRAciMKDOaJFlA4UeTMGOuFFggQcuCHwHo1GlyJ8+QN3Eq0LmA51AARQGALIk0ac+MP5n6PHDAp1KSIhUgiEk15lasCF+aHEC2bEywQj+WXTsA5NKHIxWwNTsSYdCXC+aSxVuw5k2xZQMEMDuz70CxcgcMJntWoACXMiO/FUDgsciUmDkOtPyQKkHPFUOLHk26tOmEAQEAIfkECQ8APwAsAAAAABoAGgCH//////bJ//LF/+WKy8T//+SM/9I//7VH/567qZz/jnzwKyRAAAAAAQIDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACL8AfwgcSFCggIIIEyIUUOCgwocLIRYsILHijwIGKP5YsAAiR4UaNyromHDByIomR3JcyVHBSYEEFKZ0SbPmSwIJYhY0CaBnT5c+f5LUuVNBzwU/jQJACuClTKMcky5l6rSkUp8HDgRtSvIpgppZa37tapXmgLNoa5JFaNIk2rcDRlZlKxdu2rYIiaZcYPfs3oI4dc5EGyBAWpdrf+itedbwWbUGn9qcTJKhQ7YsM38ceFlhVoKfLYoeTbq06dMBAQAh+QQJDwA/ACwAAAAAGgAaAIf/////9sn/8sX/5YrLxP//5Iz/0j//tUf/nrupnP+OfPArJEAAAAABAgMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIvAB/CBxIUKCAgggTIhRQ4KDChwshFiwgseKPAgYo/liwACJHhRo3KuiYcMHIiiZHclzJUcFJgQQUpnRJs+ZLAgliFjQJoGdPlz5/ktS5U0HPBT+NAkAK4KVMoxyTLmXqtKRSnwcOBG1K8imCmllrfu1qleaAs2hrkkVo0iTatwNGVmUrF27atgiJplxg9+zegjh1zkQbIEBal2t/6K151vBZtRJn2oQsMCRblpg/WhSYlWDnzaBDix5N2mJAADs=';
/* Lumi-Hintergrund hell: fast weißer Lavendel-Sternenhimmel #faf8ff (Pixel-Sterne lila und gold); dunkel: LUMI_STARS_NACHT (12.12.2026) */
export const LUMI_STARS = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAIAAABt+uBvAAAB8ElEQVR4Xu2czU7CQBRGCxtq1KdgIbghvpYPxFu4cuXGR9Cw0MKCdyCCodUEjGncNGLHftPJ/Jyzh5Bvzr13pjQz+CiPGZxmSDh/E0NAr89lf8s8oMTiN6hXYiixXkk3oOXCqHMlGtByUb5vDyYZpdukl4tyMstbyzPdgAxJtMTMISD2QRqSQb3u8T2BJk2JaUgllgIERIlpYBAGaWAQBmlgEAZp/GLQuqg6f+fj/bbzZ/2keRZbF1VVHkf5YDwd+fmLHdM0aDwdRZnOy9O+W7Kc5mnSGox5DNLAIAzSwCAM0sAgDNLAIAw6geHfwuEZ9HD31rbqRlzftL8clGUcVtsIzyDHEBBNWgODMEgDgzBIA4MwSAODMOgHw9NpA/44xCANehAGaWCQ9wZ1Gy7KW17/Isgpti6qcn/Iz4YO3vIKMqAs+87IQTo8k26HJu19k/YcDMIgDQzCIA0MMjao25Y/ekLdSTuDEjMusVBwdo6vCcyg+hzvMqPwepCzc3xNeAE5JrAScw8BRTfFHJOoQSY3KFob87vV3PGqipjfMmlhH7RbzT83RVgZTWb5+eXQ5JZJO2N+t5pfXN2Kq+ot7IOYYhqJTjFzCIgS08Cg9Ayy+7QoNoPq+48sZhThPsjuE7UIA7JLbCVmHQJKb4rZ5QvwWKdIr59bqwAAAABJRU5ErkJggg==';
/** Lumi-Nachthimmel (dunkel) – für Beamer-Ansichten mit heller Schrift (probe: Umfrage-Ergebnisse) */
export const LUMI_STARS_NACHT = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAIAAABt+uBvAAACEElEQVR4Xu2cMU4CQRSGB+MRjEI2bIKWkNissbEhsbCipfME3sMj6BVMrDyDjZErGBIIgWNYLFGCLvvYNzPszH5fQcUm8O/3ZvYN4bXO01sDxRwRzm5iCOj66sbdbW5RYvEb5JQYSswpzQ0oyzJJsg0NKMuyQb8vyehYkmJ8TCYTY9avu2EXYxfT0dA1SA4BuSwxp8/4NYFF2qVBTYA1CIN0YBAG6cAgDNKBQRikA4P2Nyjt9squKuTp+bHytfVkuxdLu71OO1muFrP5tJ6f2DPbJTabT6NM53IwrJYs3fz+axBswi6GQTowCIN0YBAG6cAgDNKBQRhUgPBn4fAMerh/LbvrIj4+3yXvo1mlxHSEV2KeISBKTAcGYZAODMIgHRiEQToaZJCwO92CXowS09GgEqsGAVFiOg5vULXNpdO+0H1xKYcPSHj0uUmnfXF6kvrJKMj/rC5XX8asX11zeIOqkWfkgVAD8gYBsc3rwCAM0oFBGKTj16Bqj/zRw4EZJaYjvEXaT4/6Q2AB+ezjcwLr5n328TmBGeTtlCPUEvNPeAZ5hoB4DvoPyQRFa4v0eJSU3YZ6IZ8yaWGbH4+Su+GZMeblbVGvGIqRT5k0xkYvNh4lAaWzLzSrLNI62OYxSAcGYZCOCA3SzD/6S2wB5fOPLGYU2IFZKflcKIvToWIzyG46QZ4oeiZCg+xCQCV8A/ehUqQKZCMaAAAAAElFTkSuQmCC';
/** Lumi im Dunkelmodus: Nachthimmel, Karten in dunklem Violett */
export const LUMI_THEME_DUNKEL = { bg: '#2a2550', surface: '#322c5e', 'surface-2': '#3c3570', ink: '#f3f0ff', 'ink-2': '#c4bde8', line: '#4d4585', a1: '#b6a8ff', a1s: '#3d3570', a2: '#c9bcff', a2s: '#3a3368', a3: '#ffe58a', a3d: '#ffcf5c', a3s: '#4a3f22', a3ink: '#2b2440', g1: '#0e0b22', g2: '#221e44', g3: '#3a3465', heroink: '#f6f4fc', good: '#7fd3a8', bad: '#ff9bbd' };
export const LUMI_THEME = { bg: '#f6f4fc', surface: '#ffffff', 'surface-2': '#e6e2f5', ink: '#2b2440', 'ink-2': '#595380', line: '#cfcae3', a1: '#5648a8', a1s: '#e6e2f5', a2: '#8e7cf0', a2s: '#ece8ff', a3: '#ffe58a', a3d: '#ffb547', a3s: '#fff6d6', a3ink: '#2b2440', g1: '#191532', g2: '#221e44', g3: '#3a3465', heroink: '#f6f4fc', good: '#36735a', bad: '#8a3554' };
/* Stil „Notizbuch“: Punktpapier, dicke dunkle Ränder mit harten Schatten, gelber Kopf, leicht gekippte Stationskarten links
   (bei wenig Platz, z. B. neben einer App, wandern sie als Nummern nach oben), Aufgaben als Klebezettel. Hell und dunkel. */
export const NOTIZ_THEME = {
  hell: { bg: '#fffdf5', surface: '#ffffff', 'surface-2': '#fff9db', ink: '#1a1a2e', 'ink-2': '#55556a', line: '#1a1a2e', a1: '#c2185b', a1s: '#ffd6e5', a2: '#6d3fc4', a2s: '#efe5ff', a3: '#ffd43b', a3d: '#1a1a2e', a3s: '#fff9db', a3ink: '#1a1a2e', g1: '#ffd43b', g2: '#ffd43b', g3: '#ffd43b', heroink: '#1a1a2e', good: '#0a7f43', bad: '#c81e1e' },
  dunkel: { bg: '#1b1b30', surface: '#26263f', 'surface-2': '#302c3a', ink: '#fbf7e8', 'ink-2': '#c9c6da', line: '#e9e4d0', a1: '#ff8fbf', a1s: '#4a2238', a2: '#c9a6ff', a2s: '#33264d', a3: '#ffd43b', a3d: '#e9e4d0', a3s: '#3a3420', a3ink: '#1a1a2e', g1: '#e8bd2a', g2: '#e8bd2a', g3: '#e8bd2a', heroink: '#1a1a2e', good: '#80ed99', bad: '#ff8a8a' },
};
/* Stil „Zeitung“ (Oberstufe, Deutsch/Geschichte): Zeitungspapier, Titelkopf in Serifen, Stationen als Inhaltsverzeichnis, Text in Spalten */
export const ZEITUNG_THEME = {
  hell: { bg: '#f3efe4', surface: '#fbf9f2', 'surface-2': '#ebe5d4', ink: '#1b1a17', 'ink-2': '#55524a', line: '#1b1a17', a1: '#9b1c1c', a1s: '#f1d9d4', a2: '#1b1a17', a2s: '#e6e0cf', a3: '#1b1a17', a3d: '#1b1a17', a3s: '#ebe5d4', a3ink: '#fbf9f2', g1: '#f3efe4', g2: '#f3efe4', g3: '#f3efe4', heroink: '#1b1a17', good: '#2f6b3a', bad: '#9b1c1c' },
  dunkel: { bg: '#1c1b18', surface: '#25231f', 'surface-2': '#302d27', ink: '#ece6d6', 'ink-2': '#b8b1a0', line: '#ece6d6', a1: '#f08a7e', a1s: '#4a2620', a2: '#ece6d6', a2s: '#3a362e', a3: '#ece6d6', a3d: '#ece6d6', a3s: '#302d27', a3ink: '#1c1b18', g1: '#1c1b18', g2: '#1c1b18', g3: '#1c1b18', heroink: '#ece6d6', good: '#8fd19e', bad: '#f08a7e' },
};
/* Stil „Chat“ (Mittelstufe): Stationen als Chat-Liste, Inhalte als Verlauf mit Sprechblasen, Aufgaben als Umfrage-Karten */
export const CHAT_THEME = {
  hell: { bg: '#e9eef3', surface: '#ffffff', 'surface-2': '#dcf3e4', ink: '#17212b', 'ink-2': '#5b6b78', line: '#d3dbe3', a1: '#1a7f5a', a1s: '#d2f1e2', a2: '#2b6cb0', a2s: '#dbe8f7', a3: '#1a7f5a', a3d: '#14644a', a3s: '#e6f6ee', a3ink: '#ffffff', g1: '#1a7f5a', g2: '#1a7f5a', g3: '#1a7f5a', heroink: '#ffffff', good: '#1a7f5a', bad: '#c23b3b' },
  dunkel: { bg: '#0f171e', surface: '#1b2630', 'surface-2': '#173c2e', ink: '#e8eef3', 'ink-2': '#9aabb8', line: '#2c3a46', a1: '#4cd69b', a1s: '#173c2e', a2: '#7db4f0', a2s: '#1f3550', a3: '#2fae7a', a3d: '#4cd69b', a3s: '#16302a', a3ink: '#06140e', g1: '#17503b', g2: '#17503b', g3: '#17503b', heroink: '#ffffff', good: '#4cd69b', bad: '#ff8a8a' },
};
/* Stil „Stickeralbum“ (Unterstufe): Stationen als Sticker-Plätze in einem Album, jede geschaffte Station klebt einen Sticker ein */
export const ALBUM_THEME = {
  hell: { bg: '#fdf3e3', surface: '#ffffff', 'surface-2': '#fff6e8', ink: '#2a2340', 'ink-2': '#625a7c', line: '#e6d6bd', a1: '#6a3fd1', a1s: '#e7ddff', a2: '#d1356b', a2s: '#ffdce8', a3: '#ffcf3f', a3d: '#e0a500', a3s: '#fff4cc', a3ink: '#2a2340', g1: '#7b4fe0', g2: '#9b5de5', g3: '#f15bb5', heroink: '#ffffff', good: '#1f8f55', bad: '#c23b3b' },
  dunkel: { bg: '#1d1830', surface: '#2a2342', 'surface-2': '#332a50', ink: '#f6f1ff', 'ink-2': '#c4bbdd', line: '#463c66', a1: '#b79bff', a1s: '#3b2f66', a2: '#ff8fb8', a2s: '#4a2238', a3: '#ffcf3f', a3d: '#ffdf7a', a3s: '#3d3418', a3ink: '#2a2340', g1: '#4a2f8f', g2: '#5d3aa0', g3: '#8f2f6e', heroink: '#ffffff', good: '#78d29d', bad: '#ff8a8a' },
};
/* Stil „Forscherheft“ (MINT): Karopapier, Klemmbrett-Kopf, Stationen als Karteireiter am rechten Rand, Klebeband-Streifen */
export const FORSCHER_THEME = {
  hell: { bg: '#f6f9fc', surface: '#ffffff', 'surface-2': '#f1f6fb', ink: '#1f2a37', 'ink-2': '#556373', line: '#c9d6e3', a1: '#1d63a8', a1s: '#d6e6f7', a2: '#b0342a', a2s: '#f6dcd9', a3: '#ffd54a', a3d: '#c99a06', a3s: '#fff6d1', a3ink: '#1f2a37', g1: '#c89f6a', g2: '#c89f6a', g3: '#c89f6a', heroink: '#2a1d0e', good: '#1f7a45', bad: '#b0342a' },
  dunkel: { bg: '#0f1d29', surface: '#172a3a', 'surface-2': '#1c3346', ink: '#e6f0f7', 'ink-2': '#a6b9c9', line: '#2d4a61', a1: '#7db8f0', a1s: '#1d3a57', a2: '#ff8f84', a2s: '#4a2420', a3: '#ffd54a', a3d: '#ffe38a', a3s: '#3a3218', a3ink: '#1f2a37', g1: '#8a6a43', g2: '#8a6a43', g3: '#8a6a43', heroink: '#fff7e8', good: '#78d29d', bad: '#ff8f84' },
};
/* Stil „Schatzkarte“ (Unterstufe): Pergament, Stationen als Wegpunkte auf einem gestrichelten Pfad, Aufgaben als Quest-Karten mit Siegel */
export const KARTE_THEME = {
  hell: { bg: '#f1e2c2', surface: '#fbf3df', 'surface-2': '#f4e6c7', ink: '#3b2a1a', 'ink-2': '#6e5a44', line: '#c8a878', a1: '#8a3b12', a1s: '#f1d6c2', a2: '#2f5d50', a2s: '#d6e8e1', a3: '#d9a441', a3d: '#8a5a2b', a3s: '#f6e7c4', a3ink: '#2b1d10', g1: '#5a3418', g2: '#6b3f1d', g3: '#7d4a22', heroink: '#fbecc8', good: '#2f6b3a', bad: '#a3271f' },
  dunkel: { bg: '#1e1a14', surface: '#2a241b', 'surface-2': '#342c21', ink: '#f1e4c8', 'ink-2': '#c9b896', line: '#5a4a33', a1: '#f0a36b', a1s: '#4a2f1c', a2: '#7cc4ad', a2s: '#1f3a33', a3: '#e0b153', a3d: '#f0cf86', a3s: '#3a2f1c', a3ink: '#2b1d10', g1: '#2b1f12', g2: '#3a2915', g3: '#4a3318', heroink: '#fbecc8', good: '#8fd19e', bad: '#ff8a7a' },
};
/* Stil „Level-Auswahl“ (Challenges): Stationen als Level-Kacheln mit bis zu drei Sternen, gesperrte Level mit Schloss, Spiel-Optik */
export const LEVEL_THEME = {
  hell: { bg: '#eaf3ff', surface: '#ffffff', 'surface-2': '#f0f6ff', ink: '#13213a', 'ink-2': '#4c5d7a', line: '#c9d8ee', a1: '#3b5bdb', a1s: '#dbe4ff', a2: '#c2255c', a2s: '#ffdeeb', a3: '#ffc43d', a3d: '#d99a00', a3s: '#fff4d1', a3ink: '#13213a', g1: '#3b5bdb', g2: '#7048e8', g3: '#ae3ec9', heroink: '#ffffff', good: '#2b9348', bad: '#e03131' },
  dunkel: { bg: '#0d1426', surface: '#17213a', 'surface-2': '#1d2a48', ink: '#eef3ff', 'ink-2': '#a9b6d3', line: '#2c3b60', a1: '#8ea4ff', a1s: '#26336b', a2: '#ff8fb5', a2s: '#4a1f33', a3: '#ffc43d', a3d: '#ffd770', a3s: '#3a3014', a3ink: '#13213a', g1: '#2f3fa8', g2: '#5235b5', g3: '#7d2b99', heroink: '#ffffff', good: '#69db7c', bad: '#ff8787' },
};
/** Themes mit eigenem Aufbau: Stationen links (ab NB_SIDE_W Breite), sonst oben; hell und dunkel; Schrift beim Wählen */
export const SIDE_THEMES = { notiz: { c: NOTIZ_THEME, n: 'Notizbuch', font: 'hand', prog: 'Dein Fortschritt' }, zeitung: { c: ZEITUNG_THEME, n: 'Zeitung', font: 'elegant', prog: 'Gelesen' },
  chat: { c: CHAT_THEME, n: 'Chat', font: 'schlicht', prog: 'Erledigt' }, album: { c: ALBUM_THEME, n: 'Stickeralbum', font: 'hand', prog: 'Dein Album' },
  forscher: { c: FORSCHER_THEME, n: 'Forscherheft', font: 'hand', prog: 'Protokoll' }, karte: { c: KARTE_THEME, n: 'Schatzkarte', font: 'hand', prog: 'Dein Weg' }, level: { c: LEVEL_THEME, n: 'Level-Auswahl', font: 'schlicht', prog: 'Fortschritt' } };
/** Sichtbarkeit des Kopf-Musters, wenn die Lehrkraft sie nicht selbst eingestellt hat: im Stickeralbum deutlich zurückhaltender (Regler bei etwa 20 %) */
const PAT_OP_THEME = { album: 0.5 };
const patOp = D => D.patOpacity ?? PAT_OP_THEME[D.theme] ?? 1;
const GRID_KINDS = { formel: 'formel', diagramm: 'diagramm', lesen: 'lesen', 'ausfüllen': 'fill', fill: 'fill', tabelle: 'fill', 'kopf-hack': 'quiz', quiz: 'quiz' };
const FONTS = {
  pixel: { n: 'Pixel', d: '"Pixelify Sans", "Courier New", monospace', w: 700, ls: '0' },
  schlicht: { n: 'Schlicht', d: '"Atkinson Hyperlegible", -apple-system, system-ui, sans-serif', w: 700, ls: '-.01em' },
  elegant: { n: 'Elegant', d: '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif', w: 600, ls: '.005em' },
  hand: { n: 'Handwriting', d: '"Caveat", "Bradley Hand", "Segoe Print", cursive', w: 700, ls: '0' },
};
/* ---------- Eigene Farben (z. B. Design einer probe-App): sechs Grundfarben → alle Farben des Lernpfads ---------- */
export const HEX_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const hex6 = h => { h = String(h).trim().toLowerCase(); return h.length === 4 ? '#' + [...h.slice(1)].map(c => c + c).join('') : h; };
const rgbOf = h => { const x = hex6(h); return [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)); };
const mixHex = (a, b, t) => { const A = rgbOf(a), B = rgbOf(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const lumOf = h => { const [r, g, b] = rgbOf(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
export const contrastOf = (a, b) => { const x = lumOf(a), y = lumOf(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
/** c = { bg, surface, ink, line, a1, a2, a3?, kopf?: [1–3 Farben], kopfInk? } (geprüfte Hex-Farben) → alle Farben wie in PALETTES */
export function themeCols(c) {
  const dark = lumOf(c.bg) < .18, a3 = c.a3 || c.a2, k = (c.kopf || []).filter(x => HEX_RE.test(x));
  const g = k.length ? [k[0], k[1] || k[0], k[2] || k[1] || k[0]] : [c.a1, c.a2, a3].map(x => mixHex(x, c.surface, .72));
  const hi = HEX_RE.test(c.kopfInk || '') ? c.kopfInk : contrastOf(g[1], '#ffffff') > contrastOf(g[1], c.ink) ? '#ffffff' : c.ink;
  return { bg: c.bg, surface: c.surface, 'surface-2': mixHex(c.surface, c.a1, dark ? .12 : .06), ink: c.ink, 'ink-2': mixHex(c.ink, c.bg, .38), line: c.line,
    a1: c.a1, a1s: mixHex(c.a1, c.surface, dark ? .62 : .72), a2: c.a2, a2s: mixHex(c.a2, c.surface, dark ? .62 : .72),
    a3, a3d: mixHex(a3, dark ? '#ffffff' : '#000000', .22), a3s: mixHex(a3, c.surface, dark ? .7 : .8), a3ink: contrastOf(a3, '#ffffff') >= contrastOf(a3, '#1a1a1a') ? '#ffffff' : '#1a1a1a',
    g1: g[0], g2: g[1], g3: g[2], heroink: hi, good: dark ? '#78d29d' : '#2f8a5a', bad: dark ? '#ff8a8a' : '#c23b3b' };
}
/** Deko-Bilder und eigene Schriften nur als eingebettete Daten (Bilder als <img>: SVG darin kann keine Skripte ausführen und nichts nachladen) */
const DEKO_RE = /^data:image\/(svg\+xml|png|gif|webp|jpeg)[;,]/i;
export const WOFF2_RE = /^data:font\/woff2;base64,[A-Za-z0-9+/]+=*$/;
/** Design einer probe-App (normalisiertes „theme“ aus dem Steckbrief, siehe pfpapp.js) → Angaben für doc.design */
export function themeToDesign(th) {
  if (!th || typeof th !== 'object') return null;
  const d = {};
  if (th.colors && (th.colors.l || th.colors.d)) { d.theme = 'eigen'; d.colors = clone(th.colors); }
  else if (th.palette === 'grid' || th.palette === 'lumi' || SIDE_THEMES[th.palette]) d.theme = th.palette;
  else if (th.palette) { const i = PALETTES.findIndex(p => p.n.toLowerCase() === String(th.palette).toLowerCase()); if (i >= 0) { d.pal = i; d.theme = 'standard'; } }
  for (const k of ['shape', 'corner', 'frame', 'fill', 'btn', 'btnStyle', 'divider', 'pattern']) if (th[k]) d[k] = th[k];
  if (th.font === 'eigen' && WOFF2_RE.test(th.fontFile?.src || '')) { d.font = 'eigen'; d.fontFile = clone(th.fontFile); } else if (FONTS[th.font]) d.font = th.font;
  return Object.keys(d).length ? d : null;
}
/** Hefteintrag (Lückentext): Hintergrund und Schrift */
const HEFT_BG = [['', 'liniert'], ['kariert', 'kariert'], ['blanko', 'ohne Linien']];
const HEFT_FONT = [['', 'wie bisher (Titel in der Lernpfad-Schrift)'], ['pixel', 'Pixel'], ['schlicht', 'Standard'], ['elegant', 'Elegant'], ['hand', 'Handschrift']];
const heftCls = b => b.heft ? ' heft' + (b.heftBg ? ' heft-' + b.heftBg : '') + (b.heftFont && FONTS[b.heftFont] ? ' heft-f-' + b.heftFont : '') : '';
const FLAG_SVG = '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-.125em" aria-hidden="true"><path d="M5.5 20.5V4M5.5 4.5h12.5l-2.8 4.25 2.8 4.25H5.5"/></svg>'; // Ziel/Abgabe (Linien-Icon statt Emoji)
const INFO_KINDS = { merke: ['💡', 'Merke'], tipp: ['👉', 'Tipp'], achtung: ['⚠️', 'Achtung'], begriff: ['📘', 'Begriff'], regel: ['📏', 'Regel'], figur: ['🗨', 'Figur sagt'], abschluss: ['🏁', 'Abschluss'] };
const ANIMS = { tippen: 'Schreibmaschine', einblenden: 'Einblenden', glitch: 'Glitch', leuchten: 'Leuchten' };
const ANIM_OPTS = [['', 'keine'], ...Object.entries(ANIMS)];

/* ---------- Bausteine des Kerns ---------- */
const CORE = {
  text: { n: 'Text', ic: '¶', g: 'Grundbausteine', h: 'Absatz mit fett, kursiv, Code, Link', make: () => ({ html: '' }) },
  heading: { n: 'Zwischenüberschrift', ic: 'H', g: 'Grundbausteine', h: 'Überschrift innerhalb einer Station', alias: 'text', skinOnly: true, make: () => ({ html: '', tag: 'h3' }) },
  info: { n: 'Infokasten', ic: '💡', g: 'Grundbausteine', h: 'Merke, Tipp, Regel, Figur sagt …', make: () => ({ kind: 'merke', title: '', html: '', img: '', name: '' }) },
  figur: { n: 'Figur sagt', ic: '🗨', g: 'Grundbausteine', h: 'Figur mit Bild und Sprechblase', alias: 'info', make: () => ({ kind: 'figur', title: '', html: '', img: FIGURES.pfadiAha.src, name: 'Pfadi' }) },
  image: { n: 'Bild / GIF', ic: '🖼', g: 'Grundbausteine', h: 'mit Bildunterschrift', make: () => ({ src: '', alt: '', caption: '', size: 'voll' }) },
  table: { n: 'Tabelle', ic: '▤', g: 'Grundbausteine', h: 'Text-Tabelle zum Nachschlagen', make: () => ({ head: true, rows: [['Spalte 1', 'Spalte 2'], ['', '']] }) },
  reveal: { n: 'Aufdecken', ic: '▸', g: 'Grundbausteine', h: 'Klappbox, z. B. „Mehr erfahren“', make: () => ({ summary: 'Mehr erfahren', html: '' }) },
  file: { n: 'Datei', ic: '📎', g: 'Grundbausteine', h: 'zum Herunterladen, z. B. Vorlage', make: () => ({ name: '', data: '', html: '' }) },
  code: { n: 'Code', ic: '{ }', g: 'Grundbausteine', h: 'Programmcode mit Kopierknopf', make: () => ({ lang: 'java', code: '' }) },
  uml: { n: 'UML-Klasse', ic: '▭', g: 'Grundbausteine', h: 'Klassenkarte mit Attributen und Methoden', make: () => ({ name: 'Hund', attrs: ['name: String'], methods: ['bellen()'] }) },
  web: { n: 'Website', ic: '🌐', g: 'Grundbausteine', h: 'Internetseite zum Recherchieren – öffnet sich in der iPad-App neben dem Lernpfad', noExam: true, make: () => ({ title: '', url: '', scope: 'seite', html: '' }) },
  html: { n: 'HTML', ic: '</>', g: 'Grundbausteine', h: 'freies HTML, z. B. GeoGebra', make: () => ({ html: '' }) },
  task: { n: 'Aufgabe', ic: '✎', g: 'Aufgaben', h: 'Auftrag mit Tipps, Lösung, Haken', make: () => ({ title: '', html: '', xp: 20, tips: [], solution: '', solHide: true, img: '' }) },
  quiz: { n: 'Quiz', ic: '?', g: 'Aufgaben', h: 'eine oder mehrere Fragen mit Rückmeldung', make: () => ({ qs: [{ q: '', opts: [{ t: '', ok: true, fb: '' }, { t: '', ok: false, fb: '' }, { t: '', ok: false, fb: '' }] }], xp: 10 }) },
  gap: { n: 'Lückentext', ic: '▭', g: 'Aufgaben', h: 'Lücken als [[Antwort]], auch mit Begriffen zum Ziehen', make: () => ({ html: 'Das Wort in der Lücke ist [[richtig]].', bank: false, extra: [], heft: false, title: '', sub: '', xp: 10 }) },
  match: { n: 'Zuordnen', ic: '⇄', g: 'Aufgaben', h: 'Paare per Drag & Drop', make: () => ({ title: 'Ordne zu', pairs: [{ a: '', b: '' }, { a: '', b: '' }], xp: 10 }) },
  mark: { n: 'Markieren', ic: '🖍', g: 'Aufgaben', h: 'passende Wörter im Text antippen', make: () => ({ title: 'Markiere alle Verben im simple past', html: 'Yesterday I {{went}} to the park and {{played}} football.', xp: 10 }) },
  sort: { n: 'Sortieren', ic: '▥', g: 'Aufgaben', h: 'Begriffe in Gruppen ordnen', make: () => ({ title: 'Sortiere in die Gruppen', groups: [{ name: 'Gruppe 1', items: ['Begriff', 'Begriff'] }, { name: 'Gruppe 2', items: ['Begriff', 'Begriff'] }], xp: 10 }) },
  label: { n: 'Bild beschriften', ic: '🏷', g: 'Aufgaben', h: 'Begriffe auf Felder in einem Bild ziehen – z. B. Schaubild, Gerät, Diagramm (auch als Formel)', alias: 'gap', make: () => ({ title: 'Beschrifte das Bild', sub: '', html: '', bank: true, extra: [], heft: false, xp: 10, lab: { img: '', z: [] } }) },
  puzzle: { n: 'Satzpuzzle', ic: '⇢', g: 'Aufgaben', h: 'Wörter in die richtige Reihenfolge bringen', alias: 'order', make: () => ({ words: true, title: 'Bring die Wörter in die richtige Reihenfolge', items: ['I', 'have', 'never', 'been', 'to London'], alts: [], xp: 10 }) },
  order: { n: 'Reihenfolge', ic: '↕', g: 'Aufgaben', h: 'Abschnitte ordnen (Textpuzzle)', make: () => ({ words: false, title: 'Bring die Abschnitte in die richtige Reihenfolge', items: ['Erster Abschnitt', 'Zweiter Abschnitt', 'Dritter Abschnitt'], alts: [], xp: 10 }) },
  essay: { n: 'Freitext', ic: '✍', g: 'Aufgaben', h: 'offene Antwort mit Erwartungshorizont – im Lernpfad und in der Challenge ohne XP, die Lehrkraft sieht sie an', make: () => ({ title: '', html: '', img: '', lines: 6, rubric: [], pts: 4 }) },
  hand: { n: 'Handschriftliche Aufgabe', ic: '📷', g: 'Aufgaben', h: 'Lösung auf Papier oder in der Notiz-App, die Schüler fotografieren sie (Schwarz-Weiß) – im Lernpfad und in der Challenge ohne XP', alias: 'essay', make: () => ({ title: '', html: '', img: '', lines: 6, rubric: [], pts: 4, hand: true }) },
  app: { n: 'Programmieren in JPad', ic: '☕', g: 'Aufgaben', h: 'Schüler programmieren in JPad; Ausgabe und Pflicht-Code werden geprüft – nur in Prüfungen', exam: true, make: () => ({ app: 'jpad', title: '', html: '', img: '', files: [{ name: 'Hauptprogramm', text: '' }], expect: '', compare: 'enthaelt', needs: [], rubric: [], solution: '', pts: 4 }) },
  /* Befragung (nur in der Art „Befragung“): Fragen ohne richtig oder falsch – für Umfragen, Selbstreflexion, Gesprächsbögen.
     share = darf mit Einwilligung weitergegeben werden (Gesprächsbogen); consent = diese Auswahl ist die Einwilligung */
  scale: { n: 'Skala', ic: '⑩', g: 'Befragung', survey: true, h: 'Bewertung auf einer Skala, z. B. 1 bis 10', make: () => ({ q: '', min: 1, max: 10, lo: '', hi: '' }) },
  choice: { n: 'Auswahl', ic: '◉', g: 'Befragung', survey: true, h: 'eine Antwort ankreuzen', make: () => ({ q: '', opts: ['', ''], multi: false }) },
  multi: { n: 'Mehrfachauswahl', ic: '☑', g: 'Befragung', survey: true, alias: 'choice', h: 'mehrere Antworten ankreuzen', make: () => ({ q: '', opts: ['', ''], multi: true }) },
  yesno: { n: 'Ja / Nein', ic: '±', g: 'Befragung', survey: true, alias: 'choice', h: 'Ja oder Nein ankreuzen', make: () => ({ q: '', opts: ['Ja', 'Nein'], multi: false }) },
  matrix: { n: 'Raster', ic: '▦', g: 'Befragung', survey: true, h: 'mehrere Aussagen auf derselben Skala, z. B. +3 bis −3', make: () => ({ q: '', items: ['', ''], cols: ['+3', '+2', '+1', '−1', '−2', '−3'] }) },
  open: { n: 'Offene Frage', ic: '✎', g: 'Befragung', survey: true, h: 'Antwort als Text – eine Zeile oder mehrere', make: () => ({ q: '', rows: 3, hint: '' }) },
  datefield: { n: 'Datum', ic: '📅', g: 'Befragung', survey: true, h: 'ein Datum, z. B. „Wir schauen wieder drauf am“', make: () => ({ q: '' }) },
  consent: { n: 'Einwilligung', ic: '✍', g: 'Befragung', survey: true, alias: 'choice', h: 'Einwilligung zur Weitergabe an die nächste Klassleitung (Gesprächsbogen)', make: () => ({ q: 'Einwilligung zur Weitergabe', text: 'Darf deine jetzige Klassenleitung deine Lernziele, vereinbarten Hilfen und Ergebnisse an deine nächste Klassenleitung weitergeben? Persönliche Dinge aus dem Gespräch werden nicht weitergegeben.', opts: ['Ja, das ist okay.', 'Nein, das möchte ich nicht.'], multi: false, consent: true }) },
  widget: { n: 'Experiment', ic: '🔬', g: 'Widgets', h: 'Hypothese → Experiment → Auswertung → Schlussfolgerung (in Prüfungen: Messreihe und Auswertung werden bewertet)', check: b => b.kind === 'experiment' || !!b.check,
    label: b => b.kind === 'experiment' ? 'das Experiment' : 'das Widget „' + String(b.title || '').replace(/<[^>]+>/g, '').slice(0, 30) + '“',
    make: () => ({ kind: 'experiment', title: 'Wie hängt das Ergebnis von der Größe ab?', intro: '', hyp: 'Wenn die Größe größer wird, dann [[wird das Ergebnis größer|wird das Ergebnis kleiner|bleibt das Ergebnis gleich]].',
      vars: [{ name: 'Größe', sym: 'x', unit: '', opts: [{ l: '', v: 1 }, { l: '', v: 2 }, { l: '', v: 3 }], fixed: false }], res: { name: 'Ergebnis', sym: 'y', unit: '', f: '2 · x' }, anim: '',
      evalHtml: 'Bei doppeltem x ist y [[doppelt]] so groß.', extra: ['halb'], concl: 'y ist proportional zu x.', xp: 30 }) },
  widgethtml: { n: 'Eigenes Widget', ic: '🧩', g: 'Widgets', h: 'eigene kleine Web-App (HTML), läuft geschützt im Rahmen', alias: 'widget', noExam: true,
    make: () => ({ kind: 'html', title: '', html: '', code: '<p>Hallo!</p>\n<button onclick="pfDone()">Fertig</button>', check: false, h: 0, xp: 10 }) },
  lock: { n: 'Sperre', ic: '🔒', g: 'Ablauf', h: 'Ab hier erst frei, wenn … gelöst', make: () => ({ after: '' }) },
  page: { n: 'Nächste Seite', ic: '📄', g: 'Ablauf', h: 'Ab hier eine neue Seite mit „Weiter“ und „Zurück“', make: () => ({}) },
};
const EYE_OFF = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M3 3l18 18"/></svg>';
/** Absatzstile des Bausteins „Text“ (ohne Angabe: normaler Text) */
const PS = { h1: 'Überschrift 1', h2: 'Überschrift 2', h3: 'Überschrift 3' };
const CORE_CHECK = new Set(['task', 'quiz', 'gap', 'match', 'essay', 'mark', 'sort', 'order', 'app', 'apptask']); // apptask: probe-App (Erweiterung pfpapp; in Prüfungen auch ohne sie)
/** Fragen einer Befragung (ohne richtig/falsch) und was in einer Befragung sonst erlaubt ist */
const SURVEY_T = new Set(['scale', 'choice', 'matrix', 'open', 'datefield']);
const SURVEY_OK = new Set(['text', 'heading', 'info', 'image', 'table', 'page']);

/* Experiment-Widget: Größen „Kraft F in N = Isaac 30, Anne 60 | fest“ und Rechenvorschrift (gleiche Regeln wie in pftext.js) */
const pNum = x => parseFloat(String(x).replace(/\s/g, '').replace(',', '.'));
function parseVarCore(line) {
  const [main, ...flags] = String(line).split(/\s+\|\s*/); const eq = main.indexOf('='); if (eq < 0) return null;
  const head = main.slice(0, eq).trim(), vals = main.slice(eq + 1).trim(), hm = head.match(/^(.*?)\s+in\s+(.+)$/i);
  const parts = (hm ? hm[1] : head).trim().split(/\s+/), sym = parts.length > 1 ? parts.pop() : parts[0];
  const opts = vals.split(/\s*;\s*|\s*,\s+/).map(x => x.trim()).filter(Boolean).map(x => { const m = x.match(/-?\d+(?:[.,]\d+)?/); return m ? { l: x.replace(m[0], '').replace(/[()]/g, '').replace(/\s+/g, ' ').trim(), v: pNum(m[0]) } : null; }).filter(Boolean);
  const fm = flags.join(' ').match(/fest(?:\s*=?\s*(-?\d+(?:[.,]\d+)?))?/i), v = { name: parts.join(' ') || sym, sym, unit: hm ? hm[2].trim() : '', opts, fixed: !!fm };
  if (fm && fm[1] != null) { const k = opts.findIndex(o => o.v === pNum(fm[1])); if (k > 0) v.fix = k; }
  return v;
}
const varToTextCore = v => { const n = x => String(x).replace('.', ','); return `${v.name && v.name !== v.sym ? v.name + ' ' : ''}${v.sym}${v.unit ? ' in ' + v.unit : ''} = ${(v.opts || []).map(o => o.l ? (/^\d/.test(o.l) ? `${n(o.v)} (${o.l})` : `${o.l} ${n(o.v)}`) : n(o.v)).join(', ')}${v.fixed ? ' | fest' + (v.fix ? ' = ' + n(v.opts[v.fix]?.v) : '') : ''}`; };
const FCACHE = new Map();
function expFormulaCore(f, vars) {
  const key = f + '\u0001' + vars.map(v => v.sym).join('\u0001'); if (FCACHE.has(key)) return FCACHE.get(key);
  let e = ' ' + String(f || '').replace(/[·×⋅]/g, '*').replace(/:/g, '/').replace(/(\d),(\d)/g, '$1.$2').replace(/\^/g, '**').replace(/²/g, '**2').replace(/³/g, '**3') + ' ';
  vars.map((v, i) => [v.sym, i]).sort((a, b) => b[0].length - a[0].length).forEach(([sym, i]) => { if (!sym) return; const q = sym.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); e = e.replace(new RegExp(`(^|[^\\p{L}\\p{N}_\\]])${q}(?![\\p{L}\\p{N}_])`, 'gu'), `$1 v[${i}] `); });
  let fn = null;
  if (/^[\s\d.+\-*/()v[\]]*$/.test(e) && e.trim()) { try { fn = new Function('v', `"use strict";return (${e});`); if (typeof fn(vars.map(v => v.opts?.[0]?.v ?? 1)) !== 'number') fn = null; } catch (er) { fn = null; } }
  FCACHE.set(key, fn); return fn;
}
/** einfache Formatierung für Formularfelder: **fett**, *kursiv*, v_A, m^2 – Lücken [[…]] bleiben stehen */
/* [Text]{rot groß} ⇄ <span class="pf-c-rot pf-fs-gross"> (wie im Textformat) */
const LITE_TOK = { rot: 'c-rot', orange: 'c-orange', 'grün': 'c-gruen', gruen: 'c-gruen', blau: 'c-blau', lila: 'c-lila', grau: 'c-grau', markiert: 'h-gelb', 'markiert-grün': 'h-gruen', 'markiert-gruen': 'h-gruen', 'markiert-blau': 'h-blau', 'markiert-rosa': 'h-rosa', klein: 'fs-klein', 'groß': 'fs-gross', gross: 'fs-gross', 'sehr-groß': 'fs-xgross', unterstrichen: 'u' };
const LITE_NAME = Object.fromEntries(Object.entries(LITE_TOK).filter(([k]) => !/gruen$|^gross$/.test(k)).map(([k, v]) => [v, k]));
const liteSpan = (m, x, k) => { const ks = k.toLowerCase().split(/[\s,]+/).map(t => LITE_TOK[t]).filter(Boolean); if (!ks.length) return m; const cl = ks.filter(c => c !== 'u'), h = ks.includes('u') ? `<u>${x}</u>` : x; return cl.length ? `<span class="${cl.map(c => 'pf-' + c).join(' ')}">${h}</span>` : h; };
const mdLite0 = t => String(t || '').split(/\n+/).map(x => x.trim()).filter(Boolean).map(x => esc(x).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<i>$2</i>')
  .replace(/([\p{L}\p{N})\]])_\{([^{}]{1,24})\}/gu, '$1<sub>$2</sub>').replace(/([\p{L}\p{N})])_([\p{L}\p{N}])(?![\p{L}\p{N}])/gu, '$1<sub>$2</sub>')
  .replace(/([\p{L}\p{N})\]])\^\{([^{}]{1,24})\}/gu, '$1<sup>$2</sup>').replace(/([\p{L}\p{N})])\^(-?\p{N}+|\p{L})(?![\p{L}\p{N}])/gu, '$1<sup>$2</sup>').replace(/\[([^\[\]]+)\]\{([^{}]+)\}/g, liteSpan)).join('<br>');
/* Formeln ($…$) in Formularfeldern: pftex.js wird nur im Editor geladen */
let TEXM = null;
/** pftex.js laden – im exportierten Lernpfad steckt es als <script id="pf-tex"> in der Datei (offline), sonst neben pathfinder.js */
const loadTex = () => TEXM ? Promise.resolve(TEXM) : (async () => { const inl = document.getElementById('pf-tex');
  TEXM = await import(inl ? URL.createObjectURL(new Blob([inl.textContent], { type: 'text/javascript' })) : modUrl('pftex.js')); return TEXM; })();
/** pfops.js (Operatoren fett) – im exportierten Lernpfad als <script id="pf-ops"> in der Datei */
let OPM = null;
const loadOps = () => OPM ? Promise.resolve(OPM) : (OPM = (async () => { const inl = document.getElementById('pf-ops');
  return import(inl ? URL.createObjectURL(new Blob([inl.textContent], { type: 'text/javascript' })) : modUrl('pfops.js')); })());
/* Rechenweg (Werkzeug an Rechenaufgaben): pfrechenweg.js und pfrwcore.js werden erst beim Öffnen geladen –
   im exportierten Lernpfad stecken beide als <script id="pf-rw"> und <script id="pf-rwcore"> in der Datei (offline) */
let RWM = null;
const loadRW = () => RWM ? Promise.resolve(RWM) : (async () => { const a = document.getElementById('pf-rw'), c = document.getElementById('pf-rwcore'), blob = t => URL.createObjectURL(new Blob([t], { type: 'text/javascript' }));
  if (a && c) { globalThis.__pfRwCore = blob(c.textContent); RWM = await import(blob(a.textContent)); } else RWM = await import(modUrl('pfrechenweg.js')); return RWM; })();
const RW_MINT = /mathe|physik|chemie|informatik|natur|technik|biologie|\bnut\b|\bmint\b/i;
const RW_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:5px"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M12 12h4M8 16h2M12 16h4"/></svg>';
/** Formelzeichen in Titeln (schon maskiert): v_{End}, v_Anfang, E_kin, m/s^2 → <sub>/<sup> (wie im Text; snake_case bleibt) */
const subSupT = h => String(h).replace(/([\p{L}\p{N})\]])_\{([^{}]{1,24})\}/gu, '$1<sub>$2</sub>')
  .replace(/(^|[^\p{L}\p{N}_\\&#;])(\p{L})_(\p{L}[\p{L}\p{N}]{1,23})(?![\p{L}\p{N}_])/gu, '$1$2<sub>$3</sub>')
  .replace(/([\p{L}\p{N})])_([\p{L}\p{N}])(?![\p{L}\p{N}])/gu, '$1<sub>$2</sub>')
  .replace(/([\p{L}\p{N})\]])\^\{([^{}]{1,24})\}/gu, '$1<sup>$2</sup>').replace(/([\p{L}\p{N})])\^(-?\p{N}+|\p{L})(?![\p{L}\p{N}])/gu, '$1<sup>$2</sup>');
/** Text einer Karte (Zuordnen, Sortieren, Satzpuzzle) oder eines Titels: Formeln $…$ als MathML, sonst nur maskiert */
const txH = t => { t = String(t ?? ''); if (!TEXM || !t.includes('$')) return esc(t);
  const re = new RegExp(TEXM.TEX_RE.source, 'g'); let out = '', last = 0, m;
  while ((m = re.exec(t))) { out += esc(t.slice(last, m.index)) + TEXM.texSpan(m[1] != null ? m[1].trim() : m[2], m[1] != null); last = re.lastIndex; }
  return out + esc(t.slice(last)); };
/** wie txH, dazu Formelzeichen außerhalb von $…$ tief/hoch (E_{Höhe}, v_0, m/s^2) – für Karten und Titel im Player */
const txS = t => { t = String(t ?? ''); if (!TEXM || !t.includes('$')) return subSupT(esc(t));
  const re = new RegExp(TEXM.TEX_RE.source, 'g'); let out = '', last = 0, m;
  while ((m = re.exec(t))) { out += subSupT(esc(t.slice(last, m.index))) + TEXM.texSpan(m[1] != null ? m[1].trim() : m[2], m[1] != null); last = re.lastIndex; }
  return out + subSupT(esc(t.slice(last))); };
const mdLite = t => { if (!TEXM) return mdLite0(t); const tx = []; return mdLite0(TEXM.texReplace(String(t || ''), (x, d) => `\u0003${tx.push([x, d]) - 1}\u0003`)).replace(/\u0003(\d+)\u0003/g, (m, i) => TEXM.texSpan(tx[i][0], tx[i][1])); };
const unLite = h => String(h || '').replace(/<span class="pf-tex[^"]*" data-tex="([^"]*)"( data-display="1")?[^>]*>[\s\S]*?<\/math><\/span>/g, (m, x, d) => (x = x.replace(/\u27e6/g, '[[').replace(/\u27e7/g, ']]'), d ? `$$${x}$$` : `$${x}$`)).replace(/<br\s*\/?>|<\/p>\s*<p>/gi, '\n').replace(/<sub>([^<]*)<\/sub>/gi, (m, x) => x.length === 1 ? '_' + x : `_{${x}}`).replace(/<sup>([^<]*)<\/sup>/gi, (m, x) => x.length === 1 || /^-?\d+$/.test(x) ? '^' + x : `^{${x}}`)
  .replace(/<span class="([^"]*)">(?:<u>)?([^<]*)(<\/u>)?<\/span>/gi, (m, c, x, u) => { const ks = c.split(/\s+/).map(k => LITE_NAME[k.replace(/^pf-/, '')]).filter(Boolean); if (u) ks.push('unterstrichen'); return ks.length ? `[${x}]{${ks.join(' ')}}` : x; }).replace(/<u>([^<]*)<\/u>/gi, '[$1]{unterstrichen}')
  .replace(/<\/?b>/gi, '**').replace(/<\/?i>/gi, '*').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const APP_INFO = { jpad: ['JPad', '☕', 'java'], qpad: ['QPad', '🗄', 'sql'], flowpad: ['FlowPad', '🔀', 'text'] };
const appN = a => (APP_INFO[a] || APP_INFO.jpad)[0], appIc = a => (APP_INFO[a] || APP_INFO.jpad)[1], appLang = a => (APP_INFO[a] || APP_INFO.jpad)[2];
/** Markieren: Text in antippbare Wörter zerlegen (wie markWords in pfsplit.js). tpl enthält Platzhalter \u0002n\u0003 für Wort n; targets = Wörter in {{…}} */
export function markParse(html) {
  const words = [], targets = new Set(); let on = false, tpl = '';
  for (const part of String(html || '').split(/(<[^>]*>)/)) {
    if (part.startsWith('<')) { tpl += part; continue; }
    const re = /&[#\w]+;|\{\{|\}\}|[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu; let m, last = 0;
    while ((m = re.exec(part))) {
      tpl += part.slice(last, m.index); last = re.lastIndex;
      if (m[0] === '{{') on = true; else if (m[0] === '}}') on = false; else if (m[0][0] === '&') tpl += m[0];
      else { const k = words.length; words.push(m[0]); if (on) targets.add(k); tpl += `\u0002${k}\u0003`; }
    }
    tpl += part.slice(last);
  }
  return { tpl, words, targets };
}



/* ---------- Syntaxhervorhebung für Code-Bausteine (Schüleransicht) ---------- */
const HL_KW = {
  java: 'abstract boolean break byte case catch char class continue default do double else enum extends final finally float for if implements import instanceof int interface long new null package private protected public return short static super switch this throw throws true false try void while var',
  python: 'and as assert break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield print',
  sql: 'select from where and or not insert into values update set delete create table drop alter join inner left right outer on group by order having as distinct count sum avg min max like in is null between limit asc desc primary key',
};
const HL_SETS = {};
export function highlightCode(code, lang) {
  const L = String(lang || '').toLowerCase(), kw = HL_KW[L];
  if (!kw) return esc(code);
  const set = HL_SETS[L] || (HL_SETS[L] = new Set(kw.split(' ')));
  const sql = L === 'sql', py = L === 'python';
  const re = py ? /(#.*$)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_äöüÄÖÜß]\w*)/gm
    : sql ? /(--.*$)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_äöüÄÖÜß]\w*)/gm
      : /(\/\/.*$|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_äöüÄÖÜß][\wäöüÄÖÜß]*)/gm;
  let out = '', last = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index)); last = re.lastIndex;
    const t = esc(m[0]);
    if (m[1]) out += `<span class="hl-com">${t}</span>`;
    else if (m[2]) out += `<span class="hl-str">${t}</span>`;
    else if (m[3]) out += `<span class="hl-num">${t}</span>`;
    else {
      const w = m[0];
      if (set.has(sql ? w.toLowerCase() : w)) out += `<span class="hl-kw">${t}</span>`;
      else if (!sql && /^\s*\(/.test(code.slice(re.lastIndex)) && !/^[A-Z]/.test(w)) out += `<span class="hl-fn">${t}</span>`;
      else if (!sql && /^[A-Z]/.test(w)) out += `<span class="hl-ty">${t}</span>`;
      else out += t;
    }
  }
  return out + esc(code.slice(last));
}

/* ---------- Kleiner PDF-Schreiber (für das Zertifikat; alles lokal, keine Bibliothek) ---------- */
const WIN = { '€': 128, '‚': 130, '„': 132, '…': 133, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, '™': 153 };
function pdfStr(t) {
  let o = ''; for (const ch of String(t ?? '')) { const c = ch.codePointAt(0); let b = c < 128 || (c >= 160 && c < 256) ? c : WIN[ch]; if (b == null) continue; const x = String.fromCharCode(b); o += x === '(' || x === ')' || x === '\\' ? '\\' + x : x; }
  return '(' + o + ')';
}
function rgb(hex) { const h = hex.replace('#', ''); const n = parseInt(h.length === 3 ? h.replace(/./g, c => c + c) : h, 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255].map(v => +v.toFixed(3)).join(' '); }
const measureCtx = (() => { let c; return () => c || (c = document.createElement('canvas').getContext('2d')); })();
function textW(t, size, bold) { const c = measureCtx(); c.font = `${bold ? 'bold ' : ''}${size}px Helvetica, Arial, sans-serif`; return c.measureText(String(t).replace(/[^\u0000-ɏ€„“”‚‘’…–—•]/gu, '')).width; }
function fitText(t, size, bold, w) { t = String(t); if (textW(t, size, bold) <= w) return t; while (t.length > 1 && textW(t + '…', size, bold) > w) t = t.slice(0, -1); return t.trim() + '…'; }
function wrapText(t, size, bold, w) { const out = []; let line = ''; for (const word of String(t).split(/\s+/)) { const tr = line ? line + ' ' + word : word; if (textW(tr, size, bold) > w && line) { out.push(line); line = word; } else line = tr; } if (line) out.push(line); return out; }
class Pdf {
  constructor() { this.pages = [[]]; this.cur = 0; this.img = null; }
  get ops() { return this.pages[this.cur]; }
  /** neue Seite anfangen (alle folgenden Zeichenbefehle landen dort) */
  addPage() { this.pages.push([]); this.cur = this.pages.length - 1; return this; }
  /** auf eine vorhandene Seite zurückspringen, z. B. für Fußzeilen „Seite 1 von 3“ */
  page(i) { this.cur = i; return this; }
  color(hex, stroke) { this.ops.push(`${rgb(hex)} ${stroke ? 'RG' : 'rg'}`); return this; }
  rect(x, y, w, h, fill, stroke, lw = 1) { if (fill) this.color(fill); if (stroke) { this.color(stroke, true); this.ops.push(`${lw} w`); } this.ops.push(`${x} ${842 - y - h} ${w} ${h} re ${fill && stroke ? 'B' : fill ? 'f' : 'S'}`); return this; }
  line(x1, y1, x2, y2, col, lw = 1) { this.color(col, true); this.ops.push(`${lw} w ${x1} ${842 - y1} m ${x2} ${842 - y2} l S`); return this; }
  text(t, x, y, size, { bold, col = '#222222', align = 'left', spacing = 0 } = {}) {
    const w = textW(t, size, bold) + spacing * Math.max(0, [...String(t)].length - 1);
    const xx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
    this.color(col); this.ops.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${spacing} Tc ${xx.toFixed(2)} ${(842 - y).toFixed(2)} Td ${pdfStr(t)} Tj ET`); return this;
  }
  image(jpeg, x, y, w, h) { this.img = jpeg; this.ops.push(`q ${w} 0 0 ${h} ${x} ${842 - y - h} cm /Im1 Do Q`); return this; }
  bytes() {
    // 1 Katalog, 2 Seitenbaum, 3/4 Schriften, 5 Bild (falls vorhanden), danach je Seite: Seite + Inhalt
    const base = this.img ? 6 : 5, N = this.pages.length, objs = [];
    objs.push('<< /Type /Catalog /Pages 2 0 R >>');
    objs.push(`<< /Type /Pages /Kids [${this.pages.map((_, i) => `${base + 2 * i} 0 R`).join(' ')}] /Count ${N} >>`);
    objs.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    objs.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    if (this.img) objs.push(`<< /Type /XObject /Subtype /Image /Width ${this.img.w} /Height ${this.img.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${this.img.data.length} >>\nstream\n${this.img.data}\nendstream`);
    this.pages.forEach((ops, i) => {
      objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>${this.img ? ' /XObject << /Im1 5 0 R >>' : ''} >> /Contents ${base + 2 * i + 1} 0 R >>`);
      const cs = ops.join('\n'); objs.push(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`);
    });
    let out = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'; const off = [];
    objs.forEach((o, i) => { off.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
    const xref = out.length;
    out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
    out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info << /Producer (pathfinder) >> >>\nstartxref\n${xref}\n%%EOF`;
    const b = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) b[i] = out.charCodeAt(i) & 255; return b;
  }
}
/** Bild (auch SVG/GIF) als JPEG auf weißem Grund – für das PDF */
function jpegOf(src, size = 240) {
  return new Promise(res => {
    if (!src) return res(null);
    const im = new Image(); im.onload = () => {
      try { const r = Math.min(size / (im.naturalWidth || size), size / (im.naturalHeight || size)); const w = Math.max(1, Math.round((im.naturalWidth || size) * r)), h = Math.max(1, Math.round((im.naturalHeight || size) * r));
        const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(im, 0, 0, w, h);
        res({ w, h, data: atob(c.toDataURL('image/jpeg', 0.9).split(',')[1]) }); } catch (e) { res(null); }
    }; im.onerror = () => res(null); im.src = src;
  });
}
/** kurzer Prüfcode aus den Angaben des Zertifikats (erkennt nachträglich geänderte Werte) */
function certCode(parts) {
  let h = 2166136261; for (const ch of parts.join('|')) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c = ''; for (let i = 0; i < 6; i++) { c += A[h % 32]; h = Math.floor(h / 32) ^ (i * 2654435761 >>> 0); h >>>= 0; }
  return c.slice(0, 3) + '-' + c.slice(3);
}

/* ---------- Standard-Figuren für „Figur sagt“ (Pixel-Stil, passend zur Ente) ---------- */
const FIGURES = {
  pfadiAha: { n: 'Pfadi: Aha!', name: 'Pfadi', src: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20100%20100%22%3E%3Cellipse%20cx%3D%2246%22%20cy%3D%2288%22%20rx%3D%2226%22%20ry%3D%225%22%20fill%3D%22%23000%22%20opacity%3D%22.08%22%2F%3E%3Cpath%20d%3D%22M46%2026c21%200%2032%2015%2032%2033s-10%2028-32%2028-32-10-32-28%2011-33%2032-33z%22%20fill%3D%22%239B8AFB%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%223.5%22%2F%3E%3Cpath%20d%3D%22M30%2070c4%209%2028%209%2032%200%22%20fill%3D%22%23C9C0FF%22%20opacity%3D%22.7%22%2F%3E%3Cpath%20d%3D%22M30%2030q-4-9%202-12M60%2030q4-9-2-12%22%20fill%3D%22none%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2232%22%20cy%3D%2218%22%20r%3D%223.5%22%20fill%3D%22%23FFD54A%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2258%22%20cy%3D%2218%22%20r%3D%223.5%22%20fill%3D%22%23FFD54A%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M29%2055q7-8%2014%200M49%2055q7-8%2014%200%22%20fill%3D%22none%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M34%2064q12%2017%2024%200z%22%20fill%3D%22%236B2E5E%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%223%22%20stroke-linejoin%3D%22round%22%2F%3E%3Cellipse%20cx%3D%2225%22%20cy%3D%2264%22%20rx%3D%224.5%22%20ry%3D%222.8%22%20fill%3D%22%23F49AC1%22%2F%3E%3Cellipse%20cx%3D%2267%22%20cy%3D%2264%22%20rx%3D%224.5%22%20ry%3D%222.8%22%20fill%3D%22%23F49AC1%22%2F%3E%3Cg%20transform%3D%22translate%2882%2022%29%22%3E%3Cpath%20d%3D%22M0-16a12%2012%200%200%201%207%2022v4h-14v-4A12%2012%200%200%201%200-16z%22%20fill%3D%22%23FFF3A6%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%223%22%20stroke-linejoin%3D%22round%22%2F%3E%3Crect%20x%3D%22-6%22%20y%3D%2210%22%20width%3D%2212%22%20height%3D%225%22%20rx%3D%222%22%20fill%3D%22%23B9B4C7%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%222.5%22%2F%3E%3C%2Fg%3E%3Cpath%20d%3D%22M64%2010l-4-3M99%2020l-5%200M97%205l-4%203%22%20stroke%3D%22%23F4B731%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%3C%2Fsvg%3E' },
  pfadiDenken: { n: 'Pfadi: Nachdenken', name: 'Pfadi', src: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20100%20100%22%3E%3Cellipse%20cx%3D%2246%22%20cy%3D%2288%22%20rx%3D%2226%22%20ry%3D%225%22%20fill%3D%22%23000%22%20opacity%3D%22.08%22%2F%3E%3Cpath%20d%3D%22M46%2026c21%200%2032%2015%2032%2033s-10%2028-32%2028-32-10-32-28%2011-33%2032-33z%22%20fill%3D%22%239B8AFB%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%223.5%22%2F%3E%3Cpath%20d%3D%22M30%2070c4%209%2028%209%2032%200%22%20fill%3D%22%23C9C0FF%22%20opacity%3D%22.7%22%2F%3E%3Cpath%20d%3D%22M30%2030q-4-9%202-12M60%2030q4-9-2-12%22%20fill%3D%22none%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2232%22%20cy%3D%2218%22%20r%3D%223.5%22%20fill%3D%22%23FFD54A%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2258%22%20cy%3D%2218%22%20r%3D%223.5%22%20fill%3D%22%23FFD54A%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%222.5%22%2F%3E%3Cellipse%20cx%3D%2236%22%20cy%3D%2254%22%20rx%3D%227%22%20ry%3D%228%22%20fill%3D%22%23fff%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%222.5%22%2F%3E%3Cellipse%20cx%3D%2256%22%20cy%3D%2254%22%20rx%3D%227%22%20ry%3D%228%22%20fill%3D%22%23fff%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2238%22%20cy%3D%2250%22%20r%3D%223.2%22%20fill%3D%22%233d2a73%22%2F%3E%3Ccircle%20cx%3D%2258%22%20cy%3D%2250%22%20r%3D%223.2%22%20fill%3D%22%233d2a73%22%2F%3E%3Cpath%20d%3D%22M40%2070q6-2%2011%201%22%20fill%3D%22none%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M22%2072q8%2010%2018%204%22%20fill%3D%22none%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%227%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M22%2072q8%2010%2018%204%22%20fill%3D%22none%22%20stroke%3D%22%239B8AFB%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2280%22%20cy%3D%2226%22%20r%3D%224%22%20fill%3D%22%23fff%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M84%204c8%200%2013%204%2013%209s-5%209-13%209-13-4-13-9%205-9%2013-9z%22%20fill%3D%22%23fff%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%222.5%22%2F%3E%3Ctext%20x%3D%2284%22%20y%3D%2218%22%20font-family%3D%22Arial%20Rounded%20MT%20Bold%2CArial%2Csans-serif%22%20font-weight%3D%22700%22%20font-size%3D%2213%22%20text-anchor%3D%22middle%22%20fill%3D%22%233d2a73%22%3E%3F%3C%2Ftext%3E%3C%2Fsvg%3E' },
  pfadiAchtung: { n: 'Pfadi: Pass auf!', name: 'Pfadi', src: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20100%20100%22%3E%3Cellipse%20cx%3D%2246%22%20cy%3D%2288%22%20rx%3D%2226%22%20ry%3D%225%22%20fill%3D%22%23000%22%20opacity%3D%22.08%22%2F%3E%3Cpath%20d%3D%22M46%2026c21%200%2032%2015%2032%2033s-10%2028-32%2028-32-10-32-28%2011-33%2032-33z%22%20fill%3D%22%239B8AFB%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%223.5%22%2F%3E%3Cpath%20d%3D%22M30%2070c4%209%2028%209%2032%200%22%20fill%3D%22%23C9C0FF%22%20opacity%3D%22.7%22%2F%3E%3Cpath%20d%3D%22M30%2030q-4-9%202-12M60%2030q4-9-2-12%22%20fill%3D%22none%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2232%22%20cy%3D%2218%22%20r%3D%223.5%22%20fill%3D%22%23FFD54A%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2258%22%20cy%3D%2218%22%20r%3D%223.5%22%20fill%3D%22%23FFD54A%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%222.5%22%2F%3E%3Cellipse%20cx%3D%2236%22%20cy%3D%2254%22%20rx%3D%227%22%20ry%3D%228%22%20fill%3D%22%23fff%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%222.5%22%2F%3E%3Cellipse%20cx%3D%2256%22%20cy%3D%2254%22%20rx%3D%227%22%20ry%3D%228%22%20fill%3D%22%23fff%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2236%22%20cy%3D%2255%22%20r%3D%223.4%22%20fill%3D%22%233d2a73%22%2F%3E%3Ccircle%20cx%3D%2256%22%20cy%3D%2255%22%20r%3D%223.4%22%20fill%3D%22%233d2a73%22%2F%3E%3Cpath%20d%3D%22M29%2042q7-5%2013-1M50%2041q6-4%2013%201%22%20fill%3D%22none%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2069q6%204.5%2012%200%22%20fill%3D%22none%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M74%2058q8-6%208-20%22%20fill%3D%22none%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%228%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M74%2058q8-6%208-20%22%20fill%3D%22none%22%20stroke%3D%22%239B8AFB%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M82%2038V24%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%227%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M82%2038V24%22%20stroke%3D%22%23C9C0FF%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M14%206h8l-2%2020h-4z%22%20fill%3D%22%23E5484D%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%222.5%22%20stroke-linejoin%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2218%22%20cy%3D%2232%22%20r%3D%223.4%22%20fill%3D%22%23E5484D%22%20stroke%3D%22%233d2a73%22%20stroke-width%3D%222.5%22%2F%3E%3C%2Fsvg%3E' },
  smileyAha: { n: 'Smiley: Aha!', name: 'Aha!', src: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20100%20100%22%3E%3Ccircle%20cx%3D%2244%22%20cy%3D%2258%22%20r%3D%2233%22%20fill%3D%22%23FFD54A%22%20stroke%3D%22%235a3e1b%22%20stroke-width%3D%224%22%2F%3E%3Cpath%20d%3D%22M22%2074a33%2033%200%200%200%2050%200a30%2030%200%200%201-50%200z%22%20fill%3D%22%23F4B731%22%20opacity%3D%22.7%22%2F%3E%3Cpath%20d%3D%22M27%2054q6-7%2012%200M49%2054q6-7%2012%200%22%20fill%3D%22none%22%20stroke%3D%22%235a3e1b%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M28%2065q16%2022%2032%200z%22%20fill%3D%22%239C3A2E%22%20stroke%3D%22%235a3e1b%22%20stroke-width%3D%223.5%22%20stroke-linejoin%3D%22round%22%2F%3E%3Cpath%20d%3D%22M37%2074q7-5%2014%200q-7%205-14%200z%22%20fill%3D%22%23F27B7B%22%2F%3E%3Cellipse%20cx%3D%2223%22%20cy%3D%2266%22%20rx%3D%225%22%20ry%3D%223%22%20fill%3D%22%23F49A9A%22%20opacity%3D%22.8%22%2F%3E%3Cellipse%20cx%3D%2266%22%20cy%3D%2266%22%20rx%3D%225%22%20ry%3D%223%22%20fill%3D%22%23F49A9A%22%20opacity%3D%22.8%22%2F%3E%3Cg%20transform%3D%22translate%2880%2022%29%22%3E%3Cpath%20d%3D%22M0-16a12%2012%200%200%201%207%2022v4h-14v-4A12%2012%200%200%201%200-16z%22%20fill%3D%22%23FFF3A6%22%20stroke%3D%22%235a3e1b%22%20stroke-width%3D%223%22%20stroke-linejoin%3D%22round%22%2F%3E%3Crect%20x%3D%22-6%22%20y%3D%2210%22%20width%3D%2212%22%20height%3D%225%22%20rx%3D%222%22%20fill%3D%22%23B9B4C7%22%20stroke%3D%22%235a3e1b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M-3%204l3-5%203%205%22%20fill%3D%22none%22%20stroke%3D%22%23E9A800%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fg%3E%3Cpath%20d%3D%22M62%2012l-4-4M80-2v0M99%2018l-5%201M96%204l-4%203%22%20stroke%3D%22%23F4B731%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%3C%2Fsvg%3E' },
  smileyDenken: { n: 'Smiley: Nachdenken', name: 'Hmm …', src: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20100%20100%22%3E%3Ccircle%20cx%3D%2244%22%20cy%3D%2258%22%20r%3D%2233%22%20fill%3D%22%23FFD54A%22%20stroke%3D%22%235a3e1b%22%20stroke-width%3D%224%22%2F%3E%3Cpath%20d%3D%22M22%2074a33%2033%200%200%200%2050%200a30%2030%200%200%201-50%200z%22%20fill%3D%22%23F4B731%22%20opacity%3D%22.7%22%2F%3E%3Cpath%20d%3D%22M27%2046q6-5%2012-1%22%20fill%3D%22none%22%20stroke%3D%22%235a3e1b%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M50%2041q6-3%2012%201%22%20fill%3D%22none%22%20stroke%3D%22%235a3e1b%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cellipse%20cx%3D%2234%22%20cy%3D%2255%22%20rx%3D%224%22%20ry%3D%225%22%20fill%3D%22%235a3e1b%22%2F%3E%3Cellipse%20cx%3D%2256%22%20cy%3D%2254%22%20rx%3D%224%22%20ry%3D%225%22%20fill%3D%22%235a3e1b%22%2F%3E%3Ccircle%20cx%3D%2235.5%22%20cy%3D%2253%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2257.5%22%20cy%3D%2252%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Cpath%20d%3D%22M36%2074q9-3%2016%201%22%20fill%3D%22none%22%20stroke%3D%22%235a3e1b%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M24%2092c-2-8%204-13%2011-12l8%201c3%200%204%203%202%205l-6%202%205%201c3%201%202%205-1%205H30c-3%200-5-1-6-2z%22%20fill%3D%22%23F7A55B%22%20stroke%3D%22%235a3e1b%22%20stroke-width%3D%223%22%20stroke-linejoin%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2276%22%20cy%3D%2227%22%20r%3D%224%22%20fill%3D%22%23fff%22%20stroke%3D%22%235a3e1b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2286%22%20cy%3D%2215%22%20r%3D%227%22%20fill%3D%22%23fff%22%20stroke%3D%22%235a3e1b%22%20stroke-width%3D%222.5%22%2F%3E%3C%2Fsvg%3E' },
  smileyAchtung: { n: 'Smiley: Pass auf!', name: 'Pass gut auf!', src: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20100%20100%22%3E%3Ccircle%20cx%3D%2244%22%20cy%3D%2258%22%20r%3D%2233%22%20fill%3D%22%23FFD54A%22%20stroke%3D%22%235a3e1b%22%20stroke-width%3D%224%22%2F%3E%3Cpath%20d%3D%22M22%2074a33%2033%200%200%200%2050%200a30%2030%200%200%201-50%200z%22%20fill%3D%22%23F4B731%22%20opacity%3D%22.7%22%2F%3E%3Cpath%20d%3D%22M27%2045q6-5%2012-2M49%2043q6-3%2012%202%22%20fill%3D%22none%22%20stroke%3D%22%235a3e1b%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2234%22%20cy%3D%2256%22%20r%3D%225%22%20fill%3D%22%235a3e1b%22%2F%3E%3Ccircle%20cx%3D%2254%22%20cy%3D%2256%22%20r%3D%225%22%20fill%3D%22%235a3e1b%22%2F%3E%3Ccircle%20cx%3D%2235.5%22%20cy%3D%2254.5%22%20r%3D%221.5%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2255.5%22%20cy%3D%2254.5%22%20r%3D%221.5%22%20fill%3D%22%23fff%22%2F%3E%3Cpath%20d%3D%22M36%2073q8.5%206%2017%200%22%20fill%3D%22none%22%20stroke%3D%22%235a3e1b%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M74%2063V20a5%205%200%200%201%2010%200v28l4%201c4%201%205%204%204%208l-2%209c-1%205-5%208-10%208h-5c-6%200-9-4-9-9v-6c0-3%202-5%205-5z%22%20fill%3D%22%23F7A55B%22%20stroke%3D%22%235a3e1b%22%20stroke-width%3D%223%22%20stroke-linejoin%3D%22round%22%2F%3E%3Cpath%20d%3D%22M17%208h8l-2%2022h-4z%22%20fill%3D%22%23E5484D%22%20stroke%3D%22%235a3e1b%22%20stroke-width%3D%222.5%22%20stroke-linejoin%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2221%22%20cy%3D%2237%22%20r%3D%223.6%22%20fill%3D%22%23E5484D%22%20stroke%3D%22%235a3e1b%22%20stroke-width%3D%222.5%22%2F%3E%3C%2Fsvg%3E' },
  ente: { n: 'Pixel-Ente', name: 'Debbie Debug', src: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFQAAABOCAYAAAC+JjE8AAABGklEQVR42u3bsQ3CMBBGYYNYAInUoWaJjMdKtCxBndRBoqIOC+DCki3HyfcGcODpTr+dc0IAAADb5FDrwZdzv5Rc//2Zqvy3o5oilFBCQehaONVK8/l5LfrcbghLjfRXoYQSSigI3d5ZvnSad8MYcqwfWydX+qtQLU8ooSBUylfjMaftCu7fpF2BCtXyhBIKQsNu3tivjVhqq1AtTygIJXQ/Z/nY2Tx2hk29TVd+Lj8Gc3ktD0IJJVTK53gDn2tuXvwsH/mdIdNdfRWq5QklFIRuL+VzMb3+z837W7eqXYG5vJYnFIQSGszlE9O8lfRXoYQSCkIJ3d4d+2bu0lea46tQLU8ooSB0P1/StYLv5bU8oSCUUAAAgEb4AR5+T9UJMMc5AAAAAElFTkSuQmCC' },
  denken: { n: 'Pixel: Nachdenken', name: 'Hmm …', src: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20shape-rendering%3D%22crispEdges%22%3E%3Crect%20x%3D%2220%22%20y%3D%220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2222%22%20y%3D%220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ffffff%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ffffff%22%2F%3E%3Crect%20x%3D%2222%22%20y%3D%221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ffffff%22%2F%3E%3Crect%20x%3D%2223%22%20y%3D%221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ffffff%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ffffff%22%2F%3E%3Crect%20x%3D%2222%22%20y%3D%222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ffffff%22%2F%3E%3Crect%20x%3D%2223%22%20y%3D%222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2222%22%20y%3D%223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%224%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%224%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ffffff%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%224%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ffffff%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%224%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%225%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%225%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ffffff%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ffffff%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%220%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%220%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%220%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%220%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%220%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%220%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23c4621a%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23c4621a%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3C%2Fsvg%3E' },
  aha: { n: 'Pixel: Aha!', name: 'Aha!', src: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2026%2024%22%20shape-rendering%3D%22crispEdges%22%3E%3Crect%20x%3D%2219%22%20y%3D%220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2218%22%20y%3D%221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fff3a0%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fff3a0%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fff3a0%22%2F%3E%3Crect%20x%3D%2222%22%20y%3D%221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2218%22%20y%3D%222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fff3a0%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fff3a0%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fff3a0%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fff3a0%22%2F%3E%3Crect%20x%3D%2222%22%20y%3D%222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fff3a0%22%2F%3E%3Crect%20x%3D%2218%22%20y%3D%223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ffffff%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fff3a0%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fff3a0%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fff3a0%22%2F%3E%3Crect%20x%3D%2222%22%20y%3D%223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fff3a0%22%2F%3E%3Crect%20x%3D%2223%22%20y%3D%223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%224%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%224%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%224%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fff3a0%22%2F%3E%3Crect%20x%3D%2218%22%20y%3D%224%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ffffff%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%224%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fff3a0%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%224%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fff3a0%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%224%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fff3a0%22%2F%3E%3Crect%20x%3D%2222%22%20y%3D%224%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fff3a0%22%2F%3E%3Crect%20x%3D%2223%22%20y%3D%224%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2225%22%20y%3D%224%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%225%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%225%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fff3a0%22%2F%3E%3Crect%20x%3D%2218%22%20y%3D%225%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fff3a0%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%225%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fff3a0%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%225%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fff3a0%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%225%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fff3a0%22%2F%3E%3Crect%20x%3D%2222%22%20y%3D%225%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2218%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fff3a0%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fff3a0%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fff3a0%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2218%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2218%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%238b8fa3%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2218%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ffffff%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ffffff%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%220%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%220%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%220%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23f58aa0%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23f58aa0%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2218%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23f58aa0%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23f58aa0%22%2F%3E%3Crect%20x%3D%220%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%220%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ffffff%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ffffff%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ffffff%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ffffff%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ffffff%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ffffff%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ffffff%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ffffff%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%220%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e2465a%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e2465a%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e2465a%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e2465a%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e2465a%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e2465a%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e2465a%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e2465a%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e2465a%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e2465a%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23f58aa0%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23f58aa0%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e2465a%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e2465a%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3C%2Fsvg%3E' },
  achtung: { n: 'Pixel: Pass auf!', name: 'Pass gut auf!', src: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2025%2024%22%20shape-rendering%3D%22crispEdges%22%3E%3Crect%20x%3D%221%22%20y%3D%220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e2465a%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e2465a%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e2465a%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e2465a%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2222%22%20y%3D%221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e2465a%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e2465a%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2222%22%20y%3D%222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e2465a%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e2465a%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2222%22%20y%3D%223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%224%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%224%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%224%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2222%22%20y%3D%224%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%225%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e2465a%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%225%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e2465a%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%225%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%225%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%225%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2222%22%20y%3D%225%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2222%22%20y%3D%226%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2222%22%20y%3D%227%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2222%22%20y%3D%228%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2218%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2222%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2223%22%20y%3D%229%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ffffff%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ffffff%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2218%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2222%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2223%22%20y%3D%2210%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23c4621a%22%2F%3E%3Crect%20x%3D%2218%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23c4621a%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23c4621a%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2222%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2223%22%20y%3D%2211%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%220%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2218%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2222%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2223%22%20y%3D%2212%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%220%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23c4621a%22%2F%3E%3Crect%20x%3D%2218%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23c4621a%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23c4621a%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2222%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2223%22%20y%3D%2213%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%220%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2218%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2222%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2223%22%20y%3D%2214%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%220%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2218%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23ff9a3c%22%2F%3E%3Crect%20x%3D%2222%22%20y%3D%2215%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%220%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2218%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%2216%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%220%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%2217%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2218%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2219%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2220%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%223%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2214%22%20y%3D%2221%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%224%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23fdd03b%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%23e0a923%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2212%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2222%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%2223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%227%22%20y%3D%2223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%228%22%20y%3D%2223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%229%22%20y%3D%2223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2210%22%20y%3D%2223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3Crect%20x%3D%2211%22%20y%3D%2223%22%20width%3D%221.02%22%20height%3D%221.02%22%20fill%3D%22%2317141f%22%2F%3E%3C%2Fsvg%3E' },
};

/* ---------- ZIP-Datei (ohne Kompression) für SCORM-Pakete ---------- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u8) { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
export function zip(files) {
  const enc = new TextEncoder(), parts = [], central = []; let off = 0;
  const d = new Date(), time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  for (const [name, content] of Object.entries(files)) {
    const data = typeof content === 'string' ? enc.encode(content) : content, nm = enc.encode(name), crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, time, true); h.setUint16(12, date, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nm.length, true); h.setUint16(28, 0, true);
    parts.push(new Uint8Array(h.buffer), nm, data);
    const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true); c.setUint16(12, time, true); c.setUint16(14, date, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
    central.push(new Uint8Array(c.buffer), nm);
    off += 30 + nm.length + data.length;
  }
  const size = central.reduce((a, x) => a + x.length, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, Object.keys(files).length, true); e.setUint16(10, Object.keys(files).length, true); e.setUint32(12, size, true); e.setUint32(16, off, true);
  const all = [...parts, ...central, new Uint8Array(e.buffer)], out = new Uint8Array(all.reduce((a, x) => a + x.length, 0)); let p = 0; for (const x of all) { out.set(x, p); p += x.length; }
  return out;
}

/** Startet den Editor in der Seite (die Seite liefert das Gerüst mit #lp, #scroll und der Leiste). */
/* Linien-Symbole für die Bedienung (statt Emoji) – Werkzeugleisten der Bausteine und Teile, Menü „Mehr“ */
const LI = (d, w = 17) => `<svg class="li" viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICO = {
  grip: '<svg class="li" viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>',
  up: LI('<path d="m6 15 6-6 6 6"/>'), down: LI('<path d="m6 9 6 6 6-6"/>'),
  dup: LI('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
  cfg: LI('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'), // Zahnrad wie in den Hinweisen („über ⚙“)
  del: LI('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  save: LI('<path d="M12 4v11m0 0-4-4m4 4 4-4"/><path d="M5 19h14"/>'), exp: LI('<path d="M12 15V4m0 0-4 4m4-4 4 4"/><path d="M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>'),
  ver: LI('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 8v4l3 2"/>'), json: LI('<path d="M8 4H7a2 2 0 0 0-2 2v4l-2 2 2 2v4a2 2 0 0 0 2 2h1M16 4h1a2 2 0 0 1 2 2v4l2 2-2 2v4a2 2 0 0 1-2 2h-1"/>'),
  cert: LI('<circle cx="12" cy="9" r="6"/><path d="m9 9 2 2 4-4M8.5 14l-1.5 7 5-3 5 3-1.5-7"/>'), keys: LI('<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>'),
  reset: LI('<path d="M3 12a9 9 0 1 0 2.6-6.4L3 8"/><path d="M3 3v5h5"/>'),
};
// Baustein-Dialog: Gruppen in Lehrkraft-Sprache und Linien-Symbole je Bausteinart (statt Emoji)
const INS_GROUP = { Aufgaben: 'Aufgaben', Grundbausteine: 'Text und Medien', Widgets: 'Interaktiv', App: 'Apps', JPad: 'Apps', Ablauf: 'Aufbau', Befragung: 'Befragung' };
const insGroup = t => INS_GROUP[t.g] || t.g || 'Weitere';
const BLK_IC = {
  text: '<path d="M13 4v16M17 4v16M19 4H9.5a4.5 4.5 0 0 0 0 9H13"/>', heading: '<path d="M6 4v16M18 4v16M6 12h12"/>',
  info: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/>', figur: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>', table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/>',
  reveal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m10 9 3 3-3 3"/>', file: '<path d="m21 11-8.5 8.5a5 5 0 0 1-7-7L14 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 7"/>',
  code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4"/>', uml: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M4 9h16M4 15h16"/>', html: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 4l-4 16"/>',
  task: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/>', quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',
  gap: '<path d="M3 7h18M3 17h4M10 17h4M17 17h4"/>', match: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>', mark: '<path d="m9 11-5 5v4h4l5-5"/><path d="m14 6 4 4-5 5-4-4z"/><path d="M15 21h6"/>',
  sort: '<rect x="3" y="4" width="7" height="16" rx="1"/><rect x="14" y="4" width="7" height="16" rx="1"/>', puzzle: '<path d="M4 7h7M4 12h11M4 17h5"/><path d="m17 14 3 3-3 3"/>',
  order: '<path d="M8 4v16m0 0-3-3m3 3 3-3M14 6h6M14 12h6M14 18h6"/>', essay: '<path d="M4 6h16M4 10h16M4 14h10M4 18h7"/>', open: '<path d="M4 6h16M4 10h16M4 14h10M4 18h7"/>',
  web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
  hand: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', app: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m8 10 2 2-2 2M12 15h4"/>',
  scale: '<path d="M4 19h16M6 19v-3M10 19v-6M14 19v-9M18 19v-12"/>', choice: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/>',
  multi: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 3 3 5-6"/>', yesno: '<path d="m5 12 3 3 5-6M15 15l4-4M19 15l-4-4"/>',
  matrix: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>', datefield: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  consent: '<path d="M3 16c3 0 4-8 7-8s1 8 4 8 3-4 7-4"/><path d="M3 20h18"/>', widget: '<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7 15h10"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', page: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/>',
  _app: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  _x: '<rect x="4" y="4" width="16" height="16" rx="3"/>',
};
const blkIcon = (k, t) => BLK_IC[k] ? LI(BLK_IC[k], 18) : (t.g === 'App' || t.g === 'JPad' || /widget/.test(k)) ? LI(BLK_IC[t.g === 'JPad' ? 'app' : '_app'], 18)
  : /^[\x20-⯿]{1,3}$/.test(t.ic || '') ? `<b class="t">${esc(t.ic)}</b>` : LI(BLK_IC._x, 18); // kurze Zeichen wie „H“ oder „{ }“ bleiben, Emoji nicht
/** leeres Dokument (auch ohne Editor: probe liest damit KI-Antworten für einen ganzen Lernbereich ein) */
export function newDoc(form = 'lernpfad') {
  const d = {
    v: 2, id: uid(), form, design: { pal: 0, font: 'pixel', shape: 'eckig', hero: 'keins', heroImg: '' },
    kicker: '', title: '', subtitle: '', goals: [], rank: '', anim: {}, typeLines: [],
    stations: [{ id: uid(), title: '', sub: '', check: false, blocks: [{ id: uid(), type: 'text', html: '' }] }],
    cert: { on: true, need: 'immer', pct: 80, text: 'hat den Lernpfad mit folgendem Ergebnis bearbeitet:', show: { zeit: true, tipps: true, quiz: true, xp: true } },
  };
  if (form === 'pruefung') { d.pointsOn = true; d.cert.on = false; d.design.font = 'schlicht'; d.design.shape = 'rund'; }
  if (form === 'befragung') { d.pointsOn = false; d.cert.on = false; d.design.font = 'schlicht'; d.design.shape = 'eckig'; d.design.theme = 'lumi'; } // Befragung: Stil „Lumi“
  return d;
}
/** Umgebung zum Einlesen von pathfinder-Text ohne Editor (parseText, serienPrompt): Farben, Figuren und Bausteine wie im KI-Dialog */
export const textEnvOf = ({ plugins = [], appName = 'pathfinder', isCheck = b => !b.hide } = {}) => ({ emptyDoc: newDoc, palettes: PALETTES, figures: FIGURES, uid, plugins, isCheck, appName, attachments: {}, files: {} });
/** gewähltes Aussehen (Design oder Farbe, Schrift) auf ein Dokument übertragen – wie im KI-Dialog */
export function lookTo(d, look = {}) {
  if (look.theme === 'grid' || look.theme === 'lumi' || SIDE_THEMES[look.theme]) { d.design.theme = look.theme; if (SIDE_THEMES[look.theme] && !look.font) d.design.font = SIDE_THEMES[look.theme].font; }
  else if (look.theme) { const i = PALETTES.findIndex(p => p.n === look.theme); if (i >= 0) { d.design.pal = i; delete d.design.theme; } }
  if (look.font) d.design.font = look.font;
  return d;
}

export function startPathFinder(opts = {}) {
  import(modUrl('pfki.js')).then(K => K.kiCss()).catch(() => { }); // KI-Baustein: Stil früh laden
  const plugins = opts.plugins || [], host = opts.host || {};
  const P = opts.storage || 'pathfinder';
  const DOCS = P + '.docs', CUR = P + '.cur', DOCKEY = id => P + '.doc.' + id;
  const appName = opts.appName || 'pathfinder';
  const APP_DESIGN = opts.kiApp?.theme ? themeToDesign(opts.kiApp.theme) : opts.kiApp?.design || null; // Design der App, zu der dieser Lernpfad gehört (probe)
  if (!opts.player && !TEXM) loadTex().then(() => { if (/\$[^$\s]/.test(JSON.stringify(doc || {})) && !document.activeElement?.closest?.('[data-f]')) try { render(); } catch (e) { } }, () => { }); // Formeln im Editor; Karten mit $…$ danach als Formel zeigen
  else if (!TEXM && /\$[^$\s]/.test(JSON.stringify(opts.doc || {}))) loadTex().then(() => { try { render(); } catch (e) { } }, () => { }); // Karten (Zuordnen, Sortieren …) mit $…$: Formeln nachladen
  const T = { ...CORE }, FIELDS = {};
  // Formularfeld für Listen des Rechenwegs (Gegeben, Gesucht, Formeln): ein Textfeld, Einträge mit „;“ getrennt
  FIELDS.rwlist = { html: (f, v) => `<label>${esc(f.l)}<input type="text" data-rwl="${f.k}" value="${esc((v || []).join('; '))}" placeholder="${esc(f.ph || '')}" autocapitalize="off" spellcheck="false">${f.help ? `<span class="help">${esc(f.help)}</span>` : ''}</label>`,
    input: (t, b) => { if (!t.dataset?.rwl) return; const L = t.value.split(/\s*;\s*/).map(x => x.trim()).filter(Boolean), k = t.dataset.rwl.split('.')[1]; b.rw = b.rw || {}; if (L.length) b.rw[k] = L; else delete b.rw[k]; } };
  for (const p of plugins) { Object.assign(T, p.blocks || {}); Object.assign(FIELDS, p.fields || {}); if (p.css) { const st = document.createElement('style'); st.textContent = p.css; document.head.appendChild(st); } }
  const def = b => T[b.type];
  const isCheck = b => !b.hide && !(b.type === 'essay' && doc?.form !== 'pruefung') && (CORE_CHECK.has(b.type) || !!def(b)?.check?.(b)); // ausgeblendete Bausteine zählen nirgends; Freitext und Handschrift außerhalb von Prüfungen auch nicht (keine XP – die Lehrkraft sieht sich die Lösung an)

  /* ---------- Beispiel und Umwandlung ---------- */
  const emptyDoc = (form = 'lernpfad') => {
    const d = newDoc(form);
    if (APP_DESIGN && (form === 'lernpfad' || form === 'challenge')) appDesignTo(d); // Lernpfad zu einer App (probe): startet im Design der App
    return d;
  };
  /** Design einer App (APP_DESIGN: Farben, Formen, Schrift wie doc.design) auf einen Lernpfad übertragen – Kopfbild, Muster usw. bleiben */
  function appDesignTo(d, A = APP_DESIGN) {
    if (!A) return;
    for (const k of ['corner', 'frame', 'fill', 'btn', 'btnStyle', 'colors', 'fontFile']) delete d.design[k];
    Object.assign(d.design, clone(A)); if (d.design.font === 'eigen' && !d.design.fontFile) d.design.font = 'schlicht';
  }
  /* Digitale Prüfung: Punkte immer an, keine Rückmeldung für Schüler; EXAM() = Schüler beantworten gerade eine Prüfung */
  const EXAMF = () => doc?.form === 'pruefung';
  /* Befragung: Fragen ohne richtig/falsch, keine Punkte, keine Sperren; NOLEARN = weder Lernpfad noch Challenge */
  const SURVEYF = () => doc?.form === 'befragung';
  const heroNoLogo = () => opts.heroLogo === false && !EXAMF() && !SURVEYF(); // probe: Lernpfade und Challenges ohne Bild zeigen kein App-Logo im Kopf
  const NOLEARN = () => EXAMF() || SURVEYF();
  const svy = {}; // Antworten in der Vorschau einer Befragung (nur im Speicher)
  const EXAM = () => EXAMF() && !E();
  let examSol = false; // Editor: „✓ Lösung“ einer Prüfung – alles richtig ausgefüllt, nur ansehen
  const EXAM_DONE = () => EXAMF() && (!!doc.exam?.submitted || examSol); // nach der Abgabe (bzw. in der Lösung): Antworten nur noch ansehen
  // stabile Schlüssel für Antwortoptionen und Zuordnungskarten: Antworten bleiben gültig, auch wenn gemischt wird
  const keyOf = () => uid() + uid().slice(0, 3);
  function migrate(d) {
    const E0 = emptyDoc(); for (const k of Object.keys(E0)) if (d[k] === undefined && k !== 'stations') d[k] = E0[k]; // unvollständige Dateien (z. B. von Hand oder per KI erzeugt) ergänzen
    d.stations = d.stations || [];
    safeDoc(d); // fremdes HTML filtern, bevor irgendetwas davon angezeigt wird
    d.goals = d.goals || []; d.rank = d.rank || ''; d.id = d.id || uid(); d.anim = d.anim || {}; d.typeLines = d.typeLines || [];
    d.cert = d.cert || emptyDoc().cert;
    if (d.form === 'pruefung') d.pointsOn = true;
    if (d.design) delete d.design.bgColor; // eigene Hintergrundfarbe gibt es nicht mehr – jede Palette hat einen hellen und einen dunklen Modus
    // frühere Standard-Kopfzeile („pathfinder · Lernpfad“, „JPad · Challenge“ …) ist Werbung – weg damit
    if (/^\s*(pathfinder|JPad|\w+Pad)\s*·\s*(Lernpfad|Challenge)\s*$/i.test(d.kicker || '')) d.kicker = '';
    for (const s of d.stations) {
      s.check = !!s.check;
      for (const b of s.blocks) {
        for (const p of plugins) p.migrate?.(b);
        if (b.type === 'quiz' && !b.qs) { b.qs = [{ q: b.q || '', opts: (b.opts || []).map(o => ({ fb: '', ...o })) }]; delete b.q; delete b.opts; delete b.multi; }
        if (b.type === 'gap') b.extra = b.extra || [];
        if (b.type === 'quiz') for (const q of b.qs || []) for (const o of q.opts || []) o.k = o.k || keyOf();
        if (b.type === 'match') for (const p of b.pairs || []) { p.ka = p.ka || keyOf(); p.kb = p.kb || keyOf(); }
        if (b.type === 'essay') { b.rubric = b.rubric || []; b.lines = b.lines || 6; }
        if (b.type === 'app') { b.app = b.app || 'jpad'; b.files = b.files || []; b.needs = b.needs || []; b.rubric = b.rubric || []; b.compare = b.compare || 'enthaelt'; }
      }
    }
    return d;
  }
  const sample = () => { const d = (opts.sample || (() => emptyDoc()))(); d.stations.forEach(s => { s.id = s.id || uid(); s.blocks.forEach(b => b.id = b.id || uid()); }); return d; };

  /* ---------- Dokumente (mehrere, lokal) ---------- */
  const docList = () => { try { return JSON.parse(LS.get(DOCS)) || []; } catch (e) { return []; } };
  const saveDocList = l => LS.set(DOCS, JSON.stringify(l));
  const loadDoc = id => { try { const d = JSON.parse(LS.get(DOCKEY(id))); return d ? migrate(d) : null; } catch (e) { return null; } };
  const PLAYER = !!opts.player; // exportierter Lernpfad: nur abspielen, kein Editor
  const RO = !PLAYER && !!opts.readOnly; // schreibgeschützt (z. B. Prüfung nach dem Start in probe): ansehen mit Lösungen, Vorschau ausprobieren, nichts ändern
  let doc = null;
  // Erlaubte Formate (z. B. nur 'pruefung', wenn pathfinder in probe eingebettet ist)
  const FORMS_OK = Array.isArray(opts.forms) && opts.forms.length ? opts.forms : ['lernpfad', 'challenge', 'pruefung', 'befragung'];
  const formOk = f => FORMS_OK.includes(f || 'lernpfad');
  let startHere = false, convertNext = false; // convertNext: das nächste geöffnete Dokument wird zur Prüfung
  if (PLAYER) doc = migrate(opts.doc);
  else if (opts.doc) doc = migrate(clone(opts.doc));
  else {
    const cur = LS.get(CUR); doc = cur && loadDoc(cur);
    if (!doc && opts.legacy) { const l = opts.legacy(); if (l) doc = migrate(l); }
    if (!doc) doc = migrate(sample());
  }
  if (!PLAYER && !formOk(doc.form)) { startHere = true; doc = migrate(emptyDoc(FORMS_OK[0])); }
  let mode = PLAYER ? 'preview' : 'edit', selId = null, curSid = null, single = false, fz = 1, pageNo = null;
  const OL_KEY = P + '.outline', olClosed = new Set(); // Gliederung (siehe unten)
  let olEl = null, olOpen = false, olDrag = null;
  /** Seiten für Schüler und Vorschau: Liste von Seiten, jede eine Liste von Stationsteilen { s, blocks, first, last }.
   *  Neue Seite bei jedem Baustein „Nächste Seite“ und – mit „Stationen auf eigene Seiten“ – bei jeder Station. null = alles auf einer Seite (und immer im Bearbeitungsmodus). */
  function pagesNow() {
    if (E() || doc.skin || EXAMF()) return null; // Prüfung: immer alle Aufgaben untereinander auf einer Seite – kein „Weiter“, das man vergessen kann
    const byS = doc.pages === 'stationen', pages = [[]]; let brk = false, cur = null;
    const newPage = () => { if (pages[pages.length - 1].length) pages.push([]); };
    VS().forEach((s, si) => {
      if (si > 0 && (byS || brk)) newPage(); brk = false;
      cur = { s, blocks: [], first: true, last: true }; pages[pages.length - 1].push(cur);
      for (const b of s.blocks) {
        if (b.hide) continue;
        if (b.type === 'page') { if (cur.blocks.length) brk = true; continue; } // leere Seiten gibt es nicht
        if (brk) { newPage(); cur.last = false; cur = { s, blocks: [], first: false, last: true }; pages[pages.length - 1].push(cur); brk = false; }
        cur.blocks.push(b);
      }
    });
    return pages.length > 1 ? pages : null;
  }
  const pageOfSid = (PG, sid) => PG.findIndex(p => p.some(sg => sg.s.id === sid));
  let aiEl = null, aiLog = [], aiDraft = '', aiSt = '', aiBk = ''; // KI-Assistent (schwebendes Fenster): gewählte Station ('*' = alles) und Baustein ('*' = ganze Station)
  let hist = [JSON.stringify(doc)], fut = [], pending = null;
  const freshProg = () => ({ solved: {}, quiz: {}, tips: {}, sol: {}, visited: {}, tries: {}, ans: {}, w: {}, rw: {}, app: {}, start: Date.now(), active: 0 }); // w: Eingaben in Widgets, rw: Rechenwege je Aufgabe, app: Code je JPad-Aufgabe (App-Fenster)
  let prog = freshProg();
  /* Aktive Bearbeitungszeit: zählt nur, solange die Seite sichtbar ist und in den letzten 2 Minuten benutzt wurde */
  let lastUse = Date.now();
  ['pointerdown', 'keydown', 'scroll', 'input'].forEach(ev => addEventListener(ev, () => { lastUse = Date.now(); }, { capture: true, passive: true }));
  setInterval(() => { if (mode === 'preview' && document.visibilityState === 'visible' && Date.now() - lastUse < 120000) { prog.active = (prog.active || 0) + 10000; if (PLAYER) progSave(); } }, 10000);
  /* Fortschritt im exportierten Lernpfad: im Browser oder – als SCORM-Lernpaket – in Moodle */
  const PROGKEY = 'pathfinder.fortschritt.' + doc.id;
  const scorm = PLAYER && opts.scorm ? scormConnect() : null;
  if (PLAYER) {
    let saved = null;
    try { saved = JSON.parse((scorm && scorm.get('cmi.suspend_data')) || LS.get(PROGKEY) || 'null'); } catch (e) { }
    if (saved) prog = { ...freshProg(), ...saved };
    if (opts.progress) prog = { ...freshProg(), ...clone(opts.progress) }; // eingebettet (probe): Stand kommt von der Plattform (z. B. private Kopie)
    if (opts.answers) prog.ans = clone(opts.answers); // Prüfung: Antworten kommen von der Plattform (z. B. nach dem Neuladen)
    if (opts.answers && doc.form === 'befragung') Object.assign(svy, clone(opts.answers)); // Befragung: Entwurf der Plattform
  }
  /* Editor: Vorschau-Fortschritt je Lernpfad im Browser merken (die gelöste Vorschau wird nie gespeichert) */
  const PREVKEY = () => 'pathfinder.vorschau.' + doc.id;
  const prevLoad = () => { let x = null; if (!PLAYER) try { x = JSON.parse(LS.get(PREVKEY()) || 'null'); } catch (e) { } return x ? { ...freshProg(), ...x } : freshProg(); };
  let prevT = 0;
  const prevSave = () => { if (PLAYER) return; clearTimeout(prevT); prevT = setTimeout(() => { const P = solvedView ? progReal : prog; if (P) LS.set(PREVKEY(), JSON.stringify(P)); }, 250); };
  if (!PLAYER) prog = prevLoad();
  addEventListener('pagehide', () => { if (prevT) { clearTimeout(prevT); const P = solvedView ? progReal : prog; if (!PLAYER && P) LS.set(PREVKEY(), JSON.stringify(P)); } });
  /** Lernpfad/Challenge: nur die Antworten auf Freitext und Handschrift (die Lehrkraft sieht sie sich an) */
  function essAns() {
    const o = {}; for (const st of doc.stations) for (const b of st.blocks) if (b.type === 'essay' && prog.ans?.[b.id]) o[b.id] = prog.ans[b.id];
    return Object.keys(o).length ? { ans: o } : {};
  }
  function progSave() {
    if (!PLAYER || opts.readonly) return; // nur ansehen (z. B. beendete Einheit): nichts speichern, nichts melden
    const keep = { solved: prog.solved, tips: prog.tips, sol: prog.sol, visited: prog.visited, start: prog.start, active: prog.active, sent: prog.sent, quiz: prog.quiz, ...(EXAMF() ? { ans: prog.ans } : essAns()), ...(host.onProgress ? { here: curSid } : {}),
      ...(prog.w && Object.keys(prog.w).length ? { w: prog.w } : {}), ...(prog.rw && Object.keys(prog.rw).length ? { rw: prog.rw } : {}), ...(prog.app && Object.keys(prog.app).length ? { app: prog.app } : {}) };
    let txt = JSON.stringify(keep);
    if (scorm) { const k = { ...keep }; delete k.app; if (!EXAMF()) delete k.ans; let t = JSON.stringify(k); if (t.length > 4000) { delete k.rw; t = JSON.stringify(k); } if (t.length > 4000) { delete k.w; t = JSON.stringify(k); } if (t.length > 4000) { delete k.quiz; t = JSON.stringify(k); } scorm.report(t); } // SCORM 1.2: höchstens 4096 Zeichen
    if (!LS.set(PROGKEY, txt) && keep.ans && !EXAMF()) { const k = { ...keep }; delete k.ans; LS.set(PROGKEY, JSON.stringify(k)); } // im Browser vollständig (auch Widget-Eingaben); zu voll (Fotos): ohne Fotos
    if (host.onProgress) try { host.onProgress(progSummary(), clone(keep)); } catch (e) { } // eingebettet (probe, Modul Unterricht): Stand an die Lehrkraft
  }
  /** Bearbeitungsstand in Kurzform (für Dashboards): je Station gelöst/gesamt, Tipps, Lösungen; insgesamt Prozent und aktive Zeit */
  function progSummary() {
    const st = SV().map(s => { const ch = checksOf(s), n = ch.filter(id => prog.solved[id]).length;
      return { id: s.id, t: plain(s.title) || 'Station', n, of: ch.length, v: !!prog.visited[s.id], tips: Object.keys(prog.tips).filter(k => s.blocks.some(b => k.startsWith(b.id + ':'))).length, sols: s.blocks.filter(b => prog.sol[b.id]).length }; });
    const total = st.reduce((a, s) => a + s.of, 0), solved = st.reduce((a, s) => a + s.n, 0);
    return { pct: total ? Math.round(100 * solved / total) : Math.round(100 * st.filter(s => s.v).length / (st.length || 1)), solved, total, mins: Math.round((prog.active || 0) / 60000),
      xp: doc.form === 'challenge' ? xpNow() : null, xpMax: doc.form === 'challenge' ? xpMax() : null, st };
  }

  const lp = $('#lp'), scroller = $('#scroll');
  if (PLAYER && opts.readonly) lp.classList.add('pf-ro');
  // Operatoren („Berechne“, „Ordne … zu“) im Aufgaben- und Einführungstext fett – für Schüler und in der Vorschau, nie beim
  // Bearbeiten und nie in Titeln/Überschriften (dort stehen keine Operatoren).
  // Nur Darstellung: das Dokument bleibt unverändert. Katalog und Erkennung: core/pfops.js (auch für probe „Pfadi sagt“).
  const NOOPS = new Set(['text', 'info', 'image', 'table', 'reveal', 'file', 'code', 'uml', 'html', 'web']), OPS_SKIP = '.lp-ctitle, .task-head, .hd, h1, h2, h3, h4, .opt, .chip, .slot, .lp-tagrow, .lp-state, .fb, .ed-hint, .xp, .lp-bank, .q-opt, .pf-eye';
  const opsMark = n => { if (mode === 'edit') return; const B = new Set(); const c = n.closest?.('.blk[data-id]'); if (c) B.add(c); n.querySelectorAll?.('.blk[data-id]').forEach(x => B.add(x)); if (!B.size) return;
    loadOps().then(M => { if (mode === 'edit') return; for (const el of B) { const f = el.isConnected && findBlock(el.dataset.id); if (f && !NOOPS.has(f.b.type)) M.boldOps(el, OPS_SKIP); } }).catch(() => { }); };
  const opsObs = new MutationObserver(R => { if (mode === 'edit') return; for (const r of R) for (const n of r.addedNodes) if (n.nodeType === 1 && !n.matches('.pf-op')) opsMark(n); });
  opsObs.observe(lp, { childList: true, subtree: true });
  // probe (Prüfungen Jgst. 5–10): „Pfadi sagt“ mit den Operatoren gleich beim Öffnen bzw. nach dem Generieren oben einfügen
  // (opts.opsPfadi = { fach }); probe gleicht ihn beim Fertigstellen noch einmal mit den Aufgaben ab
  function opsPfadiCheck() {
    if (PLAYER || RO || !opts.opsPfadi || doc?.form !== 'pruefung') return;
    loadOps().then(M => { if (!M.pfadiOps(doc, { fach: opts.opsPfadi.fach || '', img: FIGURES.pfadiAha.src })) return; hist = [JSON.stringify(doc)]; fut = []; save(); render(); updUndo(); }).catch(() => { });
  }
  function opsPfadiSoon() { setTimeout(opsPfadiCheck, 0); }
  opsPfadiSoon();
  function save() {
    if (PLAYER || RO) return;
    const ok = LS.set(DOCKEY(doc.id), JSON.stringify(doc));
    LS.set(CUR, doc.id);
    host.saved?.(clone(doc)); // eingebettet (probe): Entwurf beim Server sichern
    const l = docList(), i = l.findIndex(x => x.id === doc.id), e = { id: doc.id, title: doc.title || 'ohne Titel', form: doc.form, t: Date.now() };
    if (i >= 0) l[i] = e; else l.unshift(e); saveDocList(l);
    $('#saved').textContent = ok ? 'gesichert' : '⚠ zu groß zum Sichern';
  }
  function commit() {
    clearTimeout(pending); pending = null;
    const s = JSON.stringify(doc); if (s === hist[hist.length - 1]) return;
    hist.push(s); if (hist.length > (s.length > 300000 ? 25 : 200)) hist.shift(); fut = []; save(); updUndo(); aiSync();
    if (panelOpen && !panelEl.contains(document.activeElement) && Date.now() - panelTouched > 1500) drawPanel(); // im Lernpfad Geändertes auch rechts zeigen
    if (olEl && !olEl.hidden && !olDrag) drawOutline();
  }
  function softCommit() { $('#saved').textContent = '…'; clearTimeout(pending); pending = setTimeout(commit, 500); }
  function undo() { if (pending) commit(); if (hist.length < 2) return; fut.push(hist.pop()); doc = JSON.parse(hist[hist.length - 1]); save(); render(); updUndo(); drawPanel?.(); aiSync(); }
  function redo() { if (!fut.length) return; const s = fut.pop(); hist.push(s); doc = JSON.parse(s); save(); render(); updUndo(); drawPanel?.(); }
  function updUndo() { if (!$('#bUndo')) return; $('#bUndo').disabled = hist.length < 2; $('#bRedo').disabled = !fut.length; }
  function openDoc(d) { rwClose(); if (!PLAYER && d.form !== 'pruefung' && (convertNext || (!formOk(d.form) && formOk('pruefung')))) { const r = toExam(d); d = r.d; setTimeout(() => toast(examTakenMsg(r), 5000), 60); } convertNext = false; if (pending) commit(); if (panelOpen) { panelWhat = 'design'; hidePanel(); } doc = migrate(d); hist = [JSON.stringify(doc)]; fut = []; opsPfadiSoon(); prog = prevLoad(); if (solvedView) { solvedView = false; progReal = null; mode = 'preview'; modeBtns(); } selId = null; curSid = null; pageNo = null; host.reset?.(); save(); render(); updUndo(); scroller.scrollTop = 0; drawPanel(); aiSync(); }

  function findBlock(id) {
    for (const st of doc.stations) { const i = st.blocks.findIndex(b => b.id === id); if (i >= 0) return { st, i, b: st.blocks[i] }; }
    return null;
  }
  function toast(msg, ms = 2400) { $$('.ed-toast').forEach(x => x.remove()); const t = document.createElement('div'); t.className = 'ed-toast'; t.innerHTML = msg; document.body.appendChild(t); setTimeout(() => t.remove(), ms); }

  /* ---------- Text säubern ---------- */
  const OK_TAGS = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'CODE', 'A', 'BR', 'UL', 'OL', 'LI', 'SUB', 'SUP', 'KBD']);
  /* Formatierungsleiste: feste Paletten – gespeichert werden nur Klassen (pf-c-…, pf-h-…, pf-fs-…), nie freie Farben */
  const FMT_C = [['rot', '#d1343b'], ['orange', '#d9730d'], ['gruen', '#2e8b57'], ['blau', '#2f6fdb'], ['lila', '#8a4fd1'], ['grau', '#77757f']];
  const FMT_H = [['gelb', '#fff0a0'], ['gruen', '#c8f0cf'], ['blau', '#cfe5ff'], ['rosa', '#ffd5e5']];
  const FMT_FS = { 2: 'klein', 5: 'gross', 6: 'xgross' };
  const toHex = c => { c = String(c || '').trim().toLowerCase(); const m = c.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/); if (m) return m[4] === '0' ? '' : '#' + [m[1], m[2], m[3]].map(x => (+x).toString(16).padStart(2, '0')).join(''); return /^#[0-9a-f]{6}$/.test(c) ? c : ''; };
  const fmtClasses = el => {
    const cl = [...(el.classList || [])].filter(c => /^pf-(c|h|fs)-[a-z]+$/.test(c));
    const col = toHex(el.getAttribute('color') || el.style?.color), bg = toHex(el.style?.backgroundColor), fs = el.getAttribute('size');
    const c = FMT_C.find(x => x[1] === col), h = FMT_H.find(x => x[1] === bg);
    if (c) cl.push('pf-c-' + c[0]); if (h) cl.push('pf-h-' + h[0]); if (fs && FMT_FS[fs]) cl.push('pf-fs-' + FMT_FS[fs]);
    const last = {}; for (const k of cl) last[k.split('-')[1]] = k; return Object.values(last); // je Art nur eine Klasse
  };
  function clean(html) {
    if (doc?.skin && SK) return safeHtml(SK.cleanRich(html), true); // Originaldesign: Auszeichnung der Vorlage behalten
    const d =new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html').body.firstChild;
    const walk = n => {
      for (const c of [...n.childNodes]) {
        if (c.nodeType === 3) continue;
        if (c.nodeType !== 1) { c.remove(); continue; }
        if (c.tagName === 'SPAN' && c.classList.contains('pf-tex')) { // Formel: MathML immer neu aus data-tex erzeugen
          const x = c.getAttribute('data-tex') || '', dsp = c.hasAttribute('data-display');
          if (TEXM) { const t = document.createElement('template'); t.innerHTML = TEXM.texSpan(x, dsp); c.replaceWith(t.content.firstChild); } else c.replaceWith(document.createTextNode(dsp ? `$$${x}$$` : `$${x}$`));
          continue;
        }
        walk(c);
        if (c.tagName === 'DIV' || c.tagName === 'P') { c.before(document.createElement('br')); c.replaceWith(...c.childNodes); continue; }
        if (c.tagName === 'FONT' || c.tagName === 'SPAN') {
          const cl = fmtClasses(c); if (!cl.length || !c.textContent) { c.replaceWith(...c.childNodes); continue; }
          let sp = c; if (c.tagName === 'FONT') { sp = document.createElement('span'); sp.append(...c.childNodes); c.replaceWith(sp); }
          [...sp.attributes].forEach(a => sp.removeAttribute(a.name));
          const only = sp.childNodes.length === 1 && sp.firstChild.nodeName === 'SPAN' ? sp.firstChild : null; // verschachtelt → zusammenfassen
          if (only) { const all = [...only.classList, ...cl].reduce((o, k) => (o[k.split('-')[1]] = o[k.split('-')[1]] || k, o), {}); sp.replaceChildren(...only.childNodes); sp.className = Object.values(all).join(' '); }
          else sp.className = cl.join(' ');
          continue;
        }
        if (!OK_TAGS.has(c.tagName)) { c.replaceWith(...c.childNodes); continue; }
        for (const a of [...c.attributes]) if (!(c.tagName === 'A' && a.name === 'href')) c.removeAttribute(a.name);
        if (c.tagName === 'A') { if (!/^https?:\/\//i.test(c.getAttribute('href') || '')) c.removeAttribute('href'); c.setAttribute('class', 'link'); c.setAttribute('target', '_blank'); }
      }
    };
    walk(d);
    return d.innerHTML.replace(/^(<br>)+/, '').replace(/(<br>)+$/, '');
  }

  /* ---------- Rendern ---------- */
  const E = () => mode === 'edit';
  /** Ausgeblendete Stationen: Schüler und Vorschau sehen sie gar nicht, sie zählen nirgends mit (wie ausgeblendete Bausteine). SV: sichtbare Stationen,
   *  VS: was gezeichnet wird (im Bearbeiten alle, blass), stNr: Nummer – zählt nur sichtbare Stationen (eigenes Zeichen bleibt) */
  const SV = () => doc.stations.filter(s => !s.hide), VS = () => E() ? doc.stations : SV();
  const stNr = s => s.nr || (s.hide ? '' : SV().indexOf(s) + 1);
  /** tex: Feld mit reinem Text, in dem Formeln $…$ stehen dürfen – zeigt sie als Formel, beim Antippen den Text zum Bearbeiten */
  function ce(path, val, ph, { rich = false, tag = 'div', cls = '', anim = '', key = '', tex = !rich } = {}) { // einzeilige Felder zeigen Formeln ($…$) immer gesetzt
    if (!E()) { const T = /(^|\.)(title|sub|subtitle)$/.test(path), pl = tex ? (T ? txS(val) : txH(val)) : T ? subSupT(esc(val)) : esc(val); return `<${tag}${cls ? ` class="${cls}"` : ''}${anim ? ` data-anim="${esc(anim)}" data-ak="${esc(key || path)}"` : ''}>${rich ? safeHtml(val, !!doc?.skin) : pl}</${tag}>`; }
    return `<${tag} class="${cls}" contenteditable="true" data-f="${path}"${rich ? ' data-rich="1"' : ''}${tex ? ` data-tex="1" data-raw="${esc(val ?? '')}"` : ''}${anim ? ` data-anim-ed="${esc(ANIMS[anim] || anim)}"` : ''} data-ph="${esc(ph)}" spellcheck="true">${rich ? safeHtml(val, !!doc?.skin) : tex ? txH(val) : esc(val)}</${tag}>`;
  }

  /* Textanimationen (nur Vorschau, einmal beim Hineinscrollen) */
  const animDone = new Set();
  const reduceMotion = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let animObs = null;
  function runAnims() {
    animObs?.disconnect();
    if (E()) return;
    const els = $$('[data-anim]', lp).filter(e => !animDone.has(e.dataset.ak));
    if (reduceMotion()) { els.forEach(e => animDone.add(e.dataset.ak)); return; }
    els.forEach(e => { if (e.dataset.anim === 'tippen' || e.dataset.anim === 'einblenden') e.classList.add('an-wait'); });
    animObs = new IntersectionObserver(ents => ents.forEach(en => { if (!en.isIntersecting) return; animObs.unobserve(en.target); playAnim(en.target); }), { root: scroller, threshold: .3 });
    els.forEach(e => animObs.observe(e));
    typeHeroLines();
  }
  function playAnim(el) {
    animDone.add(el.dataset.ak);
    const a = el.dataset.anim; el.classList.remove('an-wait');
    if (a === 'tippen') typeInto(el);
    else { el.classList.add('an-' + a); if (a !== 'leuchten') setTimeout(() => el.classList.remove('an-' + a), 1600); }
  }
  function typeInto(el) {
    const html = el.innerHTML, txt = el.textContent; let i = 0;
    el.textContent = ''; el.classList.add('an-typing');
    const speed = Math.max(12, Math.min(45, 1800 / Math.max(1, txt.length)));
    (function step() { if (!el.isConnected) return; if (i < txt.length) { el.textContent = txt.slice(0, ++i); setTimeout(step, speed); } else { el.innerHTML = html; el.classList.remove('an-typing'); } })();
  }
  function typeHeroLines() {
    const ty = $('.lp-typing', lp); if (!ty || animDone.has('$lines')) return;
    animDone.add('$lines');
    const lines = doc.typeLines || []; if (reduceMotion()) { ty.textContent = lines.join('\n'); return; }
    let li = 0, ci = 0, txt = ''; ty.textContent = '';
    (function step() { if (!ty.isConnected || li >= lines.length) return; if (ci < lines[li].length) { txt += lines[li][ci++]; ty.textContent = txt; setTimeout(step, 45); } else { txt += '\n'; li++; ci = 0; setTimeout(step, 500); } })();
  }

  // Hell/Dunkel: im Editor kann die Lehrkraft beide Modi ansehen (schemePrev), sonst gilt die Vorgabe des Lernpfads oder das Gerät
  let schemePrev = null;
  const darkMQ = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null;
  const scheme = () => schemePrev || (doc.design.scheme === 'hell' || doc.design.scheme === 'dunkel' ? doc.design.scheme : darkMQ?.matches ? 'dunkel' : 'hell');
  darkMQ?.addEventListener?.('change', () => { if (!schemePrev) { applyDesign(); render(); } });
  /* Themes mit eigenem Aufbau (Notizbuch, Zeitung, Chat, Stickeralbum): Stationen links, solange der Lernpfad breit genug ist; schmal (neben einer App, iPad hochkant) oben als Nummern */
  const SIDE_HELP = { notiz: '„Notizbuch“: Punktpapier, gelber Kopf mit buntem Fortschrittsbalken, leicht gekippte Stationskarten links, Aufgaben als Klebezettel.',
    zeitung: '„Zeitung“: Titelkopf in Serifenschrift, Stationen als Inhaltsverzeichnis, Blocksatz mit Initiale, lange Texte in zwei Spalten, Infokästen zwischen Zeitungslinien.',
    chat: '„Chat“: Stationen als Chat-Liste (Punkt = noch offen), Texte als Sprechblasen, Merkkästen als angepinnte Nachricht, Aufgaben als Karten.',
    album: '„Stickeralbum“: Stationen als Sticker-Plätze – jede geschaffte Station klebt einen Sticker ins Album.',
    forscher: '„Forscherheft“: Karopapier, Klemmbrett-Kopf, Stationen als farbige Karteireiter am rechten Rand, Infokästen mit Klebeband, Aufgaben auf liniertem Papier.',
    karte: '„Schatzkarte“: Pergament, Stationen als Wegpunkte auf einem gestrichelten Pfad (geschafft = rotes Kreuz, aktuell = Fahne), Aufgaben als Quest-Karten mit Siegel.',
    level: '„Level-Auswahl“: Stationen als Level-Kacheln mit bis zu drei Sternen (drei ohne Tipps, Lösungen und Fehlversuche), schrittweise freigeschaltete Level tragen ein Schloss.' };
  /** Level-Auswahl: Sterne einer geschafften Station – 3 ohne Hilfe, Abzug für Tipps, Lösungen und Fehlversuche */
  const starsOf = s => { if (!stationDone(s)) return 0; const ids = s.blocks.map(b => b.id), tips = Object.keys(prog.tips || {}).filter(k => ids.some(id => k.startsWith(id + ':'))).length, sols = ids.filter(id => prog.sol?.[id]).length, tries = ids.reduce((a, id) => a + (prog.tries?.[id] || 0), 0), pen = tips + 2 * sols + tries / 2; return pen === 0 ? 3 : pen <= 2 ? 2 : 1; };
  const stepLocked = (s, i) => { const pv = i > 0 ? VS()[i - 1] : null; return !!(s.step && pv?.step && !E() && !NOLEARN() && !stationDone(pv)); };
  const NB_SIDE_W = 860, nbSide = () => !!SIDE_THEMES[lp.dataset.theme] && !doc?.skin && lp.clientWidth >= NB_SIDE_W;
  const trailEl = () => lp.classList.contains('nb-side') ? null : $('.lp-trail, .pf-skin.editing .trail', lp); // Leiste oben (verdeckt den Anfang einer Station); seitlich: keine
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => { const off = lp.clientWidth > 0 && lp.clientWidth < 560; if (off !== lp.classList.contains('deko-off')) lp.classList.toggle('deko-off', off);
    const side = nbSide(); if (side !== lp.classList.contains('nb-side')) { lp.classList.toggle('nb-side', side); requestAnimationFrame(() => stopIntoView($('#stops a.cur', lp))); } }).observe(lp); // Deko-Streifen nur, wenn Platz ist (z. B. nicht neben einer App)
  /* Breite ändert sich (App daneben geöffnet/geschlossen, Griff verschoben, iPad gedreht): der Text bricht neu um – die Stelle, an der man gerade arbeitet,
     bleibt auf derselben Höhe (Anker: zuletzt angetippter Baustein, sonst der oberste sichtbare). Safari kennt kein Scroll-Anchoring, daher von Hand. */
  if (typeof ResizeObserver === 'function') {
    let anc = null, ancOff = 0, tapT = 0, fixing = 0, w0 = 0, sT = 0;
    const top0 = () => scroller.getBoundingClientRect().top;
    const remember = el => { if (el?.isConnected) { anc = el; ancOff = el.getBoundingClientRect().top - top0(); } };
    const topEl = () => { const t = top0(), H = scroller.clientHeight; let over = null; for (const e of lp.querySelectorAll('.blk, .lp-sh')) { const r = e.getBoundingClientRect(); if (!r.height || r.bottom <= t + 8) continue; if (r.top >= t - 4 && r.top < t + H * .6) return e; over = over || e; } return over; }; // erster Baustein, der oben im Bild beginnt
    lp.addEventListener('pointerdown', e => { const b = e.target.closest('.blk, .lp-sh'); if (b) { remember(b); tapT = Date.now(); } }, true);
    scroller.addEventListener('scroll', () => { if (fixing) return; clearTimeout(sT); sT = setTimeout(() => { if (!fixing && Date.now() - tapT > 1500) remember(topEl()); }, 120); }, { passive: true });
    new ResizeObserver(() => { const w = scroller.clientWidth; if (!w || w === w0) return; const first = !w0; w0 = w; if (first || !anc?.isConnected) return;
      const a = anc, off = ancOff, until = Date.now() + 900; fixing++; // einige Frames lang nachführen (Umbruch, Formeln, Bilder, Stationsleiste oben/seitlich)
      const step = () => { if (!a.isConnected) { fixing--; return; } const d = a.getBoundingClientRect().top - top0() - off; if (Math.abs(d) > 1) scroller.scrollTop += d; if (Date.now() < until) requestAnimationFrame(step); else { fixing--; remember(a); } };
      requestAnimationFrame(step); }).observe(scroller);
  }
  function applyDesign() {
    const D = doc.design, p = PALETTES[D.pal] || PALETTES[0], ownF = D.font === 'eigen' && WOFF2_RE.test(D.fontFile?.src || ''), st = lp.style;
    const f = ownF ? { d: `"PF Eigen", ${FONTS.schlicht.d}`, w: D.fontFile.w || 400, ls: '0' } : FONTS[D.font] || FONTS.pixel;
    if (ownF) { let fs = document.getElementById('pf-font-eigen'); if (!fs) { fs = document.createElement('style'); fs.id = 'pf-font-eigen'; document.head.appendChild(fs); } if (fs._src !== D.fontFile.src) { fs._src = D.fontFile.src; fs.textContent = `@font-face { font-family: "PF Eigen"; src: url("${D.fontFile.src}") format("woff2"); font-display: swap; }`; } }
    const own = D.theme === 'eigen' && (D.colors?.l || D.colors?.d); // eigene Farben (z. B. aus einer App): fehlt ein Modus, gilt immer der andere
    const grid = D.theme === 'grid', lumi = D.theme === 'lumi', sideT = SIDE_THEMES[D.theme], sch = grid ? 'dunkel' : own && !D.colors.d ? 'hell' : own && !D.colors.l ? 'dunkel' : scheme();
    const cols = grid ? GRID_THEME.dunkel : lumi ? (sch === 'dunkel' ? LUMI_THEME_DUNKEL : LUMI_THEME) : sideT ? sideT.c[sch === 'dunkel' ? 'dunkel' : 'hell'] : own ? themeCols(sch === 'dunkel' ? D.colors.d : D.colors.l) : sch === 'dunkel' ? p.d || p.l : p.l; lp.dataset.scheme = sch; // „Hack“ ist immer dunkel; „Lumi“ hell (Lavendel) oder dunkel (Nachthimmel)
    lp.dataset.theme = grid ? 'grid' : lumi ? 'lumi' : sideT ? D.theme : 'standard'; lp.dataset.fx = grid || lumi || sideT || own ? '' : p.fx || '';
    for (const [a, k] of [['corner', 'corner'], ['frame', 'frame'], ['fill', 'fill'], ['btn', 'btn'], ['btnstyle', 'btnStyle']]) { if (D[k]) lp.dataset[a] = D[k]; else delete lp.dataset[a]; } // Gestaltung der Bausteine und Knöpfe (leer = wie das Theme)
    if (lumi) st.setProperty('--lumi-stars', `url(${sch === 'dunkel' ? LUMI_STARS_NACHT : LUMI_STARS})`); // Lumi: Pixel-Sternenhimmel (hell Lavendel, dunkel Nacht)
    for (const k in cols) st.setProperty('--' + k, cols[k]);
    st.setProperty('--font-display', f.d); st.setProperty('--display-weight', f.w); st.setProperty('--display-ls', f.ls); st.setProperty('--fz', fz);
    lp.dataset.shape = doc.design.shape; lp.dataset.form = doc.form;
    lp.dataset.divider = doc.design.divider || 'linie'; if (doc.design.divColor) st.setProperty('--div', doc.design.divColor); else st.removeProperty('--div');
    const pat = doc.design.pattern || 'punkte', k = doc.design.patDensity || 1, op = patOp(doc.design);
    const a = (x) => +(x * op).toFixed(3), sz = n => `${Math.round(n / k)}px ${Math.round(n / k)}px`;
    if (pat === 'punkte') { st.setProperty('--hero-pat', `radial-gradient(rgba(255,255,255,${a(.3)}) 2px, transparent 2px)`); st.setProperty('--hero-pat-size', sz(16)); }
    else if (pat === 'raster') { st.setProperty('--hero-pat', `linear-gradient(rgba(255,255,255,${a(.3)}) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,${a(.3)}) 1px, transparent 1px)`); st.setProperty('--hero-pat-size', sz(22)); }
    else if (pat === 'keins') st.setProperty('--hero-pat', 'none');
    else { // Zeichen oder Emoji als Muster, versetzt angeordnet
      const g = esc(pat), svg = `<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'><g font-family='sans-serif' font-size='17' text-anchor='middle' fill='white' opacity='${a(.42)}'><text x='16' y='22'>${g}</text><text x='48' y='54'>${g}</text></g></svg>`;
      st.setProperty('--hero-pat', `url("data:image/svg+xml,${encodeURIComponent(svg)}")`); st.setProperty('--hero-pat-size', sz(64));
    }
    lp.classList.toggle('with-pts', !!doc.pointsOn);
    $('.lpwrap').style.background = cols.bg; $('.lpwrap').style.setProperty('--bg', cols.bg);
  }
  /* Kopierschutz für Code: Code ohne Kopieren-Knopf sowie Code in Tipps, Lösungen und Aufklapp-Bereichen
     lässt sich im Lernpfad nicht markieren, kopieren oder per Langdruck übernehmen – die Schüler sollen ihn selbst bauen. */
  const NOCP = '.lp-code.nocp, .code[data-nocopy], details pre, details code, details .code, details .lp-code';
  (function noCopy() {
    const st = document.createElement('style');
    st.textContent = `.pf-nocp #lp :is(${NOCP}) { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }`;
    document.head.appendChild(st);
    const inside = n => { const el = n && (n.nodeType === 1 ? n : n.parentElement); return !!el?.closest?.('.pf-nocp #lp ' + NOCP.split(', ').join(', .pf-nocp #lp ')); };
    const hits = () => { const s = getSelection(); if (!s || !s.rangeCount || s.isCollapsed) return false; if (inside(s.anchorNode) || inside(s.focusNode)) return true; return [...document.querySelectorAll(NOCP.split(', ').map(x => '.pf-nocp #lp ' + x).join(', '))].some(el => s.containsNode(el, true)); };
    const stop = e => { if (!document.body.classList.contains('pf-nocp')) return; e.preventDefault(); e.stopPropagation(); toast('🔒 Diesen Code baust du selbst – Kopieren geht hier nicht.'); };
    document.addEventListener('copy', e => { if (document.body.classList.contains('pf-nocp') && hits()) { stop(e); try { e.clipboardData.setData('text/plain', ''); } catch (er) { } } }, true);
    document.addEventListener('cut', e => { if (document.body.classList.contains('pf-nocp') && hits()) stop(e); }, true);
    for (const ev of ['selectstart', 'contextmenu', 'dragstart']) document.addEventListener(ev, e => { if (document.body.classList.contains('pf-nocp') && inside(e.target)) e.preventDefault(); }, true);
  })();
  function render() {
    document.body.classList.toggle('pf-nocp', !E()); // Kopierschutz nur für Schüler bzw. in der Vorschau, nicht beim Bearbeiten
    const sc = scroller.scrollTop;
    if (doc.skin) { try { skinRender(sc); } catch (e) { console.error(e); lp.innerHTML = `<div class="ed-hint" style="padding:40px">⚠ Originaldesign konnte nicht angezeigt werden: ${esc(e.message)}</div>`; } return; }
    if (lp.classList.contains('pf-skin')) { lp.classList.remove('pf-skin'); $('#pf-skin-css')?.remove(); }
    applyDesign();
    lp.classList.toggle('nb-side', nbSide());
    lp.classList.toggle('editing', E());
    lp.classList.toggle('exam-done', EXAM_DONE() && !E());
    lp.classList.toggle('single-station', single);
    if (!curSid || !VS().some(s => s.id === curSid)) curSid = VS()[0]?.id;
    const PG = pagesNow();
    if (PG) { const k = pageOfSid(PG, curSid); if (pageNo == null || pageNo >= PG.length || (k >= 0 && !PG[pageNo].some(sg => sg.s.id === curSid))) pageNo = Math.max(0, k); }
    const lastPage = !PG || pageNo === PG.length - 1;
    lp.classList.toggle('paged', !!PG);
    const d = doc.design, lines = doc.typeLines || [];
    const appLogo = opts.logo ? `<img src="${opts.logo}" alt="">` : esc(appName[0]);
    const ownImg = (d.hero === 'bild' || d.hero === 'gross') && d.heroImg, hackImg = (d.theme === 'grid' || d.theme === 'lumi') && !ownImg && d.hero !== 'hintergrund' && d.hero !== 'keins';
    const noLogo = heroNoLogo() && d.hero === 'logo' && !hackImg; // opts.heroLogo === false: Lernpfade/Challenges ohne eigenes Bild zeigen kein App-Logo
    const logo = (ownImg ? `<img src="${d.heroImg}" alt="">` : hackImg ? `<img src="${d.theme === 'lumi' ? LUMI_OWL : HACK_SKULL}" alt="${d.theme === 'lumi' ? 'Lumi' : ''}">` : appLogo) + (d.hero === 'gross' && lines.length ? `<div class="lp-typing">${E() ? esc(lines.join('\n')) : ''}</div>` : '');
    let h = `<div class="fontsize"><button data-fz="-" aria-label="Schrift kleiner">A−</button><button data-fz="+" aria-label="Schrift größer">A+</button></div>`;
    const goals = doc.goals || [];
    h += `<header class="lp-hero${d.hero === 'hintergrund' && d.heroImg ? ' has-bg' : ''}${d.hero === 'gross' && d.heroImg ? ' big' : ''}"${d.hero === 'hintergrund' && d.heroImg ? ` style="background-image:url(${cssUrl(d.heroImg)})"` : ''}>`
      + (d.hero !== 'hintergrund' && d.hero !== 'keins' && !noLogo ? `<div class="lp-logo${d.hero === 'logo' && opts.logo && !hackImg ? ' applogo' : ''}${(d.hero !== 'logo' && d.heroImg) || hackImg ? ' own' : ''}"${E() ? ' title="Antippen: eigenes Bild oder GIF setzen"' : ''}>${logo}</div>` : '')
      + `<div class="lp-herotxt" style="min-width:0">${ce('$kicker', doc.kicker, 'Kopfzeile, z. B. Fach · Jahrgangsstufe', { tag: 'small' })}${ce('$title', doc.title, EXAMF() ? 'Titel der Prüfung' : SURVEYF() ? 'Titel der Befragung' : 'Titel des Lernpfads', { tag: 'h1', anim: doc.anim?.title })}${ce('$subtitle', doc.subtitle, 'Untertitel', { tag: 'p', rich: true, anim: doc.anim?.subtitle })}`
      + (goals.length ? `<ul class="lp-goals">${goals.map((g, i) => ce('$goals.' + i, g, 'Lernziel', { tag: 'li', rich: true })).join('')}</ul>` : '')
      + (doc.rank ? `<div class="lp-rank">${ce('$rank', doc.rank, 'Rang', { tag: 'span', rich: true })}</div>` : '')
      + (E() && !SURVEYF() && (!goals.length || !doc.rank) ? `<div class="ed-hint" style="display:inline-block">Lernziele und Rang: ⚙ Einstellungen → Gestaltung → Kopf</div>` : '')
      + `</div></header><div class="lp-divider" aria-hidden="true"></div>`;
    { const nDone = SV().filter(stationDone).length, nAll = SV().length;
      h += `<nav class="lp-trail"><div class="lp-trail-in">${SIDE_THEMES[d.theme] && !SURVEYF() ? `<div class="lp-prog" aria-hidden="true"><span>${SIDE_THEMES[d.theme].prog}</span><span class="bar"><i style="width:${nAll ? Math.round(100 * nDone / nAll) : 0}%"></i></span></div>` : ''}<div class="lp-stops" id="stops">${VS().map((s, i) => `<a data-sid="${s.id}" class="${!SURVEYF() && stationDone(s) ? 'done' : ''}${s.id === curSid ? ' cur' : ''}${stepLocked(s, i) ? ' lock' : ''}${s.hide ? ' st-off' : ''}"${d.theme === 'level' && !SURVEYF() ? ` data-stars="${starsOf(s)}"` : ''} title="${esc(plain(s.title))}${s.hide ? ' (ausgeblendet)' : ''}"><b class="sn">${s.hide && !s.nr ? EYE_OFF : !SURVEYF() && stationDone(s) ? '✓' : esc(stNr(s))}</b><span class="stt">${esc(plain(s.title)) || 'Station ' + esc(stNr(s))}</span>${s.sub ? `<small class="sts">${esc(plain(s.sub))}</small>` : ''}</a>`).join('')}${doc.cert.on || EXAMF() || LPSUB() ? `<a data-sid="cert" title="${EXAMF() ? 'Abgabe' : 'Abschluss'}" aria-label="${EXAMF() ? 'Abgabe' : 'Abschluss'}"><b class="sn">${FLAG_SVG}</b><span class="stt">${EXAMF() ? 'Abgabe' : 'Abschluss'}</span></a>` : ''}</div>${SURVEYF() ? '' : `<span class="lp-count">${nDone} / ${nAll}</span>`}</div></nav>`; }
    { const on = (x, side) => x?.src && (x.side === 'links') === (side === 'l'), dk = side => !NOLEARN() && VS().some(s => on(s.deko, side) || s.blocks.some(b => on(b.deko, side) && (E() || !b.hide)));
      lp.classList.toggle('deko-r', dk('r')); lp.classList.toggle('deko-l', dk('l')); lp.classList.toggle('deko-off', lp.clientWidth > 0 && lp.clientWidth < 560); } // Deko-Streifen neben dem Inhalt; zu schmal → ausblenden
    gridNo = null; if (d.theme === 'grid') { gridNo = new Map(); let n = 0; for (const st of SV()) for (const b of st.blocks) if (isCheck(b)) gridNo.set(b.id, ++n); }
    h += `<main class="lp-main">`;
    if (doc.form === 'challenge') { const x = xpNow(), mx = xpMax() || 1; h += `<div class="lp-hud" title="Volle XP für den ersten richtigen Versuch ohne Tipp. Falsche Versuche (−15 %, −15 %, −20 %) und Tipps (je −5 %) kosten etwas – die Hälfte bleibt immer, wenn du die Aufgabe löst."><span>⚡ ${x} XP</span><span class="bar"><i style="width:${Math.round(100 * x / mx)}%"></i></span><span>von ${mx}</span></div>`; }
    (PG ? PG[pageNo] : VS().map(s => ({ s, blocks: s.blocks, first: true, last: true }))).forEach(sg => {
      const s = sg.s, si = VS().indexOf(s);
      const dkS = side => !NOLEARN() && ((sg.first && s.deko?.src && (s.deko.side === 'links') === (side === 'l')) || (sg.blocks || []).some(b => b.deko?.src && (b.deko.side === 'links') === (side === 'l') && (E() || !b.hide))); // Deko-Streifen dieser Station (seitliche Themes: Platz nur hier)
      h += `<section class="lp-station${s.id === curSid ? ' cur' : ''}${s.hide ? ' st-off' : ''}${sg.first ? '' : ' lp-cont'}${dkS('l') ? ' dk-l' : ''}${dkS('r') ? ' dk-r' : ''}" id="st-${s.id}" data-sid="${s.id}">` + (sg.first ? dekoImg(s.deko, ' st') : '');
      h += `<div class="lp-sh"><span class="lp-nr"${s.hide ? ' title="Ausgeblendet – Schüler sehen diese Station nicht"' : ''}>${s.hide && !s.nr ? EYE_OFF : esc(stNr(s))}</span><div style="flex:1;min-width:0">${ce('$st.sub', s.sub, 'Untertitel der Station', { tag: 'small' })}${ce('$st.title', s.title, 'Titel der Station', { tag: 'h2', anim: s.anim, key: 'st:' + s.id })}</div>`
        + `<span class="ed-station-tools"><button data-sact="cfg" title="Station einstellen" aria-label="Station einstellen">${ICO.cfg}</button><button data-sact="up" title="Station nach oben" aria-label="Station nach oben">${ICO.up}</button><button data-sact="down" title="Station nach unten" aria-label="Station nach unten">${ICO.down}</button><button data-sact="del" title="Station löschen" aria-label="Station löschen">${ICO.del}</button></span></div>`;
      let open = false, stepHidden = false;
      // Schrittweise aufdecken: eine Station wird erst frei, wenn die Station davor geschafft ist
      const prevSt = si > 0 ? VS()[si - 1] : null;
      if (s.step && prevSt?.step && !E() && !NOLEARN() && !stationDone(prevSt)) {
        h += `<div class="lp-lock step locked"><div class="lp-lock-note">🔒 Diese Station wird frei, sobald du Station ${esc(stNr(prevSt))} geschafft hast.</div></div></section>`;
        return;
      }
      if (!sg.first && !NOLEARN()) { // Fortsetzung auf neuer Seite: liegt eine Sperre davor, gilt sie hier weiter
        const k = s.blocks.indexOf(sg.blocks[0]), lk = s.blocks.slice(0, k).reverse().find(x => x.type === 'lock');
        if (lk) { const ref = findBlock(lk.after), isLocked = !!ref && isCheck(ref.b) && !prog.solved[lk.after]; h += `<div class="lp-lock${isLocked ? ' locked' : ''}"><div class="lp-lock-note">🔒 Geht weiter, sobald ${ref ? esc(blockLabel(ref.b)) : 'die Aufgabe'} gelöst ist.</div><div class="lp-lock-body">`; open = true; }
      }
      sg.blocks.forEach((b, i) => {
        if (E()) h += plus(s.id, i);
        if ((b.type === 'page' || b.hide) && !E()) return; // ausgeblendet: Schüler, Vorschau und „Gelöst“ sehen ihn nicht
        if (b.type === 'lock' && NOLEARN()) { if (E()) h += blockHtml(b); return; } // Sperren gibt es in Prüfungen nicht
        if (b.type === 'lock' && !E()) {
          if (open) h += '</div></div>';
          const ref = findBlock(b.after), isLocked = !!ref && isCheck(ref.b) && !prog.solved[b.after];
          h += `<div class="lp-lock${isLocked ? ' locked' : ''}"><div class="lp-lock-note">🔒 Geht weiter, sobald ${ref ? esc(blockLabel(ref.b)) : 'die Aufgabe'} gelöst ist.</div><div class="lp-lock-body">`;
          open = true; return;
        }
        h += blockHtml(b);
        // Schrittweise aufdecken: nach jeder Aufgabe geht es erst weiter, wenn sie gelöst ist (ab der ersten offenen Aufgabe bleibt alles verborgen)
        if (s.step && !E() && !NOLEARN() && isCheck(b) && !stepHidden && sg.blocks.slice(i + 1).some(x => x.type !== 'page')) {
          if (open) h += '</div></div>';
          const lk = !prog.solved[b.id]; if (lk) stepHidden = true;
          h += `<div class="lp-lock step${lk ? ' locked' : ''}"><div class="lp-lock-note">⬇ Weiter geht es, sobald du die Aufgabe darüber gelöst hast.</div><div class="lp-lock-body">`;
          open = true;
        }
      });
      if (open) h += '</div></div>';
      if (E()) h += plus(s.id, s.blocks.length, true);
      if (s.check && !NOLEARN() && sg.last) { const ok = !!prog.solved['st:' + s.id]; h += `<label class="lp-done${ok ? ' ok' : ''}"><input type="checkbox" data-sdone="${s.id}"${ok ? ' checked' : ''}${E() ? ' disabled' : ''}> Station erledigt</label>`; }
      h += `</section>`;
    });
    if (E()) h += `<button class="ed-add-station" data-act="addStation">＋ Neue Station</button>`;
    if (lastPage && EXAMF() && !examSol) h += examFootHtml();
    else if (lastPage && SURVEYF()) h += surveyFootHtml();
    if (lastPage && !EXAMF() && !SURVEYF() && !doc.skin) h += rwHeftHtml(); // Rechenwege fürs Heft (nur wenn es Rechenweg-Aufgaben gibt)
    if (lastPage && !EXAMF() && !SURVEYF() && (doc.cert.on || E())) h += certHtml();
    if (lastPage && LPSUB()) h += lpSubmitHtml(!doc.cert.on);
    if (PG) h += `<nav class="lp-pager">${pageNo > 0 ? '<button class="lp-btn alt" data-pg="-1">‹ Zurück</button>' : '<span></span>'}<span class="lp-pgno">Seite ${pageNo + 1} von ${PG.length}</span>${lastPage ? '<span></span>' : '<button class="lp-btn" data-pg="1">Weiter ›</button>'}</nav>`;
    h += `</main><footer class="lp-foot">${doc.form === 'challenge' ? 'Challenge' : EXAMF() ? 'Digitale Prüfung' : SURVEYF() ? 'Befragung' : 'Lernpfad'} · läuft komplett im Browser${scorm?.ok ? ' · Fortschritt wird in der Lernplattform gespeichert' : ''}</footer>`;
    lp.innerHTML = h;
    runAnims();
    xDrawAll(); wPlace();
    { const sb = $('#modeSeg [data-mode="solved"]'); if (sb) { const t = EXAMF() ? 'Lösung' : 'Gelöst'; if (sb.textContent !== t) sb.textContent = t; sb.title = EXAMF() ? 'Lösung: die Prüfung so, wie die Schüler sie sehen – alle Aufgaben richtig ausgefüllt, Erwartungen und Musterlösungen dazu (nur ansehen)' : 'Gelöste Vorschau: alle Aufgaben richtig gelöst, Sperren offen – zum schnellen Durchsehen'; } }
    if (PLAYER) progSave(); else prevSave();
    scroller.scrollTop = sc;
    if (selId && !findBlock(selId)) selId = null;
    markSel();
    tipGate();
    drawOutline?.();
    if (host.onStation) setTimeout(() => announce(curSid), 0);
  }
  /* Tipps nacheinander: der nächste Tipp öffnet sich frühestens TIP_GAP nach dem vorigen (nicht im Editor, nicht in der gelösten Vorschau) */
  const TIP_GAP = 120000;
  const tipAt = v => (v === 1 || v === true ? 0 : +v || 0); // ältere Stände speichern nur 1 = „irgendwann geöffnet“
  function tipGate() {
    if (doc.skin) return;
    const off = E() || solvedView, now = Date.now();
    $$('.blk', lp).forEach(blk => {
      const id = blk.dataset.id; let prev = 0, j = 0;
      $$('details[data-tip]', blk).forEach(d => {
        if (d.closest('.blk') !== blk || d.classList.contains('pf-hidden')) return;
        const v = prog.tips[id + ':' + d.dataset.tip], seen = v != null, w = $('.pf-tipwait', d);
        let lock = '', txt = '';
        if (!off && j && !seen && !d.open) {
          if (prev == null) { lock = 'prev'; txt = `🔒 erst Tipp ${j} öffnen`; }
          else { const r = prev + TIP_GAP - now; if (r > 0) { const s = Math.ceil(r / 1000); lock = 'wait'; txt = `⏳ in ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; } }
        }
        if (lock) d.dataset.lock = lock; else delete d.dataset.lock;
        if (w && w.textContent !== txt) w.textContent = txt;
        prev = seen ? tipAt(v) : null; j++;
      });
    });
  }
  setInterval(() => { if (lp.querySelector('details[data-lock="wait"]')) tipGate(); }, 1000);
  /* ---------- Originaldesign: Lernpfad im Aussehen der Vorlage bearbeiten ---------- */
  let SK = null, skinCssFor = null;
  const loadSkin = async () => SK || (SK = await import(modUrl('pfskin.js')));
  function skinRender(sc) {
    if (!SK) { lp.innerHTML = '<div class="ed-hint" style="padding:40px">lädt …</div>'; loadSkin().then(() => render()).catch(e => toast('Originaldesign nicht geladen: ' + esc(e.message))); return; }
    const sk = doc.skin;
    lp.removeAttribute('style'); lp.classList.add('pf-skin'); lp.classList.toggle('editing', E()); lp.classList.remove('single-station');
    if (skinCssFor !== sk.head) { // Stile der Vorlage nur im Lernpfad wirken lassen
      let st = $('#pf-skin-css'); if (!st) { st = document.createElement('style'); st.id = 'pf-skin-css'; document.head.appendChild(st); }
      st.textContent = SK.scopedCss(sk.head, '#lp.pf-skin') + editorUiCss(); skinCssFor = sk.head;
    }
    if (!curSid || !doc.stations.some(s => s.id === curSid)) curSid = doc.stations[0]?.id;
    if (!E()) { // Vorschau: genau die Seite, die Schüler bekommen
      lp.innerHTML = '<iframe class="pf-skin-frame" title="Vorschau des Lernpfads" sandbox="allow-scripts allow-forms allow-popups allow-modals allow-downloads"></iframe>'; // eigene Skripte der Vorlage laufen, aber ohne Zugriff auf den Editor (und probe) drumherum
      const f = lp.firstChild; f.style.cssText = `display:block;width:100%;border:0;height:${scroller.clientHeight}px`;
      f.srcdoc = SK.pageHtml(exportDoc({ pass: doc.pass || 80, cert: false }).d);
      $('.lpwrap').style.background = '';
      return;
    }
    const noScript = s => s.replace(/<script\b[\s\S]*?<\/script>/gi, '');
    const hm = SK.headMap(doc);
    let h = noScript(sk.before).replace(/\{\{pf:(\w+)\}\}/g, (m, k) => hm[k] ?? m);
    doc.stations.forEach((s, si) => {
      const n = si + 1, cls = (s.skin?.cls || '').replace(/\bis-locked\b/, '').trim();
      h += `<section class="station lp-station${cls ? ' ' + esc(cls) : ''}${s.id === curSid ? ' cur' : ''}" id="st-${s.id}" data-sid="${s.id}">`;
      h += SK.stationHead(doc, s, n).replace(/<\/div>\s*$/, `<span class="ed-station-tools"><button data-sact="cfg" title="Station einstellen" aria-label="Station einstellen">${ICO.cfg}</button><button data-sact="up" title="Station nach oben" aria-label="Station nach oben">${ICO.up}</button><button data-sact="down" title="Station nach unten" aria-label="Station nach unten">${ICO.down}</button><button data-sact="del" title="Station löschen" aria-label="Station löschen">${ICO.del}</button></span></div>`);
      if (s.skin?.unlock) { const k = doc.stations.findIndex(x => x.id === s.skin.unlock); h += `<div class="ed-hint">🔒 Bonus-Station: Schüler sehen sie erst, wenn Station ${k + 1} abgehakt ist.</div>`; }
      s.blocks.forEach((b, i) => { h += plus(s.id, i) + skinBlockEdit(b); });
      h += plus(s.id, s.blocks.length, true);
      if (s.check) h += SK.doneRow(doc, n).replace(/<input\b/, '<input disabled');
      h += '</section>';
    });
    h += `<button class="ed-add-station" data-act="addStation">＋ Neue Station</button>` + noScript(sk.after);
    lp.innerHTML = DOMPurify.sanitize(h, PUR_EDIT); // Vorlage (Kopf, Rahmen, Stationsköpfe) stammt aus einer fremden Seite: als Ganzes filtern, die Editor-Knöpfe bleiben
    // Kopf und Stationstitel direkt bearbeiten
    for (const el of $$('[data-pf]', lp)) {
      const k = el.dataset.pf; if (k === 'nr') continue;
      el.contentEditable = 'true'; el.spellcheck = true;
      if (el.closest('[data-sid]')) { el.dataset.f = '$st.' + k; el.dataset.ph = k === 'title' ? 'Titel der Station' : 'Untertitel'; }
      else { el.dataset.f = k === 'goals' ? '$goalsList' : '$' + k; el.dataset.ph = { title: 'Titel des Lernpfads', kicker: 'Kopfzeile, z. B. Fach · Jahrgangsstufe', subtitle: 'Untertitel', goals: 'Lernziele' }[k] || ''; if (k !== 'title') el.dataset.rich = '1'; }
    }
    // Code-Kästen innerhalb von HTML-Bausteinen (z. B. zwei nebeneinander) zeigen und bearbeitbar machen
    for (const c of $$('.pf-skin-html .code[data-src]', lp)) { const k = c.dataset.src; if (!(k in (sk.src || {}))) continue; c.innerHTML = `<div class="code-head"><span class="fname">${esc(c.dataset.file || '')}</span></div><pre contenteditable="true" data-f="$skin.src.${esc(k)}" data-ph="Code …" spellcheck="false">${esc(sk.src[k])}</pre>`; }
    const ts = $('#trailStops', lp); if (ts) ts.innerHTML = doc.stations.map((s, i) => `<a data-skst="${s.id}" title="${esc(s.title)}" style="cursor:pointer">${esc(s.nr || i + 1)}</a>`).join('');
    const tc = $('#trailCount', lp); if (tc) tc.textContent = doc.stations.length + ' Stationen';
    $('.lpwrap').style.background = getComputedStyle(lp).backgroundColor;
    scroller.scrollTop = sc;
    if (selId && !findBlock(selId)) selId = null;
    markSel();
  }
  /** Werkzeuge des Editors (Bausteinleiste, +, Stationsknöpfe) gegen die Stile der Vorlage behaupten */
  function editorUiCss() {
    let out = '';
    const pre = p => p.startsWith('.editing') ? '#lp.pf-skin' + p : p.startsWith('.lp') && !/^\.lp-/.test(p) ? '#lp.pf-skin' + p.slice(3) : '#lp.pf-skin ' + p;
    const walk = rules => { for (const r of rules) { if (r.cssRules && r.media) { const inner = (() => { const o = out; out = ''; walk(r.cssRules); const x = out; out = o; return x; })(); if (inner) out += `@media ${r.media.mediaText} {\n${inner}}\n`; continue; }
      if (r.selectorText && /\.ed-|\[contenteditable\]|\.blk|\.pf-hid/.test(r.selectorText)) out += r.selectorText.split(',').map(x => pre(x.trim())).join(', ') + ` { ${r.style.cssText} }\n`; } };
    for (const sh of document.styleSheets) { if (sh.ownerNode?.id === 'pf-skin-css') continue; try { walk(sh.cssRules); } catch (e) { } }
    return out;
  }
  /** Baustein im Originaldesign, mit Feldern zum Bearbeiten */
  function skinBlockEdit(b) {
    switch (b.type) {
      case 'text': return wrap(b, ce('html', b.html, b.tag === 'h3' || b.tag === 'h4' ? 'Zwischenüberschrift' : 'Text schreiben … ( / für Bausteine)', { rich: true, tag: /^(p|h3|h4|ul|ol)$/.test(b.tag || '') ? b.tag : 'p', cls: esc(b.cls || '') }));
      case 'info': return wrap(b, `<div class="${esc(SK.noteCls(b))}">${ce('title', b.title, 'Überschrift', { rich: true, tag: 'span', cls: 'note-title' })}${ce('html', b.html, 'Inhalt', { rich: true })}</div>`);
      case 'task': {
        let t = (b.tips || []).map((x, i) => `<details class="reveal${b.tipsHide?.[i] ? ' pf-hidden' : ''}"><summary>Tipp${b.tips.length > 1 ? ' ' + (i + 1) : ''}${b.tipsHide?.[i] ? ' · <span class="pf-hid">für Schüler verborgen</span>' : ''}</summary><div class="answer">${x}</div></details>`).join('');
        if (b.solution) t += `<details class="reveal${b.solHide ? ' pf-hidden' : ''}"><summary>Lösung anzeigen${b.solHide ? ' · <span class="pf-hid">für Schüler verborgen</span>' : ''}</summary><div class="answer">${b.solution}</div></details>`;
        return wrap(b, `<div class="task">${ce('title', b.title, 'Aufgabe', { rich: true, cls: 'task-head' })}<div class="task-body">${ce('html', b.html, 'Arbeitsauftrag …', { rich: true })}${t}</div></div>`);
      }
      case 'code': return wrap(b, `<div class="code"><div class="code-head">${ce('file', b.file, 'Datei.java', { tag: 'span', cls: 'fname' })}</div><pre contenteditable="true" data-f="code" data-ph="Code …" spellcheck="false">${esc(b.code)}</pre></div>`);
      case 'quiz': return wrap(b, `<div class="quiz">${ce('html', b.html, 'Einführungstext (optional) – z. B. Material, Situation oder Arbeitsauftrag; mit Formatierung, Farben, Listen und Formeln', { rich: true, cls: 'lp-mtext' })}${(b.qs || []).map((q, qi) => `<div class="q">${ce(`qs.${qi}.q`, q.q, 'Frage …', { rich: true, cls: 'q-text' })}<div class="q-opts">${q.opts.map((o, i) => `<div class="q-opt${o.ok ? ' is-right' : ''}" style="display:flex;gap:8px;align-items:center;cursor:auto"><button data-qok="${qi}.${i}" title="richtig/falsch" style="border:0;background:none;font-size:18px;cursor:pointer;padding:0">${o.ok ? '✅' : '⬜'}</button>${ce(`qs.${qi}.opts.${i}.t`, o.t, 'Antwort ' + (i + 1), { tag: 'span', rich: true })}</div>`).join('')}</div></div>`).join('')}<div class="ed-hint">✅ markiert die richtige Antwort · Fragen und Rückmeldungen über ⚙ · die Antworten werden für Schüler gemischt</div></div>`);
      case 'image': return wrap(b, b.src ? `<figure${b.cls ? ` class="${esc(b.cls)}"` : ''}><img${b.imgAttrs || ' class="shot"'} src="${esc(b.src)}" alt="${esc(b.alt)}">${ce('caption', b.caption, 'Bildunterschrift (optional)', { tag: 'figcaption', rich: true })}</figure>` : `<div class="lp-card" style="text-align:center"><button class="lp-btn alt" data-bact="cfg">🖼 Bild oder GIF wählen</button></div>`);
      case 'html': return wrap(b, b.html ? `<div class="pf-skin-html">${safeHtml(b.html, b.type === 'html' || !!doc?.skin)}</div>` : `<div class="lp-card" style="text-align:center"><button class="lp-btn alt" data-bact="cfg">&lt;/&gt; HTML eingeben</button></div>`);
    }
    return blockHtml(b);
  }
  const SKIN_TYPES = new Set(['text', 'heading', 'info', 'task', 'quiz', 'code', 'image', 'html']);
  const plus = (sid, at, end) => `<div class="ed-plus${end ? ' end' : ''}" data-sid="${sid}" data-at="${at}"><button title="Baustein einfügen" aria-label="Baustein einfügen">${LI('<path d="M12 5v14M5 12h14"/>', 14)} Baustein</button></div>`;
  function blockLabel(b) {
    const dl = def(b)?.label?.(b); if (dl) return dl;
    if (b.type === 'task') return b.title || 'die Aufgabe';
    if (b.type === 'quiz') return 'das Quiz „' + plain(b.qs?.[0]?.q || '').slice(0, 30) + '“';
    return def(b)?.n || b.type;
  }
  function tools(b) {
    const t = def(b);
    const form = !doc.skin || b.type === 'info' || (t && (t.form || FORMS[b.type]));
    return `<div class="ed-tools" contenteditable="false"><button class="grip" data-bact="grip" title="Ziehen zum Verschieben" aria-label="Verschieben">${ICO.grip}</button><span class="lbl">${esc(b.type === 'info' ? (INFO_KINDS[b.kind]?.[1] || 'Infokasten') : b.type === 'text' && PS[b.ps] && !doc.skin ? PS[b.ps] : b.type === 'widget' && b.kind !== 'experiment' ? 'Eigenes Widget' : t?.n || b.type)}</span>`
      + `<button data-bact="up" title="Nach oben (⌥↑)" aria-label="Nach oben">${ICO.up}</button><button data-bact="down" title="Nach unten (⌥↓)" aria-label="Nach unten">${ICO.down}</button>`
      + `<button data-bact="dup" title="Verdoppeln" aria-label="Verdoppeln">${ICO.dup}</button>${form ? `<button data-bact="cfg" title="Einstellungen" aria-label="Einstellungen">${ICO.cfg}</button>` : ''}<button class="del" data-bact="del" title="Löschen" aria-label="Löschen">${ICO.del}</button></div>`;
  }
  const ptsOf = b => Math.max(0, +(b.pts ?? 1) || 0);
  const ptsTag = b => !doc.pointsOn || !isCheck(b) ? '' : E() ? `<label class="pf-pts" title="Punkte für diese Aufgabe"><input type="number" min="0" step="0.5" inputmode="decimal" data-pts value="${ptsOf(b)}"><span>P.</span></label>${EXAMF() && TP_TYPES.has(b.type) ? `<button class="pf-tpb${Array.isArray(b.tp) || b.abzug != null ? ' on' : ''}" data-tpopen title="Punkte für die einzelnen Teile (Lücken, Paare, Fragen …)">Teil-P.</button>` : ''}` : `<span class="pf-pts">${ptsOf(b)} P.</span>`;
  /* ---------- Teilpunkte (nur Prüfungen; Bewertung in pfsplit.js) ---------- */
  const TP_TYPES = new Set(['quiz', 'gap', 'match', 'mark', 'sort', 'order']);
  /** Teile eines Bausteins in der Reihenfolge von b.tp */
  function tpLabels(b) {
    const P = x => plain(x).replace(/\s+/g, ' ').trim();
    switch (b.type) {
      case 'quiz': return (b.qs || []).map((q, i) => P(q.q) || `Frage ${i + 1}`);
      case 'gap': return [...String(b.html || '').matchAll(/\[\[(.+?)\]\]/g)].map(m => P(m[1].split('|')[0]));
      case 'match': return (b.pairs || []).map(p => `${P(p.a)} → ${P(p.b)}`);
      case 'mark': return [...String(b.html || '').matchAll(/\{\{(.+?)\}\}/g)].map(m => P(m[1]));
      case 'sort': return (b.groups || []).flatMap(g => (g.items || []).filter(x => String(x).trim()).map(x => `${P(x)} (${P(g.name)})`));
      case 'order': return (b.items || []).map(P);
    }
    return [];
  }
  /** gleichmäßig in halben Punkten verteilen, größere Anteile hinten (wie tpHalves in pfsplit.js) */
  const tpHalves = (pts, n) => { if (!n) return []; const H = Math.round((+pts || 0) * 2), base = Math.floor(H / n), rest = H - base * n; return Array.from({ length: n }, (_, i) => (base + (i >= n - rest ? 1 : 0)) / 2); };
  function openTp(id) {
    const r = findBlock(id); if (!r) return; const b = r.b, L = tpLabels(b), pts = ptsOf(b), mark = b.type === 'mark';
    if (!L.length) { toast('Dieser Baustein hat noch keine Teile.'); return; }
    const had = Array.isArray(b.tp), def = tpHalves(pts, L.length);
    const given = L.map((_, i) => had && b.tp[i] != null && b.tp[i] !== '' ? +b.tp[i] : null), gS = given.reduce((a, v) => a + (v ?? 0), 0), gU = given.filter(v => v == null).length;
    const val = i => !had ? def[i] : given[i] ?? Math.round(Math.max(0, pts - gS) / (gU || 1) * 100) / 100; // ohne Angabe: Anteil am Rest (wie die Bewertung)
    const num = x => String(Math.round(x * 100) / 100).replace('.', ',');
    const { el, bd } = dialog(); bd.onclick = () => closeDlg(false); dlg = { el, bd, apply: () => { } };
    el.innerHTML = `<header><b>Teilpunkte</b><button data-tpx="reset" title="Ohne Teilpunkte: Punkte × Anteil richtiger Teile">Zurücksetzen</button><button class="ok" data-tpx="ok">Fertig</button></header><div class="ed-form">
      <span class="help">Punkte für jeden einzelnen Teil. Jeder richtige Teil bringt genau seine Punkte. Die Schüler sehen nur die Punkte der ganzen Aufgabe.${had ? '' : ' <b>Vorschlag:</b> gleichmäßig in halben Punkten verteilt – sobald du etwas änderst, gelten die Teilpunkte.'}</span>
      <div class="pf-tplist">${L.map((l, i) => `<label class="pf-tprow"><span>${esc(l || '…')}</span><input type="number" min="0" step="0.5" inputmode="decimal" data-tpi="${i}" value="${val(i)}"><i>P.</i></label>`).join('')}</div>
      ${mark ? `<label class="pf-tprow"><span>Abzug je falscher Markierung</span><input type="number" min="0" step="0.5" inputmode="decimal" data-tpabzug value="${b.abzug != null ? b.abzug : 0.5}"><i>P.</i></label>` : ''}
      <div class="pf-tpsum" data-tpsum></div></div>`;
    let changed = false;
    const vals = () => [...el.querySelectorAll('[data-tpi]')].map(x => Math.max(0, +String(x.value).replace(',', '.') || 0));
    const sum = () => { const S = vals().reduce((a, v) => a + v, 0); el.querySelector('[data-tpsum]').innerHTML = `Summe: <b>${num(S)} P.</b>${Math.abs(S - pts) > 1e-9 ? ` <span class="help">– die Aufgabe hat bisher ${num(pts)} P.; mit „Fertig“ gilt die Summe.</span>` : ''}`; };
    sum();
    el.addEventListener('input', e => { if (e.target.matches('[data-tpi],[data-tpabzug]')) { changed = true; sum(); } });
    el.addEventListener('click', e => {
      const x = e.target.closest('[data-tpx]'); if (!x) return;
      if (x.dataset.tpx === 'reset') { delete b.tp; delete b.abzug; closeDlg(false); commit(); render(); toast('Ohne Teilpunkte: Punkte × Anteil richtiger Teile.'); return; }
      if (changed || had) { const V = vals(); b.tp = V; b.pts = Math.round(V.reduce((a, v) => a + v, 0) * 100) / 100;
        if (mark) { const a = el.querySelector('[data-tpabzug]'); b.abzug = Math.max(0, +String(a.value).replace(',', '.') || 0); }
        closeDlg(false); commit(); render(); return; }
      closeDlg(false);
    });
  }
  // Stil „Hack“: Aufgaben bekommen ein Schild „#1 · FORMEL“ (Art aus b.tag oder von der Erweiterung), Ort und XP
  let gridNo = null;
  function gridTag(b) {
    let t = def(b)?.tag?.(b) || null;
    if (b.tag) t = { ...(t || {}), l: b.tag, k: GRID_KINDS[String(b.tag).toLowerCase()] || t?.k || 'quiz', ...(b.where ? { where: b.where } : {}) };
    if (!t) t = b.type === 'quiz' ? { k: 'quiz', l: 'Quiz' } : b.type === 'gap' ? { k: 'fill', l: 'Lückentext' } : b.type === 'match' ? { k: 'quiz', l: 'Zuordnen' } : b.type === 'essay' ? { k: 'lesen', l: 'Freitext' } : { k: 'quiz', l: 'Aufgabe' };
    return t;
  }
  const dekoImg = (dk, cls = '') => dk?.src && !NOLEARN() && DEKO_RE.test(dk.src) ? `<img class="lp-deko ${dk.side === 'links' ? 'l' : 'r'}${cls}" src="${String(dk.src).replace(/"/g, '%22')}" alt="" aria-hidden="true" draggable="false">` : '';
  const wrap = (b, inner, cls = '') => {
    const n = gridNo?.get(b.id); inner = dekoImg(b.deko) + inner;
    if (E() && b.hide) { cls += ' pf-off'; inner = `<span class="pf-eye" title="Ausgeblendet – für Schüler nicht sichtbar" aria-label="ausgeblendet">${EYE_OFF}</span>` + inner; }
    if (!n) return `<div class="blk ${cls}" data-id="${b.id}">${E() ? tools(b) : ''}${ptsTag(b)}${inner}</div>`;
    const t = gridTag(b), row = `<div class="lp-tagrow"><span class="lp-tag">#${n} · ${esc(t.l)}</span>${t.where ? `<span class="where">${esc(t.where)}</span>` : ''}${b.xp && doc.form === 'challenge' ? `<span class="txp" title="${esc(xpTitle(b))}">${xpTxt(b)} XP</span>` : ''}</div>`;
    inner = inner.replace(/<div class="lp-card[^"]*"[^>]*>/, m => m + row);
    return `<div class="blk ${cls}" data-id="${b.id}" data-kc="${esc(t.k)}">${E() ? tools(b) : ''}${ptsTag(b)}${inner}</div>`;
  };
  // size: 'klein' (45 % breit, Standard bei Aufgaben), 'gross' (ganze Breite des Bausteins), sonst wie das Bild ist (Bild-Baustein „volle Breite“)
  /** Musterlösung für die Lehrkraft lesbar: Zeilen untereinander, Formeln zwischen $…$ bzw. $$…$$ gesetzt */
  const solHtml = s => String(s || '').split('\n').map(l => txH(l)).join('<br>');
  const imgHtml = (src, cap, size) => src ? `<figure class="lp-img${size === 'gross' ? ' lp-img-gross' : ''}"${size === 'klein' ? ' style="max-width:45%"' : ''}><img src="${esc(safeSrc(src))}" alt="">${cap ? `<figcaption>${txS(cap)}</figcaption>` : ''}</figure>` : '';
  const xpTxt = b => { const v = E() ? +b.xp : xpOf(b); return v < +b.xp ? `${v}/${+b.xp}` : `${+b.xp}`; };
  const xpTitle = b => { if (E()) return 'XP für die gelöste Aufgabe: je falschem Versuch −15 %, −15 %, −20 %, je Tipp −5 % – mindestens die Hälfte'; const t = Math.min(3, +prog.tries?.[b.id] || 0), n = tipsOf(b.id); return t || n ? `${[t ? `${t} falsche${t === 1 ? 'r' : ''} Versuch${t === 1 ? '' : 'e'}` : '', n ? `${n} Tipp${n === 1 ? '' : 's'}` : ''].filter(Boolean).join(', ')} – mindestens die Hälfte bleibt` : 'Volle XP beim ersten richtigen Versuch ohne Tipps'; };
  const xpRefresh = id => { const r = findBlock(id); if (!r || doc.form !== 'challenge' || !r.b.xp) return; $$(`.blk[data-id="${id}"] .xp, .blk[data-id="${id}"] .txp`, lp).forEach(t => { t.textContent = (t.classList.contains('xp') ? '+' : '') + xpTxt(r.b) + ' XP'; t.title = xpTitle(r.b); }); };
  const xpTag = b => doc.form === 'challenge' && b.xp ? `<span class="xp" title="${esc(xpTitle(b))}">+${xpTxt(b)} XP</span>` : '';
  /** Kennzeichen einer probe-App: ihr Symbol und Name, sonst flaches graues Puzzle und „App“ (wie appTag in pfpapp.js) */
  const appTag = (icon, name) => { const n = String(name || '').trim() || 'App', ic = String(icon || '').trim();
    return `${/^🗂/u.test(ic) ? '<svg class="pa-puz" viewBox="0 0 24 24" width="1.15em" height="1.15em" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" d="M5.5 2h13v7h-13zM5.5 5.2h13M12 9l-3 3.8h6zM12 12.8v2.4M6 18v-2.8h12v2.8M2.8 18h6.4v4H2.8zM14.8 18h6.4v4h-6.4z"/></svg>' : ic && ic !== '🧩' ? `<span class="pa-ic">${esc(ic.slice(0, 8))}</span>` : '<svg class="pa-puz" viewBox="0 0 24 24" width="1.05em" height="1.05em" aria-hidden="true"><path fill="currentColor" d="M10 2.5a2.5 2.5 0 0 1 2.5 2.5v1H16a1 1 0 0 1 1 1v3.5h1a2.5 2.5 0 0 1 0 5h-1V19a1 1 0 0 1-1 1h-3.5v-1a2.5 2.5 0 0 0-5 0v1H4a1 1 0 0 1-1-1v-3.5h1a2.5 2.5 0 0 0 0-5H3V7a1 1 0 0 1 1-1h3.5V5A2.5 2.5 0 0 1 10 2.5z"/></svg>'} <span class="pa-nm" title="${esc(n)}">${esc(n.length > 22 ? n.slice(0, 21) + '…' : n)}</span>`; };
  /** Aufgabenkarte (auch für Aufgaben der Apps): Kopf, Bild, Auftrag, eigene Knöpfe, Tipps, Lösung */
  /** Aufgabenkarte; where: Kennzeichen als Text (z. B. „☕ JPad“), whereHtml: fertig (App-Symbol + Name) – XP und Kennzeichen bleiben einzeilig rechts, nur der Titel bricht um */
  function taskCard(b, { buttons = '', hint = '', where = '', whereHtml = '' } = {}) {
    const ok = !!prog.solved[b.id], wh = whereHtml || (where ? esc(where) : '');
    let h = `<div class="lp-card lp-task${ok ? ' ok' : ''}"><div class="hd">${ce('title', b.title, 'Aufgabe 1', { tag: 'b', cls: 'lp-ctitle' })}<span class="hd-tags">${xpTag(b)}${wh ? `<span class="where">${wh}</span>` : ''}<span class="lp-state">${ok ? '✓ geschafft' : ''}</span></span></div>`;
    h += (b.imgSize === 'app' && !E() ? '' : imgHtml(b.img, '', b.imgSize === 'gross' ? 'gross' : 'klein')) + ce('html', b.html, 'Arbeitsauftrag …', { rich: true });
    if (E() && EXAMF() && b.solution) h += `<div class="lp-hand-sol"><b>Musterlösung</b> <span>(nur für dich bei der Korrektur – rechts im Seitenfeld bearbeiten)</span><div class="lp-sol-tx">${solHtml(b.solution)}</div></div>`;
    h += `<div>${buttons}</div>` + (E() && hint ? `<div class="ed-hint">${hint}</div>` : '');
    let k = 0;
    (b.tips || []).forEach((t, i) => {
      const hid = !!b.tipsHide?.[i]; if (hid && !E()) return; if (!hid) k++;
      h += `<details data-tip="${i}"${hid ? ' class="pf-hidden"' : ''}><summary>${hid ? `Tipp · <span class="pf-hid">für Schüler verborgen</span>` : `Tipp ${k}<span class="pf-tipwait" aria-live="polite"></span>`}</summary><div>${t}</div></details>`;
    });
    if (b.solution && (!b.solHide || E())) h += `<details data-sol="1"${b.solHide ? ' class="pf-hidden"' : ''}><summary>Lösung anzeigen${b.solHide ? ` · <span class="pf-hid">für Schüler verborgen</span>` : ''}</summary><div>${b.solution}</div></details>`;
    if (E() && !(b.tips || []).length && !b.solution) h += `<div class="ed-hint">Tipps und Lösung über ⚙ hinzufügen</div>`;
    return h + '</div>';
  }

  /** Frage einer Befragung: im Editor Frage direkt änderbar, Antwortmöglichkeiten über ⚙; in der Vorschau ausfüllbar */
  function surveyCard(b) {
    const ed = E(), dis = ed ? ' disabled' : '', v = svy[b.id], nm = 'sv' + b.id, attr = `data-svy="${b.id}"${dis}`;
    const tags = (b.share ? '<span class="where" title="Darf mit Einwilligung an die nächste Klassleitung weitergegeben werden">↪ Weitergabe</span>' : '') + (b.consent ? '<span class="where">✍ Einwilligung</span>' : '');
    const head = `<div class="hd">${ce('q', b.q, 'Frage …', { tag: 'b', cls: 'lp-ctitle' })}${tags}</div>${b.hint ? `<div class="help">${txH(b.hint)}</div>` : ''}${b.text ? `<p class="sv-text">${esc(b.text)}</p>` : ''}`;
    let body = '';
    if (b.type === 'scale') {
      const lo = +b.min || 0, hi = Math.max(lo + 1, +b.max || 10), N = Array.from({ length: Math.min(21, hi - lo + 1) }, (_, i) => lo + i);
      body = `<div class="sv-scale" style="grid-template-columns:repeat(${Math.min(N.length, 10)},minmax(0,1fr))">${N.map(n => `<label><input type="radio" name="${nm}" value="${n}" ${attr}${+v === n ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div>`
        + (b.lo || b.hi ? `<div class="sv-ends"><span>${b.lo ? `${lo} = ${esc(b.lo)}` : ''}</span><span>${b.hi ? `${hi} = ${esc(b.hi)}` : ''}</span></div>` : '');
    } else if (b.type === 'choice') {
      const a = Array.isArray(v) ? v : v != null ? [v] : [];
      body = `<div class="sv-opts">${(b.opts || []).map((o, i) => `<label><input type="${b.multi ? 'checkbox' : 'radio'}" name="${nm}" value="${i}" ${attr}${a.includes(i) ? ' checked' : ''}><span>${esc(o) || (ed ? '<i>Antwort ' + (i + 1) + '</i>' : '')}</span></label>`).join('')}</div>`;
    } else if (b.type === 'matrix') {
      const m = v || {}, cols = b.cols || [];
      body = `<div class="sv-mx"><table><tr><th></th>${cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr>${(b.items || []).map((it, i) => `<tr><td>${esc(it) || (ed ? '<i>Aussage ' + (i + 1) + '</i>' : '')}</td>${cols.map((c, j) => `<td><input type="radio" name="${nm}_${i}" value="${j}" ${attr} data-row="${i}" aria-label="${esc(it)}: ${esc(c)}"${m[i] === j ? ' checked' : ''}></td>`).join('')}</tr>`).join('')}</table></div>`;
    } else if (b.type === 'open') {
      body = (+b.rows || 1) <= 1 ? `<input type="text" class="sv-line" ${attr} value="${esc(v || '')}">` : `<textarea class="sv-area" rows="${Math.min(20, +b.rows || 3)}" ${attr}>${esc(v || '')}</textarea>`;
    } else if (b.type === 'datefield') body = `<input type="date" class="sv-date" ${attr} value="${esc(v || '')}">`;
    return `<div class="lp-card lp-svy">${head}${body}${ed ? '<div class="ed-hint">Antwortmöglichkeiten, Hinweis und Weitergabe über ⚙ ändern</div>' : ''}</div>`;
  }
  function blockHtml(b) {
    if (SURVEY_T.has(b.type)) return wrap(b, surveyCard(b));
    if (EXAM() && CORE_CHECK.has(b.type)) { const h = examBlockHtml(b), box = examSol ? solBox(b) : ''; return box ? h.replace(/<\/div><\/div>$/, box + '</div></div>') : h; }
    if (b.type === 'essay') return wrap(b, E() ? essayEdit(b) : essayPlay(b));
    if (b.type === 'app') return wrap(b, appEdit(b));
    if (b.type === 'task' && EXAMF() && E() && !b.answer) return wrap(b, taskCard(b, { hint: 'In der Prüfung: <b>freie Antwort</b>, die du bewertest. Für automatische Bewertung ⚙ → Ergebnis eintragen.' }));
    if (b.type === 'task' && EXAMF() && E()) return wrap(b, taskCard(b, { buttons: `<span class="lp-answer">${b.ansForm === 'bruch' ? fracAns('', '', true) : `<input disabled placeholder="${esc(b.answerPh || 'Ergebnis')}">`}</span>`, hint: `Wird automatisch bewertet. Richtig ist: <b>${esc(b.answer.split('|').join(' oder '))}</b>` }));
    const ok = !!prog.solved[b.id], t = def(b);
    switch (b.type) {
      case 'text': return wrap(b, ce('html', b.html, PS[b.ps] ? PS[b.ps] + ' schreiben …' : 'Text schreiben … ( / für Bausteine)', { rich: true, cls: 'lp-text' + (PS[b.ps] ? ' lp-ps lp-ps-' + b.ps : '') + (doc.design.theme === 'zeitung' && !E() && !PS[b.ps] && plain(b.html).length > 420 ? ' lp-long' : ''), anim: b.anim, key: b.id })); // Zeitung: lange Texte in Spalten
      case 'info': {
        const [ic, dn] = INFO_KINDS[b.kind] || INFO_KINDS.merke;
        if (b.kind === 'figur') return wrap(b, `<div class="lp-figur">${b.img ? `<img src="${b.img}" alt="">` : `<span class="noimg">${E() ? '🖼' : '🙂'}</span>`}<div class="bubble">${ce('name', b.name, 'Name der Figur', { tag: 'b', cls: 'who' })}${ce('html', b.html, 'Was sagt die Figur?', { rich: true, anim: b.anim, key: b.id })}</div></div>`);
        if (b.kind === 'abschluss') return wrap(b, `<div class="lp-abschluss">${b.img ? `<img src="${b.img}" alt="">` : ''}<div>${ce('title', b.title || (E() ? '' : 'Geschafft!'), 'Geschafft!', { tag: 'h3' })}${ce('html', b.html, 'Wie geht es weiter?', { rich: true })}</div></div>`);
        return wrap(b, `<div class="lp-info ${b.kind}"><span class="ic">${ic}</span><div style="flex:1;min-width:0">${ce('title', b.title || (E() ? '' : dn), dn, { tag: 'b', cls: 't' })}${ce('html', b.html, 'Inhalt', { rich: true, anim: b.anim, key: b.id })}</div></div>`);
      }
      case 'image': return wrap(b, b.src ? imgHtml(b.src, b.caption, b.size) : (E() ? `<div class="lp-card" style="text-align:center"><button class="lp-btn alt" data-bact="cfg">🖼 Bild oder GIF wählen</button></div>` : ''));
      case 'table': {
        const rows = b.rows || [];
        return wrap(b, `<div class="lp-tablewrap"><table class="lp-table">${rows.map((r, ri) => `<tr>${r.map((c, ci) => { const tag = b.head && ri === 0 ? 'th' : 'td'; return E() ? `<${tag} contenteditable="true" data-f="rows.${ri}.${ci}" data-rich="1" data-ph="…">${c}</${tag}>` : `<${tag}>${c}</${tag}>`; }).join('')}</tr>`).join('')}</table></div>${E() ? '<div class="ed-hint">Zeilen und Spalten über ⚙</div>' : ''}`);
      }
      case 'reveal': return wrap(b, E() ? `<div class="lp-card">${ce('summary', b.summary, 'Überschrift der Klappbox', { tag: 'b', cls: 'lp-ctitle' })}${ce('html', b.html, 'Inhalt, der aufgeklappt wird', { rich: true })}</div>`
        : `<details class="lp-card"><summary>${txS(b.summary)}</summary><div>${safeHtml(b.html, b.type === 'html' || !!doc?.skin)}</div></details>`);
      case 'file': {
        const extra = host.fileButton?.(b) || '';
        return wrap(b, `<div class="lp-card lp-file"><div class="hd"><span class="fic">${/\.xlsx?$/i.test(b.name || '') ? '📊' : '📎'}</span><b>${esc(b.name || (E() ? '(noch keine Datei – ⚙)' : ''))}</b>${b.data ? `<span class="sz">${Math.round(b.data.length * .75 / 1024)} KB</span>` : ''}</div>${ce('html', b.html, 'Beschreibung (optional)', { rich: true })}<div><button class="lp-btn" data-run="download">⇩ Herunterladen</button>${extra}</div></div>`);
      }
      case 'web': {
        const u = webUrl(b.url), site = b.scope === 'website';
        return wrap(b, `<div class="lp-card lp-web"><div class="hd"><span class="wic">${LI(BLK_IC.web, 24)}</span>${E() ? ce('title', b.title, 'Titel der Website', { tag: 'b', cls: 'lp-ctitle' }) : `<b class="lp-ctitle">${esc(plain(b.title || '')) || esc(webHost(u)) || 'Website'}</b>`}</div>`
          + (E() ? ce('html', b.html, 'Auftrag (optional), z. B. Wonach sollst du suchen?', { rich: true }) : b.html ? `<div class="lp-mtext">${safeHtml(b.html)}</div>` : '')
          + `<div class="wrow"><button class="lp-btn"${E() ? ' data-bact="cfg"' : ` data-run="web"${u ? '' : ' disabled'}`}>${E() ? (u ? 'Adresse ändern' : 'Adresse eintragen') : 'Website öffnen'}</button><span class="wsrc">${u ? `${esc(webHost(u))}${E() ? ` · ${site ? 'ganze Website frei' : 'nur diese Seite frei'}` : ''}` : E() ? 'noch keine gültige Adresse' : 'Adresse fehlt'}</span></div>`
          + (E() && site && webWide(u) ? '<div class="ed-hint"><b>Achtung:</b> „Ganze Website“ ist hier fast das offene Internet. Besser eine einzelne Seite freigeben.</div>' : '') + '</div>');
      }
      case 'html': return wrap(b, E() ? `<div class="lp-htmlblk"><div class="lab">HTML-Baustein <button class="lp-btn alt" data-bact="cfg" style="min-height:32px;margin:0 0 0 8px;font-size:13px">HTML bearbeiten</button></div><div class="inner">${safeHtml(b.html, b.type === 'html' || !!doc?.skin) || '<i>leer</i>'}</div></div>` : `<div class="lp-html">${safeHtml(b.html, b.type === 'html' || !!doc?.skin)}</div>`);
      case 'task': {
        if (b.answer) { // Ergebnis eintippen und prüfen lassen
          const st = prog.quiz[b.id];
          const btn = `<span class="lp-answer">${b.ansForm === 'bruch' ? fracAns('data-ans', st?.v, ok) : `<input data-ans value="${esc(st?.v || '')}" placeholder="${esc(b.answerPh || 'Ergebnis')}" autocomplete="off" autocapitalize="off" spellcheck="false"${ok ? ' disabled' : ''}>`}<button class="lp-btn" data-run="answer"${ok ? ' disabled' : ''}>Prüfen</button>${rwSetup(b) ? `<button class="lp-btn alt" data-run="rw" data-rwbtn title="Rechenweg notieren">${RW_ICON}Rechenweg${rwCount(b.id)}</button>` : ''}</span>`
            + (st && !E() ? `<div class="fb" style="color:var(${st.ok ? '--good' : '--bad'})">${st.ok ? '✓ Richtig!' : '✗ Das stimmt noch nicht. Rechne nochmal nach.'}</div>` : '');
          return wrap(b, taskCard(b, { buttons: btn, hint: `Richtig ist: <b>${esc(b.answer.split('|').join(' oder '))}</b>` }));
        }
        return wrap(b, taskCard(b, { buttons: `<button class="lp-btn${ok ? ' alt' : ''}" data-run="done">${ok ? '✓ erledigt' : 'Erledigt'}</button>` }));
      }
      case 'quiz': {
        const st = prog.quiz[b.id] || {};
        let h = `<div class="lp-card lp-quiz"><div class="hd"><b class="lp-ctitle">${b.qs.length > 1 ? `Quiz · ${b.qs.length} Fragen` : 'Quiz'}</b>${xpTag(b)}<span class="lp-state">${ok ? '✓ alles richtig' : ''}</span></div>`;
        h += E() ? ce('html', b.html, 'Einführungstext (optional) – z. B. Material, Situation oder Arbeitsauftrag; mit Formatierung, Farben, Listen und Formeln', { rich: true, cls: 'lp-mtext' }) : b.html ? `<div class="lp-mtext">${safeHtml(b.html, b.type === 'html' || !!doc?.skin)}</div>` : ''; // Einführungstext vor den Fragen
        qOrder(b).forEach((qi, pos) => { const q = b.qs[qi];
          h += `<div class="qq">${b.qs.length > 1 ? `<span class="qn">${pos + 1}</span>` : ''}${ce(`qs.${qi}.q`, q.q, 'Frage …', { rich: true, cls: 'qt' })}`;
          // Schüleransicht: Antworten gemischt (sonst steht die richtige oft vorn) – je Kind eigene, feste Reihenfolge
          (E() ? q.opts.map((_, i) => i) : shuffled(q.opts.map((_, i) => i), b.id + '.' + qi + MX(b))).forEach(i => { const o = q.opts[i];
            if (E()) h += `<div class="opt" style="display:flex;gap:8px;align-items:center"><button data-qok="${qi}.${i}" title="richtig/falsch" style="border:0;background:none;font-size:18px;cursor:pointer">${o.ok ? '✅' : '⬜'}</button>${ce(`qs.${qi}.opts.${i}.t`, o.t, 'Antwort ' + (i + 1), { tag: 'span', rich: true })}</div>`;
            else h += `<button class="opt${st[qi] === i ? (o.ok ? ' ok' : ' no') : ''}" data-opt="${qi}.${i}">${o.t}</button>`;
          });
          if (!E() && st[qi] != null) { const o = q.opts[st[qi]]; h += `<div class="fb" style="color:var(${o?.ok ? '--good' : '--bad'})">${o?.ok ? '✓ ' : '✗ '}${o?.fb || (o?.ok ? 'Richtig!' : 'Leider nicht – versuch es nochmal.')}</div>`; }
          h += '</div>';
        });
        if (E()) h += `<div class="ed-hint">✅ markiert die richtige Antwort · Fragen, Antworten und Rückmeldungen über ⚙</div>`;
        return wrap(b, h + '</div>');
      }
      case 'gap': {
        const head0 = b.heft ? `<div class="heft-title">${ce('title', b.title, 'Titel des Hefteintrags', { tag: 'span' })}</div><div class="heft-sub">${ce('sub', b.sub, 'Unterzeile', { tag: 'span' })}</div>` : `<b class="lp-ctitle">${b.title ? esc(plain(b.title)) : 'Lückentext'}</b>`;
        if (E() && b.lab) { const A = labAns(b); return wrap(b, `<div class="lp-card lp-gap lp-labcard">${head0}${xpTag(b)}${ce('intro', b.intro, 'Arbeitsauftrag (optional) – z. B. „Ziehe die Begriffe an die richtige Stelle.“', { rich: true, cls: 'lp-mtext' })}${labHtml(b, A.map((a, i) => `<input data-labans="${i}" value="${esc(a)}" aria-label="Begriff für Feld ${i + 1}" autocomplete="off" spellcheck="false"><span class="lab-tools"><button type="button" data-labline="${i}" title="${b.lab.z[i]?.px != null ? 'Linie entfernen (Feld liegt auf der Stelle)' : 'Linie zu einem Bildpunkt'}" aria-label="Linie">${b.lab.z[i]?.px != null ? '⟋̸' : '⟋'}</button><button type="button" data-labdel="${i}" title="Feld löschen" aria-label="Feld löschen">✕</button></span>`), true)}<div class="ed-hint">Aufs Bild tippen = neues Feld · Feld am Rand ziehen = verschieben · ⟋ = Linie zu einem Bildpunkt (Punkt ziehen) · mehrere richtige mit | trennen, Formeln als $…$${b.bank ? ` · Begriffe zum Ziehen${b.extra.length ? ` + ${b.extra.length} Ablenker` : ''}` : ' · Schüler tippen die Begriffe'} · ⚙ für Bild und Ablenker</div></div>`); }
        if (E()) return wrap(b, `<div class="lp-card lp-gap${heftCls(b)}">${head0}${xpTag(b)}${ce('intro', b.intro, 'Einführungstext (optional) – z. B. Arbeitsauftrag mit Operator; mit Formatierung, Farben, Listen und Formeln', { rich: true, cls: 'lp-mtext' })}${ce('html', b.html, 'Text mit [[Lücke]] …', { rich: true })}<div class="ed-hint">Lücken als <b>[[Antwort]]</b>, mehrere richtige mit | trennen: [[mal|*]] · auch in Formeln (∑): <b>\\frac{[[\\Delta s]]}{v}</b>, Begriff als Formel: <b>[[$x^{2}$]]</b>${b.bank ? ` · Begriffe zum Ziehen${b.extra.length ? ` + ${b.extra.length} Ablenker` : ''}` : ''} · ⚙ für Begriffe und Hefteintrag</div></div>`);
        const head = head0 + (b.intro ? `<div class="lp-mtext">${b.intro}</div>` : ''); // Einführungstext über dem Lückentext
        const got = prog.quiz[b.id] || {}; let n = 0;
        if (b.bank) {
          const words = bankWords(b), used = Object.values(got), seen = {};
          const html = gapBody(b, () => { const i = n++; const v = got[i]; const st = prog.quiz[b.id + ':chk'] ? (v != null && isGapOk(b, i, v, got) ? ' ok' : ' no') : ''; return `<span class="gapslot${v != null ? ' filled' : ''}${st}" data-gslot="${i}" role="button" tabindex="0">${v != null ? txH(v) : ''}</span>`; });
          return wrap(b, `<div class="lp-card lp-gap${heftCls(b)}">${head}${xpTag(b)}<div>${html}</div><div class="bank"><span class="bl">Begriffe · ziehen oder erst Begriff, dann Lücke antippen</span>${words.map(w => { const k = seen[w] = (seen[w] || 0) + 1; return `<span class="gchip${used.filter(x => x === w).length >= k ? ' used' : ''}" data-gchip="${esc(w)}">${txH(w)}</span>`; }).join('')}</div><div><button class="lp-btn" data-run="gapcheck">${b.free ? 'Festhalten' : 'Prüfen'}</button><span class="lp-state" style="margin-left:8px">${ok ? (b.free ? '✓ notiert' : '✓ alles richtig') : ''}</span></div></div>`);
        }
        const html = gapBody(b, () => `<input data-gap="${n}" value="${esc(got[n] || '')}" autocomplete="off" autocapitalize="off" spellcheck="false" data-n="${n++}"${b.lab ? ` aria-label="Feld ${n}"` : ''}>`);
        return wrap(b, `<div class="lp-card lp-gap${heftCls(b)}">${head}${xpTag(b)}<div>${html}</div><div class="lp-state" style="margin-top:6px">${ok ? '✓ alles richtig' : ''}</div></div>`);
      }
      case 'match': {
        if (E()) return wrap(b, `<div class="lp-card lp-match">${ce('title', b.title, 'Ordne zu', { tag: 'b', cls: 'lp-ctitle', tex: true })}${xpTag(b)}${ce('html', b.html, 'Arbeitsauftrag (optional) – mit Formatierung, Farben, Listen und Formeln', { rich: true, cls: 'lp-mtext' })}<div class="grid">${b.pairs.map((p, i) => `<div class="chip" style="cursor:text">${ce(`pairs.${i}.a`, p.a, 'Karte', { tag: 'span', tex: true })}</div><div class="slot">${ce(`pairs.${i}.b`, p.b, 'passt zu …', { tag: 'span', tex: true })}</div>`).join('')}</div><div class="ed-hint">Links die Karten, rechts das Passende – in der Vorschau werden die Karten gemischt. Paare über ⚙.</div></div>`);
        const got = prog.quiz[b.id] || {}, order = shuffled(b.pairs.map((_, i) => i), b.id + MX(b)), slots = mixA(b.pairs.map((_, i) => i), b, 'r'), used = new Set(Object.values(got));
        return wrap(b, `<div class="lp-card lp-match"><b class="lp-ctitle">${txS(b.title)}</b>${xpTag(b)}${b.html ? `<div class="lp-mtext">${safeHtml(b.html, b.type === 'html' || !!doc?.skin)}</div>` : ''}<div class="grid">`
          + slots.map((i, row) => { const p = b.pairs[i], ci = order[row], g = got[i]; return `<div class="chip${used.has(ci) ? ' used' : ''}" data-chip="${ci}">${txS(b.pairs[ci].a)}</div><div class="slot${g != null ? (g === i ? ' ok' : ' no') : ''}" data-slot="${i}"><span>${txS(p.b)}</span>${g != null ? `<span class="got">${txS(b.pairs[g].a)}</span>` : ''}</div>`; }).join('')
          + `</div><div class="lp-state" style="margin-top:6px">${ok ? '✓ alles richtig zugeordnet' : Object.keys(got).some(k => got[k] !== +k) ? 'Rotes Feld antippen – die Karte kommt zurück.' : 'Karte antippen, dann das Passende – oder ziehen.'}</div></div>`);
      }
      case 'mark': if (E()) return wrap(b, `<div class="lp-card lp-mark">${ce('title', b.title, 'Arbeitsauftrag, z. B. Markiere alle Verben', { tag: 'b', cls: 'lp-ctitle' })}${xpTag(b)}${ce('html', b.html, 'Text mit {{Zielwort}} …', { rich: true })}<div class="ed-hint">Richtige Wörter in <b>{{…}}</b> setzen, z. B. Yesterday I {{went}} home. Mehrere Wörter: {{has been}}. Schüler sehen die Klammern nicht.</div></div>`);
        return wrap(b, markCard(b, false));
      case 'sort': if (E()) return wrap(b, `<div class="lp-card lp-sort">${ce('title', b.title, 'Sortiere in die Gruppen', { tag: 'b', cls: 'lp-ctitle', tex: true })}${xpTag(b)}<div class="scols">${(b.groups || []).map(g => `<div class="scol"><div class="sh">${txH(g.name)}</div>${(g.items || []).map(t => `<span class="gchip">${txH(t)}</span>`).join('')}</div>`).join('')}</div><div class="ed-hint">Gruppen und Begriffe über ⚙ – Schüler sehen alle Begriffe gemischt.</div></div>`);
        return wrap(b, sortCard(b, false));
      case 'order': if (E()) return wrap(b, `<div class="lp-card lp-order ${b.words ? 'words' : 'paras'}">${ce('title', b.title, b.words ? 'Satzpuzzle' : 'Reihenfolge', { tag: 'b', cls: 'lp-ctitle', tex: true })}${xpTag(b)}<div class="oarea">${(b.items || []).map((t, i) => `<span class="gchip ochip${b.words ? '' : ' para'}">${b.words ? txH(t) : `<i>${i + 1}</i>${t}`}</span>`).join('')}</div><div class="ed-hint">Richtige Reihenfolge – Schüler sehen die Teile gemischt.${(b.alts || []).length ? ` ${b.alts.length} weitere richtige Reihenfolge${b.alts.length > 1 ? 'n' : ''}.` : ''} Teile über ⚙.</div></div>`);
        return wrap(b, orderCard(b, false));
      case 'page': return wrap(b, `<div class="lp-pagebreak"><span>📄 Nächste Seite</span></div>`);
      case 'widget': return wrap(b, widgetHtml(b));
      case 'lock': { const ref = findBlock(b.after); return wrap(b, `<div class="lp-card" style="border-style:dashed;text-align:center;color:var(--ink-2)">🔒 <b>Sperre</b> – alles darunter in dieser Station wird erst frei, wenn <b>${ref ? esc(blockLabel(ref.b)) : '<i>(noch keine Aufgabe gewählt – ⚙)</i>'}</b> gelöst ist.</div>`); }
      case 'code': return wrap(b, `<div class="lp-card lp-code${b.nocopy ? ' nocp' : ''}"><b class="lp-ctitle">${esc(b.file || 'Code')}</b> ${b.file ? '' : `<span style="color:var(--ink-2);font-size:.85em">${esc(b.lang)}</span>`}${E() ? `<pre contenteditable="true" data-f="code" data-ph="Code …" spellcheck="false">${esc(b.code)}</pre>` : `<pre class="hl">${highlightCode(b.code || '', b.lang)}</pre>`}${b.nocopy ? (E() ? '<div class="ed-hint">ohne Knopf – nur zum Anschauen (⚙)</div>' : '') : `<button class="lp-btn alt" data-run="copy">⧉ ${esc(host.copyLabel || 'Kopieren')}</button>`}</div>`);
      case 'uml': return wrap(b, `<div class="lp-uml">${ce('name', b.name, 'Klassenname', { tag: 'div', cls: 'un' })}<div class="us">${(b.attrs || []).map(a => `<div>${esc(a)}</div>`).join('') || '<div>&nbsp;</div>'}</div><div class="us">${(b.methods || []).map(a => `<div>${esc(a)}</div>`).join('') || '<div>&nbsp;</div>'}</div></div>${E() ? '<div class="ed-hint">Attribute und Methoden über ⚙</div>' : ''}`);
    }
    if (t?.render) return wrap(b, t.render(b, ctx));
    // Baustein einer App, die hier nicht geladen ist: Inhalt zeigen, aber nicht prüfen
    const app = b.app || (b.type.startsWith('fp') || ['sheet', 'action', 'legend'].includes(b.type) ? 'FlowPad' : 'eine App');
    return wrap(b, `<div class="lp-missing"><span class="app">braucht ${esc(typeof app === 'string' ? app : 'eine App')}</span>${b.title ? `<div><b>${esc(plain(b.title))}</b></div>` : ''}${b.html ? `<div>${safeHtml(b.html, b.type === 'html' || !!doc?.skin)}</div>` : ''}${b.label ? `<div>${esc(b.label)}</div>` : ''}</div>`);
  }
  /* ---------- Widgets: Experiment (eingebaut) und eigenes HTML (geschützter Rahmen) ---------- */
  const XSTEPS = ['Hypothese', 'Experiment', 'Auswertung', 'Schlussfolgerung'];
  const xSeen = new Set(), xMsgs = {};
  const xIn = (id, k) => { const key = id + ':' + k; if (xSeen.has(key)) return ''; xSeen.add(key); return ' xin'; };
  const xGapsN = h => (String(h || '').match(/\[\[(.+?)\]\]/g) || []).length;
  const xSt = b => EXAM() ? ansOf(b.id) : prog.quiz[b.id] || (prog.quiz[b.id] = {});
  const xExam = () => EXAM() || EXAM_DONE();
  const xGaps = h => [...String(h || '').matchAll(/\[\[(.+?)\]\]/g)].map(m => m[1].split('|'));
  const xFmt = x => (Math.round(x * 100) / 100).toLocaleString('de-DE');
  /** Wortbank je Teil: Hypothese = alle Möglichkeiten, Auswertung = Antworten + Ablenker */
  const xBank = (b, ph) => ph === 'h' ? shuffled([...new Set(xGaps(b.hyp).flat())], b.id + 'h') : b.ewords || shuffled(xGaps(b.evalHtml).map(a => a[0]).concat(b.extra || []), b.id + 'e');
  const xSel = (b, st) => (b.vars || []).map((v, i) => { const s = st.sel?.[i]; return v.fixed ? (v.fix || 0) : s != null && s < v.opts.length ? s : 0; });
  const xVals = (b, sel) => (b.vars || []).map((v, i) => v.opts[sel[i]]?.v ?? 0);
  const xCalc = (b, sel) => { const f = expFormulaCore(b.res?.f, b.vars || []); const y = f ? f(xVals(b, sel)) : NaN; return isFinite(y) ? y : NaN; };
  /** untersuchte Größe: die erste veränderbare; fair = alle anderen Größen gleich */
  const xMain = b => b.main != null && b.vars?.[b.main] ? b.main : (b.vars || []).findIndex(v => !v.fixed);
  function xSeries(b, st) {
    const mv = xMain(b), rows = st.rows || [];
    if (mv < 0) return { rows, done: rows.length > 0, mv };
    const groups = new Map();
    rows.forEach(r => { const k = r.s.filter((_, i) => i !== mv).join(','); if (!groups.has(k)) groups.set(k, new Map()); groups.get(k).set(r.s[mv], r); });
    const need = Math.min(3, b.vars[mv].opts.length); let best = null;
    for (const g of groups.values()) if (!best || g.size >= best.size) best = g;
    const fair = best ? [...best.values()].sort((a, c) => a.s[mv] - c.s[mv]) : [];
    return { rows, fair, done: fair.length >= need, mv, unfair: groups.size > 1 };
  }
  const xRoles = b => { const V = b.vars || [], u = x => V.findIndex(v => String(v.unit).trim() === x); return { F: u('N'), m: u('kg'), t: u('s') }; };
  const xWagon = b => b.anim === 'wagen' && (r => r.m >= 0 && r.t >= 0)(xRoles(b));
  function widgetHtml(b) {
    if (b.kind !== 'experiment') {
      const ok = !!prog.solved[b.id];
      return `<div class="lp-card lp-widget${ok ? ' ok' : ''}">`
        + (E() ? `<div class="hd">${ce('title', plain(b.title || ''), 'Überschrift (optional)', { tag: 'b', cls: 'lp-ctitle' })}${xpTag(b)}</div>${ce('html', b.html, 'Einleitungstext (optional)', { rich: true })}`
          : `${b.title || b.check ? `<div class="hd"><b class="lp-ctitle">${esc(plain(b.title || 'Widget'))}</b>${xpTag(b)}<span class="lp-state">${ok ? '✓ geschafft' : ''}</span></div>` : ''}${b.html ? `<div>${safeHtml(b.html, b.type === 'html' || !!doc?.skin)}</div>` : ''}`)
        + `<div class="pf-wslot" data-wslot="${b.id}" style="height:${(b.h || wHeights[b.id] || 160)}px"></div>`
        + (E() ? `<div class="ed-hint">Eigenes HTML läuft geschützt in einem Rahmen${b.check ? ' · zählt als Aufgabe, sobald das HTML <b>pfDone()</b> aufruft' : ''} · HTML über ⚙</div>` : '') + '</div>';
    }
    const st = xSt(b), ok = !!prog.solved[b.id], hasH = /\[\[/.test(b.hyp || ''), hasE = /\[\[/.test(b.evalHtml || '');
    if (E()) {
      const V = (b.vars || []).map(v => `<li><b>${esc(v.name)} ${esc(v.sym)}</b>${v.unit ? ` in ${esc(v.unit)}` : ''}: ${v.opts.map(o => esc((o.l ? o.l + ' ' : '') + xFmt(o.v))).join(', ')}${v.fixed ? ' <span class="help">🔒 fest</span>' : ''}</li>`).join('');
      return `<div class="lp-card lp-exp"><div class="hd"><b class="lp-ctitle">🔬 Experiment</b>${xpTag(b)}</div><div class="xq">${b.title || '<i>Forschungsfrage über ⚙</i>'}</div>${ce('intro', b.intro, 'Einleitungstext (optional)', { rich: true })}`
        + (b.hyp ? `<div class="xed"><b>Hypothese:</b> ${b.hyp}</div>` : '') + `<div class="xed"><b>Größen:</b><ul>${V}</ul><b>Ergebnis:</b> ${esc(b.res?.name || '')} ${esc(b.res?.sym || '')} = ${esc(b.res?.f || '')}${b.res?.unit ? ` (${esc(b.res.unit)})` : ''}${b.anim === 'wagen' ? ' · Animation: Wagen' : ''}</div>`
        + (b.evalHtml ? `<div class="xed"><b>Auswertung:</b> ${b.evalHtml}</div>` : '') + (b.concl ? `<div class="xed"><b>Schlussfolgerung:</b> ${b.concl}</div>` : '')
        + (EXAMF() ? `<div class="ed-hint">In der Prüfung: alles auf einmal, ohne Rückmeldung und ohne Schlussfolgerung. Bewertet werden die Messreihe (verschiedene Werte für ${esc(b.vars?.[xMain(b)]?.name || 'die untersuchte Größe')} · fair: nur diese Größe verändert) und die Auswertung je Lücke${/\[\[/.test(b.hyp || '') ? '; die Hypothese wird nur festgehalten (ohne Punkte)' : ''}. Größen ohne „fest“ lassen – das Planen ist Teil der Leistung.</div>` : `<div class="ed-hint">Schüler gehen Schritt für Schritt vor: Hypothese → Experiment → Auswertung → Schlussfolgerung · alles über ⚙</div>`) + '</div>';
    }
    if (xExam()) return xExamHtml(b, st);
    const S = xSeries(b, st), hok = !hasH || !!st.hok, eok = !hasE || !!st.eok;
    const phase = !hok ? 0 : !S.done ? 1 : !eok ? 2 : 3;
    let h = `<div class="lp-card lp-gap lp-exp${ok ? ' ok' : ''}"><div class="hd"><b class="lp-ctitle">🔬 Experiment</b>${xpTag(b)}<span class="lp-state">${ok ? '✓ geschafft' : ''}</span></div>`;
    if (b.title) h += `<div class="xq">❓ ${safeHtml(b.title)}</div>`;
    if (b.intro) h += `<div>${b.intro}</div>`;
    h += `<ol class="xsteps">${XSTEPS.map((n, i) => (i === 0 && !hasH) || (i === 2 && !hasE) || (i === 3 && !b.concl) ? '' : `<li class="${i < phase || ok ? 'ok' : i === phase ? 'on' : ''}">${n}</li>`).join('')}</ol>`;
    const slots = (html, ph, got, chk, alts) => { let n = 0; return html.replace(/\[\[(.+?)\]\]/g, () => { const k = ph + n, v = got[k], i = n++; const c = chk && v != null ? (alts[i].some(a => normAns(a) === normAns(v)) ? ' ok' : ' no') : ''; return `<span class="gapslot${v != null ? ' filled' : ''}${c}" data-gslot="${k}" role="button" tabindex="0">${v != null ? txH(v) : ''}</span>`; }); };
    const bank = (ph, got) => { const W = xBank(b, ph), used = Object.values(got || {}), seen = {}; return `<div class="bank"><span class="bl">Ziehen oder erst antippen, dann die Lücke antippen</span>${W.map(w => { const k = seen[w] = (seen[w] || 0) + 1; return `<span class="gchip${used.filter(x => x === w).length >= k ? ' used' : ''}" data-gchip="${esc(w)}">${txH(w)}</span>`; }).join('')}</div>`; };
    // 1 · Hypothese
    if (hasH) {
      h += `<section class="xph${hok ? ' done' : ''}${xIn(b.id, 1)}"><h4><span>1</span> Hypothese – was vermutest du?</h4><div>${slots(b.hyp, 'h', st.h || {}, false, [])}</div>`;
      if (!hok) h += `<div class="help">Hier gibt es kein Richtig oder Falsch – ob deine Vermutung stimmt, zeigt das Experiment.</div>${bank('h', st.h)}<div><button class="lp-btn" data-run="xhyp">Hypothese festhalten</button></div>`;
      h += '</section>';
    }
    // 2 · Experiment
    if (hok) {
      const sel = xSel(b, st), R = xRoles(b);
      h += `<section class="xph${S.done ? ' done' : ''}${xIn(b.id, 2)}"><h4><span>${hasH ? 2 : 1}</span> Experiment – miss eine faire Messreihe</h4><div class="xvars">`;
      (b.vars || []).forEach((v, vi) => {
        h += `<div class="xvl">${esc(v.name)} <i>${esc(v.sym)}</i>${v.fixed ? ' 🔒' : ''}</div><div class="xseg">${v.opts.map((o, oi) => `<button class="${oi === sel[vi] ? 'on' : ''}${v.fixed && oi !== sel[vi] ? ' fix' : ''}" data-xvar="${vi}.${oi}"${v.fixed && oi !== sel[vi] ? ' disabled' : ''}>${o.l ? `${esc(o.l)}<small>${xFmt(o.v)} ${esc(v.unit)}</small>` : `${xFmt(o.v)} ${esc(v.unit)}`}</button>`).join('')}</div>`;
      });
      h += `</div>${(b.vars || []).some(v => v.fixed) ? '<div class="help">🔒 bleibt in dieser Messreihe gleich – so ist die Messreihe fair.</div>' : ''}`;
      h += xWagon(b) ? `<canvas class="xcv" width="640" height="220" data-xcv="${b.id}"></canvas>` : `<div class="xmeter" data-xmeter="${b.id}"><span>${esc(b.res?.name || 'Messwert')} ${esc(b.res?.sym || '')}</span><b>${st.rows?.length ? xFmt(st.rows[st.rows.length - 1].y) : '–'}</b> ${esc(b.res?.unit || '')}</div>`;
      h += `<div><button class="lp-btn" data-run="xmeasure">▶ ${xWagon(b) ? 'Anschieben und messen' : 'Messen'}</button>${st.rows?.length ? ' <button class="lp-btn alt" data-run="xreset">↺ Neue Messreihe</button>' : ''}</div>`;
      h += `<div class="xmsg">${esc(xMsgs[b.id] || (S.done ? '' : 'Wähle aus und miss. Du brauchst Messungen mit verschiedenen Werten für ' + (S.mv >= 0 ? b.vars[S.mv].name : 'die Größe') + '.'))}</div>`;
      if (st.rows?.length) {
        const mv = S.mv;
        h += `<div class="xgrid"><div class="lp-tablewrap"><table class="lp-table xtab"><tr><th>Nr.</th>${b.vars.map((v, i) => `<th${i === mv ? ' class="z"' : ''}>${esc(v.sym)}${v.unit ? ` in ${esc(v.unit)}` : ''}</th>`).join('')}<th>${esc(b.res.sym)}${b.res.unit ? ` in ${esc(b.res.unit)}` : ''}</th></tr>`
          + st.rows.map((r, k) => `<tr${S.fair && !S.fair.includes(r) && S.fair.length ? ' class="xoff"' : ''}><td>${k + 1}</td>${r.s.map((oi, i) => `<td${i === mv ? ' class="z"' : ''}>${esc(b.vars[i].opts[oi]?.l || xFmt(b.vars[i].opts[oi]?.v))}${b.vars[i].opts[oi]?.l ? `<small> ${xFmt(b.vars[i].opts[oi]?.v)}</small>` : ''}</td>`).join('')}<td><b>${xFmt(r.y)}</b></td></tr>`).join('') + '</table></div>';
        if (mv >= 0) h += xChart(b, S);
        h += '</div>';
        if (S.unfair) h += `<div class="help">Grau: Diese Messungen gehören nicht zur fairen Messreihe – dort war noch eine andere Größe verändert.</div>`;
      }
      if (S.done && hasH) {
        const H = xGaps(b.hyp), got = st.h || {};
        h += `<div class="xhyp">${H.map((alts, i) => { const v = got['h' + i], same = v != null && normAns(v) === normAns(alts[0]); return `<div class="${same ? 'ok' : 'no'}">Deine Vermutung: „<b>${esc(v ?? '–')}</b>“<br>${same ? '✓ Die Messung bestätigt das.' : `✗ Die Messung zeigt: <b>${esc(alts[0])}</b>.`}</div>`; }).join('')}</div>`;
      }
      h += '</section>';
    }
    // 3 · Auswertung
    if (hok && S.done && hasE) {
      const alts = xGaps(b.evalHtml);
      h += `<section class="xph${eok ? ' done' : ''}${xIn(b.id, 3)}"><h4><span>${hasH ? 3 : 2}</span> Auswertung</h4><div>${slots(b.evalHtml, 'e', st.e || {}, !!st.echk, alts)}</div>`;
      if (!eok) h += `${bank('e', st.e)}<div><button class="lp-btn" data-run="xeval">Prüfen</button></div>`;
      h += '</section>';
    }
    // 4 · Schlussfolgerung
    if (hok && S.done && eok && b.concl) h += `<section class="xph done${xIn(b.id, 4)}"><h4><span>✓</span> Schlussfolgerung</h4><div class="lp-info merke"><span class="ic">💡</span><div>${b.concl}</div></div></section>`;
    return h + '</div>';
  }
  /** Prüfung: alles auf einmal, ohne Rückmeldung; Antworten in prog.ans */
  function xExamHtml(b, st) {
    const done = EXAM_DONE(), hasH = /\[\[/.test(b.hyp || ''), hasE = /\[\[/.test(b.evalHtml || ''), mv = xMain(b), sel = xSel(b, st), rows = st.rows || [];
    let n0 = 0;
    const slots = (html, ph, got) => { let n = 0; return html.replace(/\[\[(.+?)\]\]/g, () => { const k = ph + n++, v = got[k]; return `<span class="gapslot${v != null ? ' filled' : ''}" data-gslot="${k}" role="button" tabindex="0">${v != null ? txH(v) : ''}</span>`; }); };
    const bank = (ph, got) => { const W = xBank(b, ph), used = Object.values(got || {}), seen = {}; return done ? '' : `<div class="bank"><span class="bl">Ziehen oder erst antippen, dann die Lücke antippen · Lücke antippen zum Leeren</span>${W.map(w => { const k = seen[w] = (seen[w] || 0) + 1; return `<span class="gchip${used.filter(x => x === w).length >= k ? ' used' : ''}" data-gchip="${esc(w)}">${txH(w)}</span>`; }).join('')}</div>`; };
    let h = `<div class="lp-card lp-gap lp-exp lp-exam"><div class="hd"><b class="lp-ctitle">🔬 Experiment</b>${examState(b)}</div>`;
    if (b.title) h += `<div class="xq">❓ ${safeHtml(b.title)}</div>`;
    if (b.intro) h += `<div>${b.intro}</div>`;
    if (hasH) h += `<section class="xph"><h4><span>${++n0}</span> Hypothese</h4><div>${slots(b.hyp, 'h', st.h || {})}</div>${bank('h', st.h)}</section>`;
    h += `<section class="xph"><h4><span>${++n0}</span> Experiment – plane und miss eine faire Messreihe</h4><div class="xvars">`;
    (b.vars || []).forEach((v, vi) => {
      h += `<div class="xvl">${esc(v.name)} <i>${esc(v.sym)}</i>${v.fixed ? ' 🔒' : ''}</div><div class="xseg">${v.opts.map((o, oi) => `<button class="${oi === sel[vi] ? 'on' : ''}${v.fixed && oi !== sel[vi] ? ' fix' : ''}" data-xvar="${vi}.${oi}"${(v.fixed && oi !== sel[vi]) || done ? ' disabled' : ''}>${o.l ? `${esc(o.l)}<small>${xFmt(o.v)} ${esc(v.unit)}</small>` : `${xFmt(o.v)} ${esc(v.unit)}`}</button>`).join('')}</div>`;
    });
    h += '</div>';
    h += xWagon(b) ? `<canvas class="xcv" width="640" height="220" data-xcv="${b.id}"></canvas>` : `<div class="xmeter" data-xmeter="${b.id}"><span>${esc(b.res?.name || 'Messwert')} ${esc(b.res?.sym || '')}</span><b>${rows.length ? xFmt(rows[rows.length - 1].y) : '–'}</b> ${esc(b.res?.unit || '')}</div>`;
    if (!done) h += `<div><button class="lp-btn" data-run="xmeasure">▶ ${xWagon(b) ? 'Anschieben und messen' : 'Messen'}</button>${rows.length ? ' <button class="lp-btn alt" data-run="xundo">↶ Letzte Messung löschen</button> <button class="lp-btn alt" data-run="xreset">↺ Alle Messungen löschen</button>' : ''}</div>`;
    h += `<div class="xmsg">${esc(xMsgs[b.id] || '')}</div>`;
    if (rows.length) {
      h += `<div class="xgrid"><div class="lp-tablewrap"><table class="lp-table xtab"><tr><th>Nr.</th>${b.vars.map(v => `<th>${esc(v.sym)}${v.unit ? ` in ${esc(v.unit)}` : ''}</th>`).join('')}<th>${esc(b.res.sym)}${b.res.unit ? ` in ${esc(b.res.unit)}` : ''}</th></tr>`
        + rows.map((r, k) => `<tr><td>${k + 1}</td>${r.s.map((oi, i) => `<td>${esc(b.vars[i].opts[oi]?.l || xFmt(b.vars[i].opts[oi]?.v))}${b.vars[i].opts[oi]?.l ? `<small> ${xFmt(b.vars[i].opts[oi]?.v)}</small>` : ''}</td>`).join('')}<td><b>${xFmt(r.y)}</b></td></tr>`).join('') + '</table></div>';
      if (mv >= 0) h += xChart(b, { mv, rows, fair: [], all: true });
      h += '</div>';
    }
    h += '</section>';
    if (hasE) h += `<section class="xph"><h4><span>${++n0}</span> Auswertung</h4><div>${slots(b.evalHtml, 'e', st.e || {})}</div>${bank('e', st.e)}</section>`;
    return h + '</div>';
  }
  function xChart(b, S) {
    const mv = S.mv, v = b.vars[mv], xs = v.opts.map(o => o.v), sel0 = (S.fair[0] || S.rows[0]).s;
    let ymax = 0; v.opts.forEach((_, oi) => { const s = sel0.slice(); s[mv] = oi; ymax = Math.max(ymax, xCalc(b, s) || 0); });
    S.rows.forEach(r => ymax = Math.max(ymax, r.y)); ymax = ymax > 0 ? ymax * 1.1 : 1;
    const step = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find(s => ymax / s <= 6) || ymax / 5;
    const X0 = 46, Y0 = 190, W = 240, H = 160, xmax = Math.max(...xs) * 1.1 || 1, X = x => X0 + x / xmax * W, Y = y => Y0 - y / ymax * H;
    let s = `<svg viewBox="0 0 300 240" class="xchart" font-family="sans-serif">`;
    for (let y = 0; y <= ymax + 1e-9; y += step) s += `<line x1="${X0}" y1="${Y(y)}" x2="${X0 + W}" y2="${Y(y)}" stroke="var(--line)"/><text x="${X0 - 6}" y="${Y(y) + 4}" font-size="11" text-anchor="end" fill="var(--ink-2)">${xFmt(y)}</text>`;
    xs.forEach(x => s += `<text x="${X(x)}" y="${Y0 + 15}" font-size="11" text-anchor="middle" fill="var(--ink-2)">${xFmt(x)}</text>`);
    s += `<line x1="${X0}" y1="${Y0}" x2="${X0 + W}" y2="${Y0}" stroke="var(--ink)" stroke-width="2"/><line x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y0 - H - 6}" stroke="var(--ink)" stroke-width="2"/>`;
    s += `<text x="${X0 + W / 2}" y="${Y0 + 34}" font-size="12" font-weight="bold" text-anchor="middle" fill="var(--ink)">${esc(v.sym)}${v.unit ? ' in ' + esc(v.unit) : ''}</text><text x="6" y="14" font-size="12" font-weight="bold" fill="var(--good)">${esc(b.res.sym)}${b.res.unit ? ' in ' + esc(b.res.unit) : ''}</text>`;
    const P = (S.all ? S.rows : S.fair).map(r => [X(v.opts[r.s[mv]].v), Y(r.y)]);
    if (P.length > 1 && !S.all) s += `<polyline points="${P.map(p => p.join(',')).join(' ')}" fill="none" stroke="var(--good)" stroke-width="2" stroke-dasharray="5 4"/>`;
    P.forEach(p => s += `<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="var(--good)" stroke="var(--surface)" stroke-width="2"/>`);
    return `<div class="xchartw">${s}</svg></div>`;
  }
  function expPlace(b, slot, word) {
    const st = xSt(b), ph = String(slot)[0], ex = EXAM(); if (ph !== 'h' && ph !== 'e') return;
    if (EXAM_DONE()) return;
    if (!ex && ph === 'h' && st.hok) return; if (!ex && ph === 'e' && st.eok) return;
    const got = st[ph] || (st[ph] = {});
    if (word == null) delete got[slot];
    else { const W = xBank(b, ph); if (!W.includes(word)) return; const copies = W.filter(w => w === word).length, placed = Object.keys(got).filter(k => got[k] === word); if (got[slot] !== word && placed.length >= copies) delete got[placed[0]]; got[slot] = word; }
    if (ph === 'e') delete st.echk;
    render(); if (ex) examChanged(b.id);
  }
  function expSelect(id, spec) {
    const r = findBlock(id); if (!r || xBusy[id]) return; const b = r.b, st = xSt(b), [vi, oi] = spec.split('.').map(Number);
    if (b.vars[vi]?.fixed || EXAM_DONE()) return; st.sel = xSel(b, st); st.sel[vi] = oi; xMsgs[id] = ''; render(); if (EXAM()) examChanged(id);
  }
  const xBusy = {};
  function expRun(a, b) {
    const st = xSt(b), id = b.id;
    if (a === 'xhyp') { const n = xGaps(b.hyp).length, got = st.h || {}; if (Object.keys(got).length < n) { toast('Fülle zuerst alle Lücken deiner Hypothese aus.'); return; } st.hok = 1; render(); return; }
    if (EXAM_DONE()) return;
    if (a === 'xreset') { if (xBusy[id]) return; if (EXAM() && !confirm('Alle Messungen dieses Experiments löschen?')) return; st.rows = []; xMsgs[id] = EXAM() ? 'Alle Messungen gelöscht.' : 'Neue Messreihe – wähle aus und miss.'; render(); if (EXAM()) examChanged(id); return; }
    if (a === 'xundo') { if (xBusy[id]) return; (st.rows || []).pop(); xMsgs[id] = 'Letzte Messung gelöscht.'; render(); if (EXAM()) examChanged(id); return; }
    if (a === 'xeval') {
      const alts = xGaps(b.evalHtml), got = st.e || {}; st.echk = 1;
      if (alts.every((A, i) => got['e' + i] != null && A.some(x => normAns(x) === normAns(got['e' + i])))) { st.eok = 1; solve(id); }
      else { render(); toast(alts.some((_, i) => got['e' + i] == null) ? 'Fülle zuerst alle Lücken aus.' : 'Noch nicht alles richtig – rote Lücken nochmal ansehen.'); }
      return;
    }
    if (a === 'xmeasure') {
      if (xBusy[id]) return;
      const sel = xSel(b, st), y = xCalc(b, sel); if (!isFinite(y)) { toast('Die Rechenvorschrift des Experiments ist ungültig (⚙).'); return; }
      const finish = () => {
        delete xBusy[id]; st.rows = (st.rows || []).concat([{ s: sel, y }]);
        if (EXAM()) { const res = b.res || {}; xMsgs[id] = `Messung ${st.rows.length}: ${res.sym || ''} = ${xFmt(y)} ${res.unit || ''}`; render(); examChanged(id); return; }
        const S = xSeries(b, st), res = b.res || {};
        xMsgs[id] = `Ergebnis: ${res.name || 'Messwert'} ${res.sym || ''} = ${xFmt(y)} ${res.unit || ''}.` + (S.done ? '' : ` Miss jetzt mit einem anderen Wert für ${S.mv >= 0 ? b.vars[S.mv].name : 'die Größe'}.`);
        if (S.done && !/\[\[/.test(b.evalHtml || '') && (!/\[\[/.test(b.hyp || '') || st.hok)) solve(id); else render();
      };
      xBusy[id] = true;
      if (xWagon(b) && !reduceMotion()) xAnimate(b, sel, y, finish);
      else { const m = $(`[data-xmeter="${id}"] b`, lp); let t0 = null; const go = ts => { if (t0 == null) t0 = ts; const p = Math.min(1, (ts - t0) / 700), e = $(`[data-xmeter="${id}"] b`, lp); if (e) e.textContent = xFmt(y * p); if (p < 1) requestAnimationFrame(go); else finish(); }; if (m) requestAnimationFrame(go); else finish(); }
    }
  }
  /* Wagen-Animation: Pixelfigur schiebt Δt lang, danach misst ein Pendelschlag den Weg in 1 s */
  const PIXEL_FIG = {"isaac":{"schieb0":[[[5,21,3,7,"#6b6f7a"],[9,21,3,7,"#6b6f7a"],[4,27,4,2,"#4a3b30"],[9,27,4,2,"#4a3b30"],[4,13,8,9,"#5b8fc7"],[11,15,6,3,"#5b8fc7"],[17,15,2,3,"#f9cfa5"],[4,4,8,9,"#f9cfa5"],[3,7,1,2,"#f9cfa5"],[12,7,1,2,"#f9cfa5"],[3,2,10,3,"#8a5a2b"],[3,4,2,9,"#8a5a2b"],[11,4,2,9,"#8a5a2b"]],[[7,14,2,8,"#4775a8"],[6,13,4,1,"#ffffff"],[7,14,2,1,"#ffffff"],[5,4,3,1,"#8a5a2b"],[9,4,2,1,"#8a5a2b"],[4,2,3,1,"#6e4520"],[6,6,1,1,"#6e4520"],[9,6,1,1,"#6e4520"],[6,7,1,2,"#2b2118"],[9,7,1,2,"#2b2118"],[6,7,1,1,"#5c5c5c"],[9,7,1,1,"#5c5c5c"],[5,9,1,1,"#f4a0a0"],[10,9,1,1,"#f4a0a0"],[6,10,1,1,"#b5523b"],[7,11,2,1,"#b5523b"],[9,10,1,1,"#b5523b"]]],"schieb1":[[[4,21,3,7,"#6b6f7a"],[10,21,3,7,"#6b6f7a"],[3,27,4,2,"#4a3b30"],[10,27,4,2,"#4a3b30"],[4,13,8,9,"#5b8fc7"],[11,15,6,3,"#5b8fc7"],[17,15,2,3,"#f9cfa5"],[4,4,8,9,"#f9cfa5"],[3,7,1,2,"#f9cfa5"],[12,7,1,2,"#f9cfa5"],[3,2,10,3,"#8a5a2b"],[3,4,2,9,"#8a5a2b"],[11,4,2,9,"#8a5a2b"]],[[7,14,2,8,"#4775a8"],[6,13,4,1,"#ffffff"],[7,14,2,1,"#ffffff"],[5,4,3,1,"#8a5a2b"],[9,4,2,1,"#8a5a2b"],[4,2,3,1,"#6e4520"],[6,6,1,1,"#6e4520"],[9,6,1,1,"#6e4520"],[6,7,1,2,"#2b2118"],[9,7,1,2,"#2b2118"],[6,7,1,1,"#5c5c5c"],[9,7,1,1,"#5c5c5c"],[5,9,1,1,"#f4a0a0"],[10,9,1,1,"#f4a0a0"],[6,10,1,1,"#b5523b"],[7,11,2,1,"#b5523b"],[9,10,1,1,"#b5523b"]]],"steh":[[[5,21,3,7,"#6b6f7a"],[9,21,3,7,"#6b6f7a"],[4,27,4,2,"#4a3b30"],[9,27,4,2,"#4a3b30"],[4,13,8,9,"#5b8fc7"],[2,14,2,6,"#5b8fc7"],[12,14,2,6,"#5b8fc7"],[2,20,2,2,"#f9cfa5"],[12,20,2,2,"#f9cfa5"],[4,4,8,9,"#f9cfa5"],[3,7,1,2,"#f9cfa5"],[12,7,1,2,"#f9cfa5"],[3,2,10,3,"#8a5a2b"],[3,4,2,9,"#8a5a2b"],[11,4,2,9,"#8a5a2b"]],[[7,14,2,8,"#4775a8"],[6,13,4,1,"#ffffff"],[7,14,2,1,"#ffffff"],[5,4,3,1,"#8a5a2b"],[9,4,2,1,"#8a5a2b"],[4,2,3,1,"#6e4520"],[6,6,1,1,"#6e4520"],[9,6,1,1,"#6e4520"],[6,7,1,2,"#2b2118"],[9,7,1,2,"#2b2118"],[6,7,1,1,"#5c5c5c"],[9,7,1,1,"#5c5c5c"],[5,9,1,1,"#f4a0a0"],[10,9,1,1,"#f4a0a0"],[6,10,1,1,"#b5523b"],[7,11,2,1,"#b5523b"],[9,10,1,1,"#b5523b"]]]},"anne":{"schieb0":[[[5,25,2,3,"#f1e4d0"],[9,25,2,3,"#f1e4d0"],[4,27,4,2,"#6b3b3b"],[9,27,4,2,"#6b3b3b"],[4,13,8,7,"#e2697a"],[3,19,10,7,"#e2697a"],[11,15,6,3,"#e2697a"],[17,15,2,3,"#f9cfa5"],[4,4,8,9,"#f9cfa5"],[3,7,1,2,"#f9cfa5"],[12,7,1,2,"#f9cfa5"],[3,2,10,3,"#e39a3b"],[3,4,1,6,"#e39a3b"],[12,4,1,6,"#e39a3b"],[2,9,2,6,"#e39a3b"],[12,9,2,6,"#e39a3b"]],[[6,19,4,6,"#fff4e6"],[6,13,4,1,"#ffffff"],[7,14,2,1,"#ffffff"],[5,4,6,1,"#e39a3b"],[2,14,2,1,"#e2697a"],[12,14,2,1,"#e2697a"],[5,2,3,1,"#c47d26"],[6,6,1,1,"#c47d26"],[9,6,1,1,"#c47d26"],[6,7,1,2,"#2b2118"],[9,7,1,2,"#2b2118"],[6,7,1,1,"#5c5c5c"],[9,7,1,1,"#5c5c5c"],[5,9,1,1,"#f4a0a0"],[10,9,1,1,"#f4a0a0"],[6,10,1,1,"#b5523b"],[7,11,2,1,"#b5523b"],[9,10,1,1,"#b5523b"]]],"schieb1":[[[5,25,2,3,"#f1e4d0"],[9,25,2,3,"#f1e4d0"],[4,27,4,2,"#6b3b3b"],[9,27,4,2,"#6b3b3b"],[4,13,8,7,"#e2697a"],[3,19,10,7,"#e2697a"],[11,15,6,3,"#e2697a"],[17,15,2,3,"#f9cfa5"],[4,4,8,9,"#f9cfa5"],[3,7,1,2,"#f9cfa5"],[12,7,1,2,"#f9cfa5"],[3,2,10,3,"#e39a3b"],[3,4,1,6,"#e39a3b"],[12,4,1,6,"#e39a3b"],[2,9,2,6,"#e39a3b"],[12,9,2,6,"#e39a3b"]],[[6,19,4,6,"#fff4e6"],[6,13,4,1,"#ffffff"],[7,14,2,1,"#ffffff"],[5,4,6,1,"#e39a3b"],[2,14,2,1,"#e2697a"],[12,14,2,1,"#e2697a"],[5,2,3,1,"#c47d26"],[6,6,1,1,"#c47d26"],[9,6,1,1,"#c47d26"],[6,7,1,2,"#2b2118"],[9,7,1,2,"#2b2118"],[6,7,1,1,"#5c5c5c"],[9,7,1,1,"#5c5c5c"],[5,9,1,1,"#f4a0a0"],[10,9,1,1,"#f4a0a0"],[6,10,1,1,"#b5523b"],[7,11,2,1,"#b5523b"],[9,10,1,1,"#b5523b"]]],"steh":[[[5,25,2,3,"#f1e4d0"],[9,25,2,3,"#f1e4d0"],[4,27,4,2,"#6b3b3b"],[9,27,4,2,"#6b3b3b"],[4,13,8,7,"#e2697a"],[3,19,10,7,"#e2697a"],[2,14,2,6,"#e2697a"],[12,14,2,6,"#e2697a"],[2,20,2,2,"#f9cfa5"],[12,20,2,2,"#f9cfa5"],[4,4,8,9,"#f9cfa5"],[3,7,1,2,"#f9cfa5"],[12,7,1,2,"#f9cfa5"],[3,2,10,3,"#e39a3b"],[3,4,1,6,"#e39a3b"],[12,4,1,6,"#e39a3b"],[2,9,2,6,"#e39a3b"],[12,9,2,6,"#e39a3b"]],[[6,19,4,6,"#fff4e6"],[6,13,4,1,"#ffffff"],[7,14,2,1,"#ffffff"],[5,4,6,1,"#e39a3b"],[2,14,2,1,"#e2697a"],[12,14,2,1,"#e2697a"],[5,2,3,1,"#c47d26"],[6,6,1,1,"#c47d26"],[9,6,1,1,"#c47d26"],[6,7,1,2,"#2b2118"],[9,7,1,2,"#2b2118"],[6,7,1,1,"#5c5c5c"],[9,7,1,1,"#5c5c5c"],[5,9,1,1,"#f4a0a0"],[10,9,1,1,"#f4a0a0"],[6,10,1,1,"#b5523b"],[7,11,2,1,"#b5523b"],[9,10,1,1,"#b5523b"]]]},"vater":{"schieb0":[[[5,21,3,7,"#5d5a55"],[9,21,3,7,"#5d5a55"],[4,27,4,2,"#3e3029"],[9,27,4,2,"#3e3029"],[4,13,8,9,"#9a7352"],[11,15,6,3,"#9a7352"],[17,15,2,3,"#f9cfa5"],[4,4,8,9,"#f9cfa5"],[3,7,1,2,"#f9cfa5"],[12,7,1,2,"#f9cfa5"],[2,3,12,2,"#3b3b3b"],[4,0,8,3,"#3b3b3b"],[4,5,8,1,"#5a3d28"],[4,10,8,4,"#5a3d28"]],[[7,14,2,8,"#7f5c40"],[6,13,4,1,"#ffffff"],[7,14,2,1,"#ffffff"],[4,2,8,1,"#8b2f2f"],[6,10,4,1,"#f9cfa5"],[6,6,1,1,"#432c1c"],[9,6,1,1,"#432c1c"],[6,7,1,2,"#2b2118"],[9,7,1,2,"#2b2118"],[6,7,1,1,"#5c5c5c"],[9,7,1,1,"#5c5c5c"],[5,9,1,1,"#f4a0a0"],[10,9,1,1,"#f4a0a0"],[6,11,1,1,"#b5523b"],[7,12,2,1,"#b5523b"],[9,11,1,1,"#b5523b"]]],"schieb1":[[[4,21,3,7,"#5d5a55"],[10,21,3,7,"#5d5a55"],[3,27,4,2,"#3e3029"],[10,27,4,2,"#3e3029"],[4,13,8,9,"#9a7352"],[11,15,6,3,"#9a7352"],[17,15,2,3,"#f9cfa5"],[4,4,8,9,"#f9cfa5"],[3,7,1,2,"#f9cfa5"],[12,7,1,2,"#f9cfa5"],[2,3,12,2,"#3b3b3b"],[4,0,8,3,"#3b3b3b"],[4,5,8,1,"#5a3d28"],[4,10,8,4,"#5a3d28"]],[[7,14,2,8,"#7f5c40"],[6,13,4,1,"#ffffff"],[7,14,2,1,"#ffffff"],[4,2,8,1,"#8b2f2f"],[6,10,4,1,"#f9cfa5"],[6,6,1,1,"#432c1c"],[9,6,1,1,"#432c1c"],[6,7,1,2,"#2b2118"],[9,7,1,2,"#2b2118"],[6,7,1,1,"#5c5c5c"],[9,7,1,1,"#5c5c5c"],[5,9,1,1,"#f4a0a0"],[10,9,1,1,"#f4a0a0"],[6,11,1,1,"#b5523b"],[7,12,2,1,"#b5523b"],[9,11,1,1,"#b5523b"]]],"steh":[[[5,21,3,7,"#5d5a55"],[9,21,3,7,"#5d5a55"],[4,27,4,2,"#3e3029"],[9,27,4,2,"#3e3029"],[4,13,8,9,"#9a7352"],[2,14,2,6,"#9a7352"],[12,14,2,6,"#9a7352"],[2,20,2,2,"#f9cfa5"],[12,20,2,2,"#f9cfa5"],[4,4,8,9,"#f9cfa5"],[3,7,1,2,"#f9cfa5"],[12,7,1,2,"#f9cfa5"],[2,3,12,2,"#3b3b3b"],[4,0,8,3,"#3b3b3b"],[4,5,8,1,"#5a3d28"],[4,10,8,4,"#5a3d28"]],[[7,14,2,8,"#7f5c40"],[6,13,4,1,"#ffffff"],[7,14,2,1,"#ffffff"],[4,2,8,1,"#8b2f2f"],[6,10,4,1,"#f9cfa5"],[6,6,1,1,"#432c1c"],[9,6,1,1,"#432c1c"],[6,7,1,2,"#2b2118"],[9,7,1,2,"#2b2118"],[6,7,1,1,"#5c5c5c"],[9,7,1,1,"#5c5c5c"],[5,9,1,1,"#f4a0a0"],[10,9,1,1,"#f4a0a0"],[6,11,1,1,"#b5523b"],[7,12,2,1,"#b5523b"],[9,11,1,1,"#b5523b"]]]}};
  const PIXEL_KIND = ['isaac', 'anne', 'vater'];
  function xSprite(ctx, kind, pose, x, y, k) {
    const d = PIXEL_FIG[kind][pose], parts = d[0], det = d[1];
    ctx.fillStyle = '#3a3330'; parts.forEach(r => ctx.fillRect(Math.round(x + (r[0] - 1) * k), Math.round(y + (r[1] - 1) * k), (r[2] + 2) * k, (r[3] + 2) * k));
    parts.concat(det).forEach(r => { ctx.fillStyle = r[4]; ctx.fillRect(Math.round(x + r[0] * k), Math.round(y + r[1] * k), r[2] * k, r[3] * k); });
  }
  function xScene(cv, b, sel, xw, xp, tt, push, info) {
    const ctx = cv.getContext('2d'), W = cv.width, PX = 40, cam = Math.max(0, xw - 5), R = xRoles(b);
    ctx.clearRect(0, 0, W, 220); ctx.fillStyle = '#e8f4fb'; ctx.fillRect(0, 0, W, 220);
    ctx.fillStyle = '#cfe3a8'; ctx.fillRect(0, 170, W, 50); ctx.fillStyle = '#8fb36a'; ctx.fillRect(0, 170, W, 3);
    ctx.fillStyle = '#5b4636'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center';
    for (let m = Math.floor(cam) - 3; m < cam + W / PX + 1; m++) { if (m < 0) continue; const px = 100 + (m - cam) * PX; ctx.fillRect(px - 1, 170, 2, m % 5 === 0 ? 14 : 7); if (m % 5 === 0) ctx.fillText(m + ' m', px, 198); }
    const ang = Math.sin(tt * Math.PI) * .35;
    ctx.strokeStyle = '#5b4636'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(W - 70, 14); ctx.lineTo(W - 30, 14); ctx.stroke();
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W - 50, 14); ctx.lineTo(W - 50 + Math.sin(ang) * 50, 14 + Math.cos(ang) * 50); ctx.stroke();
    ctx.fillStyle = '#e39a3b'; ctx.beginPath(); ctx.arc(W - 50 + Math.sin(ang) * 54, 14 + Math.cos(ang) * 54, 7, 0, 7); ctx.fill();
    ctx.fillStyle = '#3a3330'; ctx.textAlign = 'right'; ctx.font = 'bold 14px sans-serif'; ctx.fillText('t = ' + xFmt(tt) + ' s', W - 80, 24);
    const wx = 100 + (xw - cam) * PX, mi = R.m >= 0 ? sel[R.m] : 0, mv = R.m >= 0 ? b.vars[R.m].opts[mi]?.v : '';
    ctx.fillStyle = '#3a3330'; ctx.fillRect(wx - 3, 115, 102, 44); ctx.fillStyle = '#8b5a2b'; ctx.fillRect(wx, 118, 96, 38);
    for (let s = 0; s < Math.min(3, mi); s++) { ctx.fillStyle = '#3a3330'; ctx.fillRect(wx + 4 + s * 30, 92, 30, 28); ctx.fillStyle = '#d9b77e'; ctx.fillRect(wx + 6 + s * 30, 94, 26, 24); }
    [wx + 18, wx + 78].forEach(r => { ctx.fillStyle = '#3a3330'; ctx.beginPath(); ctx.arc(r, 160, 11, 0, 7); ctx.fill(); ctx.fillStyle = '#d9b77e'; ctx.beginPath(); ctx.arc(r, 160, 4, 0, 7); ctx.fill(); });
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(xFmt(mv) + ' ' + (R.m >= 0 ? b.vars[R.m].unit : ''), wx + 48, 142);
    const px0 = 100 + (xp - cam) * PX - 76, fi = R.F >= 0 ? sel[R.F] : 0, kind = PIXEL_KIND[fi % 3];
    if (px0 > -90) {
      xSprite(ctx, kind, push ? (Math.floor(tt * 4) % 2 ? 'schieb1' : 'schieb0') : (xp > 0 ? 'steh' : 'schieb0'), px0, 54, 4);
      const o = R.F >= 0 ? b.vars[R.F].opts[fi] : null; ctx.fillStyle = '#3a3330'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(o?.l || '', px0 + 32, 44);
      if (push) { const L = 20 + 18 * (fi + 1), y = 74; ctx.strokeStyle = '#c2414f'; ctx.fillStyle = '#c2414f'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(wx + 4, y); ctx.lineTo(wx + L, y); ctx.stroke(); ctx.beginPath(); ctx.moveTo(wx + L + 12, y); ctx.lineTo(wx + L - 2, y - 8); ctx.lineTo(wx + L - 2, y + 8); ctx.fill(); ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'left'; ctx.fillText(R.F >= 0 ? b.vars[R.F].sym : 'Kraft', wx + L + 16, y + 5); }
    }
    if (info) { ctx.fillStyle = '#3a3330'; ctx.textAlign = 'left'; ctx.font = 'bold 14px sans-serif'; ctx.fillText(info, 12, 24); }
  }
  function xAnimate(b, sel, y, finish) {
    const R = xRoles(b), dt = b.vars[R.t].opts[sel[R.t]].v, a = y / dt, xEnd = .5 * a * dt * dt, cv0 = () => $(`[data-xcv="${b.id}"]`, lp);
    let t0 = null;
    const step = ts => {
      if (t0 == null) t0 = ts; const t = (ts - t0) / 1000, cv = cv0();
      let xw, xp, info;
      if (t < dt) { xw = .5 * a * t * t; xp = xw; info = `Die Kraft wirkt ${xFmt(dt)} s lang.`; }
      else { const tr = t - dt; xw = xEnd + y * tr; xp = xEnd; info = tr < 1 ? 'Messung: Wie weit rollt der Wagen in 1 s?' : `In 1 s ist der Wagen ${xFmt(y)} m weit gerollt.`; }
      if (cv) xScene(cv, b, sel, xw, xp, t, t < dt, info);
      if (t < dt + 1.6) requestAnimationFrame(step); else finish();
    };
    requestAnimationFrame(step);
  }
  function xDrawAll() { $$('[data-xcv]', lp).forEach(cv => { if (xBusy[cv.dataset.xcv]) return; const r = findBlock(cv.dataset.xcv); if (r) xScene(cv, r.b, xSel(r.b, xSt(r.b)), 0, 0, 0, false, ''); }); }

  /* Eigenes HTML: läuft in einem Rahmen über der Seite, damit es beim Neuzeichnen nicht neu startet */
  const wFrames = new Map(), wHeights = {};
  /* Eingaben im Widget merken: alle Felder (input, textarea, select) automatisch, eigener Zustand über pfSave(x) – beim Laden zurück
     (danach „input“/„change“, damit das Widget neu rechnet, und das Ereignis „pfstate“ mit event.detail = eigener Zustand) */
  const W_STATE = "var B=0,T=0,S=null;function F(){return Array.prototype.filter.call(document.querySelectorAll('input,textarea,select'),function(e){return !(e.closest&&e.closest('[data-pf-nosave]'))&&['file','button','submit','reset','password','image','hidden'].indexOf((e.type||'').toLowerCase())<0})}"
    + "function K(e,i){return e.id?'#'+e.id:(e.name?'@'+e.name+'|'+i:'|'+i)}function C(){var o={};F().forEach(function(e,i){o[K(e,i)]=(e.type==='checkbox'||e.type==='radio')?(e.checked?1:0):e.value});return o}"
    + "function Q(){clearTimeout(T);T=setTimeout(function(){parent.postMessage({pfw:id,st:{f:C(),s:S}},'*')},400)}window.pfSave=function(x){S=x===undefined?null:x;Q()};window.pfState=null;"
    + "function U(st){B=1;try{S=st&&st.s!==undefined?st.s:null;window.pfState=S;var f=(st&&st.f)||{};F().forEach(function(e,i){var k=K(e,i);if(!(k in f))return;if(e.type==='checkbox'||e.type==='radio')e.checked=!!f[k];else e.value=f[k];"
    + "try{e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}catch(x){}});try{dispatchEvent(new CustomEvent('pfstate',{detail:S}))}catch(x){}}finally{B=0}}"
    + "addEventListener('message',function(e){var d=e.data;if(e.source===parent&&d&&typeof d==='object'&&'pfwSet' in d)U(d.pfwSet)});"
    + "document.addEventListener('input',function(){if(!B)Q()},true);document.addEventListener('change',function(){if(!B)Q()},true);addEventListener('load',function(){parent.postMessage({pfw:id,ready:1},'*')});";
  const wSend = (id, f) => { try { f.el.contentWindow?.postMessage({ pfwSet: prog.w?.[id] || null }, '*'); } catch (e) { } };
  /** Widgets neu starten (z. B. „Fortschritt zurücksetzen“: leere Felder) */
  const wReset = () => { for (const f of wFrames.values()) f.el.remove(); wFrames.clear(); };
  let wLayer = null;
  const wDoc = b => `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;background:transparent;font-family:system-ui,sans-serif}</style><script>(function(){var id=${JSON.stringify(b.id)};function h(){var e=document.body;if(!e)return;parent.postMessage({pfw:id,h:Math.ceil(Math.max(e.scrollHeight,e.getBoundingClientRect().height))},'*')}window.pfDone=function(){parent.postMessage({pfw:id,done:1},'*')};${W_STATE}addEventListener('load',h);try{new ResizeObserver(h).observe(document.documentElement)}catch(x){setInterval(h,600)}})();<\/script></head><body>${b.code || ''}</body></html>`;
  function wPlace() {
    if (!wLayer) { wLayer = document.createElement('div'); wLayer.className = 'pf-wlayer'; scroller.appendChild(wLayer); }
    const sr = scroller.getBoundingClientRect(), seen = new Set();
    for (const slot of $$('[data-wslot]', lp)) {
      const id = slot.dataset.wslot, r = findBlock(id); if (!r) continue; seen.add(id);
      const sig = r.b.code + '|' + r.b.h;
      let f = wFrames.get(id);
      if (!f || f.sig !== sig) { f?.el.remove(); const el = document.createElement('iframe'); el.className = 'pf-wframe'; el.setAttribute('sandbox', 'allow-scripts allow-forms allow-popups allow-modals'); el.title = plain(r.b.title) || 'Widget'; el.srcdoc = wDoc(r.b); wLayer.appendChild(el); f = { el, sig }; wFrames.set(id, f); }
      const rc = slot.getBoundingClientRect(), vis = !!slot.offsetParent && rc.width > 0;
      Object.assign(f.el.style, { display: vis ? 'block' : 'none', top: (rc.top - sr.top + scroller.scrollTop) + 'px', left: (rc.left - sr.left + scroller.scrollLeft) + 'px', width: rc.width + 'px', height: slot.style.height });
    }
    for (const [id, f] of wFrames) if (!seen.has(id)) { if (!findBlock(id)) { f.el.remove(); wFrames.delete(id); } else f.el.style.display = 'none'; }
  }
  window.addEventListener('message', e => {
    const d = e.data; if (!d || typeof d !== 'object' || !d.pfw) return;
    const f = wFrames.get(d.pfw); if (!f || e.source !== f.el.contentWindow) return;
    const r = findBlock(d.pfw); if (!r) return;
    if (d.h && !r.b.h) { const hh = Math.max(60, Math.min(3000, +d.h || 0)); if (Math.abs((wHeights[d.pfw] || 0) - hh) > 2) { wHeights[d.pfw] = hh; const s = $(`[data-wslot="${d.pfw}"]`, lp); if (s) { s.style.height = hh + 'px'; wPlace(); } } }
    if (d.done && r.b.check && !E() && !prog.solved[d.pfw]) solve(d.pfw);
    if (d.ready && prog.w?.[d.pfw]) wSend(d.pfw, f); // gemerkte Eingaben zurück ins Widget
    if (d.st && !E() && typeof d.st === 'object') { // Eingaben merken (Lernpfad, Vorschau) – höchstens etwa 30 kB je Widget
      let j = ''; try { j = JSON.stringify(d.st); } catch (e) { }
      if (j && j.length <= 30000 && j !== JSON.stringify(prog.w?.[d.pfw] || null)) { (prog.w || (prog.w = {}))[d.pfw] = JSON.parse(j); if (PLAYER) progSave(); else prevSave(); }
    }
  });
  if (window.ResizeObserver) new ResizeObserver(() => { if (wFrames.size || $('[data-wslot]', lp)) wPlace(); }).observe(lp);
  window.addEventListener('resize', () => { if (wFrames.size) wPlace(); });

  /* ---------- Digitale Prüfung: Antworten erfassen, ohne zu prüfen ---------- */
  /** App-Aufgabe im Editor (und außerhalb von Prüfungen): Auftrag, Startcode, was geprüft wird */
  function appEdit(b) {
    const N = appN(b.app), mode = (b.rubric || []).length ? 'rubric' : (b.expect || (b.needs || []).some(Boolean)) ? 'auto' : 'free';
    const nAlt = (b.expectAlt || []).filter(w => String(w).trim()).length;
    const checks = [b.expect ? `Ausgabe ${{ gleich: 'genau', tolerant: 'enthält (tolerant)' }[b.compare] || 'enthält'} <code>${esc(b.expect.length > 60 ? b.expect.slice(0, 60) + '…' : b.expect)}</code>${nAlt ? ` oder ${nAlt} weitere` : ''}` : '', ...(b.needs || []).filter(Boolean).map(n => `im Code: <code>${esc(n)}</code>`)].filter(Boolean);
    const hint = mode === 'auto' ? `Wird automatisch bewertet: ${checks.join(' · ')} (Punkte × Anteil erfüllter Prüfungen).`
      : mode === 'rubric' ? `Du bewertest mit dem Erwartungshorizont${checks.length ? '; als Hilfe prüft probe: ' + checks.join(' · ') : ''}.` : '⚙ → erwartete Ausgabe, Pflicht-Code oder Erwartungshorizont eintragen – sonst bewertest du ganz von Hand.';
    const files = (b.files || []).filter(f => (f.text || '').trim());
    return `<div class="lp-card lp-task lp-app"><div class="hd">${ce('title', b.title, `${N}-Aufgabe`, { tag: 'b', cls: 'lp-ctitle' })}<span class="where">${appIc(b.app)} ${esc(N)}</span></div>${imgHtml(b.img, '', b.imgSize === 'gross' ? 'gross' : 'klein')}${ce('html', b.html, 'Arbeitsauftrag …', { rich: true })}`
      + files.map(f => `<div class="lp-app-file"><b>${esc(f.name)}</b> <span class="help">Startcode</span><pre class="hl">${highlightCode(f.text, appLang(b.app))}</pre></div>`).join('')
      + `<div><button class="lp-btn alt" data-appopen="1">${appIc(b.app)} ${E() ? `In ${esc(N)} ausprobieren` : `In ${esc(N)} öffnen`}</button></div>`
      + (E() ? `<div class="ed-hint">${hint}${b.project ? `<br>🔗 Projekt „${esc(b.project)}“: Diese Aufgabe startet mit einer Kopie des Codes der Aufgabe davor (ohne eigenen Startcode) und wird mit ihrem eigenen Stand bewertet.` : ''}${EXAMF() ? '' : '<br><b>Nur in Prüfungen:</b> Im Lernpfad nimm die Programmier-Aufgabe der App.'}</div>` : '') + '</div>';
  }
  function essayEdit(b) {
    const R = b.rubric || [];
    return `<div class="lp-card lp-task lp-essay"><div class="hd">${ce('title', b.title, b.hand ? 'Handschriftliche Aufgabe' : 'Freitext', { tag: 'b', cls: 'lp-ctitle' })}</div>${imgHtml(b.img, '', b.imgSize === 'gross' ? 'gross' : 'klein')}${ce('html', b.html, 'Aufgabenstellung …', { rich: true })}`
      + (b.hand ? `<div class="lp-hand"><div class="lp-hand-empty">📷 Hier fotografieren die Schüler ihre Lösung auf Papier – als Schwarz-Weiß-Bild.</div>${b.solution ? `<div class="lp-hand-sol"><b>Musterlösung</b> <span>(nicht in der Prüfung – rechts im Seitenfeld bearbeiten)</span><div class="lp-sol-tx">${solHtml(b.solution)}</div></div>` : ''}</div>`
        : `<textarea class="lp-essay-in" rows="${Math.max(2, +b.lines || 6)}" disabled placeholder="Hier schreiben die Schüler ihre Antwort."></textarea>`)
      + (E() ? `<div class="ed-hint">${R.length ? `Erwartungshorizont (nur für dich): ${R.map(r => `${esc(r.t || '…')} (${+r.p || 0} P.)`).join(' · ')}` : 'Erwartungshorizont mit Teilpunkten über ⚙'}</div>` : '') + '</div>';
  }
  const ansOf = id => { const a = prog.ans || (prog.ans = {}); return a[id] && typeof a[id] === 'object' ? a[id] : (a[id] = {}); };
  /* Teilaufgaben mischen: jedes Kind sieht Fragen, Antworten, Karten, Begriffe und Teile in eigener, fester Reihenfolge
     (Prüfung: aus dem Prüfungs-Token, sonst ein Zufallswert im Fortschritt). Aus mit „Mischen: nein“ am Baustein (b.nomix)
     oder für den ganzen Pfad (doc.nomix) – dann für alle gleich gemischt. Bewertet wird über Schlüssel, nicht über Positionen. */
  const kidSeed = () => { const t = host.examToken?.(); if (t) return String(t); if (!prog.mix) prog.mix = Math.random().toString(36).slice(2, 10); return prog.mix; };
  const MX = b => !E() && !doc?.nomix && !b?.nomix ? '#' + kidSeed() : '';
  const mixA = (arr, b, tag) => { const m = MX(b); return m ? shuffled(arr, b.id + tag + m) : arr; };
  /** Reihenfolge der Fragen eines Quiz (Index-Liste) */
  const qOrder = b => mixA((b.qs || []).map((_, i) => i), b, '.q');
  const gapCount = b => (String(b.html || '').match(/\[\[(.+?)\]\]/g) || []).length;
  /** Begriffe der Wortbank: in der Schülerfassung vorgegeben, sonst aus den Lücken und Ablenkern */
  /** Text des Lückentexts mit den Lücken aus slot() – bei „Bild beschriften“ (b.lab) das Bild mit den Feldern an ihren Stellen */
  const unEsc = s => String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
  /** Begriffe der Felder (Bild beschriften) als Klartext; labSet schreibt sie zurück als Lücken */
  const labAns = b => [...String(b.html || '').matchAll(/\[\[(.+?)\]\]/g)].map(m => unEsc(m[1]));
  const labSet = (b, A) => { b.html = A.map(a => `[[${esc(String(a).replace(/\]\]/g, '] ]')) || '?'}]]`).join(' '); };
  const gapBody = (b, slot) => b.lab ? labHtml(b, [...String(b.html || '').matchAll(/\[\[(.+?)\]\]/g)].map(() => slot())) : String(b.html || '').replace(/\[\[(.+?)\]\]/g, slot);
  /** Bild mit Feldern (Prozent des Bildes); ein Feld mit px/py zeigt mit einer Linie auf diesen Punkt. ed = Bearbeiten (Felder verschiebbar) */
  function labHtml(b, slots, ed = false) {
    const Z = b.lab?.z || [], src = safeSrc(b.lab?.img || '');
    if (!src) return `<div class="lab-empty">${ed ? '🖼 Erst ein Bild wählen (⚙) – dann aufs Bild tippen, um Felder zu setzen.' : 'Bild fehlt.'}</div>`;
    const ln = Z.map((z, i) => z.px != null ? `<line x1="${+z.x}" y1="${+z.y}" x2="${+z.px}" y2="${+z.py}" vector-effect="non-scaling-stroke" data-li="${i}"/>` : '').join('');
    return `<div class="lp-lab${ed ? ' lab-ed' : ''}"><img src="${src}" alt="${esc(plain(b.title || 'Bild'))}" draggable="false"><svg class="lab-ln" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${ln}</svg>`
      + Z.map((z, i) => (z.px != null ? `<i class="lab-pt" style="left:${+z.px}%;top:${+z.py}%"${ed ? ` data-labp="${i}"` : ''}></i>` : '')
        + `<div class="lab-z${z.px != null ? ' ln' : ''}" style="left:${+z.x}%;top:${+z.y}%"${ed ? ` data-labz="${i}"` : ''}>${ed ? `<b class="lab-grip" title="Feld verschieben" aria-hidden="true">${i + 1}</b>` : `<b class="lab-n" aria-hidden="true">${i + 1}</b>`}${slots[i] ?? ''}</div>`).join('') + '</div>';
  }
  const bankWords = b => b.words ? mixA(b.words, b, 'w') : shuffled(gapWords(b), b.id + MX(b));
  /** Begriffe der Wortbank: die erste Antwort jeder Lücke und die Ablenker – bei „Frei: ja“ alle Möglichkeiten */
  const gapWords = b => (b.free ? [...new Set([...String(b.html || '').matchAll(/\[\[(.+?)\]\]/g)].flatMap(m => m[1].split('|')))] : [...String(b.html || '').matchAll(/\[\[(.+?)\]\]/g)].map(m => m[1].split('|')[0])).concat(b.extra || []);
  /** Zuordnen: linke Karten (gemischt) und rechte Felder; in der Schülerfassung schon vorgegeben */
  function matchSides(b) {
    if (b.left && b.right) return { L: mixA(b.left, b, 'l'), R: mixA(b.right, b, 'r') };
    for (const p of b.pairs || []) { p.ka = p.ka || keyOf(); p.kb = p.kb || keyOf(); }
    return { L: shuffled((b.pairs || []).map(p => ({ k: p.ka, t: p.a })), b.id + MX(b)), R: mixA((b.pairs || []).map(p => ({ k: p.kb, t: p.b })), b, 'r') };
  }
  /** Sortieren: Begriffe (gemischt, mit Schlüssel) und Gruppennamen; in der Schülerfassung schon vorgegeben */
  function sortSides(b) {
    if (b.sitems) return { I: mixA(b.sitems, b, 's'), G: b.gnames || [] };
    const I = []; (b.groups || []).forEach((g, gi) => (g.items || []).forEach(t => { if (String(t).trim()) I.push({ k: 'i' + I.length, t, g: gi }); }));
    return { I: shuffled(I, b.id + MX(b)), G: (b.groups || []).map(g => g.name) };
  }
  /** Reihenfolge: Teile (gemischt, mit Schlüssel); in der Schülerfassung schon vorgegeben */
  const orderPool = b => b.opool ? mixA(b.opool, b, 'o') : shuffled((b.items || []).map((t, i) => ({ k: 'o' + i, t })), b.id + MX(b));
  const ordText = t => plain(t).replace(/\s+/g, ' ').trim().toLowerCase();
  /** Lösung, die zur Eingabe am besten passt (meiste Teile am richtigen Platz) – als Liste der Texte */
  function orderBest(b, seqT) {
    let best = null, bs = -1;
    for (const s of [b.items || [], ...(b.alts || [])].map(x => x.map(ordText))) { const sc = s.reduce((n, x, i) => n + (seqT[i] === x ? 1 : 0), 0); if (sc > bs) { bs = sc; best = s; } }
    return best || [];
  }
  const stOf = (b, exam) => (exam ? prog.ans?.[b.id] : prog.quiz[b.id]) || {};
  const seqOf = (b, exam) => { const a = exam ? prog.ans?.[b.id] : prog.quiz[b.id]; return Array.isArray(a) ? a : []; };
  const cardHead = (b, exam, name) => `<div class="hd"><b class="lp-ctitle">${txS(plain(b.title)) || name}</b><span class="hd-tags">${exam ? examState(b) : xpTag(b)}</span></div>`;
  const cardFoot = (b, exam, run, hint, okText) => exam ? `<div class="lp-state" style="margin-top:6px">${hint}</div>`
    : `<div><button class="lp-btn" data-run="${run}">Prüfen</button><span class="lp-state" style="margin-left:8px">${prog.solved[b.id] ? okText : hint}</span></div>`;
  /** Im Text markieren (Lernpfad: mit Prüfen; Prüfung: nur erfassen) */
  function markCard(b, exam) {
    const P = markParse(b.html), got = stOf(b, exam), chk = !exam && prog.quiz[b.id + ':chk'];
    const html = P.tpl.replace(/\u0002(\d+)\u0003/g, (_, k) => { const on = !!got[k]; return `<span class="mw${on ? ' on' : ''}${chk && on ? (P.targets.has(+k) ? ' ok' : ' no') : ''}" data-mw="${k}" role="button" tabindex="0" aria-pressed="${on}">${esc(P.words[k])}</span>`; });
    return `<div class="lp-card lp-mark${exam ? ' lp-exam' : ''}${!exam && prog.solved[b.id] ? ' ok' : ''}">${cardHead(b, exam, 'Markieren')}<div class="mtext">${html}</div>${cardFoot(b, exam, 'markcheck', 'Wörter antippen zum Markieren – nochmal antippen hebt die Markierung auf.', '✓ alles richtig markiert')}</div>`;
  }
  /** In Gruppen sortieren */
  function sortCard(b, exam) {
    const { I, G } = sortSides(b), got = stOf(b, exam), chk = !exam && prog.quiz[b.id + ':chk'];
    const chip = (x, placed) => `<span class="gchip schip${placed && chk ? (x.g === got[x.k] ? ' ok' : ' no') : ''}" ${placed ? `data-sput="${esc(x.k)}"` : `data-schip="${esc(x.k)}"`} role="button" tabindex="0">${txS(x.t)}</span>`;
    const pool = I.filter(x => got[x.k] == null);
    return `<div class="lp-card lp-sort${exam ? ' lp-exam' : ''}${!exam && prog.solved[b.id] ? ' ok' : ''}">${cardHead(b, exam, 'Sortieren')}`
      + `<div class="bank sbank">${pool.length ? pool.map(x => chip(x)).join('') : '<span class="bl">Alle Begriffe sind einsortiert.</span>'}</div>`
      + `<div class="scols">${G.map((g, gi) => `<div class="scol" data-scol="${gi}"><div class="sh">${txS(g)}</div>${I.filter(x => got[x.k] === gi).map(x => chip(x, true)).join('')}</div>`).join('')}</div>`
      + cardFoot(b, exam, 'sortcheck', 'Begriff antippen, dann die Gruppe – oder ziehen. Einsortierten Begriff antippen legt ihn zurück.', '✓ alles richtig sortiert') + '</div>';
  }
  /** Satzpuzzle (Wörter nebeneinander) und Reihenfolge (Abschnitte untereinander) */
  function orderCard(b, exam) {
    const pool = orderPool(b), seq = seqOf(b, exam), byK = Object.fromEntries(pool.map(x => [x.k, x])), chk = !exam && prog.quiz[b.id + ':chk'];
    const best = chk ? orderBest(b, seq.map(k => ordText(byK[k]?.t))) : null, show = (x, first) => b.words ? txS(first && !/^\$/.test(x.t) ? x.t.charAt(0).toUpperCase() + x.t.slice(1) : x.t) : x.t; // Satzanfang groß
    const cls = `gchip ochip${b.words ? '' : ' para'}`;
    const placed = seq.map((k, i) => { const x = byK[k]; if (!x) return ''; return `<span class="${cls}${best ? (ordText(x.t) === best[i] ? ' ok' : ' no') : ''}" data-oput="${esc(k)}" role="button" tabindex="0">${b.words ? '' : `<i>${i + 1}</i>`}${show(x, i === 0)}</span>`; }).join('');
    return `<div class="lp-card lp-order ${b.words ? 'words' : 'paras'}${exam ? ' lp-exam' : ''}${!exam && prog.solved[b.id] ? ' ok' : ''}">${cardHead(b, exam, b.words ? 'Satzpuzzle' : 'Reihenfolge')}`
      + `<div class="oarea" data-oarea="1">${placed || `<span class="bl">${b.words ? 'Wörter der Reihe nach antippen – sie erscheinen hier.' : 'Abschnitte der Reihe nach antippen – sie erscheinen hier.'}</span>`}</div>`
      + `<div class="bank obank">${pool.filter(x => !seq.includes(x.k)).map(x => `<span class="${cls}" data-ochip="${esc(x.k)}" role="button" tabindex="0">${show(x)}</span>`).join('')}</div>`
      + cardFoot(b, exam, 'ordercheck', 'Antippen fügt hinten an, oben antippen legt zurück – oder an die richtige Stelle ziehen.', '✓ richtig') + '</div>';
  }
  function placeSort(id, k, gi) {
    const st = EXAM() ? ansOf(id) : (prog.quiz[id] = prog.quiz[id] || {});
    if (gi == null) delete st[k]; else st[k] = gi;
    if (EXAM()) { render(); examChanged(id); return; }
    delete prog.quiz[id + ':chk']; render();
  }
  /** at: null = zurücklegen, 'end' = hinten anfügen, sonst Schlüssel des Teils, vor dem eingefügt wird */
  function placeOrder(id, k, at) {
    const A = EXAM() ? (prog.ans || (prog.ans = {})) : prog.quiz;
    const seq = (Array.isArray(A[id]) ? A[id] : []).filter(x => x !== k);
    if (at === 'end') seq.push(k); else if (at != null) { const j = seq.indexOf(at); seq.splice(j < 0 ? seq.length : j, 0, k); }
    A[id] = seq;
    if (EXAM()) { render(); examChanged(id); return; }
    delete prog.quiz[id + ':chk']; render();
  }
  /** Ist die Aufgabe vollständig beantwortet? (nur für die Anzeige „beantwortet“) */
  function answered(b) {
    const a = prog.ans?.[b.id];
    if (b.type === 'quiz') return !!a && (b.qs || []).every((q, qi) => a[qi] != null);
    if (b.type === 'gap') { const n = gapCount(b); return !!a && n > 0 && Array.from({ length: n }, (_, i) => String(a[i] ?? '').trim()).every(Boolean); }
    if (b.type === 'match') return !!a && matchSides(b).R.every(r => a[r.k] != null);
    if (b.type === 'mark') return !!a && Object.values(a).some(Boolean);
    if (b.type === 'sort') return !!a && sortSides(b).I.every(x => a[x.k] != null);
    if (b.type === 'order') return Array.isArray(a) && a.length > 0 && a.length === orderPool(b).length;
    if (b.type === 'app') return !!a && (!!a.run || !!a.ed);
    if (b.type === 'apptask') return !!a && a.state != null;
    if (b.type === 'essay' && b.hand) return !!a?.img;
    if (b.type === 'widget') { const ne = xGaps(b.evalHtml).length; return !!a && (a.rows || []).length > 0 && Array.from({ length: ne }, (_, i) => String(a.e?.['e' + i] ?? '').trim()).every(Boolean); }
    return typeof a === 'string' && a.trim() !== '';
  }
  const examState = b => `<span class="lp-state" data-xstate>${answered(b) ? '✓ beantwortet' : ''}</span>`;
  /** Hinweis bei Aufgaben eines Projekts: worauf sie aufbaut – und ob die Aufgabe davor danach noch geändert wurde */
  function appChainHint(b, a, done) {
    if (!b.project) return '';
    const base = appBase(b);
    if (startFiles(b).length || !base.from) return `<div class="help lp-app-st">🔗 Projekt „${esc(b.project)}“: Die folgenden Aufgaben bauen auf deinem Code aus dieser Aufgabe auf.</div>`;
    const t = esc(plain(base.from.title) || 'der Aufgabe davor');
    if (!a) return `<div class="help lp-app-st">🔗 Projekt „${esc(b.project)}“: Diese Aufgabe startet mit deinem Code aus „${t}“.</div>`;
    if (!done && a.base && a.base.from === base.from.id && codeKey(base.files) !== a.base.sig) return `<div class="help lp-app-st lp-app-warn">⚠ Du hast „${t}“ geändert, nachdem du hier angefangen hast. <button class="lp-btn alt" data-apptake="1">⤵ Code von dort übernehmen</button></div>`;
    return `<div class="help lp-app-st">🔗 Projekt „${esc(b.project)}“: aufgebaut auf deinem Code aus „${t}“.</div>`;
  }
  function examBlockHtml(b) {
    const NOCORR = 'autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"' + (EXAM_DONE() ? ' disabled' : '');
    const A = prog.ans || (prog.ans = {}), a = A[b.id];
    if (b.type === 'quiz') {
      let h = `<div class="lp-card lp-quiz lp-exam"><div class="hd"><b class="lp-ctitle">${b.qs.length > 1 ? `Quiz · ${b.qs.length} Fragen` : 'Quiz'}</b>${examState(b)}</div>${b.html ? `<div class="lp-mtext">${safeHtml(b.html, b.type === 'html' || !!doc?.skin)}</div>` : ''}`;
      qOrder(b).forEach((qi, pos) => { const q = b.qs[qi];
        for (const o of q.opts) o.k = o.k || keyOf();
        h += `<div class="qq">${b.qs.length > 1 ? `<span class="qn">${pos + 1}</span>` : ''}<div class="qt">${q.q}</div>`;
        // Schülerfassung ist schon gemischt (für alle gleich) – je Kind noch einmal; im Editor (Vorschau) wie im Lernpfad
        const order = doc.exam?.student ? mixA(q.opts.map((_, i) => i), b, '.' + qi) : shuffled(q.opts.map((_, i) => i), b.id + '.' + qi + MX(b));
        order.forEach(i => { const o = q.opts[i], on = a?.[qi] === o.k; h += `<button class="opt${on ? ' sel' : ''}" data-opt="${qi}.${i}" aria-pressed="${on}">${o.t}</button>`; });
        h += '</div>';
      });
      return wrap(b, h + '</div>');
    }
    if (b.type === 'gap') {
      const head = (b.heft ? `<div class="heft-title">${esc(b.title)}</div><div class="heft-sub">${esc(b.sub)}</div>` : `<b class="lp-ctitle">${b.title ? esc(plain(b.title)) : 'Lückentext'}</b>`) + (b.intro ? `<div class="lp-mtext">${b.intro}</div>` : '');
      let n = 0;
      if (b.bank) {
        const words = bankWords(b), used = Object.values(a || {}), seen = {};
        const html = gapBody(b, () => { const i = n++, v = a?.[i]; return `<span class="gapslot${v != null ? ' filled' : ''}" data-gslot="${i}" role="button" tabindex="0">${v != null ? txH(v) : ''}</span>`; });
        return wrap(b, `<div class="lp-card lp-gap lp-exam${heftCls(b)}">${head}<div>${html}</div><div class="bank"><span class="bl">Begriffe · ziehen oder erst Begriff, dann Lücke antippen · Lücke antippen zum Leeren</span>${words.map(w => { const k = seen[w] = (seen[w] || 0) + 1; return `<span class="gchip${used.filter(x => x === w).length >= k ? ' used' : ''}" data-gchip="${esc(w)}">${txH(w)}</span>`; }).join('')}</div>${examState(b)}</div>`);
      }
      const html = gapBody(b, () => { const i = n++; return `<input data-xgap="${i}" value="${esc(a?.[i] ?? '')}" ${NOCORR} aria-label="${b.lab ? 'Feld' : 'Lücke'} ${i + 1}">`; });
      return wrap(b, `<div class="lp-card lp-gap lp-exam${heftCls(b)}">${head}<div>${html}</div>${examState(b)}</div>`);
    }
    if (b.type === 'app') {
      const N = appN(b.app), run = a?.run, done = EXAM_DONE();
      const st = !a ? `Noch nicht begonnen.` : run ? `${run.error ? '⚠ Letzter Programmlauf mit Fehler abgebrochen' : '▶ Zuletzt ausgeführt'} um ${new Date(run.at).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr${run.sig && a.sig && run.sig !== a.sig ? ' · danach noch geändert' : ''}.` : `In Arbeit – noch nicht ausgeführt.`;
      const out = run && !run.error && String(run.output || '').trim() ? `<pre class="lp-app-out">${esc(String(run.output).trim().split('\n').slice(-6).join('\n'))}</pre>` : '';
      return wrap(b, `<div class="lp-card lp-task lp-exam lp-app"><div class="hd"><b class="lp-ctitle">${esc(plain(b.title)) || N + '-Aufgabe'}</b><span class="where">${appIc(b.app)} ${esc(N)}</span>${examState(b)}</div>${imgHtml(b.img, '', b.imgSize === 'gross' ? 'gross' : 'klein')}<div>${safeHtml(b.html, b.type === 'html' || !!doc?.skin)}</div>`
        + `<div><button class="lp-btn${a ? ' alt' : ''}" data-appopen="1">${appIc(b.app)} ${done ? `In ${esc(N)} ansehen` : a ? `In ${esc(N)} weiterarbeiten` : `In ${esc(N)} bearbeiten`}</button></div>`
        + appChainHint(b, a, done) + `<div class="help lp-app-st">${st}</div>${out}</div>`);
    }
    if (b.type === 'apptask') { // probe-App in der Prüfung: bildschirmfüllend öffnen, „Zurück zur Prüfung“
      const P = pappOf(b), done = EXAM_DONE();
      return wrap(b, `<div class="lp-card lp-task lp-exam lp-app"><div class="hd"><b class="lp-ctitle">${esc(plain(b.title)) || 'App-Aufgabe'}</b><span class="hd-tags"><span class="where">${appTag(P?.icon, P?.name)}</span>${examState(b)}</span></div>${b.imgSize === 'app' ? '' : imgHtml(b.img, '', b.imgSize === 'gross' ? 'gross' : 'klein')}<div>${safeHtml(b.html, b.type === 'html' || !!doc?.skin)}</div>`
        + (P ? `<div><button class="lp-btn${a ? ' alt' : ''}" data-pappopen="1">${esc(P.icon || '🧩')} ${done ? 'In der App ansehen' : a ? 'In der App weiterarbeiten' : 'In der App bearbeiten'}</button></div>` : '<div class="help">⚠ Die App zu dieser Aufgabe fehlt.</div>')
        + `<div class="help lp-app-st">${a ? '✎ ' + esc(a.summary?.text || 'in der App bearbeitet') + (a.at ? ` · ${new Date(a.at).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr` : '') : 'Noch nicht begonnen.'}</div></div>`);
    }
    if (b.type === 'mark') return wrap(b, markCard(b, true));
    if (b.type === 'sort') return wrap(b, sortCard(b, true));
    if (b.type === 'order') return wrap(b, orderCard(b, true));
    if (b.type === 'match') {
      const { L, R } = matchSides(b), placed = new Set(Object.values(a || {}));
      return wrap(b, `<div class="lp-card lp-match lp-exam"><b class="lp-ctitle">${txS(b.title)}</b>${b.html ? `<div class="lp-mtext">${safeHtml(b.html, b.type === 'html' || !!doc?.skin)}</div>` : ''}<div class="grid">`
        + R.map((r, i) => { const l = L[i], got = L.find(x => x.k === a?.[r.k]); return `<div class="chip${l && placed.has(l.k) ? ' used' : ''}" data-chip="${i}">${txS(l?.t ?? '')}</div><div class="slot${got ? ' filled' : ''}" data-slot="${i}"><span>${txS(r.t)}</span>${got ? `<span class="got">${txS(got.t)}</span>` : ''}</div>`; }).join('')
        + `</div><div class="lp-state" style="margin-top:6px" data-xstate>${answered(b) ? '✓ beantwortet' : 'Karte antippen, dann das Passende – oder ziehen. Feld antippen zum Leeren.'}</div></div>`);
    }
    // Aufgabe mit Ergebnis: kurze Antwort; ohne Ergebnis und Freitext: freie Antwort
    const short = b.type === 'task' && (b.answer || b.short), v = typeof a === 'string' ? a : '';
    const field = short ? `<span class="lp-answer">${b.ansForm === 'bruch' ? fracAns('data-xans', v, false, NOCORR) : `<input data-xans value="${esc(v)}" placeholder="${esc(b.answerPh || 'Ergebnis')}" ${NOCORR}>`}</span>`
      : b.type === 'essay' && b.hand ? handField(b, a)
      : `<textarea class="lp-essay-in" data-xans rows="${Math.max(2, +b.lines || 6)}" placeholder="Deine Antwort …" ${NOCORR}>${esc(v)}</textarea>`;
    return wrap(b, `<div class="lp-card lp-task lp-exam"><div class="hd"><b class="lp-ctitle">${esc(plain(b.title)) || (b.type === 'essay' ? (b.hand ? 'Handschriftliche Aufgabe' : 'Freitext') : 'Aufgabe')}</b>${examState(b)}</div>${imgHtml(b.img, '', b.imgSize === 'gross' ? 'gross' : 'klein')}<div>${safeHtml(b.html, b.type === 'html' || !!doc?.skin)}</div>${field}</div>`);
  }
  /** Handschrift: Foto der Lösung auf Papier (Kamera), daraus ein kleines Schwarz-Weiß-Bild; nach dem Abgeben nur ansehen */
  function handField(b, a, can = !EXAM_DONE()) {
    const img = a?.img && /^data:image\/(png|jpeg);base64,/.test(a.img) ? a.img : '';
    return `<div class="lp-hand">${img ? `<img class="lp-hand-img" src="${img}" alt="Foto deiner Lösung">` : `<div class="lp-hand-empty">${can ? (EXAMF() ? 'Schreibe deine Lösung auf Papier und fotografiere sie dann.' : 'Schreibe deine Lösung auf Papier oder in deine Notiz-App und fotografiere sie dann (oder mach ein Bildschirmfoto).') : 'Noch kein Foto.'}</div>`}`
      + (!can ? '' : `<label class="lp-btn lp-hand-btn">📷 ${EXAMF() ? (img ? 'Neu fotografieren' : 'Lösung fotografieren') : img ? 'Neues Foto wählen' : 'Foto oder Bildschirmfoto wählen'}<input type="file" accept="image/*"${EXAMF() ? ' capture="environment"' : ''} data-handin hidden></label>`) + '</div>'; // außerhalb von Prüfungen auch aus den Fotos (Bildschirmfoto der Notiz-App)
  }
  /** Freitext und Handschrift außerhalb von Prüfungen (Lernpfad, Challenge): ohne XP, die Lehrkraft sieht sich die Lösung an.
   *  Die Antwort liegt in prog.ans und geht mit dem Stand an die Plattform; Erwartungen und Musterlösung nur in der Lehrkraft-Ansicht (opts.teacher). */
  const LPESS = () => PLAYER && !opts.readonly && !opts.teacher; // Schüler kann antworten (Vorschau im Editor: ja, wird nicht gespeichert)
  function essayPlay(b) {
    const a = prog.ans?.[b.id] || null, can = !PLAYER || LPESS(), T = !!opts.teacher || (!PLAYER && solvedView); // Lehrkraft: Live-Ansicht oder „Gelöst“ im Editor
    const field = b.hand ? handField(b, a, can) : `<textarea class="lp-essay-in" data-lpess rows="${Math.max(2, +b.lines || 6)}" placeholder="${can ? 'Deine Antwort …' : ''}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"${can ? '' : ' disabled'}>${esc(a?.t || '')}</textarea>`;
    const note = `<div class="lp-essay-note">👩‍🏫 ${doc.form === 'challenge' ? 'Für diese Aufgabe gibt es keine XP – deine' : 'Deine'} Lehrkraft sieht sich deine Lösung an.</div>`;
    return `<div class="lp-card lp-task lp-essay"><div class="hd"><b class="lp-ctitle">${esc(plain(b.title)) || (b.hand ? 'Handschriftliche Aufgabe' : 'Freitext')}</b></div>${imgHtml(b.img, '', b.imgSize === 'gross' ? 'gross' : 'klein')}<div class="lp-mtext">${safeHtml(b.html, b.type === 'html' || !!doc?.skin)}</div>${field}${note}${T ? solBox(b) : ''}</div>`;
  }
  /** Foto verarbeiten und fragen, ob alles gut erkennbar ist; erst dann wird es die Antwort */
  async function handTake(id, file) {
    let mode = 'bw', res, rq = 0; // rq: Vierteldrehungen im Uhrzeigersinn
    const cr = { l: 0, t: 0, r: 1, b: 1 }; // Zuschnitt als Anteil der Bildbreite/-höhe
    const ROT = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${d < 0 ? ' style="transform:scaleX(-1)"' : ''}><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg>`;
    const ov = document.createElement('div'); ov.className = 'lp-hand-dlg'; ov.innerHTML = '<div class="box"><p class="wait">Foto wird aufbereitet …</p></div>'; lp.append(ov);
    const close = () => ov.remove();
    const place = () => { const c = $('.cbox', ov); if (c) Object.assign(c.style, { left: cr.l * 100 + '%', top: cr.t * 100 + '%', width: (cr.r - cr.l) * 100 + '%', height: (cr.b - cr.t) * 100 + '%' }); };
    const draw = async () => {
      try { const S = await import(modUrl('pfscan.js')); res = await S.scanPhoto(file, { mode }); if (rq) res = await S.rotScan(res, rq); }
      catch (e) { ov.querySelector('.box').innerHTML = `<p>${esc(e.message || 'Das Foto ließ sich nicht verarbeiten.')}</p><div class="btns"><button type="button" class="lp-btn" data-x="no">Schließen</button></div>`; return; }
      show();
    };
    const show = () => {
      ov.querySelector('.box').innerHTML = `<b>Schneide das Bild zu</b>
        <p class="help">Ziehe die blinkenden Griffe links, rechts, oben und unten, bis nur noch deine Lösung zu sehen ist – alles andere wird weggeschnitten.</p>
        <div class="rots"><button type="button" class="lp-btn alt" data-x="rl" title="Nach links drehen" aria-label="Foto nach links drehen">${ROT(-1)}<span>Links drehen</span></button><button type="button" class="lp-btn alt" data-x="rr" title="Nach rechts drehen" aria-label="Foto nach rechts drehen">${ROT(1)}<span>Rechts drehen</span></button></div>
        <div class="pic"><div class="crop"><img src="${res.img}" alt="Aufbereitetes Foto" draggable="false"><div class="cbox"><i data-h="l" aria-label="linker Rand"></i><i data-h="r" aria-label="rechter Rand"></i><i data-h="t" aria-label="oberer Rand"></i><i data-h="b" aria-label="unterer Rand"></i></div></div></div>
        <p class="help"><b>Ist dann alles gut erkennbar?</b> Prüfe, ob du jede Zeile lesen kannst. Sonst fotografiere noch einmal – gerade von oben, mit gutem Licht, ohne Schatten.</p>
        <div class="btns"><button type="button" class="lp-btn alt" data-x="mode">${mode === 'bw' ? 'Graustufen versuchen (blasse Schrift)' : 'Schwarz-Weiß versuchen'}</button><button type="button" class="lp-btn alt" data-x="no">Neu fotografieren</button><button type="button" class="lp-btn" data-x="ok">Ja, gut lesbar – verwenden</button></div>`;
      place();
    };
    // Griffe ziehen (Finger, Stift oder Maus); mindestens 10 % bleiben stehen
    ov.addEventListener('pointerdown', e => {
      const hd = e.target.closest('[data-h]'); if (!hd) return;
      e.preventDefault(); hd.classList.add('used'); hd.setPointerCapture?.(e.pointerId);
      const box = $('.crop img', ov).getBoundingClientRect(), k = hd.dataset.h;
      const mv = ev => {
        const fx = (ev.clientX - box.left) / box.width, fy = (ev.clientY - box.top) / box.height, cl = v => Math.max(0, Math.min(1, v));
        if (k === 'l') cr.l = Math.min(cl(fx), cr.r - 0.1); if (k === 'r') cr.r = Math.max(cl(fx), cr.l + 0.1);
        if (k === 't') cr.t = Math.min(cl(fy), cr.b - 0.1); if (k === 'b') cr.b = Math.max(cl(fy), cr.t + 0.1);
        place();
      };
      const up = () => { hd.removeEventListener('pointermove', mv); hd.removeEventListener('pointerup', up); hd.removeEventListener('pointercancel', up); };
      hd.addEventListener('pointermove', mv); hd.addEventListener('pointerup', up); hd.addEventListener('pointercancel', up);
    });
    ov.onclick = async e => {
      const x = e.target.closest('[data-x]')?.dataset.x; if (!x) return;
      if (x === 'mode') { mode = mode === 'bw' ? 'gray' : 'bw'; ov.querySelector('.box').innerHTML = '<p class="wait">Foto wird aufbereitet …</p>'; await draw(); return; }
      if ((x === 'rl' || x === 'rr') && res) { // drehen: Zuschnitt beginnt danach wieder beim ganzen Bild
        const d = x === 'rr' ? 1 : -1; rq = (rq + d + 4) % 4; ov.querySelectorAll('[data-x]').forEach(b => { b.disabled = true; });
        try { res = await (await import(modUrl('pfscan.js'))).rotScan(res, d); } catch (er) { }
        Object.assign(cr, { l: 0, t: 0, r: 1, b: 1 }); show(); return; }
      if (x === 'ok' && res && !EXAM_DONE()) {
        let out = res;
        try { out = await (await import(modUrl('pfscan.js'))).cropScan(res, cr); } catch (er) { /* dann ungeschnitten */ }
        close(); prog.ans[id] = { img: out.img, w: out.w, h: out.h, mode: out.mode, at: Date.now() }; render(); examChanged(id); return;
      }
      close();
      if (x === 'no') $(`.blk[data-id="${id}"] [data-handin]`, lp)?.click();
    };
    await draw();
  }
  /** nach jeder Antwort: speichern, der Plattform melden, Anzeige „beantwortet“ und Stationsleiste nachführen (ohne neu zu zeichnen) */
  function examChanged(id) {
    progSave();
    host.onAnswer?.(id, prog.ans[id], prog.ans);
    const r = findBlock(id), el = $(`.blk[data-id="${id}"] [data-xstate]`, lp);
    if (r && el) el.textContent = answered(r.b) ? '✓ beantwortet' : '';
    $$('#stops a[data-sid]', lp).forEach((a, i) => { const s = VS().find(x => x.id === a.dataset.sid); if (!s) return; const d = stationDone(s); if (d && !a.classList.contains('done')) a.classList.add('pop'); a.classList.toggle('done', d); a.classList.toggle('lock', stepLocked(s, i)); if (a.hasAttribute('data-stars')) a.dataset.stars = starsOf(s); ($('.sn', a) || a).textContent = d ? '✓' : (s.nr || i + 1); });
    const c = $('.lp-count', lp); if (c) c.textContent = `${SV().filter(stationDone).length} / ${SV().length}`;
    const pb = $('.lp-prog i', lp); if (pb) pb.style.width = (SV().length ? Math.round(100 * SV().filter(stationDone).length / SV().length) : 0) + '%';
    const f = $('#examFootCount', lp); if (f) f.textContent = examCount();
  }
  const examTasks = () => SV().flatMap(s => s.blocks.filter(isCheck));
  const examCount = () => { const t = examTasks(); return `${t.filter(answered).length} von ${t.length} Aufgaben beantwortet`; };
  function examFootHtml() {
    const max = examTasks().reduce((s, b) => s + ptsOf(b), 0);
    if (E()) return `<div class="lp-cert lp-examfoot" id="st-cert"><div class="seal">✓</div><div><b>Abgabe</b><br>Schüler sehen keine Rückmeldung. Sie können jederzeit ein Protokoll ihrer Antworten als PDF erstellen und geben am Ende ab. Insgesamt <b>${max} Punkte</b>.<br><button class="lp-btn alt" data-act="examprot">📄 Protokoll – Muster</button></div></div>`;
    const done = !!doc.exam?.submitted;
    return `<div class="lp-cert lp-examfoot" id="st-cert"><div class="seal">${done ? '✓' : FLAG_SVG}</div><div><b>${done ? 'Abgegeben' : 'Abgabe'}</b><br><span id="examFootCount">${examCount()}</span> · ${max} Punkte insgesamt<br>`
      + (done ? '' : `<button class="lp-btn" data-act="examsubmit">Abgeben</button>`) + `<button class="lp-btn alt" data-act="examprot">📄 Protokoll (PDF)</button></div></div>`;
  }
  /** Abgeben am Ziel (Lernpfad/Challenge eingebettet, z. B. probe-Unterricht: host.lpSubmit) – bewusst, nie automatisch */
  function lpSubmitHtml(anchor) { const done = !!host.lpSubmitted?.();
    return `<div class="lp-cert lp-submit"${anchor ? ' id="st-cert"' : ''}><div class="seal">${done ? '✓' : '📤'}</div><div><b>${done ? 'Abgegeben' : 'Fertig?'}</b><br>${done ? 'Deine Lehrkraft sieht, dass du fertig bist. Weiterarbeiten kannst du trotzdem.'
      : `Wenn du fertig bist, gib ${doc.form === 'challenge' ? 'die Challenge' : 'den Lernpfad'} ab – dann sieht deine Lehrkraft, dass du fertig bist.<br><button class="lp-btn" data-act="lpsubmit">✓ ${doc.form === 'challenge' ? 'Challenge' : 'Lernpfad'} abgeben</button>`}</div></div>`; }
  function certHtml() {
    const c = doc.cert, can = certReady();
    if (!c.on) return `<div class="lp-cert" style="opacity:.5"><div class="seal">★</div><div><b>Zertifikat ist aus</b><br><button class="lp-btn alt" data-act="certcfg">⚙ Zertifikat einstellen</button></div></div>`;
    return `<div class="lp-cert" id="st-cert"><div class="seal">★</div><div><b>${c.need === 'immer' ? 'Nachweis' : doc.form === 'challenge' ? 'Challenge geschafft?' : 'Zertifikat'}</b><br>${E() ? `Am Ende: Name eingeben, PDF mit Bearbeitungszeit und Erfolgsübersicht.<br><button class="lp-btn alt" data-act="certcfg">⚙ Zertifikat einstellen</button><button class="lp-btn alt" data-act="certprev">Muster ansehen</button>`
      : (c.need === 'immer' ? `Erstelle deinen Nachweis mit dem aktuellen Stand – jederzeit, auch wenn noch nicht alles gelöst ist.<br><button class="lp-btn" data-act="certprev">★ Nachweis (PDF) erstellen</button>` : can ? `Alles geschafft – erstelle dein Zertifikat.<br><button class="lp-btn" data-act="certprev">★ Zertifikat (PDF) erstellen</button>` : `Wird frei, wenn ${c.need === 'alle' ? 'alle Aufgaben gelöst sind' : c.need === 'pct' ? `mindestens ${c.pct} % gelöst sind` : '…'}.<br><button class="lp-btn" disabled>★ Zertifikat (PDF) erstellen</button>`)}</div></div>`;
  }
  /** feste Zufallsreihenfolge zum Schlüssel (FNV-1a + mulberry32: ähnliche Schlüssel wie „#kind1“/„#kind2“ ergeben ganz verschiedene Reihenfolgen) */
  function shuffled(arr, seed) {
    let h = 2166136261; for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
    const rnd = () => { h = (h + 0x6D2B79F5) >>> 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a;
  }
  const checksOf = s => { const c = s.blocks.filter(isCheck).map(b => b.id); if (s.check) c.push('st:' + s.id); return c; };
  const LPSUB = () => PLAYER && !E() && !EXAMF() && !SURVEYF() && typeof host.lpSubmit === 'function' && !opts.readonly;
  const stationDone = s => { if (EXAM()) { const c = s.blocks.filter(isCheck); return c.length ? c.every(answered) : !!prog.visited[s.id]; } const c = checksOf(s); return c.length ? c.every(id => prog.solved[id]) : !!prog.visited[s.id] && mode === 'preview'; };
  const allChecks = () => SV().flatMap(checksOf);
  function certReady() { const all = allChecks(), n = all.filter(id => prog.solved[id]).length; if (doc.cert.need === 'immer') return true; if (doc.cert.need === 'pct') return n >= Math.ceil(all.length * doc.cert.pct / 100); return n === all.length; }
  const xpBlocks = () => SV().flatMap(s => s.blocks.filter(isCheck));
  const xpMax = () => xpBlocks().reduce((a, b) => a + (+b.xp || 0), 0);
  /* XP in Challenges: je falschem Versuch −15 %, −15 %, −20 % (danach nichts mehr), je geöffnetem Tipp −5 %; wer sich mit der Aufgabe beschäftigt und sie löst, bekommt mindestens 50 %. Ungelöst: 0 */
  const XP_TRY = [0, .15, .3, .5];
  const tipsOf = id => Object.keys(prog.tips || {}).filter(k => k.startsWith(id + ':')).length;
  const xpFactor = id => Math.max(.5, 1 - XP_TRY[Math.min(3, +prog.tries?.[id] || 0)] - .05 * tipsOf(id));
  const xpOf = b => Math.round((+b.xp || 0) * xpFactor(b.id));
  const xpNow = () => xpBlocks().filter(b => prog.solved[b.id]).reduce((a, b) => a + xpOf(b), 0);
  /** falscher Versuch (nur solange die Aufgabe nicht gelöst ist) */
  const miss = id => { if (!prog.solved[id] && !E()) prog.tries[id] = (prog.tries[id] || 0) + 1; };
  const markSel = () => { $$('.blk', lp).forEach(e => e.classList.toggle('sel', e.dataset.id === selId)); aiPick(); olMark?.(); };
  /** Formel-Begriffe ($\Delta s$, $3x^{2}$) für den Vergleich mit Getipptem flach machen: „Δs“, „3x^2“ (wie texFlat in pfsplit.js) */
  const TEXF = { Delta: 'Δ', delta: 'δ', alpha: 'α', beta: 'β', gamma: 'γ', lambda: 'λ', mu: 'μ', pi: 'π', rho: 'ρ', sigma: 'σ', omega: 'ω', Omega: 'Ω', varphi: 'φ', phi: 'φ', theta: 'θ', eta: 'η', cdot: '·', times: '×', pm: '±', infty: '∞', le: '≤', leq: '≤', ge: '≥', geq: '≥', to: '→', sqrt: '√' };
  const texFlat = s => { s = String(s ?? '').replace(/[\u2212\u2010\u2011\u2012\u2013\u2014\uFE63\uFF0D]/g, '-'); return s.includes('$') ? s.replace(/\$/g, '').replace(/\\(left|right|displaystyle|,|;|:|!| )/g, '').replace(/\\([a-zA-Z]+)/g, (m, c) => TEXF[c] ?? c).replace(/[{}]/g, '') : s; };
  const normAns = s => texFlat(s).trim().toLowerCase().replace(/\s+/g, '').replace(',', '.');
  /** Antwort prüfen: Text ohne Groß/Klein und Leerzeichen, Zahlen auch mit Komma und kleinen Rundungsunterschieden */
  /** Antwortfeld als Bruch (Aufgabe mit „Eingabe: Bruch“): Zähler, Bruchstrich, Nenner; der Wert steht wie gewohnt als „z/n“ im versteckten Feld */
  function fracAns(attr, v, dis, extra = '') { const s = String(v || ''), i = s.indexOf('/'), z = i < 0 ? s : s.slice(0, i), n = i < 0 ? '' : s.slice(i + 1);
    return `<span class="lp-frac" data-fracans><input data-fz value="${esc(z)}" aria-label="Zähler" autocomplete="off" autocapitalize="off" spellcheck="false" ${extra}${dis ? ' disabled' : ''}><i aria-hidden="true"></i><input data-fd value="${esc(n)}" aria-label="Nenner" autocomplete="off" autocapitalize="off" spellcheck="false" ${extra}${dis ? ' disabled' : ''}><input type="hidden" ${attr} value="${esc(s)}"></span>`; }
  /** Zahl mit angehängter Einheit („27 m/s“, „4,5 kg“): nur die Zahl – in Lernpfaden und Challenges, nicht in Prüfungen */
  const unitNum = x => { const m = /^\s*([-+]?[\d\s.,]*\d)\s*([^\d\s].*)$/.exec(String(x)); return m && /[a-zA-ZäöüÄÖÜµμΩ°]/.test(m[2]) && !/\d/.test(m[2].replace(/[²³]/g, '')) ? m[1] : null; };
  function isAnswer(expected, v) {
    if (!EXAMF()) { const u = unitNum(v); if (u != null && isAnswer(expected, u)) return true; }
    const num = x => { const t = String(x).trim().replace(/\s|€|%/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'); return /^[-+]?\d*\.?\d+$/.test(t) ? parseFloat(t) : NaN; };
    return String(expected || '').split('|').some(e => { e = texFlat(e); v = texFlat(v); const a = num(e), b = num(v); if (!isNaN(a) && !isNaN(b)) return Math.abs(a - b) <= Math.max(1e-9, Math.abs(a) * 1e-9, 0.005); return normAns(e) === normAns(v); });
  }
  /** Lücke i richtig? got = alle Eingaben des Lückentexts: bei „[[a]] = [[b]]“ zählt auch die vertauschte Reihenfolge (wie gapSwaps in pfsplit.js) */
  function isGapOk(b, i, v, got) {
    if (b.free) return v != null && String(v).trim() !== ''; // Hypothese: jede Wahl zählt
    const G = [...(b.html || '').matchAll(/\[\[(.+?)\]\]/g)], one = (k, x) => x != null && !!G[k] && G[k][1].split('|').some(y => normAns(y) === normAns(x));
    if (one(i, v) || !got) return one(i, v);
    const s = String(b.html || '').replace(/&nbsp;|\u00a0/g, ' '), m = [...s.matchAll(/\[\[(.+?)\]\]/g)];
    const startOk = t => { t = t.replace(/\s+$/, ''); return !t || /(<(?!\/?su[bp]\b)[^>]*>|[:;,|⇒⇔→])$/.test(t); };
    const endOk = t => { t = t.replace(/^\s+/, ''); return !t || /^(<(?!su[bp]\b)|[,;.|⇒⇔→])/.test(t); };
    for (let k = 0; k + 1 < m.length; k++) {
      const a = m[k], c = m[k + 1];
      if (!(/^\s*=\s*$/.test(s.slice(a.index + a[0].length, c.index)) && startOk(s.slice(0, a.index)) && endOk(s.slice(c.index + c[0].length)))) continue;
      if (k === i || k + 1 === i) { const j = k === i ? k + 1 : k; return one(i, got[j]) && one(j, got[i]); }
      k++;
    }
    return false;
  }

  /* Vorschau einer Befragung: Antworten im Speicher halten (gehen erst an probe) */
  lp.addEventListener('change', ev => {
    const gp = ev.target.closest?.('[data-gap]'); // Lücke verlassen und falsch: ein Versuch
    if (gp && !E() && !EXAM() && gp.value.trim() !== '') { const id = gp.closest('.blk')?.dataset.id, r = id && findBlock(id); if (r && !prog.solved[id]) { const vals = $$('[data-gap]', gp.closest('.blk')).map(e => e.value); if (!isGapOk(r.b, +gp.dataset.n, gp.value, vals)) { miss(id); xpRefresh(id); } } return; }
    const hi = ev.target.closest?.('[data-handin]');
    if (hi) { document.documentElement.removeAttribute('data-pf-camera'); const f = hi.files?.[0]; hi.value = ''; if (f && (EXAM() ? !EXAM_DONE() : !E() && (!PLAYER || LPESS()))) handTake(hi.closest('.blk').dataset.id, f); return; }
    const x = ev.target.closest?.('[data-svy]'); if (!x || E()) return; const r = findBlock(x.dataset.svy); if (!r) return; const b = r.b;
    if (b.type === 'choice') { const all = [...lp.querySelectorAll(`[data-svy="${b.id}"]:checked`)].map(i => +i.value); svy[b.id] = b.multi ? all : all[0]; }
    else if (b.type === 'matrix') { svy[b.id] = { ...(svy[b.id] || {}), [+x.dataset.row]: +x.value }; }
    else if (b.type === 'scale') svy[b.id] = +x.value; else svy[b.id] = x.value;
    svyChanged(b.id);
  });
  let essT = 0; // Freitext außerhalb von Prüfungen: Antwort merken, gebündelt speichern
  lp.addEventListener('input', ev => { const t = ev.target.closest?.('textarea[data-lpess]'); if (!t || E() || EXAM() || (PLAYER && !LPESS())) return; const id = t.closest('.blk')?.dataset.id; if (!id) return;
    (prog.ans || (prog.ans = {}))[id] = { t: t.value.slice(0, 20000), at: Date.now() }; clearTimeout(essT); essT = setTimeout(progSave, 800); });
  lp.addEventListener('input', ev => { const x = ev.target.closest?.('textarea[data-svy], input.sv-line[data-svy]'); if (x && !E()) { svy[x.dataset.svy] = x.value; svyChanged(x.dataset.svy); } });
  const svyBlocks = () => SV().flatMap(s => s.blocks.filter(b => !b.hide && def(b)?.survey));
  const svyDone = b => { const v = svy[b.id]; return v != null && v !== '' && !(Array.isArray(v) && !v.length) && !(typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length); };
  const svyCount = () => { const B = svyBlocks(); return `${B.filter(svyDone).length} von ${B.length} Fragen beantwortet`; };
  function svyChanged(id) { host.onAnswer?.(id, svy[id], clone(svy)); const f = $('#svFootCount', lp); if (f) f.textContent = svyCount(); }
  /** Ende einer Befragung: im Editor ein Hinweis, eingebettet (probe) der Knopf „Abschicken“ */
  function surveyFootHtml() {
    if (E()) return `<div class="lp-cert lp-examfoot" id="st-cert"><div class="seal">✓</div><div><b>Abschicken</b><br>Am Ende schicken die Teilnehmenden ihre Antworten ab – in probe verschlüsselt, nur du kannst sie lesen. Niemand muss alle Fragen beantworten.</div></div>`;
    if (!host.submit) return '';
    return `<div class="lp-cert lp-examfoot" id="st-cert"><div class="seal">📨</div><div><b>Fertig?</b><br><span id="svFootCount">${svyCount()}</span>${host.submitNote ? `<br><span class="help">${esc(host.submitNote)}</span>` : ''}<br><button class="lp-btn" data-act="svsubmit">Abschicken</button></div></div>`;
  }
  async function surveySubmit() {
    if (!host.submit) return;
    const n = svyBlocks().filter(svyDone).length;
    if (!n && !confirm('Du hast noch nichts ausgefüllt. Trotzdem abschicken?')) return;
    const b = $('[data-act="svsubmit"]', lp); if (b) { b.disabled = true; b.textContent = 'wird verschlüsselt …'; }
    try { await host.submit({ answers: clone(svy) }); } finally { if (b && b.isConnected) { b.disabled = false; b.textContent = 'Abschicken'; } }
  }
  /* ---------- Eingaben im Bearbeiten-Modus ---------- */
  function setPath(obj, path, val) { const ks = path.split('.'); let o = obj; while (ks.length > 1) { const k = ks.shift(); if (o[k] == null) o[k] = {}; o = o[k]; } o[ks[0]] = val; }
  lp.addEventListener('input', ev => {
    if (ev.target.matches?.('[data-pts]') && E()) { const r = findBlock(ev.target.closest('.blk').dataset.id); if (r) { r.b.pts = Math.max(0, +ev.target.value || 0); softCommit(); } return; }
    const el = ev.target.closest('[data-f]'); if (!el || !E()) return;
    const f = el.dataset.f, val = el.dataset.rich ? clean(el.innerHTML) : el.textContent.replace(/\s+/g, ' ').trim();
    if (f === 'code') { const r = findBlock(el.closest('.blk').dataset.id); r.b.code = el.innerText.replace(/\n$/, ''); softCommit(); return; }
    if (f.startsWith('$skin.src.')) { doc.skin.src[f.slice(10)] = el.innerText.replace(/\n$/, ''); softCommit(); return; }
    if (f === '$goalsList') { doc.goals = $$('li', el).map(li => clean(li.innerHTML)).filter(g => plain(g).trim()); softCommit(); return; }
    if (f.startsWith('$st.')) { const s = doc.stations.find(x => x.id === el.closest('.lp-station').dataset.sid); s[f.slice(4)] = val; softCommit(); refreshTrail(); return; }
    if (f.startsWith('$')) { setPath(doc, f.slice(1), val); softCommit(); return; }
    const r = findBlock(el.closest('.blk').dataset.id); if (!r) return;
    setPath(r.b, f, val); softCommit();
  });
  lp.addEventListener('paste', ev => {
    const el = ev.target.closest('[data-f]'); if (!el) return;
    ev.preventDefault(); const t = (ev.clipboardData || window.clipboardData).getData('text/plain');
    document.execCommand('insertText', false, t);
  });
  lp.addEventListener('focusout', ev => { if (ev.target.closest('[data-f]')) commit();
    const t = ev.target.closest?.('[data-f][data-tex]'); if (t) { t.dataset.raw = t.textContent.replace(/\s+/g, ' ').trim(); t.innerHTML = txH(t.dataset.raw); } }); // wieder als Formel
  /* Bild beschriften im Editor: aufs Bild tippen = Feld, Feld/Punkt ziehen, Begriff tippen, Linie an/aus, löschen */
  const labPct = (ev, box) => { const r = box.getBoundingClientRect(); const c = v => Math.max(0, Math.min(100, Math.round(v * 10) / 10)); return [c((ev.clientX - r.left) / r.width * 100), c((ev.clientY - r.top) / r.height * 100)]; };
  lp.addEventListener('input', ev => { const t = ev.target.closest?.('[data-labans]'); if (!t || !E()) return; const r = findBlock(t.closest('.blk')?.dataset.id); if (!r?.b.lab) return; const A = labAns(r.b); A[+t.dataset.labans] = t.value; labSet(r.b, A); softCommit(); });
  lp.addEventListener('click', ev => { if (!E()) return; const t = ev.target.closest?.('[data-labline], [data-labdel]'); if (!t) return; const r = findBlock(t.closest('.blk')?.dataset.id); if (!r?.b.lab) return; ev.preventDefault(); ev.stopPropagation();
    const b = r.b, Z = b.lab.z;
    if (t.dataset.labdel != null) { const i = +t.dataset.labdel, A = labAns(b); A.splice(i, 1); Z.splice(i, 1); if (b.tp) { b.tp.splice(i, 1); if (!b.tp.some(v => v != null)) delete b.tp; } labSet(b, A); if (!A.length) b.html = ''; }
    else { const z = Z[+t.dataset.labline]; if (z.px != null) { delete z.px; delete z.py; } else { z.px = z.x; z.py = Math.min(100, z.y + (z.y > 70 ? -15 : 15)); } }
    commit(); render(); }, true);
  lp.addEventListener('pointerdown', ev => { if (!E() || ev.button > 0) return; const box = ev.target.closest?.('.lab-ed'); if (!box || ev.target.closest('input, button')) return;
    const r = findBlock(box.closest('.blk')?.dataset.id); if (!r?.b.lab) return; const b = r.b, zEl = ev.target.closest('[data-labz]'), pEl = ev.target.closest('[data-labp]');
    ev.preventDefault(); ev.stopPropagation();
    if (!zEl && !pEl) { const [x, y] = labPct(ev, box), A = labAns(b); A.push('Begriff ' + (A.length + 1)); b.lab.z.push({ x, y }); if (b.tp) b.tp.push(null); labSet(b, A); commit(); render();
      setTimeout(() => { const inp = $$(`.blk[data-id="${b.id}"] [data-labans]`, lp).pop(); inp?.focus(); inp?.select(); }, 30); return; }
    const el = zEl || pEl, i = +(zEl ? zEl.dataset.labz : pEl.dataset.labp), z = b.lab.z[i], line = $(`line[data-li="${i}"]`, box); let moved = false;
    try { el.setPointerCapture(ev.pointerId); } catch (e) { }
    const mv = e => { const [x, y] = labPct(e, box); moved = true; el.style.left = x + '%'; el.style.top = y + '%'; if (zEl) { z.x = x; z.y = y; line?.setAttribute('x1', x); line?.setAttribute('y1', y); } else { z.px = x; z.py = y; line?.setAttribute('x2', x); line?.setAttribute('y2', y); } };
    const up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); if (moved) { commit(); render(); } };
    el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); }, true);
  lp.addEventListener('focusin', ev => { const t = ev.target.closest?.('[data-f][data-tex]'); if (!t || !t.querySelector('.pf-tex')) return; // zum Bearbeiten: Text mit $…$
    t.textContent = t.dataset.raw || ''; const r = document.createRange(); r.selectNodeContents(t); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); });
  const refreshTrail = () => $$('#stops a[data-sid]', lp).forEach(a => { const s = doc.stations.find(x => x.id === a.dataset.sid); if (!s) return; a.title = plain(s.title); const t = $('.stt', a); if (t) t.textContent = plain(s.title) || 'Station ' + stNr(s); });

  /* ---------- Klicks ---------- */
  // iPad: Liegt eine App (iframe) neben dem Lernpfad (auch ausgeblendet), verschluckt Safari oft den ersten Tipp im Lernpfad – der Knopf reagiert erst beim zweiten.
  // Dann lösen Knöpfe schon beim Loslassen des Fingers aus (gleicher Knopf, kaum bewegt), ein nachfolgender echter click zählt nicht doppelt.
  const TAP_SEL = 'button, [data-run], [data-appopen], [data-pappopen]'; let tapDown = null, tapSkip = null;
  // Auch eine gerade ausgeblendete App zählt (Station ohne App, App-Fenster zu): ihr Rahmen kann den Fokus behalten – dann schluckt Safari den Tipp ebenso
  const sideFrame = () => document.activeElement?.tagName === 'IFRAME' || [...document.querySelectorAll('iframe')].some(f => !lp.contains(f)); // eine App liegt (oder lag) neben dem Lernpfad
  lp.addEventListener('pointerdown', ev => { tapSkip = null; const el = ev.pointerType === 'mouse' || !ev.isPrimary ? null : ev.target.closest?.(TAP_SEL);
    tapDown = el && !el.disabled && sideFrame() ? { el, x: ev.clientX, y: ev.clientY, t: Date.now() } : null; }, { passive: true, capture: true });
  lp.addEventListener('pointerup', ev => { const d = tapDown; tapDown = null;
    if (!d || Date.now() - d.t > 700 || Math.hypot(ev.clientX - d.x, ev.clientY - d.y) > 12 || ev.target.closest?.(TAP_SEL) !== d.el || !d.el.isConnected) return;
    tapSkip = { el: d.el, at: Date.now() }; try { document.activeElement?.blur?.(); } catch (e) { } d.el.click(); });
  lp.addEventListener('pointercancel', () => { tapDown = null; });
  lp.addEventListener('click', ev => { const k = tapSkip; if (!k || !ev.isTrusted) return; tapSkip = null; // der echte click zum selben Tipp (falls Safari ihn doch schickt): nicht doppelt
    if (Date.now() - k.at < 800 && ev.target.closest?.(TAP_SEL) === k.el) { ev.stopImmediatePropagation(); ev.preventDefault(); } }, true);
  lp.addEventListener('click', ev => {
    const t = ev.target;
    if (E() && doc.skin && t.closest('a[href], label') && !t.closest('[data-f], .ed-tools')) ev.preventDefault(); // Links und Haken der Vorlage nicht auslösen
    if (E() && t.closest('.lp-logo, .lp-hero.has-bg') && !t.closest('[data-f]')) { openDesign(); return; }
    const skst = t.closest('[data-skst]'); if (skst) { goStation(skst.dataset.skst, true); return; }
    const fzb = t.closest('[data-fz]'); if (fzb) { fz = Math.min(1.5, Math.max(.8, +(fz + (fzb.dataset.fz === '+' ? .1 : -.1)).toFixed(2))); lp.style.setProperty('--fz', fz); return; }
    const pgb = t.closest('[data-pg]'); if (pgb && !E()) { const PG = pagesNow(); if (PG) { pageNo = Math.min(PG.length - 1, Math.max(0, (pageNo || 0) + +pgb.dataset.pg)); curSid = PG[pageNo][0].s.id; if (mode === 'preview') prog.visited[curSid] = 1; render(); scroller.scrollTop = 0; } return; }
    const stop = t.closest('#stops a'); if (stop) { if (stop.dataset.sid === 'cert') { const PG = pagesNow(); if (PG && pageNo !== PG.length - 1) { pageNo = PG.length - 1; curSid = PG[pageNo][0].s.id; render(); } $('#st-cert')?.scrollIntoView({ behavior: 'smooth' }); return; } goStation(stop.dataset.sid, true); return; }
    const sd = t.closest('[data-sdone]'); if (sd && !E()) { prog.solved['st:' + sd.dataset.sdone] = sd.checked; render(); return; }
    const act = t.closest('[data-act]');
    if (act) {
      const a = act.dataset.act;
      if (a === 'addStation') { const s = { id: uid(), title: '', sub: '', check: !!doc.skin, blocks: [{ id: uid(), type: 'text', html: '' }] }; doc.stations.push(s); curSid = s.id; commit(); render(); goStation(s.id, true); setTimeout(() => $(`#st-${s.id} h2[data-f]`)?.focus(), 350); return; }
      if (a === 'certcfg') { openForm('cert'); return; }
      if (a === 'certprev') { certPreview(); return; }
      if (a === 'rwheft') { rwHeft(); return; }
      if (a === 'lpsubmit') { host.lpSubmit?.(); return; }
      if (a === 'examprot') { examProtocol(); return; }
      if (a === 'examsubmit') { examSubmit(); return; }
      if (a === 'svsubmit') { surveySubmit(); return; }
    }
    const sact = t.closest('[data-sact]');
    if (sact) {
      const sid = sact.closest('.lp-station').dataset.sid, i = doc.stations.findIndex(s => s.id === sid), a = sact.dataset.sact;
      if (a === 'cfg') { openForm('st:' + sid); return; }
      if (a === 'del') { if (doc.stations.length < 2) { toast('Die letzte Station bleibt.'); return; } if (!confirm('Station „' + (doc.stations[i].title || 'ohne Titel') + '“ mit allen Bausteinen löschen?')) return; doc.stations.splice(i, 1); }
      else { const j = a === 'up' ? i - 1 : i + 1; if (j < 0 || j >= doc.stations.length) return; [doc.stations[i], doc.stations[j]] = [doc.stations[j], doc.stations[i]]; }
      commit(); render(); if (a !== 'del') goStation(sid, false); return;
    }
    const pl = t.closest('.ed-plus button'); if (pl) { const p = pl.parentElement; openPalette(pl, { sid: p.dataset.sid, at: +p.dataset.at }); return; }
    const bact = t.closest('[data-bact]');
    if (bact && E()) { blockAction(bact.closest('.blk').dataset.id, bact.dataset.bact); return; }
    const qok = t.closest('[data-qok]');
    if (qok && E()) { const r = findBlock(qok.closest('.blk').dataset.id); const [qi, i] = qok.dataset.qok.split('.').map(Number); r.b.qs[qi].opts.forEach((o, k) => o.ok = k === i); commit(); render(); return; }
    const run = t.closest('[data-run]');
    if (run) { runAction(run.closest('.blk').dataset.id, run.dataset.run); return; }
    const aop = t.closest('[data-appopen]'); if (aop) { openAppTask(aop.closest('.blk').dataset.id); return; }
    const pop = t.closest('[data-pappopen]'); if (pop) { openPappExam(pop.closest('.blk').dataset.id); return; }
    const tpo = t.closest('[data-tpopen]'); if (tpo && E()) { openTp(tpo.closest('.blk').dataset.id); return; }
    const atk = t.closest('[data-apptake]'); if (atk) { appTakeBase(atk.closest('.blk').dataset.id); return; }
    if (E()) { const blk = t.closest('.blk'); selId = blk ? blk.dataset.id : null; markSel(); if (blk) curSid = blk.closest('.lp-station')?.dataset.sid || curSid; if (panelOpen && blk && panelWhat !== selId) { panelWhat = selId; drawPanel(); } return; }
    const opt = t.closest('[data-opt]');
    if (EXAM_DONE() && t.closest('.lp-exam')) return;
    if (opt && EXAM()) { const id = opt.closest('.blk').dataset.id, r = findBlock(id), [qi, i] = opt.dataset.opt.split('.').map(Number), k = r.b.qs[qi].opts[i].k, a = ansOf(id); if (a[qi] === k) delete a[qi]; else a[qi] = k; render(); examChanged(id); return; }
    if (opt) { const id = opt.closest('.blk').dataset.id, r = findBlock(id), [qi, i] = opt.dataset.opt.split('.').map(Number); const st = prog.quiz[id] || (prog.quiz[id] = {}); if (!r.b.qs[qi].opts[i]?.ok && st[qi] !== i) miss(id); st[qi] = i; if (r.b.qs.every((q, k) => q.opts[st[k]]?.ok)) solve(id); else render(); return; }
    const xv = t.closest('[data-xvar]'); if (xv) { expSelect(xv.closest('.blk').dataset.id, xv.dataset.xvar); return; }
    if (Date.now() - dragEnd < 400 && t.closest('[data-chip], [data-gchip], [data-schip], [data-sput], [data-ochip], [data-oput]')) return;
    const mw = t.closest('[data-mw]');
    if (mw) { const id = mw.closest('.blk').dataset.id, k = mw.dataset.mw, st = EXAM() ? ansOf(id) : (prog.quiz[id] = prog.quiz[id] || {}); if (st[k]) delete st[k]; else st[k] = 1; if (EXAM()) { render(); examChanged(id); } else { delete prog.quiz[id + ':chk']; render(); } return; }
    const sput = t.closest('[data-sput]');
    if (sput) { const blk = sput.closest('.blk'), pick = $('[data-schip].picked', blk); if (pick) placeSort(blk.dataset.id, pick.dataset.schip, +sput.closest('[data-scol]').dataset.scol); else placeSort(blk.dataset.id, sput.dataset.sput, null); return; } // mit gewähltem Begriff: in diese Gruppe, sonst zurücklegen
    const scol = t.closest('[data-scol]'); if (scol) { const pick = $('[data-schip].picked', scol.closest('.blk')); if (pick) placeSort(scol.closest('.blk').dataset.id, pick.dataset.schip, +scol.dataset.scol); return; }
    const och = t.closest('[data-ochip]'); if (och) { placeOrder(och.closest('.blk').dataset.id, och.dataset.ochip, 'end'); return; }
    const oput = t.closest('[data-oput]'); if (oput) { placeOrder(oput.closest('.blk').dataset.id, oput.dataset.oput, null); return; }
    const chip = t.closest('[data-chip], [data-gchip], [data-schip]');
    if (chip && !chip.classList.contains('used')) { $$('.picked', lp).forEach(c => c !== chip && c.classList.remove('picked')); chip.classList.toggle('picked'); return; }
    const slot = t.closest('[data-slot]');
    if (slot && EXAM() && !$('.chip.picked', slot.closest('.blk'))) { const id = slot.closest('.blk').dataset.id, r = findBlock(id), k = matchSides(r.b).R[+slot.dataset.slot]?.k, a = ansOf(id); if (k && a[k] != null) { delete a[k]; render(); examChanged(id); } return; }
    if (slot) { const pick = $('.chip.picked', slot.closest('.blk')), id = slot.closest('.blk').dataset.id; if (pick) placeChip(id, +pick.dataset.chip, +slot.dataset.slot); else if (slot.classList.contains('no')) { delete prog.quiz[id]?.[+slot.dataset.slot]; render(); } return; }
    const gs = t.closest('[data-gslot]');
    if (gs) { const id = gs.closest('.blk').dataset.id, pick = $('.gchip.picked', gs.closest('.blk')); placeGap(id, slotK(gs.dataset.gslot), pick ? pick.dataset.gchip : null); }
  });
  lp.addEventListener('toggle', ev => {
    if (E()) return;
    const d = ev.target; if (!d.matches || !d.matches('details') || !d.open) return;
    const id = d.closest('.blk')?.dataset.id; if (!id) return;
    if (d.dataset.tip != null) {
      if (d.dataset.lock && !solvedView) { d.open = false; return; } // gesperrt (z. B. per Tastatur geöffnet)
      const k = id + ':' + d.dataset.tip; if (prog.tips[k] == null) prog.tips[k] = Date.now(); // erste Öffnung zählt
      xpRefresh(id);
      tipGate(); if (PLAYER) progSave(); else prevSave();
    }
    if (d.dataset.sol) prog.sol[id] = 1;
  }, true);
  lp.addEventListener('click', ev => { // gesperrten Tipp nicht öffnen, sondern kurz auf die Wartezeit hinweisen
    const sm = ev.target.closest?.('summary'), d = sm?.parentElement;
    if (!d || E() || !d.matches('details[data-lock]') || d.open) return;
    ev.preventDefault(); const w = $('.pf-tipwait', d); if (w) { w.classList.remove('nudge'); void w.offsetWidth; w.classList.add('nudge'); }
  }, true);
  lp.addEventListener('click', ev => { if (ev.target.closest?.('.lp-hand-btn')) document.documentElement.setAttribute('data-pf-camera', String(Date.now())); }, true); // Kamera öffnet sich: kein Fokuswechsel
  lp.addEventListener('keydown', ev => { if (ev.key !== 'Enter') return;
    if (ev.target.matches?.('[data-fz]')) { ev.preventDefault(); ev.target.parentElement.querySelector('[data-fd]')?.focus(); return; } // Bruch: vom Zähler in den Nenner
    if (ev.target.matches?.('[data-ans]') || (ev.target.matches?.('[data-fd]') && ev.target.parentElement.querySelector('[data-ans]'))) { ev.preventDefault(); runAction(ev.target.closest('.blk').dataset.id, 'answer'); } });
  // Bruch-Antwort: Zähler und Nenner landen als „z/n“ im versteckten Feld – alles Weitere (Prüfen, Prüfung speichern) liest wie gewohnt dieses Feld
  lp.addEventListener('input', ev => { const fr = ev.target.closest?.('[data-fracans]'); if (!fr || ev.target.type === 'hidden') return; const h = fr.querySelector('input[type=hidden]'), z = fr.querySelector('[data-fz]').value.trim(), n = fr.querySelector('[data-fd]').value.trim();
    h.value = z || n ? z + '/' + n : ''; h.dispatchEvent(new Event('input', { bubbles: true })); }, true);
  lp.addEventListener('input', ev => {
    if (EXAM()) { const x = ev.target.closest('[data-xgap], [data-xans]'); if (!x || EXAM_DONE()) return; const id = x.closest('.blk').dataset.id; if (x.dataset.xgap != null) ansOf(id)[x.dataset.xgap] = x.value; else prog.ans[id] = x.value; examChanged(id); return; }
    if (E()) return; const inp = ev.target.closest('[data-gap]'); if (!inp) return;
    const id = inp.closest('.blk').dataset.id, r = findBlock(id); (prog.quiz[id] || (prog.quiz[id] = {}))[inp.dataset.n] = inp.value;
    let all = true;
    const vals = $$('[data-gap]', inp.closest('.blk')).map(e => e.value);
    $$('[data-gap]', inp.closest('.blk')).forEach((e, i) => { const good = isGapOk(r.b, i, e.value, vals); e.classList.toggle('ok', good); e.classList.toggle('no', !good && e.value.trim() !== ''); if (!good) all = false; });
    if (all && !prog.solved[id]) solve(id, true);
  });
  function placeChip(id, chip, slot) {
    if (EXAM()) { const r = findBlock(id), { L, R } = matchSides(r.b), a = ansOf(id), k = L[chip]?.k; if (!k || !R[slot]) return; for (const x in a) if (a[x] === k) delete a[x]; a[R[slot].k] = k; render(); examChanged(id); return; }
    const r = findBlock(id), got = prog.quiz[id] || (prog.quiz[id] = {});
    for (const k in got) if (got[k] === chip) delete got[k];
    got[slot] = chip;
    if (r.b.pairs.every((_, i) => got[i] === i)) solve(id); else { if (r.b.pairs.every((_, i) => got[i] != null)) miss(id); render(); }
  }
  function placeGap(id, slot, word) {
    const rx = findBlock(id); if (rx?.b.type === 'widget') { expPlace(rx.b, slot, word); return; }
    if (EXAM()) {
      const a = ansOf(id);
      if (word == null) delete a[slot];
      else if (a[slot] !== word) { const copies = bankWords(findBlock(id).b).filter(w => w === word).length, placed = Object.keys(a).filter(k => a[k] === word); if (placed.length >= copies) delete a[placed[0]]; a[slot] = word; }
      render(); examChanged(id); return;
    }
    const got = prog.quiz[id] || (prog.quiz[id] = {});
    delete prog.quiz[id + ':chk'];
    if (word == null) delete got[slot];
    else if (got[slot] !== word) {
      // dasselbe Wort kann mehrmals in der Bank stehen (z. B. zwei Lücken „Spitze“) – erst wenn alle Kärtchen liegen, wird eines umgelegt
      const b = findBlock(id)?.b, copies = b ? gapWords(b).filter(w => w === word).length : 1;
      const placed = Object.keys(got).filter(k => got[k] === word);
      if (placed.length >= copies) delete got[placed[0]];
      got[slot] = word;
    }
    render();
  }
  const slotK = v => /^\d+$/.test(String(v)) ? +v : v;
  function solve(id, keepFocus) {
    if (PLAYER && opts.readonly) return;
    prog.solved[id] = true;
    const r = findBlock(id); if (doc.form === 'challenge' && r?.b.xp) toast(`⚡ +${xpOf(r.b)} XP`);
    if (keepFocus) { const s = scroller.scrollTop; const a = document.activeElement, n = a?.dataset?.n; render(); scroller.scrollTop = s; if (n != null) { const e = $(`.blk[data-id="${id}"] [data-n="${n}"]`, lp); e?.focus(); e && (e.selectionStart = e.value.length); } }
    else render();
  }

  /* ---------- Bausteine bearbeiten ---------- */
  function blockAction(id, a) {
    const r = findBlock(id); if (!r) return;
    if (a === 'cfg') { selId = id; markSel(); openForm(id); return; }
    if (a === 'grip') return;
    if (a === 'del') { r.st.blocks.splice(r.i, 1); selId = null; commit(); render(); toast('Baustein gelöscht · <b>⌘Z</b> holt ihn zurück'); return; }
    if (a === 'dup') { const c = clone(r.b); c.id = uid(); r.st.blocks.splice(r.i + 1, 0, c); selId = c.id; commit(); render(); return; }
    if (a === 'up' || a === 'down') moveBlock(id, a === 'up' ? -1 : 1);
  }
  function moveBlock(id, dir) {
    const r = findBlock(id); if (!r) return;
    const si = doc.stations.indexOf(r.st), j = r.i + dir;
    if (j >= 0 && j < r.st.blocks.length) { [r.st.blocks[r.i], r.st.blocks[j]] = [r.st.blocks[j], r.st.blocks[r.i]]; }
    else { const ns = doc.stations[si + dir]; if (!ns) return; r.st.blocks.splice(r.i, 1); if (dir < 0) ns.blocks.push(r.b); else ns.blocks.unshift(r.b); curSid = ns.id; }
    commit(); render(); $(`.blk[data-id="${id}"]`, lp)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function insertBlock(type, sid, at, replaceId) {
    const t = T[type]; const b = { id: uid(), type: t.alias || type, ...t.make() };
    const st = doc.stations.find(s => s.id === sid);
    if (replaceId) { const r = findBlock(replaceId); r.st.blocks.splice(r.i, 1, b); } else st.blocks.splice(at, 0, b);
    selId = b.id; curSid = sid; commit(); render();
    const el = $(`.blk[data-id="${b.id}"]`, lp);
    el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    if (['image', 'lock', 'file', 'html', 'web'].includes(type) || t.openForm) openForm(b.id);
    else setTimeout(() => $('[data-f]', el)?.focus(), 60);
  }

  /* ---------- Bausteinauswahl (+ und /) ---------- */
  let pop = null;
  const closePop = () => { pop?.remove(); pop = null; };
  // alle Bausteine, die in dieses Dokument passen (Form, Prüfung, Befragung, Skin)
  const palItems = () => Object.entries(T).filter(([k, t]) => (doc.skin ? SKIN_TYPES.has(k) : !t.skinOnly)).filter(([k, t]) => SURVEYF() ? !!t.survey || SURVEY_OK.has(k) : EXAMF() ? (!!CORE[k] || (t.inExam && !!(opts.examApps || host.examApps || []).length)) && k !== 'lock' && k !== 'page' && !t.noExam && !t.survey : !t.exam && !t.survey);
  const palMatch = (k, t, f) => !f || (t.n + ' ' + t.h + ' ' + k + ' ' + insGroup(t)).toLowerCase().includes(f);
  function openPalette(anchor, c) {
    closePop();
    if (!c.slash) return openInsert(c);
    pop = document.createElement('div'); pop.className = 'ed-pop';
    let filter = '', hi = 0;
    const draw = () => {
      const items = palItems().filter(([k, t]) => palMatch(k, t, filter));
      let g = '', h = `<h3>${c.slash ? `Baustein: „/${esc(filter)}“` : 'Baustein einfügen'}</h3><div class="ed-pal">`;
      items.forEach(([k, t], i) => { if (t.g !== g) { g = t.g; h += `<div class="grp">${g}</div>`; } h += `<button data-type="${k}" class="${i === hi ? 'hi' : ''}"><b>${t.ic} ${esc(t.n)}</b><span>${esc(t.h)}</span></button>`; });
      if (!items.length) h += '<div class="grp">nichts gefunden</div>';
      pop.innerHTML = h + '</div>'; pop._items = items;
    };
    draw();
    pop.addEventListener('click', e => { const b = e.target.closest('[data-type]'); if (!b) return; closePop(); insertBlock(b.dataset.type, c.sid, c.at, c.replaceId); });
    pop._key = e => {
      const items = pop._items;
      if (e.key === 'ArrowDown') { hi = Math.min(items.length - 1, hi + 1); draw(); e.preventDefault(); return true; }
      if (e.key === 'ArrowUp') { hi = Math.max(0, hi - 1); draw(); e.preventDefault(); return true; }
      if (e.key === 'Enter') { e.preventDefault(); const it = items[hi]; closePop(); if (it) insertBlock(it[0], c.sid, c.at, c.replaceId); return true; }
      if (e.key === 'Escape') { closePop(); return true; }
      if (c.slash) {
        if (e.key === 'Backspace') { if (!filter) { closePop(); return false; } filter = filter.slice(0, -1); hi = 0; draw(); return false; }
        if (e.key.length === 1) { filter += e.key.toLowerCase(); hi = 0; draw(); return false; }
      }
      return false;
    };
    document.body.appendChild(pop);
    const r = anchor.getBoundingClientRect(), w = pop.offsetWidth, ph = pop.offsetHeight;
    let x = Math.min(innerWidth - w - 10, Math.max(10, r.left + r.width / 2 - w / 2)), y = r.bottom + 6;
    if (y + ph > innerHeight - 10) y = Math.max(10, r.top - ph - 6);
    pop.style.left = x + 'px'; pop.style.top = y + 'px';
  }
  /* „+ Baustein“: Dialog mit Suche, Gruppen links, „Zuletzt genutzt“ und Kacheln; unten steht, wo der Baustein landet */
  const RECENT = P + '.blkRecent';
  const recentGet = () => { try { const a = JSON.parse(LS.get(RECENT) || '[]'); return Array.isArray(a) ? a.filter(k => typeof k === 'string') : []; } catch (e) { return []; } };
  const recentAdd = k => LS.set(RECENT, JSON.stringify([k, ...recentGet().filter(x => x !== k)].slice(0, 6)));
  function openInsert(c) {
    const all = palItems(), st = doc.stations.find(s => s.id === c.sid);
    if (!st) return;
    const prev = c.at > 0 ? st.blocks[c.at - 1] : null, sti = doc.stations.indexOf(st);
    const stName = st.title ? `„${esc(st.title)}“` : EXAMF() ? `Teil ${stNr(st) || '–'}` : `Station ${stNr(st) || '–'}`;
    const where = prev ? `Einfügen unter <b>${esc(blockLabel(prev))}</b>${doc.stations.length > 1 ? ` in ${stName}` : ''}` : `Einfügen am Anfang von <b>${stName}</b>`;
    const ORD = EXAMF() || doc.form === 'challenge' ? ['Aufgaben', 'Text und Medien'] : ['Text und Medien', 'Aufgaben']; // in Prüfungen und Challenges zuerst die Aufgaben
    const groups = []; all.forEach(([, t]) => { const g = insGroup(t); if (!groups.includes(g)) groups.push(g); });
    groups.sort((a, b) => (ORD.indexOf(a) + 1 || 9) - (ORD.indexOf(b) + 1 || 9));
    let cat = '', q = '', hi = 0, vis = [];
    pop = document.createElement('div'); pop.className = 'ed-ins-back';
    pop.innerHTML = `<div class="ed-ins" role="dialog" aria-modal="true" aria-label="Baustein einfügen">
      <div class="ed-ins-q">${LI('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>')}<input type="search" placeholder="Baustein suchen – z. B. Lückentext, Bild${(opts.examApps || host.examApps || []).length || T.papp ? ', App' : ''}" aria-label="Baustein suchen" autocomplete="off" enterkeyhint="go"><button type="button" class="ed-ins-x" data-x aria-label="Schließen">esc</button></div>
      <div class="ed-ins-main"><nav class="ed-ins-cats" aria-label="Gruppen"></nav><div class="ed-ins-list" role="listbox" aria-label="Bausteine"></div></div>
      <footer class="ed-ins-foot"><span class="ed-ins-where">${where}</span><span class="ed-ins-keys">↑ ↓ wählen · ⏎ einfügen</span><button type="button" class="ed-ins-ok" data-ok>Einfügen</button></footer></div>`;
    const inp = $('input', pop), list = $('.ed-ins-list', pop), nav = $('.ed-ins-cats', pop);
    const tile = ([k, t], i) => `<button type="button" role="option" data-type="${k}" class="ed-ins-t${i === hi ? ' hi' : ''}" aria-selected="${i === hi}"><span class="ic">${blkIcon(k, t)}</span><span class="tx"><b>${esc(t.n)}</b><span>${esc(t.h)}</span></span></button>`;
    const draw = () => {
      const f = q.trim().toLowerCase();
      const shown = all.filter(([k, t]) => palMatch(k, t, f) && (f || !cat || insGroup(t) === cat));
      const order = f || cat ? shown : groups.flatMap(g => shown.filter(([, t]) => insGroup(t) === g));
      vis = order; hi = Math.min(hi, Math.max(0, vis.length - 1));
      nav.innerHTML = [['', 'Alle', all.length], ...groups.map(g => [g, g, all.filter(([, t]) => insGroup(t) === g).length])].map(([v, n, k]) => `<button type="button" data-cat="${esc(v)}" aria-pressed="${!f && cat === v}">${esc(n)}<span>${k}</span></button>`).join('');
      const rec = !f && !cat ? recentGet().map(k => all.find(x => x[0] === k)).filter(Boolean).slice(0, 5) : [];
      let h = rec.length ? `<div class="grp">Zuletzt genutzt</div><div class="ed-ins-rec">${rec.map(([k, t]) => `<button type="button" data-type="${k}">${esc(t.n)}</button>`).join('')}</div>` : '';
      let g = null;
      vis.forEach((it, i) => { const gg = insGroup(it[1]); if (!f && gg !== g) { if (g !== null) h += '</div>'; g = gg; h += `<div class="grp">${esc(gg)}</div><div class="ed-ins-grid">`; } else if (g === null) { g = ''; h += '<div class="ed-ins-grid">'; } h += tile(it, i); });
      if (g !== null) h += '</div>';
      if (!vis.length) h += `<p class="ed-ins-none">Kein Baustein passt zu „${esc(q)}“.</p>`;
      list.innerHTML = h;
      $('[data-ok]', pop).disabled = !vis.length;
    };
    const go = k => { if (!k) return; recentAdd(k); closePop(); insertBlock(k, c.sid, c.at, c.replaceId); };
    const showHi = () => { $$('.ed-ins-t', list).forEach((b, i) => { b.classList.toggle('hi', i === hi); b.setAttribute('aria-selected', String(i === hi)); }); $$('.ed-ins-t', list)[hi]?.scrollIntoView({ block: 'nearest' }); };
    pop.addEventListener('click', e => {
      if (e.target === pop || e.target.closest('[data-x]')) { closePop(); return; }
      const cb = e.target.closest('[data-cat]'); if (cb) { cat = cb.dataset.cat; q = ''; inp.value = ''; hi = 0; draw(); list.scrollTop = 0; return; }
      if (e.target.closest('[data-ok]')) { go(vis[hi]?.[0]); return; }
      const b = e.target.closest('[data-type]'); if (b) go(b.dataset.type);
    });
    inp.addEventListener('input', () => { q = inp.value; hi = 0; draw(); list.scrollTop = 0; });
    pop._key = e => {
      if (e.key === 'Escape') { e.preventDefault(); closePop(); return true; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); hi = Math.max(0, Math.min(vis.length - 1, hi + (e.key === 'ArrowDown' ? 1 : -1))); showHi(); return true; }
      if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); go(vis[hi]?.[0]); return true; }
      return true; // alles andere gehört dem Suchfeld, nicht den Tastenkürzeln des Editors
    };
    draw();
    document.body.appendChild(pop);
    // auf dem iPad keine Tastatur aufklappen lassen – erst beim Antippen des Suchfelds
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) inp.focus(); else $('.ed-ins', pop).setAttribute('tabindex', '-1'), $('.ed-ins', pop).focus();
  }
  document.addEventListener('pointerdown', e => { if (pop && !pop.contains(e.target) && !e.target.closest('.ed-plus') && !e.target.closest('#bMore, #bOpen')) closePop(); }, true);

  /* ---------- Tastenkürzel ---------- */
  document.addEventListener('keydown', e => {
    if (PLAYER) return;
    if (RO) { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'p') { e.preventDefault(); setMode(mode === 'edit' ? 'preview' : 'edit'); } return; }
    if (pop && pop._key && pop._key(e)) return;
    if ($('.ed-dlg')) { if (e.key === 'Escape') closeDlg(false); return; }
    if (!e.target.closest?.('#lp, body') || e.target.closest?.('.pf-side')) return; // Eingaben in der App nebenan nicht abfangen
    const mod = e.metaKey || e.ctrlKey, ed = e.target.closest?.('[data-f]');
    if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
    if (mod && e.key.toLowerCase() === 'p') { e.preventDefault(); setMode(mode === 'edit' ? 'preview' : 'edit'); return; }
    if (!E()) return;
    if (ed && mod && e.key.toLowerCase() === 'e') { e.preventDefault(); wrapSel('code'); return; }
    if (ed && mod && !e.shiftKey && (e.key === ',' || e.key === '.') && ed.closest('[data-rich]')) { e.preventDefault(); fmtCmd(e.key === ',' ? 'subscript' : 'superscript'); return; }
    if (ed && mod && e.key.toLowerCase() === 'k') { e.preventDefault(); const url = prompt('Link-Adresse (https://…)'); if (url && /^https?:\/\//.test(url)) document.execCommand('createLink', false, url); return; }
    if (ed && mod && !e.altKey && /^[biu]$/i.test(e.key) && !e.shiftKey) { e.preventDefault(); if (ed.dataset.rich) fmtCmd({ b: 'bold', i: 'italic', u: 'underline' }[e.key.toLowerCase()]); return; }
    if (ed && ed.dataset.rich && mod && e.shiftKey && (e.code === 'Digit7' || e.code === 'Digit8')) { e.preventDefault(); fmtCmd(e.code === 'Digit7' ? 'insertOrderedList' : 'insertUnorderedList'); return; }
    if (mod && e.key === 'Enter') { e.preventDefault(); const r = selId && findBlock(selId); const st = r ? r.st : doc.stations.find(s => s.id === curSid); insertBlock('text', st.id, r ? r.i + 1 : st.blocks.length); return; }
    if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown') && selId) { e.preventDefault(); if (pending) commit(); moveBlock(selId, e.key === 'ArrowUp' ? -1 : 1); return; }
    if (e.key === '/' && ed && ed.dataset.f === 'html' && ed.textContent.trim() === '') {
      const r = findBlock(ed.closest('.blk').dataset.id);
      if (r && r.b.type === 'text') { e.preventDefault(); openPalette(ed, { sid: r.st.id, at: r.i, replaceId: r.b.id, slash: true }); }
      return;
    }
    if (e.key === 'Escape') { selId = null; markSel(); document.activeElement?.blur(); }
  });
  /* ---------- Formatierungsleiste: links über dem Baustein, nur solange ein Textfeld mit Formatierung den Fokus hat ---------- */
  let fmtBar = null, fmtEl = null, fmtMenu = null;
  function fmtCmd(cmd, val) {
    if (!fmtEl && !document.activeElement?.closest?.('[data-rich]')) return;
    if (cmd === 'hiliteColor') document.execCommand('styleWithCSS', false, true);
    document.execCommand(cmd, false, val ?? null);
    if (cmd === 'hiliteColor') document.execCommand('styleWithCSS', false, false);
    fmtState();
  }
  const FMT_BTNS = [['bold', '<b>B</b>', 'Fett (⌘/Strg+B)'], ['italic', '<i>I</i>', 'Kursiv (⌘/Strg+I)'], ['underline', '<u>U</u>', 'Unterstrichen (⌘/Strg+U)'], ['subscript', '<span>x<sub>2</sub></span>', 'Tiefgestellt (⌘/Strg+,)'], ['superscript', '<span>x<sup>2</sup></span>', 'Hochgestellt (⌘/Strg+.)'], ['tex', '∑', 'Formel (LaTeX) einfügen'], ['br'],
    ['insertUnorderedList', '•≡', 'Stichpunkte (⌘/Strg+⇧+8)'], ['insertOrderedList', '1.≡', 'Aufzählung (⌘/Strg+⇧+7)'], ['|'],
    ['m:c', '<span class="fc">A</span>', 'Textfarbe'], ['m:h', '<span class="fh">A</span>', 'Hervorheben'], ['m:s', 'aA', 'Schriftgrad'], ['|'], ['removeFormat', '⌫', 'Formatierung entfernen']];
  function fmtShow(el) {
    if (doc.skin || !E()) return fmtHide();
    fmtEl = el; const host = el.closest('.blk') || el.parentElement;
    if (!fmtBar) {
      fmtBar = document.createElement('div'); fmtBar.className = 'pf-fmt'; fmtBar.contentEditable = 'false';
      const btn = ([c, l, t]) => c === '|' ? '<i class="sep"></i>' : `<button type="button" data-fmt="${c}" title="${t}" aria-label="${t}">${l}</button>`, br = FMT_BTNS.findIndex(x => x[0] === 'br');
      fmtBar.innerHTML = [FMT_BTNS.slice(0, br), FMT_BTNS.slice(br + 1)].map(r => `<div class="row">${r.map(btn).join('')}</div>`).join(''); // zwei Zeilen: schmal genug, um nicht mit der Bausteinleiste zu kollidieren
      fmtBar.addEventListener('pointerdown', e => e.preventDefault()); // Fokus und Markierung im Text behalten
      fmtBar.addEventListener('click', e => {
        const b = e.target.closest('[data-fmt]'); if (!b) return; e.stopPropagation(); const c = b.dataset.fmt;
        if (c.startsWith('m:')) fmtOpen(b, c.slice(2)); else if (c === 'tex') { fmtClose(); openTex(); } else { fmtClose(); fmtCmd(c); }
      });
    }
    if (fmtBar.parentElement !== host) { if (getComputedStyle(host).position === 'static') host.style.position = 'relative'; host.prepend(fmtBar); }
    fmtBar.hidden = false; fmtState(); fmtStick();
  }
  /* ---------- Formel-Dialog (∑): LaTeX eintippen oder per Knopf, Vorschau, an der Schreibmarke einfügen; Antippen einer Formel ändert sie ---------- */
  async function openTex(span = null) {
    const field = span?.closest('[data-rich]') || fmtEl || document.activeElement?.closest?.('[data-rich]'); if (!field) return;
    if (!TEXM) { try { TEXM = await import(modUrl('pftex.js')); } catch (e) { toast('Der Formel-Editor konnte nicht geladen werden.'); return; } }
    const sel = getSelection(), range = !span && sel.rangeCount && field.contains(sel.getRangeAt(0).commonAncestorContainer) ? sel.getRangeAt(0).cloneRange() : null;
    const bd = document.createElement('div'); bd.className = 'pf-texbd';
    const sheetOpen = (() => { try { const v = localStorage.getItem('pf-texsheet'); return v == null ? innerWidth >= 900 : v === '1'; } catch (e) { return innerWidth >= 900; } })();
    bd.innerHTML = `<div class="pf-texwrap${sheetOpen ? ' sheet' : ''}"><div class="pf-texdlg" role="dialog" aria-label="Formel"><header><b>∑ Formel</b><button type="button" data-sheet aria-pressed="${sheetOpen}" title="Spickzettel mit den wichtigsten LaTeX-Befehlen">? Spickzettel</button><button type="button" data-x aria-label="Schließen">✕</button></header>
      <textarea class="pf-texin" rows="3" spellcheck="false" autocapitalize="off" autocorrect="off" placeholder="z. B. v = \\frac{\\Delta s}{\\Delta t}"></textarea>
      <div class="pf-texprev" aria-live="polite"></div>
      <div class="pf-texchips">${TEXM.TEX_CHIPS.map(([ins, l, t], i) => `<button type="button" data-c="${i}" title="${esc(t)}">${esc(l)}</button>`).join('')}</div>
      <p class="pf-texhelp">LaTeX wie im Schulbuch: <code>\\frac{Zähler}{Nenner}</code>, <code>x^{2}</code>, <code>v_{Anfang}</code>, <code>\\cdot</code>, <code>\\sqrt{…}</code>, <code>\\alpha</code>, <code>\\text{m/s}</code>. Im Textformat steht die Formel zwischen <code>$…$</code>.</p>
      <footer><label><input type="checkbox" class="pf-texblk"> eigene Zeile (zentriert)</label><span style="flex:1"></span>${span ? '<button type="button" data-del>Entfernen</button>' : ''}<button type="button" data-x>Abbrechen</button><button type="button" class="pri" data-ok>${span ? 'Übernehmen' : 'Einfügen'}</button></footer></div>
      <aside class="pf-texsheet" aria-label="LaTeX-Spickzettel"><b>LaTeX-Spickzettel</b><span class="pf-texph">antippen zum Einfügen</span>${TEXM.TEX_SHEET.map(([g, L, k]) => `<h4>${esc(g)}</h4><div class="${k ? 'pf-texgrid' : 'pf-texlist'}">${L.map(([t, x, ins]) => `<button type="button" data-s="${esc(ins || t)}" title="${esc((x ? x + ': ' : '') + (ins || t).trim())} – antippen zum Einfügen"><span class="r">${TEXM.tex2mml(t)}</span>${k ? '' : `<code>${esc((ins || t).trim())}</code>${x ? `<small>${esc(x)}</small>` : ''}`}</button>`).join('')}</div>`).join('')}</aside></div>`;
    document.body.appendChild(bd);
    const ta = $('.pf-texin', bd), pv = $('.pf-texprev', bd), blk = $('.pf-texblk', bd);
    ta.value = TEXM.texGapOut(span?.getAttribute('data-tex') || '') || (range && !range.collapsed ? range.toString() : ''); blk.checked = !!span?.hasAttribute('data-display');
    const prev = () => { pv.innerHTML = ta.value.trim() ? TEXM.tex2mml(ta.value, blk.checked) : '<span class="pf-texph">Vorschau</span>'; };
    prev(); ta.addEventListener('input', prev); blk.addEventListener('change', prev); setTimeout(() => ta.focus(), 30);
    const close = () => { bd.remove(); field.focus(); };
    const done = node => {
      field.focus();
      if (span) { if (node) span.replaceWith(node); else span.remove(); }
      else if (node) {
        let r = range; if (!r) { r = document.createRange(); r.selectNodeContents(field); r.collapse(false); }
        r.deleteContents(); const sp = document.createTextNode(' '); r.insertNode(sp); r.insertNode(node);
        const s2 = getSelection(); s2.removeAllRanges(); const r2 = document.createRange(); r2.setStartAfter(sp); r2.collapse(true); s2.addRange(r2);
      }
      field.dispatchEvent(new Event('input', { bubbles: true })); bd.remove();
    };
    bd.addEventListener('click', e => {
      if (e.target === bd || e.target.classList.contains('pf-texwrap') || e.target.closest('[data-x]')) return close();
      const sh = e.target.closest('[data-sheet]'); if (sh) { const w = $('.pf-texwrap', bd), on = !w.classList.contains('sheet'); w.classList.toggle('sheet', on); sh.setAttribute('aria-pressed', on); try { localStorage.setItem('pf-texsheet', on ? '1' : '0'); } catch (er) { } ta.focus(); return; }
      const sc = e.target.closest('[data-s]'); if (sc) { // Befehl an der Schreibmarke einfügen; markierter Text kommt in die erste { }
        const ins = sc.dataset.s, a = ta.selectionStart, z = ta.selectionEnd, inner = ta.value.slice(a, z), k = ins.indexOf('{}');
        const pre = a && /^\\[a-zA-Z]/.test(ins) && /[a-zA-Z]$/.test(ta.value.slice(0, a)) ? ' ' : ''; // \alpha nicht an ein Wort kleben
        const txt = pre + (k >= 0 && inner ? ins.slice(0, k + 1) + inner + ins.slice(k + 1) : ins); ta.setRangeText(txt, a, z, 'end');
        if (k >= 0 && !inner) ta.setSelectionRange(a + pre.length + k + 1, a + pre.length + k + 1);
        ta.focus(); prev(); return; }
      if (e.target.closest('[data-del]')) return done(null);
      const c = e.target.closest('[data-c]');
      if (c) { const ins = TEXM.TEX_CHIPS[+c.dataset.c][0], a = ta.selectionStart, z = ta.selectionEnd, inner = ta.value.slice(a, z), k = ins.indexOf('{}');
        const txt = k >= 0 && inner ? ins.slice(0, k + 1) + inner + ins.slice(k + 1) : ins; ta.setRangeText(txt, a, z, 'end');
        if (k >= 0 && !inner) ta.setSelectionRange(a + k + 1, a + k + 1); ta.focus(); prev(); return; }
      if (e.target.closest('[data-ok]')) { const v = ta.value.trim(); if (!v) return done(null); const t = document.createElement('template'); t.innerHTML = TEXM.texSpan(v, blk.checked); done(t.content.firstChild); }
    });
    bd.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') close(); if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) $('[data-ok]', bd).click(); });
  }
  // KI-Assistent folgt dem angetippten Baustein auch in der Vorschau und bei Drag-&-Drop-Aufgaben (Begriffe, Lücken, Zuordnen fangen den Klick ab)
  lp.addEventListener('pointerdown', ev => { if (PLAYER || !aiEl) return; const blk = ev.target.closest?.('.blk[data-id]'); if (blk) aiPick(blk.dataset.id); }, true);
  lp.addEventListener('click', ev => { const t = ev.target.closest?.('[data-rich] .pf-tex'); if (!t || !E()) return; ev.preventDefault(); ev.stopPropagation(); openTex(t); }, true);
  function fmtHide() { fmtClose(); if (fmtBar) fmtBar.hidden = true; fmtEl = null; }
  function fmtOpen(btn, kind) {
    fmtClose(); fmtMenu = document.createElement('div'); fmtMenu.className = 'pf-fmt-menu';
    fmtMenu.innerHTML = kind === 'c' ? FMT_C.map(([n, c]) => `<button data-v="${c}" title="${n}" style="color:${c}">A</button>`).join('') + `<button data-v="#010203" title="Standardfarbe" class="std">A</button>`
      : kind === 'h' ? FMT_H.map(([n, c]) => `<button data-v="${c}" title="markiert ${n}" style="background:${c}">A</button>`).join('') + `<button data-v="transparent" title="ohne Hervorhebung" class="std">∅</button>`
      : `<button data-v="2" style="font-size:12px">klein</button><button data-v="3" style="font-size:15px">normal</button><button data-v="5" style="font-size:19px">groß</button><button data-v="6" style="font-size:23px">sehr groß</button>`;
    fmtMenu.addEventListener('pointerdown', e => e.preventDefault());
    fmtMenu.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; e.stopPropagation(); const v = b.dataset.v; fmtClose(); fmtCmd(kind === 'c' ? 'foreColor' : kind === 'h' ? 'hiliteColor' : 'fontSize', v); });
    btn.after(fmtMenu); fmtMenu.style.left = btn.offsetLeft + 'px';
  }
  function fmtClose() { fmtMenu?.remove(); fmtMenu = null; }
  function fmtState() { if (!fmtBar) return; $$('[data-fmt]', fmtBar).forEach(b => { let on = false; try { on = !b.dataset.fmt.startsWith('m:') && b.dataset.fmt !== 'removeFormat' && document.queryCommandState(b.dataset.fmt); } catch (e) { } b.classList.toggle('on', on); }); }
  /** Bei langen Bausteinen bleibt die Leiste unter der Stationsleiste sichtbar */
  function fmtStick() {
    if (!fmtBar || fmtBar.hidden || !fmtEl) return; const host = fmtBar.parentElement; if (!host) return;
    const top = (trailEl()?.getBoundingClientRect().bottom ?? scroller.getBoundingClientRect().top) + 6, r = host.getBoundingClientRect();
    const stick = r.top - 40 < top && r.bottom > top + 60;
    fmtBar.classList.toggle('stuck', stick);
    if (stick) { fmtBar.style.top = top + 'px'; fmtBar.style.left = (r.left + 8) + 'px'; } else { fmtBar.style.top = ''; fmtBar.style.left = ''; }
  }
  lp.addEventListener('focusin', e => { const el = e.target.closest?.('[data-rich][contenteditable="true"]'); if (el) fmtShow(el); });
  lp.addEventListener('focusout', e => { if (!e.target.closest?.('[data-rich]')) return; setTimeout(() => { if (!document.activeElement?.closest?.('[data-rich]')) fmtHide(); }, 0); });
  document.addEventListener('selectionchange', () => { if (fmtEl) fmtState(); });
  scroller.addEventListener('scroll', fmtStick, { passive: true });

  function wrapSel(tag) {
    const s = getSelection(); if (!s.rangeCount) return; const r = s.getRangeAt(0); if (r.collapsed) return;
    const el = document.createElement(tag); el.appendChild(r.extractContents()); r.insertNode(el);
    s.removeAllRanges(); const nr = document.createRange(); nr.selectNodeContents(el); s.addRange(nr);
    el.closest('[data-f]')?.dispatchEvent(new Event('input', { bubbles: true }));
  }

  /* ---------- Ziehen: Bausteine, Stationen, Karten ---------- */
  let drag = null, scrollTimer = null, scrollDy = 0, dragEnd = 0; // dragEnd: nach dem Ziehen kein zusätzlicher „Klick“
  lp.addEventListener('pointerdown', e => {
    if (!E()) { chipDown(e); return; }
    const g = e.target.closest('.grip');
    if (g) { e.preventDefault(); const blk = g.closest('.blk'); selId = blk.dataset.id; markSel(); drag = { kind: 'blk', id: blk.dataset.id, el: blk, line: document.createElement('div') }; drag.line.className = 'ed-drop-line'; blk.classList.add('drag-ghost'); document.body.classList.add('pf-dragging'); g.setPointerCapture(e.pointerId); return; }
    const stop = e.target.closest('#stops a[data-sid]');
    if (stop && stop.dataset.sid !== 'cert' && e.pointerType === 'mouse') e.preventDefault();
    if (stop && stop.dataset.sid !== 'cert') drag = { kind: 'st', id: stop.dataset.sid, el: stop, x: e.clientX, y: e.clientY, vert: lp.classList.contains('nb-side'), moved: false, pid: e.pointerId };
  });
  lp.addEventListener('pointermove', e => {
    if (!drag) return;
    if (drag.kind === 'chip') { chipMove(e); return; }
    if (drag.kind === 'st') {
      if (!drag.moved && (drag.vert ? Math.abs(e.clientY - drag.y) : Math.abs(e.clientX - drag.x)) < 8) return;
      if (!drag.moved) { drag.moved = true; drag.el.classList.add('dragging'); try { drag.el.setPointerCapture(drag.pid); } catch (er) { } }
      $$('#stops a', lp).forEach(a => a.classList.remove('drop-before', 'drop-after'));
      const over = document.elementFromPoint(e.clientX, e.clientY)?.closest('#stops a[data-sid]');
      if (over && over !== drag.el && over.dataset.sid !== 'cert') { const r = over.getBoundingClientRect(), after = drag.vert ? e.clientY > r.top + r.height / 2 : e.clientX > r.left + r.width / 2; over.classList.add(after ? 'drop-after' : 'drop-before'); drag.to = { sid: over.dataset.sid, after }; } else drag.to = null;
      return;
    }
    autoScroll(e.clientY);
    const els = document.elementsFromPoint(e.clientX, e.clientY);
    const over = els.map(x => x.closest('.blk')).find(x => x && x !== drag.el);
    drag.line.remove(); drag.to = null;
    if (over) { const r = over.getBoundingClientRect(), after = e.clientY > r.top + r.height / 2; (after ? over.after(drag.line) : over.before(drag.line)); drag.to = { id: over.dataset.id, after }; return; }
    const st = els.map(x => x.closest('.lp-station')).find(Boolean);
    if (st) { [...st.querySelectorAll(':scope > .ed-plus')].pop()?.before(drag.line); drag.to = { sid: st.dataset.sid, end: true }; }
  });
  function endDrag(e) {
    if (!drag) return;
    if (drag.kind === 'chip') { chipUp(e); return; }
    const d = drag; drag = null; document.body.classList.remove('pf-dragging');
    if (d.kind === 'st') {
      $$('#stops a', lp).forEach(a => a.classList.remove('drop-before', 'drop-after', 'dragging'));
      if (d.moved && d.to) { const i = doc.stations.findIndex(s => s.id === d.id); const [s] = doc.stations.splice(i, 1); let j = doc.stations.findIndex(x => x.id === d.to.sid); if (d.to.after) j++; doc.stations.splice(j, 0, s); commit(); render(); toast('Station verschoben'); }
      return;
    }
    d.line.remove(); d.el.classList.remove('drag-ghost'); clearInterval(scrollTimer); scrollTimer = null;
    if (!d.to) return;
    const r = findBlock(d.id); r.st.blocks.splice(r.i, 1);
    if (d.to.end) { const st = doc.stations.find(s => s.id === d.to.sid); st.blocks.push(r.b); curSid = st.id; }
    else { const t = findBlock(d.to.id); t.st.blocks.splice(t.i + (d.to.after ? 1 : 0), 0, r.b); curSid = t.st.id; }
    commit(); render();
  }
  lp.addEventListener('pointerup', endDrag); lp.addEventListener('pointercancel', endDrag);
  function autoScroll(y) {
    const r = scroller.getBoundingClientRect(); scrollDy = y < r.top + 60 ? -12 : y > r.bottom - 60 ? 12 : 0;
    if (scrollDy && !scrollTimer) scrollTimer = setInterval(() => { if (!scrollDy) { clearInterval(scrollTimer); scrollTimer = null; } scroller.scrollTop += scrollDy; }, 16);
  }
  function chipDown(e) {
    const c = e.target.closest('[data-chip], [data-gchip], [data-schip], [data-sput], [data-ochip], [data-oput]'); if (!c || c.classList.contains('used')) return;
    if (EXAM_DONE() && c.closest('.lp-exam')) return;
    if (e.pointerType === 'mouse') e.preventDefault(); // Maus: kein Markieren von Text beim Ziehen
    const d = c.dataset, target = d.gchip != null ? '[data-gslot]' : d.schip != null || d.sput != null ? '[data-scol]' : d.ochip != null || d.oput != null ? '[data-oput], [data-oarea]' : '[data-slot]';
    drag = { kind: 'chip', el: c, x: e.clientX, y: e.clientY, moved: false, pid: e.pointerId, gap: d.gchip != null, target };
  }
  // Während gezogen wird, darf der Browser (v. a. Safari am Mac) keinen Text markieren
  document.addEventListener('selectstart', e => { if (drag) e.preventDefault(); });
  function chipMove(e) {
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    if (!drag.moved) { drag.moved = true; document.body.classList.add('pf-dragging'); getSelection()?.removeAllRanges(); try { drag.el.setPointerCapture(drag.pid); } catch (er) { } drag.ghost = drag.el.cloneNode(true); Object.assign(drag.ghost.style, { position: 'fixed', zIndex: 300, pointerEvents: 'none', width: drag.el.offsetWidth + 'px', opacity: .9, boxShadow: '0 8px 20px rgba(0,0,0,.25)' }); document.body.appendChild(drag.ghost); }
    drag.ghost.style.left = (e.clientX - drag.el.offsetWidth / 2) + 'px'; drag.ghost.style.top = (e.clientY - 20) + 'px';
    $$('.hover', lp).forEach(s => s.classList.remove('hover'));
    document.elementsFromPoint(e.clientX, e.clientY).find(x => x !== drag.el && x !== drag.ghost && x.matches?.(drag.target))?.classList.add('hover');
  }
  function chipUp(e) {
    const d = drag; drag = null; document.body.classList.remove('pf-dragging'); if (!d.moved) return; dragEnd = Date.now();
    d.ghost?.remove(); $$('.hover', lp).forEach(s => s.classList.remove('hover'));
    const s = document.elementsFromPoint(e.clientX, e.clientY).find(x => x !== d.el && x !== d.ghost && x.matches?.(d.target));
    if (!s || s.closest('.blk') !== d.el.closest('.blk')) return;
    const id = s.closest('.blk').dataset.id, D = d.el.dataset;
    if (D.schip != null || D.sput != null) placeSort(id, D.schip ?? D.sput, +s.dataset.scol);
    else if (D.ochip != null || D.oput != null) placeOrder(id, D.ochip ?? D.oput, s.dataset.oput ?? 'end');
    else if (d.gap) placeGap(id, slotK(s.dataset.gslot), D.gchip); else placeChip(id, +D.chip, +s.dataset.slot);
  }

  /* ---------- Stationen: springen, aktuelle merken ---------- */
  /* Die Stationsleiste nur waagrecht mitführen – scrollIntoView würde auch den Lernpfad bewegen und einen laufenden Sprung abbrechen */
  const stopIntoView = a => { if (!a) return;
    if (lp.classList.contains('nb-side')) { const c = a.closest('.lp-trail'); if (!c || c.scrollHeight <= c.clientHeight + 1) return; const ar = a.getBoundingClientRect(), cr = c.getBoundingClientRect(); if (ar.top < cr.top + 8) c.scrollTop -= cr.top + 8 - ar.top; else if (ar.bottom > cr.bottom - 8) c.scrollTop += ar.bottom - cr.bottom + 8; return; } // Seitenleiste des Notizbuchs
    let c = a.parentElement; while (c && c !== lp && !(c.scrollWidth > c.clientWidth + 1)) c = c.parentElement; if (!c || c === lp) return; const ar = a.getBoundingClientRect(), cr = c.getBoundingClientRect(); if (ar.left < cr.left + 8) c.scrollLeft -= cr.left + 8 - ar.left; else if (ar.right > cr.right - 8) c.scrollLeft += ar.right - cr.right + 8; };
  let jumpUntil = 0;
  let hereT = 0;
  /* eingebettet neben einer App (probe): Station melden – die Seite blendet die App passend ein/aus; Lage der Station bleibt dabei stehen */
  let lastAnn = null;
  function announce(sid) {
    if (!host.onStation || !sid || sid === lastAnn) return; const st = doc.stations.find(s => s.id === sid); if (!st) return; lastAnn = sid;
    const el = $(`#st-${sid}`, lp), b = el?.getBoundingClientRect().top, jumping = Date.now() < jumpUntil;
    let ch = false; try { ch = host.onStation({ id: st.id, app: st.appView || '', hasApp: st.blocks.some(x => x.type === 'apptask') }, { editing: E() }); } catch (e) { }
    if (ch && el && b != null) requestAnimationFrame(() => { // nach dem Umbruch: dieselbe Station bleibt an ihrer Stelle (bei einem Sprung: oben)
      const e2 = $(`#st-${sid}`, lp); if (!e2) return; jumpUntil = Date.now() + 350;
      if (jumping) scroller.scrollTo({ top: e2.offsetTop - (trailEl()?.offsetHeight || 0) - 4 }); else scroller.scrollTop += e2.getBoundingClientRect().top - b; });
  }
  function goStation(sid, smooth) {
    curSid = sid; setTimeout(() => announce(sid), 0); jumpUntil = Date.now() + (smooth ? 1200 : 150); stopIntoView($(`#stops a[data-sid="${sid}"]`, lp));
    if (single) { render(); scroller.scrollTop = 0; return; }
    const PG = pagesNow(); if (PG) { const k = pageOfSid(PG, sid); if (k >= 0 && k !== pageNo) { pageNo = k; render(); if (PG[k][0].s.id === sid) { scroller.scrollTop = 0; return; } } }
    $$('.lp-station', lp).forEach(s => s.classList.toggle('cur', s.dataset.sid === sid));
    $$('#stops a', lp).forEach(a => a.classList.toggle('cur', a.dataset.sid === sid));
    const el = $(`#st-${sid}`, lp); if (el) scroller.scrollTo({ top: el.offsetTop - (trailEl()?.offsetHeight || 0) - 4, behavior: smooth ? 'smooth' : 'auto' });
  }
  scroller.addEventListener('scroll', () => {
    if (single) return;
    const top = scroller.getBoundingClientRect().top + (trailEl()?.offsetHeight || 0) + 40;
    let cur = null; for (const s of $$('.lp-station', lp)) { if (s.getBoundingClientRect().top <= top) cur = s.dataset.sid; }
    cur = cur || $('.lp-station', lp)?.dataset.sid || VS()[0]?.id; // ganz oben: erste Station dieser Seite
    if (Date.now() < jumpUntil) return; // während eines Sprungs nicht dazwischenfunken
    if (cur && cur !== curSid) { curSid = cur; announce(cur); if (mode === 'preview') prog.visited[cur] = 1; if (PLAYER && host.onProgress) { clearTimeout(hereT); hereT = setTimeout(progSave, 1500); } /* eingebettet: Station melden (Live-Ansicht der Lehrkraft) */ $$('.lp-station', lp).forEach(s => s.classList.toggle('cur', s.dataset.sid === cur)); $$('#stops a', lp).forEach(a => a.classList.toggle('cur', a.dataset.sid === cur)); stopIntoView($('#stops a.cur', lp)); }
  }, { passive: true });

  /* ---------- Einstellungen (⚙) ---------- */
  const XP = { k: 'xp', l: 'XP (Challenge)', t: 'number', show: () => doc.form === 'challenge' };
  const MIXF = (q = false) => ({ k: 'nomix', l: 'Teilaufgaben je Kind mischen', t: 'shown', show: () => doc?.form !== 'befragung', help: (q ? 'An: Jedes Kind bekommt Fragen und Antworten in eigener Reihenfolge. Aus: Fragen in deiner Reihenfolge (z. B. wenn sie aufeinander aufbauen), Antworten für alle gleich gemischt.' : 'An: Jedes Kind bekommt eine eigene Reihenfolge. Aus: für alle gleich gemischt.') + ' Gilt nur, wenn das Mischen in den allgemeinen Einstellungen an ist.' });
  const FORMS = {
    text: [{ k: 'ps', l: 'Absatzstil', t: 'select', o: [['', 'Text'], ...Object.entries(PS)], show: () => !doc.skin }, { k: 'tag', l: 'Art', t: 'select', o: [['p', 'Absatz'], ['h3', 'Zwischenüberschrift'], ['ul', 'Liste'], ['ol', 'nummerierte Liste']], show: () => !!doc.skin }, { k: 'anim', l: 'Textanimation', t: 'select', o: ANIM_OPTS, help: 'Läuft einmal, sobald der Text ins Bild scrollt (nur in Vorschau und für Schüler).', show: () => !doc.skin }],
    info: [{ k: 'kind', l: 'Art', t: 'select', o: Object.entries(INFO_KINDS).map(([k, v]) => [k, v[0] + ' ' + v[1]]) }, { k: 'title', l: 'Überschrift', t: 'text', help: 'leer = Name der Art', show: b => b.kind !== 'figur' }, { k: 'img', l: 'Figur', t: 'figure', show: b => b.kind === 'figur' }, { k: 'name', l: 'Name der Figur', t: 'text', show: b => b.kind === 'figur' }, { k: 'img', l: 'Eigenes Bild', t: 'image', show: b => b.kind === 'figur' || b.kind === 'abschluss' }, { k: 'anim', l: 'Textanimation', t: 'select', o: ANIM_OPTS }],
    image: [{ k: 'src', l: 'Bild oder GIF', t: 'image' }, { k: 'caption', l: 'Bildunterschrift', t: 'text' }, { k: 'alt', l: 'Alternativtext (für Vorlese-Programme)', t: 'text' }, { k: 'size', l: 'Größe', t: 'select', o: [['voll', 'volle Breite'], ['klein', 'klein']] }],
    table: [{ k: 'head', l: 'Erste Zeile ist Kopfzeile', t: 'check' }, { k: 'rows', l: 'Größe', t: 'grid' }],
    reveal: [{ k: 'summary', l: 'Überschrift der Klappbox', t: 'text' }],
    file: [{ k: 'data', l: 'Datei', t: 'file' }, { k: 'name', l: 'Dateiname', t: 'text' }],
    web: [{ k: 'url', l: 'Adresse', t: 'text', help: 'Vollständige Adresse der Seite, z. B. https://de.wikipedia.org/wiki/Mars_(Planet). Öffne sie vorher einmal selbst.' }, { k: 'title', l: 'Titel', t: 'text' },
      { k: 'scope', l: 'Freigegeben ist', t: 'select', o: [['seite', 'nur diese Seite'], ['website', 'die ganze Website (alle Seiten dieser Domain)']], help: 'Gilt in der iPad-App pathfinder: Dort liegt die Website neben dem Lernpfad, alles andere ist gesperrt. In Safari und anderen Browsern öffnet sich ein neuer Tab – ohne Sperre.' },
      { k: 'html', l: 'Auftrag (optional) – auch direkt im Baustein änderbar', t: 'lines', rows: 3, get: b => unLite(b.html), set: (b, v) => { b.html = mdLite(v); } }],
    html: [{ k: 'html', l: 'HTML', t: 'code', help: 'Wird für Schüler so angezeigt. Skripte laufen erst im exportierten Lernpfad.' }],
    task: [{ k: 'title', l: 'Titel', t: 'text' }, { k: 'ansForm', l: 'Antwortfeld', t: 'select', o: [['', 'eine Zeile'], ['bruch', 'Bruch: Zähler über Nenner']], help: 'Beim Bruch tippen die Schüler Zähler und Nenner in zwei Felder übereinander. Geprüft wird genau die Form im Ergebnis – „2/3“ nimmt 4/6 nicht an (mehrere richtige mit | trennen).', show: b => !!b.answer }, { k: 'answer', l: 'Ergebnis zur Selbstkontrolle (optional)', t: 'text', help: 'Leer = Schüler hakt „Erledigt“ ab. Sonst tippen sie das Ergebnis ein; mehrere richtige mit | trennen. Zahlen werden mit Komma oder Punkt erkannt.', show: () => !doc.skin && !EXAMF() }, { k: 'answer', l: 'Ergebnis (wird automatisch bewertet)', t: 'text', help: 'Leer = Schüler schreiben eine freie Antwort, die du bewertest. Mehrere richtige mit | trennen; Zahlen werden mit Komma oder Punkt erkannt.', show: () => EXAMF() },
      { k: 'rw.view', l: 'Rechenweg-Werkzeug an dieser Aufgabe', t: 'select', o: [['', 'wie im Lernpfad eingestellt'], ['geteilt', 'geteilte Ansicht neben der Aufgabe'], ['aus', 'aus']], help: 'Schüler notieren ihren Rechenweg (Gegeben, Gesucht, Formeln, Umformungen). Die Lehrkraft sieht ihn mit dem Arbeitsstand.', show: b => !!b.answer && !EXAMF() && !NOLEARN() && !doc.skin },
      { k: 'rw.guide', l: 'Führung im Rechenweg', t: 'select', o: [['', 'wie im Lernpfad eingestellt'], ['halb', 'halb (Standard) – Rechenart wählen und Kugeln ziehen; Einfaches (Zahlen, gleichartige Terme) rechnet die App aus'], ['gefuehrt', 'geführt – wie halb, die App schlägt den nächsten Schritt vor'], ['frei', 'frei – Rechenart wählen und Kugeln ziehen; nur Zahlen rechnet die App aus, Zusammenfassen tippen sie selbst']], show: b => !!b.answer && !EXAMF() && !NOLEARN() && !doc.skin && b.rw?.view !== 'aus' },
      { k: 'rw.start', l: 'Rechenweg: Startgleichung (optional)', t: 'text', help: 'z. B. 3x + 5 = 11 – damit beginnt der Rechenweg.', show: b => !!b.answer && !EXAMF() && !NOLEARN() && !doc.skin && b.rw?.view !== 'aus' },
      { k: 'rw.reihe', l: 'Rechenweg: Reihenfolge oben', t: 'select', o: [['', 'Gegeben/Gesucht, dann Formeln'], ['gesucht-zuerst', 'Gesucht → Formeln → Gegeben'], ['formeln-zuerst', 'erst Formeln sammeln, dann Gegeben/Gesucht']], help: 'An jeder Formel zeigt der Rechenweg, welche Größen gegeben (blau), gesucht (orange) oder noch unbekannt sind.', show: b => !!b.answer && !EXAMF() && !NOLEARN() && !doc.skin && b.rw?.view !== 'aus' && !b.rw?.term },
      { k: 'rw.term', l: 'Rechenweg: Startterm (optional)', t: 'text', help: 'z. B. 12/18 – die Schüler formen den Term um: Zahlen zerlegen, gleiche Faktoren wegheben, kürzen, erweitern.', show: b => !!b.answer && !EXAMF() && !NOLEARN() && !doc.skin && b.rw?.view !== 'aus' },
      { k: 'rw.ziel', l: 'Rechenweg: Ziel beim Startterm', t: 'select', o: [['', 'ohne Ziel'], ['kürzen', 'vollständig kürzen'], ['erweitern', 'erweitern'], ['vereinfachen', 'vereinfachen']], help: 'Bei „erweitern“ kannst du im Text auch einen Nenner angeben: „Rechenweg-Ziel: erweitern auf 24“.', show: b => !!b.answer && !EXAMF() && !NOLEARN() && !doc.skin && b.rw?.view !== 'aus' && !!b.rw?.term },
      { k: 'rw.geg', l: 'Rechenweg: Gegeben (optional, mit ; trennen)', t: 'rwlist', ph: 's = 120 m; t = 8 s', show: b => !!b.answer && !EXAMF() && !NOLEARN() && !doc.skin && b.rw?.view !== 'aus' },
      { k: 'rw.ges', l: 'Rechenweg: Gesucht (optional)', t: 'rwlist', ph: 'v in km/h', show: b => !!b.answer && !EXAMF() && !NOLEARN() && !doc.skin && b.rw?.view !== 'aus' },
      { k: 'rw.angaben', l: 'Rechenweg: Gegeben und Gesucht', t: 'select', o: [['', 'wie im Lernpfad eingestellt (sonst Vorschläge aus dem Text)'], ['vorgegeben', 'vorgegeben – wie oben eingetragen'], ['symbole', 'nur Symbole wählen – die Werte stehen schon da'], ['zusammenstellen', 'selbst zusammenstellen – Größe (mit Δ) wählen, Wert aus der Angabe zuordnen'], ['frei', 'frei eintippen']], show: b => !!b.answer && !EXAMF() && !NOLEARN() && !doc.skin && b.rw?.view !== 'aus' },
      { k: 'rw.groessen', l: 'Rechenweg: Größen zur Auswahl (optional, mit ; trennen)', t: 'rwlist', ph: 'm; t; s; x; v', help: 'Für „nur Symbole wählen“ und „selbst zusammenstellen“, z. B. Kinematik: m; t; s; x; v. Δ setzen die Schüler mit dem Schalter selbst davor.', show: b => !!b.answer && !EXAMF() && !NOLEARN() && !doc.skin && b.rw?.view !== 'aus' },
      { k: 'rw.umrechnen', l: 'Rechenweg: Einheiten der Angaben umrechnen', t: 'select', o: [['', 'wie im Lernpfad (sonst: direkt, in „frei“ mit Vorschrift)'], ['direkt', 'direkt – Einheit antippen, die App rechnet um'], ['vorschrift', 'mit Vorschrift – die Schüler wählen z. B. „· 3,6“']], show: b => !!b.answer && !EXAMF() && !NOLEARN() && !doc.skin && b.rw?.view !== 'aus' },
      { k: 'rw.formeln', l: 'Rechenweg: Formeln zur Aufgabe (optional, mit ; trennen)', t: 'rwlist', ph: 'v = s/t; F = m*a', help: 'Schreibweise: * für mal, / für Bruch, ^ für hoch, sqrt(…) für Wurzel, E_kin für Indizes. Mit Namen: Geschwindigkeit :: v = s/t', show: b => !!b.answer && !EXAMF() && !NOLEARN() && !doc.skin && b.rw?.view !== 'aus' },
      { k: 'rw.nur', l: 'Nur diese Formeln anbieten (ohne Formelsammlung)', t: 'check', show: b => !!b.answer && !EXAMF() && !NOLEARN() && !doc.skin && b.rw?.view !== 'aus' && !!b.rw?.formeln?.length },
      { k: 'tips', l: 'Tipps (werden nacheinander aufgedeckt)', t: 'list', ph: 'Tipp', vis: 'tipsHide', show: () => !EXAMF() }, { k: 'solution', l: 'Lösung zum Aufdecken (leer = keine)', t: 'text', show: () => !EXAMF() }, { k: 'solution', l: 'Musterlösung (nur für dich bei der Korrektur)', t: 'text', show: () => EXAMF() }, { k: 'solHide', l: 'Lösung für Schüler sichtbar', t: 'shown', show: b => !!b.solution && !EXAMF() }, { k: 'img', l: 'Bild oder GIF zur Aufgabe', t: 'image' }, { k: 'imgSize', l: 'Größe des Bildes', t: 'select', o: [['', 'klein'], ['gross', 'groß – ganze Breite des Bausteins']], show: b => !!b.img }, XP],
    quiz: [{ k: 'qs', l: 'Fragen', t: 'qs' }, MIXF(true), XP],
    gap: [{ k: 'title', l: 'Überschrift / Arbeitsauftrag (optional)', t: 'text' }, { k: 'lab.img', l: 'Bild zum Beschriften (Schaubild, Foto, Zeichnung)', t: 'image', show: b => !!b.lab }, { k: 'bank', l: 'Begriffe zum Ziehen anbieten (statt Tippen)', t: 'check' }, { k: 'free', l: 'Frei (z. B. Hypothese): jede Wahl zählt, die Wortbank zeigt alle Möglichkeiten aus [[a|b|c]]', t: 'check', show: b => !b.lab }, { k: 'extra', l: 'Zusätzliche falsche Begriffe (Ablenker)', t: 'list', ph: 'Begriff', show: b => b.bank }, { k: 'heft', l: 'Als Hefteintrag gestalten (mit Titel)', t: 'check', show: b => !b.lab },
      { k: 'heftBg', l: 'Hintergrund des Hefteintrags', t: 'select', o: HEFT_BG, show: b => b.heft }, { k: 'heftFont', l: 'Schrift des Hefteintrags', t: 'select', o: HEFT_FONT, show: b => b.heft }, { ...MIXF(), show: b => !!b.bank && doc?.form !== 'befragung' }, XP],
    match: [{ k: 'title', l: 'Überschrift', t: 'text' }, { k: 'pairs', l: 'Paare', t: 'pairs' }, MIXF(), XP],
    mark: [{ k: 'title', l: 'Arbeitsauftrag', t: 'text' }, XP],
    scale: [{ k: 'q', l: 'Frage', t: 'text' }, { k: 'min', l: 'Von', t: 'number' }, { k: 'max', l: 'Bis', t: 'number' }, { k: 'lo', l: 'Beschriftung „Von“ (z. B. gar nicht wohl)', t: 'text' }, { k: 'hi', l: 'Beschriftung „Bis“ (z. B. sehr wohl)', t: 'text' }, { k: 'hint', l: 'Hinweis unter der Frage (optional)', t: 'text' }, { k: 'share', l: '↪ Darf mit Einwilligung an die nächste Klassleitung weitergegeben werden (nur in Gesprächsbögen)', t: 'check' }],
    choice: [{ k: 'q', l: 'Frage', t: 'text' }, { k: 'multi', l: 'Mehrere Antworten erlaubt', t: 'check', show: b => !b.consent },
      { k: 'opts', l: 'Antwortmöglichkeiten – je Zeile eine', t: 'lines', rows: 5, get: b => (b.opts || []).join('\n'), set: (b, v) => { b.opts = v.split('\n').map(x => x.trim()).filter(Boolean); } },
      { k: 'text', l: 'Erklärung über den Antworten (optional)', t: 'lines', rows: 3, get: b => b.text || '', set: (b, v) => { b.text = v.trim(); } },
      { k: 'consent', l: '✍ Das ist die Einwilligung zur Weitergabe (die erste Antwort bedeutet „Ja“)', t: 'check', show: b => !b.multi }, { k: 'hint', l: 'Hinweis unter der Frage (optional)', t: 'text' }, { k: 'share', l: '↪ Darf mit Einwilligung an die nächste Klassleitung weitergegeben werden (nur in Gesprächsbögen)', t: 'check' }],
    matrix: [{ k: 'q', l: 'Frage / Arbeitsauftrag', t: 'text' }, { k: 'items', l: 'Aussagen – je Zeile eine', t: 'lines', rows: 8, get: b => (b.items || []).join('\n'), set: (b, v) => { b.items = v.split('\n').map(x => x.trim()).filter(Boolean); } },
      { k: 'cols', l: 'Spalten (mit Komma getrennt, z. B. +3, +2, +1, −1, −2, −3)', t: 'lines', rows: 2, get: b => (b.cols || []).join(', '), set: (b, v) => { b.cols = String(v).split(/\s*,\s*/).map(x => x.trim()).filter(Boolean); } }, { k: 'hint', l: 'Hinweis unter der Frage (optional)', t: 'text' }, { k: 'share', l: '↪ Darf mit Einwilligung an die nächste Klassleitung weitergegeben werden (nur in Gesprächsbögen)', t: 'check' }],
    open: [{ k: 'q', l: 'Frage', t: 'text' }, { k: 'rows', l: 'Zeilen (1 = kurze Antwort)', t: 'number' }, { k: 'hint', l: 'Hinweis unter der Frage (optional)', t: 'text' }, { k: 'share', l: '↪ Darf mit Einwilligung an die nächste Klassleitung weitergegeben werden (nur in Gesprächsbögen)', t: 'check' }],
    datefield: [{ k: 'q', l: 'Frage', t: 'text' }, { k: 'hint', l: 'Hinweis unter der Frage (optional)', t: 'text' }, { k: 'share', l: '↪ Darf mit Einwilligung an die nächste Klassleitung weitergegeben werden (nur in Gesprächsbögen)', t: 'check' }],
    sort: [{ k: 'title', l: 'Überschrift', t: 'text' }, { k: 'groups', l: 'Gruppen und Begriffe', t: 'lines', rows: 6, help: 'Je Zeile eine Gruppe: „Gruppe: Begriff, Begriff, Begriff“',
      get: b => (b.groups || []).map(g => `${g.name}: ${(g.items || []).join(', ')}`).join('\n'),
      set: (b, v) => { b.groups = v.split('\n').map(l => l.match(/^([^:]{1,60}):\s*(.*)$/)).filter(Boolean).map(m => ({ name: m[1].trim(), items: m[2].split(/\s*[,;]\s*/).map(x => x.trim()).filter(Boolean) })); } }, MIXF(), XP],
    order: [{ k: 'title', l: 'Überschrift', t: 'text' }, { k: 'words', l: 'Satzpuzzle: Wörter nebeneinander (sonst Abschnitte untereinander)', t: 'check' },
      { k: 'items', l: 'Richtige Reihenfolge', t: 'lines', rows: 6, help: 'Satzpuzzle: Teile mit „ / “ trennen, z. B. I / have / never / been / to London. Abschnitte: je Zeile einer.',
        get: b => b.words ? (b.items || []).join(' / ') : (b.items || []).map(x => plain(x)).join('\n'),
        set: (b, v) => { b.items = b.words ? v.split(/\s*\/\s*|\n/).map(x => x.trim()).filter(Boolean) : v.split('\n').map(x => esc(x.trim())).filter(Boolean); } },
      { k: 'alts', l: 'Weitere richtige Reihenfolgen (optional)', t: 'lines', rows: 3, show: b => b.words, help: 'Je Zeile eine, mit denselben Teilen, z. B. Never / have / I / been / to London',
        get: b => (b.alts || []).map(a => a.join(' / ')).join('\n'), set: (b, v) => { b.alts = v.split('\n').map(l => l.split(/\s*\/\s*/).map(x => x.trim()).filter(Boolean)).filter(a => a.length > 1); } }, MIXF(), XP],
    essay: [{ k: 'title', l: 'Titel', t: 'text' }, { k: 'hand', l: '📷 Handschriftlich: die Schüler fotografieren ihre Lösung auf Papier (statt zu tippen)', t: 'check' }, { k: 'lines', l: 'Höhe des Antwortfelds in Zeilen', t: 'number', show: b => !b.hand }, { k: 'rubric', l: 'Erwartungshorizont', t: 'rubric' },
      { k: 'solution', l: 'Musterlösung', t: 'lines', rows: 7, show: b => b.hand, get: b => b.solution || '', set: (b, v) => { b.solution = v.replace(/\s+$/, ''); },
        help: 'Text, Formeln in LaTeX zwischen $…$ (z. B. $F = m \\cdot a$) oder $$…$$. Nie Teil der Prüfung auf den Schüler-Geräten – sehen nur du, die Respizienz und nach dem Veröffentlichen die Schüler auf ihrer Ergebnisseite.' }, { k: 'img', l: 'Bild oder GIF zur Aufgabe', t: 'image' }, { k: 'imgSize', l: 'Größe des Bildes', t: 'select', o: [['', 'klein'], ['gross', 'groß – ganze Breite des Bausteins']], show: b => !!b.img }],
    app: [{ k: 'title', l: 'Titel', t: 'text' }, { k: 'app', l: 'App', t: 'select', o: [['jpad', '☕ JPad (Java)'], ['qpad', '🗄 QPad (SQL) – noch nicht verfügbar'], ['flowpad', '🔀 FlowPad – noch nicht verfügbar']] },
      { k: 'project', l: 'Projekt (optional)', t: 'text', help: 'Aufgaben mit demselben Projektnamen (z. B. Rakete) bauen aufeinander auf: Beim ersten Öffnen bekommt eine Aufgabe eine Kopie des Codes der Aufgabe davor; danach hat sie ihren eigenen Stand und wird damit bewertet. Startcode meist nur bei der ersten Aufgabe – eigener Startcode beginnt neu.' },
      { k: 'files', l: 'Startcode (je Datei; leer = Schüler beginnen mit einem leeren Hauptprogramm)', t: 'appfiles' },
      { k: 'expect', l: 'Erwartete Ausgabe (leer = Ausgabe wird nicht geprüft)', t: 'lines', rows: 3, get: b => b.expect || '', set: (b, v) => { b.expect = v; } },
      { k: 'expectAlt', l: 'Weitere richtige Ausgaben (optional, je Zeile eine Lösungsalternative)', t: 'lines', rows: 2, show: b => !!b.expect, get: b => (b.expectAlt || []).join('\n'), set: (b, v) => { b.expectAlt = v.split('\n').map(x => x.replace(/\s+$/, '')).filter(x => x.trim()); } },
      { k: 'compare', l: 'Vergleich der Ausgabe', t: 'select', o: [['enthaelt', 'Ausgabe enthält diesen Text wörtlich (Leerzeichen und Zeilenumbrüche egal)'], ['tolerant', 'Tolerant: enthält diesen Text – auch Groß/Klein und Satzzeichen egal, Zahlen gerundet'], ['gleich', 'Ausgabe genau gleich (bis auf Leerzeichen am Zeilenende)']], show: b => !!b.expect },
      { k: 'needs', l: 'Muss im Code vorkommen (je Zeile eins, z. B. while)', t: 'lines', rows: 3, get: b => (b.needs || []).join('\n'), set: (b, v) => { b.needs = v.split('\n').map(x => x.trim()).filter(Boolean); } },
      { k: 'rubric', l: 'Erwartungshorizont (optional – dann bewertest du, die Prüfungen oben sind nur Hinweise)', t: 'rubric' },
      { k: 'solution', l: 'Musterlösung (nur für dich bei der Korrektur)', t: 'code' }, { k: 'img', l: 'Bild oder GIF zur Aufgabe', t: 'image' }, { k: 'imgSize', l: 'Größe des Bildes', t: 'select', o: [['', 'klein'], ['gross', 'groß – ganze Breite des Bausteins']], show: b => !!b.img }],
    widget: [
      { k: 'title', l: 'Forschungsfrage', t: 'text', show: b => b.kind === 'experiment' }, { k: 'title', l: 'Überschrift (optional)', t: 'text', show: b => b.kind !== 'experiment' },
      { k: 'html', l: 'Einleitungstext (optional) – auch direkt im Baustein änderbar', t: 'lines', rows: 3, show: b => b.kind !== 'experiment', get: b => unLite(b.html), set: (b, v) => { b.html = mdLite(v); } },
      { k: 'intro', l: 'Einleitungstext (optional) – auch direkt im Baustein änderbar', t: 'lines', rows: 3, show: b => b.kind === 'experiment', get: b => unLite(b.intro), set: (b, v) => { b.intro = mdLite(v); } },
      { k: 'hyp', l: 'Hypothese (Lücken als [[erwartet|andere Möglichkeit|…]] – jede Wahl zählt, die erste Möglichkeit zeigt die Messung)', t: 'lines', rows: 3, show: b => b.kind === 'experiment', get: b => unLite(b.hyp), set: (b, v) => { b.hyp = mdLite(v); } },
      { k: 'vars', l: 'Größen – je Zeile eine', t: 'lines', rows: 4, show: b => b.kind === 'experiment', help: 'Name Symbol in Einheit = Werte, z. B. „Kraft F in N = Isaac 30, Anne 60, Vater 90“; mit „| fest“ bleibt die Größe gleich (faire Messreihe).',
        get: b => (b.vars || []).map(varToTextCore).join('\n'), set: (b, v) => { const V = v.split('\n').map(parseVarCore).filter(x => x && x.opts.length); if (V.length) b.vars = V; } },
      { k: 'res', l: 'Ergebnis und Rechenvorschrift', t: 'lines', rows: 1, show: b => b.kind === 'experiment', help: 'z. B. „Zusatzgeschwindigkeit Δv in m/s = F · Δt / m“ – mit den Symbolen der Größen, + − · / und Klammern.',
        get: b => b.res ? `${b.res.name && b.res.name !== b.res.sym ? b.res.name + ' ' : ''}${b.res.sym}${b.res.unit ? ' in ' + b.res.unit : ''} = ${b.res.f}` : '',
        set: (b, v) => { const m = v.match(/^(.*?)=(.*)$/); if (!m) return; const r = parseVarCore(m[1] + '= 0'); if (r) b.res = { name: r.name, sym: r.sym, unit: r.unit, f: m[2].trim() }; } },
      { k: 'anim', l: 'Animation', t: 'select', show: b => b.kind === 'experiment', o: [['', 'Messanzeige'], ['wagen', 'Wagen wird angeschoben (Größen in N, kg und s)']] },
      { k: 'evalHtml', l: 'Auswertung (Lückentext mit [[Antwort]])', t: 'lines', rows: 3, show: b => b.kind === 'experiment', get: b => unLite(b.evalHtml), set: (b, v) => { b.evalHtml = mdLite(v); } },
      { k: 'extra', l: 'Ablenker für die Auswertung', t: 'list', ph: 'Begriff', show: b => b.kind === 'experiment' },
      { k: 'concl', l: 'Schlussfolgerung (erscheint am Ende als Merksatz)', t: 'lines', rows: 2, show: b => b.kind === 'experiment', get: b => unLite(b.concl), set: (b, v) => { b.concl = mdLite(v); } },
      { k: 'code', l: 'HTML des Widgets', t: 'code', show: b => b.kind !== 'experiment', help: 'Läuft geschützt in einem eigenen Rahmen (Skripte erlaubt, kein Zugriff auf die Seite). pfDone() meldet „erledigt“. Eingaben in Feldern merkt pathfinder selbst (auch nach dem Neuladen); eigener Zustand: pfSave(x), zurück per Ereignis „pfstate“ (event.detail).' },
      { k: 'check', l: 'Zählt als Aufgabe (erledigt, sobald das HTML pfDone() aufruft)', t: 'check', show: b => b.kind !== 'experiment' },
      { k: 'h', l: 'Feste Höhe in Pixeln (0 = passt sich selbst an)', t: 'number', show: b => b.kind !== 'experiment' }, XP],
    lock: [{ k: 'after', l: 'Frei, sobald gelöst ist:', t: 'target' }],
    code: [{ k: 'lang', l: 'Sprache', t: 'select', o: [['java', 'Java'], ['python', 'Python'], ['sql', 'SQL'], ['text', 'Text']] }, { k: 'file', l: 'Dateiname über dem Code (optional)', t: 'text' }, { k: 'mark', l: 'Zeilen hervorheben (z. B. 3-5)', t: 'text', show: () => !!doc.skin }, { k: 'nocopy', l: 'ohne Knopf (nur zum Anschauen, z. B. wenn der Code schon im Projekt steht oder eine Aufgabe verraten würde)', t: 'check' }],
    uml: [{ k: 'name', l: 'Klassenname', t: 'text' }, { k: 'attrs', l: 'Attribute', t: 'list', ph: 'Attribut' }, { k: 'methods', l: 'Methoden', t: 'list', ph: 'Methode' }],
  };
  const getP = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
  /** Deko im schmalen Streifen neben Baustein bzw. Station (nicht in Prüfungen, Befragungen und fremden Designs) */
  const DEKO_FIELDS = wo => doc.skin || NOLEARN() ? [] : [{ k: 'deko.src', l: 'Deko ' + wo, t: 'image' },
    { k: 'deko.side', l: 'Deko-Streifen', t: 'select', o: [['rechts', 'rechts'], ['links', 'links']], show: x => !!x.deko?.src, help: 'Schmuck neben dem Inhalt, z. B. herunterhängende Kabel oder Ranken (am besten ein schmales, hochkantes SVG). Auf schmalen Bildschirmen wird er ausgeblendet.' }];
  const dekoTidy = x => { if (x && x.deko && !x.deko.src) delete x.deko; else if (x?.deko && !x.deko.side) x.deko.side = 'rechts'; };
  let dlg = null;
  function closeDlg(apply) { if (!dlg) return; if (apply) dlg.apply(); dlg.el.remove(); dlg.bd.remove(); dlg = null; }
  function dialog(cls = '') {
    const bd = document.createElement('div'); bd.className = 'ed-backdrop' + (cls.includes('dock') ? ' clear' : '');
    const el = document.createElement('div'); el.className = 'ed-dlg ' + cls; el.setAttribute('role', 'dialog');
    document.body.append(bd, el); return { el, bd };
  }
  /** Einstellungen als Dialog – oder, auf breiten Bildschirmen, in der Seitenleiste rechts */
  function openForm(id) {
    if (id !== 'cert' && panelFits()) { showPanel(id); return; }
    const { el, bd } = dialog(id === 'cert' ? '' : 'dock'); bd.onclick = () => closeDlg(true);
    dlg = { el, bd, apply: () => { } };
    dlg.apply = formUI(el, id, { live: false });
  }
  /** Formular für Baustein, Station oder Zertifikat. live: Änderungen wirken sofort (Seitenleiste), sonst erst mit „Fertig“. */
  function formUI(el, id, { live }) {
    let fields, b, title, apply;
    if (id === 'cert') {
      b = clone(doc.cert); title = '★ Zertifikat';
      fields = [{ k: 'on', l: 'Zertifikat am Ende anbieten', t: 'check' },
        { k: 'need', l: 'Erreichbar, wenn …', t: 'select', o: [['immer', 'immer – als „Nachweis“ mit dem aktuellen Stand'], ['alle', 'alle Aufgaben gelöst sind'], ['pct', 'ein Mindestanteil gelöst ist']] },
        { k: 'pct', l: 'Mindestanteil in %', t: 'number', show: x => x.need === 'pct' },
        { k: 'text', l: 'Text auf dem Zertifikat', t: 'text', help: '„Max Muster … hat den Lernpfad erfolgreich bearbeitet.“' },
        { k: 'show.zeit', l: 'Bearbeitungszeit zeigen', t: 'check' }, { k: 'show.tipps', l: 'Benutzte Tipps und Lösungshilfen zeigen', t: 'check' },
        { k: 'show.quiz', l: 'Ergebnis je Station zeigen', t: 'check' }, { k: 'show.xp', l: 'XP zeigen (Challenge)', t: 'check' }];
      apply = () => { doc.cert = b; commit(); render(); };
    } else if (id.startsWith('st:')) {
      const s = doc.stations.find(x => x.id === id.slice(3)); b = live ? s : { hide: !!s.hide, title: s.title, sub: s.sub, nr: s.nr || '', check: s.check, step: !!s.step, anim: s.anim || '' }; title = '⚙ Station';
      fields = [...(doc.skin ? [] : [{ k: 'hide', l: 'Ausblenden', t: 'switch', help: EXAMF() ? 'Schüler sehen diesen Teil nicht, er zählt nicht in die Bewertung – die übrigen werden neu durchnummeriert' : 'Schüler sehen die Station nicht, ihre Aufgaben zählen nicht – die übrigen werden neu durchnummeriert' }]), { k: 'title', l: 'Titel', t: 'text' }, { k: 'sub', l: 'Untertitel', t: 'text' }, { k: 'nr', l: 'Eigenes Zeichen statt Nummer (z. B. ✂)', t: 'text', help: 'leer = automatische Nummer' }, { k: 'check', l: 'Haken „Station erledigt“ am Ende', t: 'check' }, { k: 'step', l: 'Schrittweise aufdecken: nach jeder Aufgabe geht es erst weiter, wenn sie gelöst ist', t: 'check', show: () => !EXAMF() }, { k: 'anim', l: 'Animation des Stationstitels', t: 'select', o: ANIM_OPTS },
        { k: 'appView', l: 'App in dieser Station', t: 'select', show: () => plugins.some(p => p.id === 'papp'), o: [['', 'automatisch – erscheint, sobald eine App-Aufgabe kommt'], ['aus', 'ausblenden – Lernpfad in voller Breite'], ['ein', 'einblenden']] }, ...DEKO_FIELDS('neben der Station')];
      if (!live) b.deko = s.deko ? clone(s.deko) : undefined;
      apply = () => { Object.assign(s, b); if (s.hide && !doc.stations.some(x => !x.hide)) { s.hide = b.hide = false; toast(EXAMF() ? 'Der letzte sichtbare Teil bleibt sichtbar.' : 'Die letzte sichtbare Station bleibt sichtbar.'); }
        if (!s.appView) delete s.appView; if (!s.hide) delete s.hide; dekoTidy(s); commit(); render(); };
    } else {
      const r = findBlock(id); b = live ? r.b : clone(r.b); const t = def(b);
      fields = [...(doc.skin ? [] : [{ k: 'hide', l: 'Ausblenden', t: 'switch', help: 'Für Schüler nicht sichtbar' }]), ...((EXAMF() && t?.examForm) || t?.form || FORMS[b.type] || []), ...DEKO_FIELDS('neben dem Baustein')];
      title = b.type === 'info' ? (INFO_KINDS[b.kind]?.[0] + ' ' + INFO_KINDS[b.kind]?.[1]) : b.type === 'widget' && b.kind !== 'experiment' ? '🧩 Eigenes Widget' : (t?.ic || '') + ' ' + (t?.n || b.type);
      apply = () => { dekoTidy(b); const rr = findBlock(id); if (rr) rr.st.blocks[rr.i] = b; commit(); render(); };
    }
    if (live) apply = () => { dekoTidy(b); softCommit(); render(); };
    const changed = () => { if (live) apply(); };
    const takeBtn = (kind, k) => host.selectedCell ? `<button class="take" data-take="${kind}" data-tk="${k}">${kind === 'cell' ? '▦ gewählte Zelle' : 'fx aus ' + esc(host.name || 'App')}</button>` : '';
    const draw = () => {
      let h = live ? `<div class="pf-ptitle">${esc(title)}</div><div class="ed-form">` : `<header><b>${esc(title)}</b><button data-x="cancel">Abbrechen</button><button class="ok" data-x="ok">Fertig</button></header><div class="ed-form">`;
      fields.forEach(f => {
        if (f.show && !f.show(b)) return;
        const v = getP(b, f.k), help = f.help ? `<span class="help">${esc(f.help)}</span>` : '';
        if (FIELDS[f.t]) { h += FIELDS[f.t].html(f, v, b, ctx); return; }
        if (f.t === 'text') h += `<label>${esc(f.l)}<input type="text" data-k="${f.k}" value="${esc(plain(v ?? ''))}">${help}</label>`;
        else if (f.t === 'number') h += `<label>${esc(f.l)}<input type="number" min="0" data-k="${f.k}" value="${esc(v ?? 0)}">${help}</label>`;
        else if (f.t === 'check') h += `<label class="chk"><input type="checkbox" data-k="${f.k}"${v ? ' checked' : ''}>${esc(f.l)}</label>`;
        else if (f.t === 'switch') h += `<label class="pf-sw"><input type="checkbox" role="switch" data-k="${f.k}"${v ? ' checked' : ''}><i aria-hidden="true"></i><span><b>${esc(f.l)}</b>${f.help ? `<small>${esc(f.help)}</small>` : ''}</span></label>`;
        else if (f.t === 'shown') h += `<label class="chk"><input type="checkbox" data-k="${f.k}"${v ? '' : ' checked'}>${esc(f.l)}</label>${help}`;
        else if (f.t === 'select') h += `<label>${esc(f.l)}<select data-k="${f.k}">${f.o.map(([k, n]) => `<option value="${k}"${k === (v ?? '') ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>${help}</label>`;
        else if (f.t === 'code') h += `<label>${esc(f.l)}<textarea class="mono" data-k="${f.k}" style="min-height:220px" spellcheck="false">${esc(v)}</textarea>${help}</label>`;
        else if (f.t === 'lines') h += `<label>${esc(f.l)}<textarea data-lines="${f.k}" rows="${f.rows || 5}" spellcheck="false" autocapitalize="off">${esc(f.get(b))}</textarea>${help}</label>`;
        else if (f.t === 'cell') h += `<div class="row"><label>${esc(f.l)}<input type="text" class="mono" data-k="${f.k}" value="${esc(v)}" placeholder="D2" autocapitalize="characters"></label>${takeBtn('cell', f.k)}</div>`;
        else if (f.t === 'formula') h += `<div class="row"><label>${esc(f.l)}<input type="text" class="mono" data-k="${f.k}" value="${esc(v)}" placeholder="=B2*C2" autocapitalize="off" autocorrect="off" spellcheck="false">${help}</label>${takeBtn('formula', f.k)}</div>`;
        else if (f.t === 'list') h += `<label>${esc(f.l)}</label>${f.vis ? '<span class="help">👁 = für Schüler sichtbar · antippen zum Verbergen</span>' : ''}<div class="list">${(v || []).map((t, i) => `<div class="it">${f.vis ? (hid => `<button class="pf-tipeye${hid ? ' off' : ''}" data-lvis="${f.vis}" data-i="${i}" aria-pressed="${!hid}" title="${hid ? 'verborgen – antippen zum Zeigen' : 'sichtbar – antippen zum Verbergen'}">${hid ? '🙈' : '👁'}</button>`)(!!(b[f.vis] || [])[i]) : ''}<input type="text" data-li="${f.k}" data-i="${i}" value="${esc(plain(t))}" placeholder="${esc(f.ph)} ${i + 1}"><button data-ldel="${f.k}" data-i="${i}" aria-label="entfernen">✕</button></div>`).join('')}<button class="add" data-ladd="${f.k}">＋ ${esc(f.ph)}</button></div>`;
        else if (f.t === 'qs') h += `<label>${esc(f.l)}</label>${v.map((q, qi) => `<fieldset><legend>Frage ${qi + 1}</legend><input type="text" data-qq="${qi}" value="${esc(plain(q.q))}" placeholder="Frage"><div class="list">${q.opts.map((o, i) => `<div class="it"><input type="radio" name="ok${qi}" data-qok2="${qi}.${i}"${o.ok ? ' checked' : ''} title="richtig" style="width:24px;height:24px"><input type="text" data-qt="${qi}.${i}" value="${esc(plain(o.t))}" placeholder="Antwort ${i + 1}"><button data-qodel="${qi}.${i}" aria-label="entfernen">✕</button></div><div class="it" style="padding-left:30px"><input type="text" data-qfb="${qi}.${i}" value="${esc(plain(o.fb))}" placeholder="Rückmeldung zu dieser Antwort (optional)" style="font-size:13px"></div>`).join('')}<div class="row" style="align-items:center"><button class="add" data-qoadd="${qi}">＋ Antwort</button>${v.length > 1 ? `<button class="add" data-qdel="${qi}">Frage entfernen</button>` : ''}</div></div></fieldset>`).join('')}<button class="add" data-qadd="1">＋ Frage</button>`;
        else if (f.t === 'rubric') h += `<label>${esc(f.l)}</label><span class="help">Teilaspekte mit Punkten – nur für dich bei der Korrektur, Schüler sehen sie nicht. Die Summe sind die Punkte der Aufgabe.</span><div class="list">${(v || []).map((r, i) => `<div class="it"><input type="text" data-rt="${i}" value="${esc(r.t)}" placeholder="Teilaspekt, z. B. nennt das Trägheitsprinzip"><input type="number" min="0" step="0.5" inputmode="decimal" data-rp="${i}" value="${esc(r.p)}" style="width:4.5em;flex:none" aria-label="Punkte"><button data-rdel="${i}" aria-label="entfernen">✕</button></div>`).join('')}<button class="add" data-radd="1">＋ Teilaspekt</button></div>`;
        else if (f.t === 'appfiles') h += `<label>${esc(f.l)}</label><div class="list">${(v || []).map((x, i) => `<div class="it" style="flex-wrap:wrap"><input type="text" data-afn="${i}" value="${esc(x.name)}" placeholder="Dateiname, z. B. Rakete" style="flex:1"><button data-afdel="${i}" aria-label="Datei entfernen">✕</button><textarea class="mono" data-aft="${i}" rows="6" spellcheck="false" autocapitalize="off" style="width:100%">${esc(x.text)}</textarea></div>`).join('')}<button class="add" data-afadd="1">＋ Datei</button></div>`;
        else if (f.t === 'pairs') h += `<label>${esc(f.l)}</label><div class="list">${v.map((p, i) => `<div class="it"><input type="text" data-pa="${i}" value="${esc(p.a)}" placeholder="Karte"><span>→</span><input type="text" data-pb="${i}" value="${esc(p.b)}" placeholder="passt zu"><button data-pdel="${i}" aria-label="entfernen">✕</button></div>`).join('')}<button class="add" data-padd="1">＋ Paar</button></div>`;
        else if (f.t === 'image') h += `<label>${esc(f.l)}</label><div class="imgprev">${v ? `<img src="${v}" alt="">` : ''}<label class="take" style="display:inline-flex;align-items:center;cursor:pointer">🖼 ${v ? 'Anderes Bild' : 'Bild/GIF wählen'}<input type="file" accept="image/*" data-img="${f.k}" hidden></label>${v ? `<button class="add" data-imgdel="${f.k}">entfernen</button>` : ''}</div><span class="help">Große Fotos werden verkleinert, GIFs bleiben animiert.</span>`;
        else if (f.t === 'file') h += `<label>${esc(f.l)}</label><div class="imgprev"><span class="help">${v ? `${esc(b.name)} · ${Math.round(v.length * .75 / 1024)} KB` : 'noch keine Datei'}</span><label class="take" style="display:inline-flex;align-items:center;cursor:pointer">📎 Datei wählen<input type="file" data-file="${f.k}" hidden></label></div>`;
        else if (f.t === 'figure') h += `<label>${esc(f.l)}</label><div class="ed-figs">${Object.entries(FIGURES).map(([k, F]) => `<button data-fig="${k}" title="${esc(F.n)}" aria-pressed="${v === F.src}"><img src="${F.src}" alt=""><span>${esc(F.n)}</span></button>`).join('')}</div>`;
        else if (f.t === 'grid') { const R = v.length, C = v[0]?.length || 0; h += `<label>${esc(f.l)}: ${R} Zeilen × ${C} Spalten</label><div class="row" style="flex-wrap:wrap"><button class="add" data-g="r+">＋ Zeile</button><button class="add" data-g="r-">− Zeile</button><button class="add" data-g="c+">＋ Spalte</button><button class="add" data-g="c-">− Spalte</button></div>`; }
        else if (f.t === 'target') { const o = doc.stations.flatMap(s => s.blocks.filter(isCheck).map(x => [x.id, s.title + ' · ' + blockLabel(x)])); h += `<label>${esc(f.l)}<select data-k="${f.k}"><option value="">– bitte wählen –</option>${o.map(([k, n]) => `<option value="${k}"${k === v ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select><span class="help">Alles unter der Sperre (bis zum Ende der Station) wird erst danach frei.</span></label>`; }
      });
      el.innerHTML = h + '</div>';
    };
    draw();
    el.addEventListener('input', e => {
      const t = e.target, d = t.dataset;
      for (const F of Object.values(FIELDS)) F.input?.(t, b, draw);
      if (d.k) { const f = fields.find(x => x.k === d.k); let v = t.type === 'checkbox' ? (f?.t === 'shown' ? !t.checked : t.checked) : t.type === 'number' ? +t.value : t.value; if (f?.t === 'cell') v = v.toUpperCase().replace(/\s/g, ''); setPath(b, d.k, v); if (t.tagName === 'SELECT' || t.type === 'checkbox') draw(); }
      if (d.li) getP(b, d.li)[+d.i] = esc(t.value);
      if (d.qq != null) b.qs[+d.qq].q = esc(t.value);
      if (d.qt) { const [qi, i] = d.qt.split('.').map(Number); b.qs[qi].opts[i].t = esc(t.value); }
      if (d.qfb) { const [qi, i] = d.qfb.split('.').map(Number); b.qs[qi].opts[i].fb = esc(t.value); }
      if (d.qok2) { const [qi, i] = d.qok2.split('.').map(Number); b.qs[qi].opts.forEach((o, k) => o.ok = k === i); }
      if (d.rt != null) b.rubric[+d.rt].t = t.value;
      if (d.rp != null) { b.rubric[+d.rp].p = Math.max(0, +t.value || 0); const s = b.rubric.reduce((a, r) => a + (+r.p || 0), 0); if (s > 0) b.pts = s; }
      if (d.lines) fields.find(x => x.k === d.lines)?.set(b, t.value);
      if (d.afn != null) b.files[+d.afn].name = t.value.replace(/\.(java|sql)$/i, '').replace(/[^\wÄÖÜäöüß-]+/g, '');
      if (d.aft != null) b.files[+d.aft].text = t.value;
      if (d.pa != null) b.pairs[+d.pa].a = t.value;
      if (d.pb != null) b.pairs[+d.pb].b = t.value;
      changed();
    });
    el.addEventListener('change', async e => {
      const t = e.target;
      if (t.dataset.img && t.files[0]) { const url = await loadImage(t.files[0]); if (url) { setPath(b, t.dataset.img, url); draw(); } }
      if (t.dataset.file && t.files[0]) { const f = t.files[0]; if (f.size > 5e6) toast('⚠ Die Datei ist größer als 5 MB.'); const url = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(f); }); b.data = String(url).split(',')[1]; if (!b.name) b.name = f.name; draw(); }
      if (t.dataset.img || t.dataset.file) changed(); // „change“ kommt auch beim Verlassen eines Textfelds – dann nicht neu zeichnen
    });
    el.addEventListener('click', e => {
      const t = e.target.closest('button'); if (!t) return;
      const d = t.dataset;
      if (d.x) { closeDlg(d.x === 'ok'); return; }
      for (const F of Object.values(FIELDS)) F.click?.(d, b, draw, ctx);
      if (d.ladd) {
        const L = getP(b, d.ladd); L.push('');
        // Standard: der letzte Tipp ist für Schüler verborgen (meist verrät er fast die Lösung) – ab zwei Tipps
        const F = fields.find(x => x.k === d.ladd);
        if (F?.vis && L.length >= 2) { const a = b[F.vis] = b[F.vis] || []; while (a.length < L.length) a.push(false); const prev = L.length - 2; if (L.length === 2 || a[prev]) { a[prev] = false; a[L.length - 1] = true; } }
        draw(); $$(`[data-li]`, el).pop()?.focus();
      }
      if (d.ldel) { getP(b, d.ldel).splice(+d.i, 1); const F = fields.find(x => x.k === d.ldel); if (F?.vis && b[F.vis]) b[F.vis].splice(+d.i, 1); draw(); }
      if (d.lvis) { const a = b[d.lvis] = b[d.lvis] || []; a[+d.i] = !a[+d.i]; draw(); }
      if (d.qadd) { b.qs.push({ q: '', opts: [{ t: '', ok: true, fb: '' }, { t: '', ok: false, fb: '' }] }); draw(); }
      if (d.qdel) { b.qs.splice(+d.qdel, 1); draw(); }
      if (d.qoadd) { b.qs[+d.qoadd].opts.push({ t: '', ok: false, fb: '' }); draw(); }
      if (d.qodel) { const [qi, i] = d.qodel.split('.').map(Number); b.qs[qi].opts.splice(i, 1); draw(); }
      if (d.radd) { b.rubric = b.rubric || []; b.rubric.push({ t: '', p: 1 }); b.pts = b.rubric.reduce((a, r) => a + (+r.p || 0), 0); draw(); $$('[data-rt]', el).pop()?.focus(); }
      if (d.rdel) { b.rubric.splice(+d.rdel, 1); const s = b.rubric.reduce((a, r) => a + (+r.p || 0), 0); if (s > 0) b.pts = s; draw(); }
      if (d.afadd) { b.files = b.files || []; b.files.push({ name: '', text: '' }); draw(); $$('[data-afn]', el).pop()?.focus(); }
      if (d.afdel) { b.files.splice(+d.afdel, 1); draw(); }
      if (d.padd) { b.pairs.push({ a: '', b: '' }); draw(); }
      if (d.pdel) { b.pairs.splice(+d.pdel, 1); draw(); }
      if (d.imgdel) { setPath(b, d.imgdel, ''); draw(); }
      if (d.fig) { const F = FIGURES[d.fig]; const old = Object.values(FIGURES).find(x => x.name === b.name); b.img = F.src; if (!b.name || old) b.name = F.name; draw(); }
      if (d.g) { const R = b.rows, C = R[0]?.length || 1; if (d.g === 'r+') R.push(Array(C).fill('')); if (d.g === 'r-' && R.length > 1) R.pop(); if (d.g === 'c+') R.forEach(r => r.push('')); if (d.g === 'c-' && C > 1) R.forEach(r => r.pop()); draw(); }
      if (d.take === 'cell') { const a = host.selectedCell(); setPath(b, d.tk, a); draw(); toast(`Zelle ${a} übernommen`); }
      if (d.take === 'formula') { const a = host.selectedCell(), f = host.cellFormula?.(a); if (!f || !String(f).startsWith('=')) { toast(`In ${a} steht keine Formel – erst eine Formel eintragen.`); return; } setPath(b, d.tk, f); const ck = d.tk.replace(/target$/, 'cell'); if (ck !== d.tk) setPath(b, ck, a); draw(); toast(`${a}: ${esc(f)} übernommen`); }
      changed();
    });
    return apply;
  }
  async function loadImage(file) {
    if (file.type === 'image/gif' || file.type === 'image/svg+xml') { if (file.size > 3e6) toast(`⚠ Das Bild ist ${(file.size / 1e6).toFixed(1)} MB groß – das macht den Lernpfad schwer.`, 3500); return await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(file); }); }
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
    const max = 1600, sc = Math.min(1, max / img.naturalWidth), c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * sc); c.height = Math.round(img.naturalHeight * sc);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const png = file.type === 'image/png' && file.size < 400e3;
    return c.toDataURL(png ? 'image/png' : 'image/jpeg', .85);
  }

  /* ---------- Design-Fenster ---------- */
  function openDesign() {
    if (panelFits()) { panelOpen && (panelWhat === 'design' || panelWhat === 'look') ? hidePanel() : showPanel('design'); return; }
    const { el, bd } = dialog('dock'); bd.onclick = () => closeDlg(true);
    dlg = { el, bd, apply: () => commit() };
    designUI(el, false);
  }
  const PATTERNS = [['punkte', '• •', 'Punkte'], ['raster', '▦', 'Raster'], ['keins', '–', 'kein Muster'], ...['✦', '★', '♥', '⚡', '💡', '🧪', '⚛', '✏️', '🐾', '{ }', '01', '＋'].map(c => [c, c, c])];
  /** Design-Fenster bei Originaldesign: Aussehen kommt aus der Vorlage; Kopf, Skript und Stile als HTML */
  function skinDesignUI(el, live) {
    el.innerHTML = `${live ? '<div class="pf-ptitle">Allgemein</div>' : '<header><b>Allgemein</b><button class="ok" data-x="ok">Fertig</button></header>'}<div class="ed-form">
      <span class="help">Dieser Lernpfad behält sein <b>Originaldesign</b>: Farben, Schriften, Bilder und Animationen kommen aus der ursprünglichen Seite. Kopfzeile, Titel, Untertitel, Lernziele, Stationen und Bausteine bearbeitest du direkt im Lernpfad. <b>▶ Vorschau</b> zeigt ihn genau so, wie ihn Schüler sehen.</span>
      ${metaUI()}
      <label>Für Fortgeschrittene</label>
      <div class="ki-btns" style="flex-direction:column;align-items:stretch">
        <button class="lp-btn alt" data-sked="before">Kopfbereich (HTML)</button>
        <button class="lp-btn alt" data-sked="after">Fußzeile und Skript</button>
        <button class="lp-btn alt" data-sked="head">Seitenkopf mit Stilen (CSS)</button>
      </div>
      <span class="help">Eingebettete Bilder stehen dort als [[bild1]], [[bild2]] … und bleiben erhalten. Die Platzhalter {{pf:title}}, {{pf:kicker}} … nicht löschen.</span>
    </div>`;
    el.onchange = e => { if (/^meta/.test(e.target.id)) { if (metaSet(e.target.id, e.target.value)) skinDesignUI(el, live); if (live) softCommit(); else commit(); } };
    el.onclick = e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.x) { closeDlg(true); return; }
      if (t.dataset.metaKo) { if (metaKoSet(t.dataset.metaKo)) { skinDesignUI(el, live); if (live) softCommit(); else commit(); } return; }
      const k = t.dataset.sked; if (!k) return;
      const box = SK.shrinkData(doc.skin[k] || ''), { el: d, bd } = dialog(); bd.onclick = () => closeDlg(false);
      const prev = dlg; dlg = { el: d, bd, apply: () => { } };
      d.innerHTML = `<header><b>${esc(t.textContent)}</b><button data-c="1">Abbrechen</button><button class="ok" data-s="1">Übernehmen</button></header><div class="ed-form"><textarea class="mono" rows="18" spellcheck="false" style="min-height:50vh">${esc(box.text)}</textarea><span class="help">Änderungen hier wirken sich auf die ganze Seite aus. ⌘Z macht sie rückgängig.</span></div>`;
      d.onclick = ev => {
        if (ev.target.closest('[data-c]')) closeDlg(false);
        if (ev.target.closest('[data-s]')) { doc.skin[k] = box.back($('textarea', d).value); closeDlg(false); commit(); render(); toast('übernommen'); }
        if (!dlg) dlg = prev;
      };
    };
  }
  const paletteDiv = d => { const c = (PALETTES[d.pal] || PALETTES[0]).l.a3 || '#f6bf3a'; return /^#[0-9a-f]{6}$/i.test(c) ? c : '#f6bf3a'; };
  /* ---------- Einordnung (Metadaten, im Lernpfad gespeichert, nicht angezeigt): Fach, Jahrgangsstufe, Lernbereich im LehrplanPLUS ---------- */
  let LPL = null, LPLwait = false;
  function metaUI() {
    if (SURVEYF() || EXAMF()) return '';
    if (!LPL && !LPLwait) { LPLwait = true; loadLp().then(m => { LPL = m; if (panelOpen && panelWhat === 'design') drawPanel(); else if (dlg) $('#metaFach')?.dispatchEvent(new Event('pf-meta')); }).catch(() => { }); }
    const m = doc.meta || {}, lbs = LPL && m.fach && m.jg ? LPL.lernbereiche(m.fach, +m.jg) : [];
    return `<fieldset><legend>Einordnung</legend>
      <div class="row"><label>Fach<input type="text" id="metaFach" list="metaFaecher" value="${esc(m.fach || '')}" placeholder="z. B. Physik" autocomplete="off"></label>
      <label>Jahrgangsstufe<select id="metaJg"><option value="">–</option>${[5, 6, 7, 8, 9, 10, 11, 12, 13].map(j => `<option value="${j}"${+m.jg === j ? ' selected' : ''}>${j}</option>`).join('')}</select></label></div>
      <div class="row"><label>Geplante Dauer in Minuten<input type="number" id="metaMin" min="5" max="600" step="5" inputmode="numeric" value="${+m.min > 0 ? +m.min : ''}" placeholder="z. B. 45"></label><span></span></div>
      <datalist id="metaFaecher">${(LPL?.FAECHER || []).map(f => `<option value="${esc(f)}">`).join('')}</datalist>
      ${lbs.length ? `<label>Lernbereich im LehrplanPLUS<select id="metaLb"><option value="">– keiner –</option>${lbs.map(x => `<option value="${esc(x.id)}"${m.lb === x.id ? ' selected' : ''}>${esc((x.nr !== '–' ? x.nr + ' ' : '') + x.t)}</option>`).join('')}</select></label>`
        : m.lbt ? `<span class="help">Lernbereich: ${esc(m.lbt)}</span>` : m.fach && m.jg ? '<span class="help">Für dieses Fach und diese Jahrgangsstufe ist kein Lehrplan hinterlegt.</span>' : ''}
      ${metaKoUI(m)}
      <span class="help">Wird im Lernpfad gespeichert, aber den Schülern nicht angezeigt – z. B. damit probe deine Lernpfade nach Fach und Jahrgangsstufe ordnet und die geplante Dauer zeigt. Der KI-Dialog trägt die Angaben selbst ein (Dauer = Umfang).</span></fieldset>`;
  }
  /** Schwerpunkte (Kompetenzbereiche des Fachs, höchstens 2) zum Antippen – nur wenn sie für das Fach hinterlegt sind */
  function metaKoUI(m) {
    const kb = LPL?.kompetenzbereiche?.(m.fach); if (!kb) return '';
    const on = m.ko?.length ? m.ko : LPL.koIds(m.fach, m.kon);
    return `<div class="meta-ko" role="group" aria-label="Kompetenz-Schwerpunkte"><span class="help">Kompetenz-Schwerpunkte (höchstens 2)</span>
      <div>${kb.pid.map((id, i) => `<button type="button" class="ed-ko" data-meta-ko="${esc(id)}" aria-pressed="${on.includes(id)}">${on.includes(id) ? '✓ ' : ''}${esc(kb.p[i])}</button>`).join('')}</div></div>`;
  }
  /** Schwerpunkt an- oder abwählen; ein dritter verdrängt den ältesten */
  function metaKoSet(id) {
    const m = { ...(doc.meta || {}) }, kb = LPL?.kompetenzbereiche?.(m.fach); if (!kb || !kb.pid.includes(id)) return false;
    let ko = (m.ko?.length ? m.ko : LPL.koIds(m.fach, m.kon)).filter(x => kb.pid.includes(x));
    ko = ko.includes(id) ? ko.filter(x => x !== id) : [...ko, id].slice(-2);
    if (ko.length) { m.ko = ko; m.kon = LPL.koNamen(m.fach, ko); } else { delete m.ko; delete m.kon; }
    if (Object.keys(m).length) doc.meta = m; else delete doc.meta;
    return true;
  }
  /** Einordnung ändern; true, wenn die Auswahl der Lernbereiche neu gezeichnet werden muss */
  function metaSet(id, v) {
    const m = { ...(doc.meta || {}) };
    if (id === 'metaFach') m.fach = v.trim(); else if (id === 'metaJg') m.jg = v ? +v : ''; else if (id === 'metaMin') { const n = Math.round(+v); m.min = n > 0 ? Math.min(600, n) : ''; } else if (id === 'metaLb') { m.lb = v; const x = v && LPL ? LPL.lernbereiche(m.fach, +m.jg).find(y => y.id === v) : null; m.lbt = x ? (x.nr !== '–' ? x.nr + ' ' : '') + x.t : ''; }
    else return false;
    if (id !== 'metaLb' && m.lb && !m.lb.startsWith(`${m.fach}|${m.jg}|`)) { delete m.lb; delete m.lbt; } // Lernbereich passt nicht mehr
    if (id === 'metaFach' && (m.ko || m.kon)) { delete m.ko; delete m.kon; } // Schwerpunkte gehören zum Fach
    for (const k of Object.keys(m)) if (m[k] === '' || m[k] == null) delete m[k];
    if (Object.keys(m).length) doc.meta = m; else delete doc.meta;
    return id !== 'metaLb' && id !== 'metaMin';
  }
  function designUI(el, live, part = 'all') {    if (doc.skin) { skinDesignUI(el, live); return; } // part (Seitenleiste): 'allg' = Art, Punkte, Einordnung · 'look' = Aussehen und Kopf · 'all' = alles (Dialog)
    const seg = (k, o, cur) => `<span class="ed-dseg" data-seg="${k}">${o.map(([v, n]) => `<button data-v="${v}" aria-pressed="${v === cur}">${n}</button>`).join('')}</span>`;
    const sel = (k, cur) => `<select data-anim-k="${k}">${ANIM_OPTS.map(([v, n]) => `<option value="${v}"${(cur || '') === v ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
    const draw = () => {
      const d = doc.design;
      const pat = d.pattern || 'punkte', custom = !PATTERNS.some(x => x[0] === pat);
      const own = d.theme === 'eigen' && !!(d.colors?.l || d.colors?.d), oneMode = own && !(d.colors.l && d.colors.d) ? (d.colors.l ? 'hell' : 'dunkel') : '';
      const ownK = own ? (oneMode ? (d.colors.l ? 'l' : 'd') : scheme() === 'dunkel' ? 'd' : 'l') : 'l', ownC = own ? d.colors[ownK] : {};
      const A = part !== 'look', L = part !== 'allg';
      el.innerHTML = `${live ? `<div class="pf-ptitle">${part === 'look' ? 'Gestaltung' : 'Allgemein'}</div>` : '<header><b>Allgemein</b><button class="ok" data-x="ok">Fertig</button></header>'}<div class="ed-form">
        ${A ? `<fieldset><legend>Art</legend>
        ${seg('form', [['lernpfad', 'Lernpfad'], ['challenge', 'Challenge'], ['pruefung', 'Digitale Prüfung'], ['befragung', 'Befragung']].filter(([v]) => formOk(v)), doc.form)}
        <span class="help">${doc.form === 'challenge' ? 'Challenge: mit XP-Leiste und Rang – spielerisch.' : SURVEYF() ? 'Befragung: Umfrage, Fragebogen oder Gesprächsbogen – Fragen ohne richtig oder falsch (Skala, Auswahl, Raster, offene Frage, Datum). Ausgefüllt wird in probe; jede Station ist ein Abschnitt.' : EXAMF() ? 'Digitale Prüfung: Punkte für jede Aufgabe, keine Tipps, Lösungen oder Sperren. Schüler sehen keine Rückmeldung; bewertet wird nach der Abgabe. Aufgaben ohne Ergebnis und Freitexte bewertest du selbst.' : 'Lernpfad: Stationen der Reihe nach, ruhig und übersichtlich.'}</span>
        ${NOLEARN() ? '' : `<label class="chk"><input type="checkbox" id="ptsIn"${doc.pointsOn ? ' checked' : ''}>Punkte für Aufgaben vergeben</label><span class="help">Die Punkte stehen links neben jeder Aufgabe, lassen sich dort anpassen und zählen im SCORM-Lernpaket.</span>`}
        ${doc.form === 'befragung' ? '' : `<label class="chk"><input type="checkbox" id="mixIn"${doc.nomix ? '' : ' checked'}>Teilaufgaben je Kind mischen</label><span class="help">Jedes Kind sieht Quizfragen und Antworten, Zuordnen-Karten, Sortier-Begriffe, Teile von Reihenfolge und Satzpuzzle sowie die Kärtchen im Lückentext in eigener, fester Reihenfolge. Die Reihenfolge der Aufgaben bleibt bei allen gleich. Einzelne Bausteine lassen sich unter ⚙ ausnehmen. Aus: für alle gleich – Karten, Teile und Kärtchen bleiben trotzdem gemischt, sonst wäre die Aufgabe schon gelöst.</span>`}
        ${EXAMF() ? '' : `<label class="chk"><input type="checkbox" id="pagesIn"${doc.pages === 'stationen' ? ' checked' : ''}>Stationen auf eigene Seiten</label><span class="help">Schüler sehen jede Station auf einer eigenen Seite und blättern mit „Weiter“ und „Zurück“. Weitere Seitenumbrüche: Baustein „Nächste Seite“ (＋ unter einem Baustein).</span>`}
        ${NOLEARN() || !opts.appFix ? '' : (() => { const ids = [...new Set(doc.stations.flatMap(s => s.blocks).filter(b => b.type === 'apptask' && b.app).map(b => b.app))], on = !!opts.papp;
          return on || ids.length === 1 ? `<label class="chk"><input type="checkbox" id="appFixIn"${on ? ' checked' : ''}> App dauerhaft einblenden</label><span class="help">${on ? 'Die App steht während der ganzen Bearbeitung neben dem Lernpfad. Ohne Haken öffnen die App-Aufgaben die App nur, bis „Erledigt“ getippt wird.' : 'Alle App-Aufgaben nutzen dieselbe App – mit Haken steht sie während der ganzen Bearbeitung neben dem Lernpfad.'}</span>` : ''; })()}
        ${NOLEARN() || doc.skin || (() => { const fT = [doc.meta?.fach, opts.fach, doc.kicker].filter(Boolean).join(' '); return fT.trim() && !RW_MINT.test(fT) && !doc.rw && !doc.stations.some(st => st.blocks.some(b => b.rw)); })() ? '' : `<label>Rechenweg an Rechenaufgaben<select id="rwViewIn">${[['', 'automatisch – in MINT-Fächern'], ['geteilt', 'geteilte Ansicht neben der Aufgabe'], ['aus', 'aus']].map(([k, n]) => `<option value="${k}"${(doc.rw?.view || '') === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        <label>Führung im Rechenweg<select id="rwGuideIn">${[['', 'halb (Standard) – Rechenart wählen und Kugeln ziehen; Einfaches (Zahlen, gleichartige Terme) rechnet die App aus'], ['gefuehrt', 'geführt – wie halb, die App schlägt den nächsten Schritt vor'], ['frei', 'frei – Rechenart wählen und Kugeln ziehen; nur Zahlen rechnet die App aus, Zusammenfassen tippen sie selbst']].map(([k, n]) => `<option value="${k}"${(doc.rw?.guide || '') === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        <label>Gegeben und Gesucht im Rechenweg<select id="rwAngIn">${[['', 'Vorschläge aus dem Text (Standard)'], ['vorgegeben', 'vorgegeben – wie an der Aufgabe eingetragen'], ['symbole', 'nur Symbole wählen – die Werte stehen schon da'], ['zusammenstellen', 'selbst zusammenstellen – Größe (mit Δ) wählen, Wert aus der Angabe zuordnen'], ['frei', 'frei eintippen']].map(([k, n]) => `<option value="${k}"${(doc.rw?.angaben || '') === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        <label>Einheiten der Angaben umrechnen<select id="rwUmIn">${[['', 'automatisch – direkt, bei Führung frei mit Vorschrift'], ['direkt', 'direkt – Einheit antippen, die App rechnet um'], ['vorschrift', 'mit Vorschrift – Schüler wählen z. B. „· 3,6“']].map(([k, n]) => `<option value="${k}"${(doc.rw?.umrechnen || '') === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        <span class="help">Werkzeug, mit dem Schüler ihren Rechenweg notieren (Gegeben, Gesucht, Formeln, Umformungen). Es erscheint an Aufgaben mit Ergebnis; einzelne Aufgaben können es anders einstellen (⚙).</span>`}
        ${NOLEARN() || (!opts.papp && !doc.stations.some(s => s.blocks.some(b => b.type === 'apptask' && b.app))) ? '' : `<label>${opts.papp ? 'App' : 'Apps'} neben dem Lernpfad<select id="appSideIn">${[['', 'rechts (Standard)'], ['links', 'links']].map(([k, n]) => `<option value="${k}"${(doc.appSide === 'links' ? 'links' : '') === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label><span class="help">${opts.papp ? 'Auf welcher Seite die App neben dem Lernpfad steht.' : 'Auf welcher Seite sich eine App öffnet, wenn eine App-Aufgabe sie aufruft.'} Schüler können die Seiten mit ⇄ am Griff selbst tauschen (gilt dann auf ihrem Gerät).</span>`}
        </fieldset>
        ${metaUI()}` : ''}
        ${L ? `<fieldset><legend>Aussehen</legend>
        ${APP_DESIGN ? `<button class="add" data-appdesign="1" title="Farben, Formen und Schrift wieder wie in der App">🧩 Design der App ${esc(opts.kiApp.name || '')} übernehmen</button>` : ''}
        <label>Farbpalette <span class="help">${d.theme === 'lumi' ? 'Lumi · hell und dunkel' : d.theme === 'grid' ? 'Hack · immer dunkel' : SIDE_THEMES[d.theme] ? SIDE_THEMES[d.theme].n + ' · ' + (scheme() === 'dunkel' ? 'dunkler' : 'heller') + ' Modus' : own ? 'eigene Farben · ' + (oneMode ? 'immer ' + oneMode : (scheme() === 'dunkel' ? 'dunkler' : 'heller') + ' Modus') : esc(PALETTES[d.pal].n) + ' · ' + (scheme() === 'dunkel' ? 'dunkler' : 'heller') + ' Modus'}</span></label><div class="ed-sw"><span class="ed-sw-lbl">Themes</span>${Object.entries(SIDE_THEMES).map(([k, t]) => `<button class="ic" data-sidet="${k}" title="${t.n} (eigener Aufbau, Stationen links, hell und dunkel)" aria-pressed="${d.theme === k}">${PAL_ICONS[k]}</button>`).join('')}<button class="ic" data-hack="1" title="Hack (immer dunkel)" aria-pressed="${d.theme === 'grid'}">${PAL_ICONS.hack}</button><button class="ic lumi" data-lumi="1" title="Lumi (Eule, Nachthimmel, Papier – immer hell)" aria-pressed="${d.theme === 'lumi'}"><img src="${LUMI_OWL}" alt="Lumi" style="image-rendering:pixelated;width:100%;height:100%;background:#221e44;border-radius:4px"></button>${(() => { // erst die Themes, dann Farbpaletten mit Effekt, dann einfache Farbpaletten (Reihenfolge in PALETTES bleibt wegen d.pal)
          const btn = (p, i) => { const c = scheme() === 'dunkel' ? p.d || p.l : p.l, on = !['grid', 'lumi', 'eigen'].includes(d.theme) && !SIDE_THEMES[d.theme] && i === d.pal; return PAL_ICONS[p.fx] ? `<button class="ic" data-pal="${i}" title="${esc(p.n)}" aria-pressed="${on}">${PAL_ICONS[p.fx]}</button>` : `<button data-pal="${i}" title="${esc(p.n)}" aria-pressed="${on}" style="background:${c.bg}"><span style="background:${c.a1}"></span><span style="background:${c.a2}"></span><span style="background:${c.a3}"></span></button>`; };
          const all = PALETTES.map((p, i) => [p, i]), fx = all.filter(([p]) => PAL_ICONS[p.fx]), plainP = all.filter(([p]) => !PAL_ICONS[p.fx]);
          return `<span class="ed-sw-lbl">Farbpaletten mit Effekt</span>${fx.map(([p, i]) => btn(p, i)).join('')}<span class="ed-sw-lbl">Farbpaletten</span>${plainP.map(([p, i]) => btn(p, i)).join('')}`; })()}${d.colors ? (c => `<button data-own="1" title="eigene Farben${APP_DESIGN ? ' (aus der App)' : ''}" aria-pressed="${own}" style="background:${c.bg};outline:2px dashed ${c.a1};outline-offset:-5px"><span style="background:${c.a1}"></span><span style="background:${c.a2}"></span><span style="background:${c.a3 || c.a2}"></span></button>`)(d.colors[scheme() === 'dunkel' && d.colors.d ? 'd' : 'l'] || d.colors.d) : ''}</div>
${own ? `<div class="ed-owncols">${[['bg', 'Hintergrund'], ['surface', 'Fläche'], ['ink', 'Schrift'], ['line', 'Linien'], ['a1', 'Akzent 1'], ['a2', 'Akzent 2'], ['a3', 'Knöpfe']].map(([k, n]) => `<label class="ed-color"><input type="color" data-col="${k}" value="${esc(hex6(ownC[k] || ownC.a2))}"><span>${n}</span></label>`).join('')}</div><span class="help">Eigene Farben${APP_DESIGN ? ' aus dem Design der App' : ''} (${ownK === 'd' ? 'dunkler' : 'heller'} Modus) – zum Anpassen antippen. Daraus entstehen alle weiteren Farbtöne.</span>` : ''}
${SIDE_HELP[d.theme] ? `<span class="help">${SIDE_HELP[d.theme]} Ist der Lernpfad schmal (z. B. neben einer App oder am iPad hochkant), stehen die Stationen oben.</span>` : ''}${d.theme === 'lumi' ? `<span class="help">„Lumi“: Nachthimmel mit Pixel-Sternen, Inhalt auf einem Papierblatt, als Kopfbild die animierte Eule Lumi (eigenes Bild unter Kopf möglich). Standard für Befragungen.</span>` : d.theme === 'grid' ? `<span class="help">„Hack“: immer dunkel, Raster-Kopf mit grünem Pixel-Totenkopf (eigenes Bild unter Kopf möglich), Aufgaben mit farbiger Kante und Schild (#1 · FORMEL).</span>` : oneMode ? '' : `
        <label>Vorschau</label>${seg('preview', [['hell', '☀ Hell'], ['dunkel', '☾ Dunkel']], scheme())}
        <label>Für Schüler</label>${seg('scheme', [['auto', 'wie das Gerät'], ['hell', 'immer hell'], ['dunkel', 'immer dunkel']], d.scheme || 'auto')}
        <span class="help">„wie das Gerät“: Der Lernpfad erscheint hell oder dunkel, je nachdem, wie das iPad eingestellt ist. Prüfe mit der Vorschau beide Modi – vor allem Bilder und Grafiken.</span>`}
        <label>Schrift</label>${seg('font', [...Object.entries(FONTS).map(([k, f]) => [k, f.n]), ...(d.fontFile?.src ? [['eigen', d.fontFile.name || 'eigene']] : [])], d.font)}
        ${d.font === 'eigen' && d.fontFile ? `<span class="help">Eigene Schrift für Überschriften: ${esc(d.fontFile.name || '')} · Lizenz: ${esc(d.fontFile.lizenz || '–')}${d.fontFile.quelle ? ' · ' + esc(d.fontFile.quelle) : ''}</span>` : ''}
        <label>Stationen</label>${seg('shape', [['eckig', '▢ eckig'], ['rund', '◯ rund'], ['skizze', '✎ skizziert']], d.shape)}
        <label>Bausteine <span class="help">Ecken · Rahmen · Fläche</span></label>${seg('corner', [['', 'wie Theme'], ['eckig', 'eckig'], ['leicht', 'leicht rund'], ['rund', 'rund']], d.corner || '')}
        ${seg('frame', [['', 'wie Theme'], ['keiner', 'ohne Rahmen'], ['duenn', 'dünn'], ['kraeftig', 'kräftig'], ['schatten', 'Schatten'], ['pixel', 'Pixel']], d.frame || '')}
        ${seg('fill', [['', 'wie Theme'], ['flaeche', 'Fläche'], ['transparent', 'durchsichtig'], ['getoent', 'getönt']], d.fill || '')}
        <label>Knöpfe <span class="help">Form · Stil</span></label>${seg('btn', [['', 'wie Theme'], ['eckig', 'eckig'], ['rund', 'rund'], ['pille', 'Pille']], d.btn || '')}
        ${seg('btnStyle', [['', 'wie Theme'], ['gefuellt', 'gefüllt'], ['umrandet', 'umrandet'], ['pixel', 'Pixel']], d.btnStyle || '')}
        ${NOLEARN() ? '' : '<span class="help">Deko neben Stationen und Bausteinen: ⚙ der Station bzw. des Bausteins.</span>'}
        <div class="row"><label>Animation Titel${sel('title', doc.anim?.title)}</label><label>Animation Untertitel${sel('subtitle', doc.anim?.subtitle)}</label></div>
        <label>Stil Trennstrich <span class="help">unter dem Kopf</span></label>${seg('divider', [['linie', 'Linie'], ['doppelt', 'Doppelt'], ['gestrichelt', 'Gestrichelt'], ['punkte', 'Punkte'], ['welle', 'Welle'], ['keiner', 'keiner']], d.divider || 'linie')}
        ${(d.divider || 'linie') !== 'keiner' ? `<label>Farbe Trennstrich</label><div class="ed-divc"><button data-divpal="1" aria-pressed="${!d.divColor}">wie Farbpalette</button><label class="ed-color" aria-pressed="${!!d.divColor}"><input type="color" id="divColIn" value="${esc(d.divColor || paletteDiv(d))}"><span>eigene Farbe</span></label></div>` : ''}
        </fieldset>
        <fieldset><legend>Kopf</legend>
        <label>Muster im Hintergrund</label><div class="ed-pat">${PATTERNS.map(([v, n, t]) => `<button data-pat="${esc(v)}" title="${esc(t)}" aria-pressed="${v === pat}">${esc(n)}</button>`).join('')}<input type="text" id="patIn" maxlength="2" placeholder="eigenes" value="${custom ? esc(pat) : ''}" aria-label="eigenes Zeichen oder Emoji"></div>
        ${pat !== 'keins' ? `<div class="row"><label>Dichte<input type="range" id="patK" min="0.5" max="2" step="0.1" value="${d.patDensity || 1}"><span class="help">weiter ← → dichter</span></label><label>Sichtbarkeit<input type="range" id="patO" min="0.15" max="2" step="0.05" value="${patOp(d)}"><span class="help">durchsichtiger ← → kräftiger</span></label></div>` : ''}
        ${(() => { const hack = d.theme === 'grid' || d.theme === 'lumi', nl = heroNoLogo() && !hack; // ohne App-Logo: „kein Bild“ statt „App-Logo“
          return seg('hero', [...(nl ? [] : [['logo', d.theme === 'grid' ? 'Pixel-Totenkopf' : d.theme === 'lumi' ? 'Eule Lumi' : 'App-Logo']]), ['bild', 'eigenes Bild'], ['gross', 'großes Bild rechts'], ['hintergrund', 'Bild als Hintergrund'], ['keins', 'kein Bild']], nl && d.hero === 'logo' ? 'keins' : d.hero); })()}
        ${d.hero !== 'logo' && d.hero !== 'keins' ? `<div class="imgprev">${d.heroImg ? `<img src="${d.heroImg}" alt="">` : ''}<label class="take" style="display:inline-flex;align-items:center;cursor:pointer">🖼 ${d.heroImg ? 'Anderes Bild' : 'Bild/GIF wählen'}<input type="file" accept="image/*" id="heroFile" hidden></label></div>` : ''}
        <label>Lernziele</label><div class="list">${(doc.goals || []).map((g, i) => `<div class="it"><input type="text" data-goal="${i}" value="${esc(plain(g))}" placeholder="Lernziel ${i + 1}"><button data-gdel="${i}" aria-label="entfernen">✕</button></div>`).join('')}<button class="add" data-gadd="1">＋ Lernziel</button></div>
        <label>Rang / Abzeichen (optional)<input type="text" id="rankIn" value="${esc(plain(doc.rank))}" placeholder="z. B. Dein Rang: HACKER NEWBIE"></label>
        ${d.hero === 'gross' ? `<label>Tipp-Zeilen auf dem großen Bild (wie ein Terminal)<textarea id="linesIn" class="mono" placeholder="&gt; login crew&#10;&gt; lade daten.exe">${esc((doc.typeLines || []).join('\n'))}</textarea><span class="help">Jede Zeile wird nacheinander getippt.</span></label>` : ''}</fieldset>`: ''}
      </div>`;
    };
    draw();
    el.addEventListener('click', e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.x) { closeDlg(true); return; }
      if (t.dataset.pal) { doc.design.pal = +t.dataset.pal; doc.design.theme = 'standard'; }
      if (t.dataset.hack) doc.design.theme = 'grid';
      if (t.dataset.own) doc.design.theme = 'eigen';
      if (t.dataset.appdesign) { appDesignTo(doc); toast('Design der App übernommen'); }
      if (t.dataset.lumi) doc.design.theme = 'lumi';
      if (t.dataset.sidet) { const k = t.dataset.sidet; if (doc.design.theme !== k && doc.design.font !== 'eigen') doc.design.font = SIDE_THEMES[k].font; doc.design.theme = k; } // passende Schrift vorwählen (umstellbar)
      if (t.dataset.pat) doc.design.pattern = t.dataset.pat;
      if (t.dataset.divpal) delete doc.design.divColor;
      if (t.dataset.gadd) doc.goals.push('');
      if (t.dataset.gdel) doc.goals.splice(+t.dataset.gdel, 1);
      const sg = t.closest('[data-seg]'); if (sg) { const k = sg.dataset.seg; if (k === 'form') { doc.form = t.dataset.v; if (EXAMF()) doc.pointsOn = true; } else if (k === 'preview') schemePrev = t.dataset.v; else if (k === 'scheme') { doc.design.scheme = t.dataset.v; schemePrev = null; } else if (t.dataset.v) doc.design[k] = t.dataset.v; else delete doc.design[k]; }
      draw(); render(); if (live) softCommit(); if (t.dataset.gadd) $$('[data-goal]', el).pop()?.focus();
    });
    el.addEventListener('input', e => {
      const t = e.target;
      if (t.dataset.goal != null) { doc.goals[+t.dataset.goal] = esc(t.value); render(); }
      if (t.id === 'rankIn') { doc.rank = esc(t.value); render(); }
      if (t.dataset.animK) { doc.anim = { ...(doc.anim || {}), [t.dataset.animK]: t.value }; animDone.clear(); render(); }
      if (t.id === 'linesIn') { doc.typeLines = t.value.split('\n').filter(x => x.trim()); animDone.delete('$lines'); render(); }
      if (t.id === 'patIn') { if (t.value.trim()) { doc.design.pattern = t.value.trim(); render(); $$('[data-pat]', el).forEach(x => x.setAttribute('aria-pressed', 'false')); } }
      if (t.id === 'ptsIn') { doc.pointsOn = t.checked; render(); }
      if (t.id === 'mixIn') { if (t.checked) delete doc.nomix; else doc.nomix = true; render(); }
      if (t.id === 'pagesIn') { if (t.checked) doc.pages = 'stationen'; else delete doc.pages; render(); }
      if (t.id === 'appFixIn' && opts.appFix) { const ids = [...new Set(doc.stations.flatMap(s => s.blocks).filter(b => b.type === 'apptask' && b.app).map(b => b.app))];
        if (t.checked && !opts.papp && ids.length === 1) opts.appFix.on(ids[0], JSON.parse(JSON.stringify(doc))); else if (!t.checked && opts.papp) opts.appFix.off(JSON.parse(JSON.stringify(doc))); return; }
      if (t.id === 'appSideIn') { if (t.value) doc.appSide = t.value; else delete doc.appSide; render(); }
      if (t.id === 'rwViewIn' || t.id === 'rwGuideIn' || t.id === 'rwAngIn' || t.id === 'rwUmIn') { doc.rw = doc.rw || {}; const k = { rwViewIn: 'view', rwGuideIn: 'guide', rwAngIn: 'angaben', rwUmIn: 'umrechnen' }[t.id]; if (t.value) doc.rw[k] = t.value; else delete doc.rw[k]; if (!Object.keys(doc.rw).length) delete doc.rw; render(); }
      if (t.id === 'patK') { doc.design.patDensity = +t.value; applyDesign(); }
      if (t.id === 'divColIn') { doc.design.divColor = t.value; applyDesign(); $$('[data-divpal]', el).forEach(x => x.setAttribute('aria-pressed', 'false')); t.closest('.ed-color')?.setAttribute('aria-pressed', 'true'); }
      if (t.id === 'patO') { doc.design.patOpacity = +t.value; applyDesign(); }
      if (t.dataset.col && doc.design.colors) { const D = doc.design, k = D.colors.l && D.colors.d ? (scheme() === 'dunkel' ? 'd' : 'l') : D.colors.l ? 'l' : 'd'; D.colors[k] = { ...D.colors[k], [t.dataset.col]: t.value }; applyDesign(); }
      if (live) softCommit();
    });
    el.addEventListener('change', async e => {
      if (e.target.id === 'heroFile' && e.target.files[0]) { doc.design.heroImg = await loadImage(e.target.files[0]); draw(); render(); if (live) softCommit(); }
      if (/^meta/.test(e.target.id)) { if (metaSet(e.target.id, e.target.value)) draw(); if (live) softCommit(); else commit(); }
    });
    if (!el._metaKo) { el._metaKo = 1; el.addEventListener('click', e => { const t = e.target.closest('[data-meta-ko]'); if (t && metaKoSet(t.dataset.metaKo)) { draw(); if (live) softCommit(); else commit(); } }); }
  }

  /* ---------- Seitenleiste rechts (wie am iPad): Design und Einstellungen des gewählten Bausteins ---------- */
  let panelOpen = false, panelWhat = 'design', panelEl = null, panelBack = false, panelTouched = 0;
  const wrapEl = $('.lpwrap');
  if (!PLAYER) {
    const body = document.createElement('div'); body.className = 'pf-body';
    scroller.parentNode.insertBefore(body, scroller); body.appendChild(scroller);
    panelEl = document.createElement('aside'); panelEl.className = 'pf-panel'; panelEl.hidden = true; panelEl.setAttribute('aria-label', 'Einstellungen'); ['input', 'change', 'pointerdown'].forEach(t => panelEl.addEventListener(t, () => { panelTouched = Date.now(); }, true));
    body.appendChild(panelEl);
    panelEl.addEventListener('click', e => {
      const t = e.target.closest('[data-pt]'); if (!t) return;
      if (t.dataset.pt === 'close') { hidePanel(); return; }
      panelWhat = t.dataset.pt === 'design' || t.dataset.pt === 'look' ? t.dataset.pt : (selId || 'none'); drawPanel();
    });
    addEventListener('resize', () => { if (panelOpen && !panelFits()) hidePanel(); });
  }
  /* ---------- Gliederung (links): Teile/Stationen mit ihren Aufgaben – springen, verschieben, Summe ----------
     breit (≥ 1100 px): fest neben der Seite (abschaltbar über den Knopf), schmal: als Schublade über der Seite */
  const olWide = () => wrapEl.clientWidth >= 1100;
  const olDocked = () => !!olEl && E() && olWide() && LS.get(OL_KEY) !== 'aus';
  const olStName = (st, i) => st.title ? plain(st.title) : (EXAMF() || SURVEYF() ? 'Teil ' : 'Station ') + (stNr(st) || '–');
  const olWord = () => EXAMF() || SURVEYF() ? 'Teil' : 'Station';
  const olShown = b => !['text', 'heading', 'page', 'lock'].includes(b.type);
  function olLabel(b) {
    const t = def(b), cut = x => { x = String(x || '').replace(/\s+/g, ' ').trim(); return x.length > 48 ? x.slice(0, 46) + ' …' : x; };
    if (b.type === 'info') return cut(b.title || plain(b.html)) || (INFO_KINDS[b.kind]?.[1] || 'Infokasten');
    return cut(b.title || (b.type === 'quiz' ? plain(b.qs?.[0]?.q) : '') || plain(b.q || b.html || b.caption || b.summary || '')) || t?.n || b.type;
  }
  function olWarn(b) { // was einer Aufgabe noch fehlt (rote Nummer)
    if (!isCheck(b)) return '';
    if (doc.pointsOn && ptsOf(b) === 0) return 'noch keine Punkte';
    if (b.type === 'quiz' && (b.qs || []).some(q => !(q.opts || []).some(o => o.ok))) return 'eine Frage hat keine richtige Antwort';
    if (b.type === 'quiz' && (b.qs || []).some(q => !plain(q.q).trim())) return 'eine Frage ist leer';
    if (b.type === 'gap' && !gapCount(b)) return 'noch keine Lücke [[…]]';
    if (b.type === 'match' && (b.pairs || []).some(p => !String(p.a || '').trim() || !String(p.b || '').trim())) return 'ein Paar ist unvollständig';
    return '';
  }
  const fmtP = x => String(Math.round(x * 100) / 100).replace('.', ',');
  function drawOutline() {
    if (!olEl) return;
    const dock = olDocked(), show = E() && (dock || olOpen);
    wrapEl.classList.toggle('ol-dock', dock); wrapEl.classList.toggle('ol-drawer', !dock && show);
    olEl.hidden = !show; $('#olBack')?.toggleAttribute('hidden', !( !dock && show));
    const ob = $('#bOutline'); if (ob) { ob.hidden = !E(); ob.setAttribute('aria-expanded', String(show)); ob.classList.toggle('on', show); }
    if (!show) return;
    let n = 0, tot = 0, tasks = 0;
    const PTS = !!doc.pointsOn, word = olWord();
    let h = `<div class="ol-head"><b>Gliederung</b><span class="sp"></span>${doc.stations.length > 1 ? (() => { const allC = doc.stations.every(x => olClosed.has(x.id)); return `<button type="button" class="ol-x ol-all" data-ol="all" aria-label="${allC ? 'Alle aufklappen' : 'Alle zuklappen'}" title="${allC ? 'Alle aufklappen' : 'Alle zuklappen'}">${LI(allC ? '<path d="m7 8 5 5 5-5M7 14l5 5 5-5"/>' : '<path d="m7 16 5-5 5 5M7 10l5-5 5 5"/>', 16)}</button>`; })() : ''}<button type="button" class="ol-add" data-ol="addst" title="${word} am Ende anlegen">+ ${word}</button><button type="button" class="ol-x" data-ol="close" aria-label="Gliederung schließen" title="Gliederung schließen">${LI('<path d="M6 6l12 12M18 6 6 18"/>', 16)}</button></div><div class="ol-list" role="tree" aria-label="Gliederung">`;
    if (!doc.skin) h += `<button type="button" class="ol-top" data-ol="top">${LI('<path d="M4 6h16M4 12h10M4 18h7"/>', 16)}<span>Kopf${doc.goals?.length || doc.design?.goals ? ' und Lernziele' : ''}</span></button>`;
    doc.stations.forEach((st, si) => {
      const off = !!st.hide, items = st.blocks.filter(olShown), sp = off ? 0 : st.blocks.filter(isCheck).reduce((a, b) => a + ptsOf(b), 0), closed = olClosed.has(st.id);
      const sub = st.sub ? plain(st.sub) : '';
      h += `<div class="ol-st${st.id === curSid ? ' cur' : ''}${off ? ' off' : ''}" data-sid="${st.id}" role="treeitem" aria-expanded="${!closed}">
        <div class="ol-sth" data-drop="${st.id}"><button type="button" class="ol-tg" data-ol="tog" data-sid="${st.id}" aria-label="${closed ? 'Aufklappen' : 'Zuklappen'}">${LI(closed ? '<path d="m9 6 6 6-6 6"/>' : '<path d="m6 9 6 6 6-6"/>', 15)}</button><button type="button" class="ol-stn" data-ol="st" data-sid="${st.id}"><b>${esc(olStName(st, si))}</b>${sub ? `<span> · ${esc(sub)}</span>` : ''}</button>${PTS && sp ? `<span class="ol-p">${fmtP(sp)} P.</span>` : ''}${doc.skin ? '' : `<button type="button" class="ol-x ol-eye" data-ol="hide" data-sid="${st.id}" aria-pressed="${off}" title="${off ? 'Ausgeblendet – antippen zum Einblenden' : 'Ausblenden: Schüler sehen sie nicht'}" aria-label="${off ? 'Einblenden' : 'Ausblenden'}">${off ? EYE_OFF : LI('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', 15)}</button>`}</div>`;
      if (!closed) {
        h += '<div class="ol-items" role="group">';
        items.forEach(b => {
          const chk = isCheck(b), cnt = chk && !off, w = chk ? olWarn(b) : '', t = def(b);
          if (cnt) { n++; tasks++; tot += ptsOf(b); }
          h += `<div class="ol-it${b.id === selId ? ' sel' : ''}${b.hide ? ' off' : ''}" data-bid="${b.id}" role="treeitem"><span class="ol-grip" data-grip="${b.id}" title="Ziehen zum Verschieben" aria-hidden="true">${ICO.grip}</span><button type="button" data-ol="blk" data-bid="${b.id}" title="${esc((t?.n || b.type) + (w ? ' – ' + w : '') + (b.hide ? ' – ausgeblendet' : ''))}"><span class="ol-n${w ? ' warn' : ''}${cnt ? '' : ' i'}">${cnt ? n : chk ? '–' : blkIcon(b.type, t || {})}</span><span class="ol-t">${esc(olLabel(b))}</span></button>${PTS && chk ? `<span class="ol-p">${fmtP(ptsOf(b))} P.</span>` : ''}</div>`;
        });
        if (!items.length) h += `<p class="ol-empty">noch keine Aufgabe</p>`;
        h += '</div>';
      } else if (!off) st.blocks.filter(isCheck).forEach(b => { n++; tasks++; tot += ptsOf(b); });
      h += '</div>';
    });
    h += `</div><div class="ol-sum"><b>${tasks} Aufgabe${tasks === 1 ? '' : 'n'}${PTS ? ` · ${fmtP(tot)} Punkte` : ''}</b>${doc.stations.length > 1 ? `<span>${SV().length} ${word === 'Teil' ? 'Teile' : 'Stationen'}${SV().length < doc.stations.length ? ` (+ ${doc.stations.length - SV().length} ausgeblendet)` : ''} · Ziehen am Griff verschiebt eine Aufgabe</span>` : ''}</div>`;
    const keep = $('.ol-list', olEl)?.scrollTop || 0;
    olEl.innerHTML = h; if (keep) $('.ol-list', olEl).scrollTop = keep;
  }
  function olMark() { if (!olEl || olEl.hidden) return; $$('.ol-it', olEl).forEach(e => e.classList.toggle('sel', e.dataset.bid === selId)); $$('.ol-st', olEl).forEach(e => e.classList.toggle('cur', e.dataset.sid === curSid)); }
  function olToggle() {
    const was = olDocked() || olOpen;
    if (olWide()) { LS.set(OL_KEY, olDocked() ? 'aus' : 'an'); olOpen = false; }
    else olOpen = !olOpen;
    if (!was) { // beim Öffnen: alles zugeklappt, nur der Teil des gewählten Bausteins offen
      const keep = selId ? findBlock(selId)?.st.id : null;
      olClosed.clear(); doc.stations.forEach(x => { if (x.id !== keep) olClosed.add(x.id); });
    }
    drawOutline();
    if (!was && selId) $(`.ol-it[data-bid="${selId}"]`, olEl)?.scrollIntoView({ block: 'center' });
  }
  function olGoBlock(bid) {
    const r = findBlock(bid); if (!r) return;
    selId = bid;
    const off = !$(`.blk[data-id="${bid}"]`, lp);
    if (off || curSid !== r.st.id) goStation(r.st.id);
    curSid = r.st.id; markSel();
    const el = $(`.blk[data-id="${bid}"]`, lp);
    if (el) { const tools = $(':scope > .ed-tools', el), th = tools ? tools.offsetHeight + 12 : 0; // die kleine Leiste hängt über dem Baustein
      const top = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - (trailEl()?.offsetHeight || 0) - 20 - Math.max(th, 52); jumpUntil = Date.now() + 900; scroller.scrollTo({ top, behavior: 'smooth' }); }
    if (panelOpen && panelWhat !== 'design' && panelWhat !== 'look') { panelWhat = bid; drawPanel(); }
    if (!olDocked()) { olOpen = false; drawOutline(); }
  }
  if (!PLAYER) {
    olEl = document.createElement('aside'); olEl.className = 'pf-outline'; olEl.hidden = true; olEl.setAttribute('aria-label', 'Gliederung');
    const back = document.createElement('div'); back.id = 'olBack'; back.className = 'pf-ol-back'; back.hidden = true; back.addEventListener('click', () => { olOpen = false; drawOutline(); });
    const pb = $('.pf-body'); pb.insertBefore(olEl, pb.firstChild); pb.appendChild(back);
    const bar = $('#edBar');
    if (bar) {
      const b = document.createElement('button'); b.className = 'ed-btn ed-ol'; b.id = 'bOutline'; b.type = 'button'; b.title = 'Gliederung: Teile und Aufgaben im Überblick'; b.setAttribute('aria-expanded', 'false');
      b.innerHTML = `${LI('<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>', 18)}<span class="t">Gliederung</span>`;
      const brand = $('.pf-brand', bar); brand ? brand.after(b) : bar.prepend(b);
      b.addEventListener('click', olToggle);
    }
    olEl.addEventListener('click', e => {
      const t = e.target.closest('[data-ol]'); if (!t) return;
      const a = t.dataset.ol;
      if (a === 'close') { if (olWide()) { LS.set(OL_KEY, 'aus'); } olOpen = false; drawOutline(); return; }
      if (a === 'all') { const allC = doc.stations.every(x => olClosed.has(x.id)); doc.stations.forEach(x => allC ? olClosed.delete(x.id) : olClosed.add(x.id)); drawOutline(); return; }
      if (a === 'hide') { const st = doc.stations.find(x => x.id === t.dataset.sid); if (!st) return;
        if (!st.hide && !doc.stations.some(x => x !== st && !x.hide)) { toast(EXAMF() ? 'Der letzte sichtbare Teil bleibt sichtbar.' : 'Die letzte sichtbare Station bleibt sichtbar.'); return; }
        if (st.hide) delete st.hide; else st.hide = true; commit(); render(); drawOutline(); if (panelOpen) drawPanel(); return; }
      if (a === 'tog') { const id = t.dataset.sid; olClosed.has(id) ? olClosed.delete(id) : olClosed.add(id); drawOutline(); return; }
      if (a === 'top') { scroller.scrollTo({ top: 0, behavior: 'smooth' }); if (!olDocked()) { olOpen = false; drawOutline(); } return; }
      if (a === 'st') { goStation(t.dataset.sid, true); if (!olDocked()) { olOpen = false; } drawOutline(); return; }
      if (a === 'blk') { olGoBlock(t.dataset.bid); return; }
      if (a === 'addst') { if (pending) commit(); const s = { id: uid(), title: '', sub: '', check: !!doc.skin, blocks: [{ id: uid(), type: 'text', html: '' }] }; doc.stations.push(s); curSid = s.id; commit(); render(); goStation(s.id, true); setTimeout(() => $(`#st-${s.id} h2[data-f]`)?.focus(), 350); if (!olDocked()) { olOpen = false; drawOutline(); } }
    });
    // Ziehen am Griff: Aufgabe verschieben, auch in einen anderen Teil (Ziel = über/unter einer Zeile oder auf die Kopfzeile eines Teils)
    olEl.addEventListener('pointerdown', e => {
      const g = e.target.closest('[data-grip]'); if (!g || e.button > 0) return;
      e.preventDefault(); if (pending) commit();
      const row = g.closest('.ol-it'), line = document.createElement('div'); line.className = 'ol-line';
      olDrag = { id: g.dataset.grip, row, line, to: null, pid: e.pointerId };
      row.classList.add('drag'); try { olEl.setPointerCapture(e.pointerId); } catch (x) { }
    });
    olEl.addEventListener('pointermove', e => {
      if (!olDrag) return;
      const el = document.elementFromPoint(e.clientX, e.clientY), it = el?.closest?.('.ol-it'), sh = el?.closest?.('.ol-sth');
      const list = $('.ol-list', olEl), r = list.getBoundingClientRect(); // am Rand mitscrollen
      if (e.clientY < r.top + 30) list.scrollTop -= 8; else if (e.clientY > r.bottom - 30) list.scrollTop += 8;
      if (it && it !== olDrag.row) { const bb = it.getBoundingClientRect(), after = e.clientY > bb.top + bb.height / 2; after ? it.after(olDrag.line) : it.before(olDrag.line); olDrag.to = { id: it.dataset.bid, after }; }
      else if (sh) { const box = sh.parentElement.querySelector('.ol-items'); if (box) { box.prepend(olDrag.line); olDrag.to = { sid: sh.dataset.drop, start: true }; } else { sh.after(olDrag.line); olDrag.to = { sid: sh.dataset.drop, end: true }; } }
    });
    const olDrop = () => {
      if (!olDrag) return; const d = olDrag; olDrag = null; d.line.remove(); d.row.classList.remove('drag');
      if (!d.to || d.to.id === d.id) return;
      const r = findBlock(d.id); if (!r) return;
      r.st.blocks.splice(r.i, 1);
      if (d.to.sid) { const st = doc.stations.find(x => x.id === d.to.sid); if (!st) { r.st.blocks.splice(r.i, 0, r.b); return; } d.to.start ? st.blocks.unshift(r.b) : st.blocks.push(r.b); curSid = st.id; }
      else { const t = findBlock(d.to.id); if (!t) { r.st.blocks.splice(r.i, 0, r.b); return; } t.st.blocks.splice(t.i + (d.to.after ? 1 : 0), 0, r.b); curSid = t.st.id; }
      selId = d.id; commit(); render(); setTimeout(() => olGoBlock(d.id), 30);
    };
    olEl.addEventListener('pointerup', olDrop); olEl.addEventListener('pointercancel', () => { if (olDrag) { olDrag.line.remove(); olDrag.row.classList.remove('drag'); olDrag = null; } });

    // Zoomen auf der Seite (nur im Editor): zwei Finger auseinander/zusammen, am Trackpad Zoom-Geste bzw. Strg + Mausrad
    const ZK = P + '.zoom', zClamp = z => Math.min(1.6, Math.max(.5, Math.round(z * 100) / 100));
    let zoom = zClamp(+LS.get(ZK) || 1), pinch = null, zT = 0;
    const zPill = document.createElement('button'); zPill.type = 'button'; zPill.className = 'pf-zoom'; zPill.hidden = true; zPill.title = 'Zurück auf 100 %';
    $('.pf-body').appendChild(zPill);
    const zApply = (z, cx, cy) => { // cx/cy: Punkt im Lernpfad, der beim Zoomen an seiner Stelle bleibt
      z = zClamp(z); if (z === zoom && lp.style.zoom) return;
      const r = scroller.getBoundingClientRect(), px = cx == null ? r.width / 2 : cx - r.left, py = cy == null ? 0 : cy - r.top;
      const ax = (scroller.scrollLeft + px) / zoom, ay = (scroller.scrollTop + py) / zoom;
      zoom = z; lp.style.zoom = z === 1 ? '' : String(z);
      scroller.scrollTop = ay * zoom - py; scroller.scrollLeft = ax * zoom - px;
      zPill.hidden = z === 1; zPill.textContent = Math.round(z * 100) + ' %';
      clearTimeout(zT); zT = setTimeout(() => LS.set(ZK, String(zoom)), 400);
    };
    zPill.addEventListener('click', () => zApply(1));
    if (zoom !== 1) { lp.style.zoom = String(zoom); zPill.hidden = false; zPill.textContent = Math.round(zoom * 100) + ' %'; }
    const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    scroller.addEventListener('touchstart', e => { if (e.touches.length === 2 && E()) pinch = { d: dist(e.touches), z: zoom }; }, { passive: true });
    scroller.addEventListener('touchmove', e => {
      if (!pinch || e.touches.length !== 2) return;
      e.preventDefault();
      const t = e.touches; zApply(pinch.z * dist(t) / pinch.d, (t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2);
    }, { passive: false });
    scroller.addEventListener('touchend', e => { if (e.touches.length < 2) pinch = null; }, { passive: true });
    ['gesturestart', 'gesturechange'].forEach(n => scroller.addEventListener(n, e => { if (E()) e.preventDefault(); }, { passive: false })); // Safari: nicht die ganze Seite zoomen
    scroller.addEventListener('wheel', e => { if (!e.ctrlKey || !E()) return; e.preventDefault(); zApply(zoom * Math.exp(-e.deltaY / 300), e.clientX, e.clientY); }, { passive: false });
    addEventListener('resize', () => { if (olOpen && olWide()) olOpen = false; drawOutline(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && olOpen && !olDocked()) { olOpen = false; drawOutline(); } });
  }
  function panelFits() { return !!panelEl && wrapEl.clientWidth >= 760; }
  function showPanel(what) { panelWhat = what || panelWhat; panelOpen = true; panelEl.hidden = false; wrapEl.classList.add('panel-open'); $('#bDesign')?.classList.add('on'); drawPanel(); }
  function hidePanel() { panelOpen = false; if (panelEl) panelEl.hidden = true; wrapEl.classList.remove('panel-open'); $('#bDesign')?.classList.remove('on'); }
  let panelDrawn = null;
  function drawPanel() {
    if (!panelOpen) return;
    let what = panelWhat;
    if (what === 'look' && doc.skin) what = 'design';
    if (what.startsWith('st:') ? !doc.stations.some(x => 'st:' + x.id === what) : what !== 'design' && what !== 'look' && !findBlock(what)) what = 'none';
    // gleiche Ansicht neu gezeichnet (z. B. nach einer Änderung per Schieberegler): Scrollstand behalten
    const keep = panelDrawn === what ? ($('.pf-pbody', panelEl)?.scrollTop || 0) : 0; panelDrawn = what;
    panelEl.innerHTML = `<div class="pf-ptabs"><button data-pt="design" aria-pressed="${what === 'design'}">Allgemein</button>${doc.skin ? '' : `<button data-pt="look" aria-pressed="${what === 'look'}">Gestaltung</button>`}<button data-pt="sel" aria-pressed="${what !== 'design' && what !== 'look'}">Auswahl</button><span class="sp"></span><button data-pt="close" aria-label="Seitenleiste schließen" title="schließen">✕</button></div>`;
    const body = document.createElement('div'); body.className = 'pf-pbody'; panelEl.appendChild(body);
    if (what === 'design' || what === 'look') designUI(body, true, doc.skin ? 'all' : what === 'look' ? 'look' : 'allg');
    else if (what === 'none') body.innerHTML = '<div class="ed-form"><span class="help">Tippe im Lernpfad einen Baustein an – hier erscheinen seine Einstellungen. Für eine Station: ⚙ neben dem Stationstitel.</span></div>';
    else formUI(body, what, { live: true });
    if (keep) body.scrollTop = keep;
  }


  /* ---------- Vorlage für KI (Textformat) ---------- */
  let pftext = null;
  const loadText = async () => pftext || (pftext = await import(modUrl('pftext.js')));
  // opts.kiApp (probe, „App-Lernpfad“): der Lernpfad gehört zu dieser App – ihre Regeln und Ereignisse stehen in jedem KI-Prompt
  const textEnv = () => ({ emptyDoc, palettes: PALETTES, figures: FIGURES, uid, plugins, isCheck, appName, ...(opts.kiApp?.rules ? { appRules: opts.kiApp.rules } : {}) });
  async function copyText(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) {
      const ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (er) { } ta.remove(); return ok;
    }
  }
  /** gängiges KI-Symbol (Funkelsterne) */
  const KI_ICON = '<svg class="ki-ico" viewBox="0 0 24 24" width="1.1em" height="1.1em" aria-hidden="true"><path fill="currentColor" d="M10 2.5l1.7 5.3a3 3 0 0 0 1.9 1.9L19 11.5l-5.4 1.8a3 3 0 0 0-1.9 1.9L10 20.5l-1.7-5.3a3 3 0 0 0-1.9-1.9L1 11.5l5.4-1.8a3 3 0 0 0 1.9-1.9z"/><path fill="currentColor" d="M19 1.5l.8 2.2a1.4 1.4 0 0 0 .8.8l2.2.8-2.2.8a1.4 1.4 0 0 0-.8.8l-.8 2.2-.8-2.2a1.4 1.4 0 0 0-.8-.8l-2.2-.8 2.2-.8a1.4 1.4 0 0 0 .8-.8z"/></svg>';
  /* Einheitlicher KI-Baustein (core/pfki.js): Knopf „Prompt kopieren“, danach ein Hinweis direkt im Dialog statt eines Fensters */
  const loadKi = () => import(modUrl('pfki.js'));
  const kiB = (label = 'Prompt kopieren', attrs = '') => `<button type="button" class="lp-btn alt ki-cp" ${attrs}>${KI_ICON}<span>${label}</span></button>`;
  async function kiDo(btn, text, o = {}) { const K = await loadKi(); return K.kiCopy(btn, text, { ...o, next: o.next && { cls: 'lp-btn', ...o.next } }); }
  /* ---------- KI direkt: eigener Claude-API-Key ---------- */
  const loadApi = () => import(modUrl('pfapi.js'));
  const loadLp = () => import(modUrl('pflehrplan.js'));
  /** Statuszeile oben im KI-Dialog */
  function apiBarHtml(A) {
    const s = A.settings();
    return s.key
      ? `<span class="ki-api-on">⚡ Direkt mit Claude verbunden · ${esc(A.modelInfo(s.model).name)}</span><button class="lp-btn alt sm" data-api="set">⚙ API-Einstellungen</button>`
      : `<span class="help">Mit einem eigenen Claude-API-Key erstellt pathfinder alles direkt – ohne Kopieren und Einfügen.</span><button class="lp-btn alt sm" data-api="set">⚡ API-Key hinterlegen</button>`;
  }
  /** Einstellungen für den API-Key (eigenes kleines Fenster) */
  async function apiSettings(onDone) {
    const A = await loadApi(), s = A.settings();
    const w = document.createElement('div'); w.className = 'ki-pop-bd';
    w.innerHTML = `<div class="ki-pop ki-api-pop ed-form" role="dialog" aria-modal="true">
      <div class="ki-pop-ico">${KI_ICON}</div><b>Direkt mit Claude</b>
      <p class="help">Du brauchst einen API-Key aus der <a href="https://platform.claude.com/settings/keys" target="_blank" rel="noopener">Claude Console</a> (eigenes Konto mit Guthaben, unabhängig vom Claude-Abo). Der Key wird nur an api.anthropic.com geschickt und nirgends sonst gespeichert als in diesem Browser.</p>
      <label>API-Key<span class="ki-key"><input type="password" id="apKey" autocomplete="off" spellcheck="false" placeholder="sk-ant-…" value="${esc(s.key)}"><button class="lp-btn alt sm" data-a="eye" title="Key zeigen">👁</button></span></label>
      <label>Modell<select id="apModel">${A.MODELS.map(m => `<option value="${m.id}"${m.id === s.model ? ' selected' : ''}>${esc(m.name)} – ${m.note} (${String(m.in).replace('.', ',')} $ / ${String(m.out).replace('.', ',')} $ je Mio. Token)</option>`).join('')}</select></label>
      <label class="chk"><input type="checkbox" id="apRem"${s.remember ? ' checked' : ''}>Key auf diesem Gerät merken (nicht auf geteilten Geräten)</label>
      <div class="help">Ein neuer Lernpfad kostet mit Opus grob 30 Cent bis 1 €, mit Sonnet etwa die Hälfte. Kleine Änderungen über den KI-Assistenten kosten meist nur wenige Cent. Bisher über pathfinder ausgegeben: ca. ${A.usd(s.spent)}</div>
      <div id="apMsg" class="ki-res"></div>
      <div class="ki-btns" style="justify-content:center"><button class="lp-btn alt" data-a="test">Verbindung testen</button>${s.key ? '<button class="lp-btn alt" data-a="del">Key löschen</button>' : ''}<button class="lp-btn" data-a="ok">Speichern</button></div>
    </div>`;
    const val = () => ({ key: $('#apKey', w).value, model: $('#apModel', w).value, remember: $('#apRem', w).checked });
    w.addEventListener('click', async e => {
      if (e.target === w) { w.remove(); return; }
      const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
      const msg = $('#apMsg', w);
      if (a === 'eye') { const i = $('#apKey', w); i.type = i.type === 'password' ? 'text' : 'password'; }
      if (a === 'test') {
        const v = val(); if (!v.key.trim()) { msg.innerHTML = '<div class="bad">Bitte zuerst den Key eintragen.</div>'; return; }
        msg.innerHTML = '<div class="help">Teste …</div>';
        try { const r = await A.test(v.key.trim(), v.model); msg.innerHTML = `<div class="good">✓ Verbindung klappt (${esc(A.modelInfo(v.model).name)}).</div>`; } catch (er) { msg.innerHTML = `<div class="bad">✗ ${esc(er.message)}</div>`; }
      }
      if (a === 'del') { if (!confirm('API-Key aus diesem Browser löschen?')) return; A.forget(); w.remove(); toast('API-Key gelöscht'); onDone && onDone(); aiFloat(); }
      if (a === 'ok') { A.save(val()); w.remove(); toast(val().key.trim() ? '⚡ Claude ist eingerichtet' : 'Gespeichert'); onDone && onDone(); aiFloat(); }
    });
    document.body.appendChild(w); $('#apKey', w).focus();
  }
  /**
   * Anfrage an Claude mit Live-Anzeige: Text läuft in die Textbox target, Status in box.
   * Ergebnis: Antworttext oder null (abgebrochen/Fehler)
   */
  let apiBusy = null;
  const PFADI_WAIT = `<svg class="pfadi-wait" viewBox="0 0 100 100" aria-hidden="true"><ellipse class="pw-shadow" cx="46" cy="90" rx="26" ry="5" fill="#000" opacity=".1"/><g class="pw-body"><g class="pw-ant"><path d="M30 30q-4-9 2-12M60 30q4-9-2-12" fill="none" stroke="#3d2a73" stroke-width="3.5" stroke-linecap="round"/><circle cx="32" cy="18" r="3.5" fill="#FFD54A" stroke="#3d2a73" stroke-width="2.5"/><circle cx="58" cy="18" r="3.5" fill="#FFD54A" stroke="#3d2a73" stroke-width="2.5"/></g><path d="M46 26c21 0 32 15 32 33s-10 28-32 28-32-10-32-28 11-33 32-33z" fill="#9B8AFB" stroke="#3d2a73" stroke-width="3.5"/><path d="M30 70c4 9 28 9 32 0" fill="#C9C0FF" opacity=".7"/><g class="pw-eyes"><ellipse cx="36" cy="54" rx="7" ry="8" fill="#fff" stroke="#3d2a73" stroke-width="2.5"/><ellipse cx="56" cy="54" rx="7" ry="8" fill="#fff" stroke="#3d2a73" stroke-width="2.5"/><g class="pw-pupils"><circle cx="36" cy="55" r="3.2" fill="#3d2a73"/><circle cx="56" cy="55" r="3.2" fill="#3d2a73"/></g></g><path d="M41 71q5 3 10 0" fill="none" stroke="#3d2a73" stroke-width="3" stroke-linecap="round"/><ellipse cx="27" cy="66" rx="4" ry="2.5" fill="#ff8fb1" opacity=".55"/><ellipse cx="65" cy="66" rx="4" ry="2.5" fill="#ff8fb1" opacity=".55"/></g></svg>`;
  async function runDirect({ prompt, content, system, target, box, maxTokens, onDone, what = 'den Lernpfad', title = 'Lernpfad wird gebaut' }) {
    const A = await loadApi();
    if (!A.hasKey()) { apiSettings(); return null; }
    if (apiBusy) { toast('Claude arbeitet noch …'); return null; }
    const ac = new AbortController(); apiBusy = ac; const t0 = Date.now();
    const s = A.settings();
    box.innerHTML = `<div class="ki-wait">${PFADI_WAIT}<div class="ki-wait-t">${esc(title)}<span class="ki-dots"><i>.</i><i>.</i><i>.</i></span></div><div class="help" id="liveTxt">Claude (${esc(A.modelInfo(s.model).name)}) schreibt ${what} – das dauert meist ein bis drei Minuten.</div><button class="lp-btn alt sm" data-live="stop">Abbrechen</button></div>`;
    box.querySelector('[data-live]').onclick = () => ac.abort();
    const tick = n => { const l = box.querySelector('#liveTxt'); if (l) l.textContent = `Claude schreibt ${what} … ${n.toLocaleString('de-DE')} Zeichen · ${Math.round((Date.now() - t0) / 1000)} s`; };
    box.scrollIntoView({ block: 'center', behavior: 'smooth' });
    try {
      const messages = content?.length ? [{ role: 'user', content: [...content, { type: 'text', text: prompt }] }] : undefined; // Arbeitsmaterial vor dem Auftrag
      const r = await A.ask({ prompt, messages, system, maxTokens, signal: ac.signal, onText: t => { target.value = t; tick(t.length); target.scrollTop = target.scrollHeight; } });
      target.value = r.text;
      box.innerHTML = `<div class="ki-done">✓ Fertig in ${Math.round((Date.now() - t0) / 1000)} s · Kosten ca. ${A.usd(r.usd)} (${(r.usage.input_tokens || 0).toLocaleString('de-DE')} Token rein, ${(r.usage.output_tokens || 0).toLocaleString('de-DE')} raus) · insgesamt bisher ca. ${A.usd(A.settings().spent)}</div>`
        + (r.stop === 'max_tokens' ? '<div class="warn">Die Antwort wurde wegen ihrer Länge abgeschnitten – wähle einen kleineren Umfang oder lass sie korrigieren.</div>' : '');
      onDone && onDone(r); return r.text;
    } catch (e) {
      box.innerHTML = e.name === 'AbortError' ? '<div class="warn">Abgebrochen.</div>' : `<div class="bad">✗ ${esc(e.message)}</div>`;
      return null;
    } finally { apiBusy = null; }
  }
  /* ---------- KI-Assistent: schwebendes Fenster für Änderungswünsche (nur mit API-Key) ---------- */
  const AIK = (opts.storage || 'pathfinder') + '.aifloat';
  const hasApiKey = () => { try { return !!(JSON.parse(localStorage.getItem('pf-claude-api')) || {}).key; } catch (e) { return false; } };
  function aiState() { try { return JSON.parse(LS.get(AIK)) || {}; } catch (e) { return {}; } }
  function aiSave(o) { LS.set(AIK, JSON.stringify({ ...aiState(), ...o })); }
  /** Fenster zeigen, verstecken oder auffrischen (z. B. nach Änderung des API-Keys) */
  async function aiFloat() {
    if (PLAYER) return;
    let on = hasApiKey();
    if (!on && !aiEl) { try { on = (await loadApi()).hasKey(); } catch (e) { } }
    if (!on) { aiEl?.remove(); aiEl = null; return; }
    if (!aiEl) {
      aiEl = document.createElement('div'); aiEl.className = 'ai-float'; document.body.appendChild(aiEl);
      aiEl.addEventListener('click', aiClick); aiEl.addEventListener('change', aiChange);
      aiDrag();
    }
    aiDraw();
  }
  function aiDraw() {
    const st = aiState(), docked = !!st.docked;
    aiEl.classList.toggle('docked', docked);
    if (docked) { aiEl.style.left = aiEl.style.top = ''; aiEl.innerHTML = `<button class="ai-tab" data-ai="undock" title="KI-Assistent öffnen">${KI_ICON}<span>KI</span></button>`; return; }
    if (st.x != null) { aiEl.style.left = Math.max(4, Math.min(innerWidth - 120, st.x)) + 'px'; aiEl.style.top = Math.max(4, Math.min(innerHeight - 80, st.y)) + 'px'; aiEl.style.right = aiEl.style.bottom = 'auto'; }
    const busy = !!aiEl.dataset.busy;
    if (!busy && $('#aiIn', aiEl)) aiDraft = $('#aiIn', aiEl).value;
    const ready = aiSt === '*' || (aiSt && aiBk);
    aiEl.innerHTML = `<div class="ai-head" data-drag="1">${KI_ICON}<b>KI-Assistent</b><button data-ai="set" title="API-Einstellungen">⚙</button><button data-ai="dock" title="Links andocken (minimieren)">⇤</button></div>
      <div class="ai-body">
        ${busy ? `<div id="aiWait"></div>` : `
        <label class="ai-l">Welche Station soll ich ändern?<select id="aiSt">${aiStOpts()}</select></label>
        ${aiSt && aiSt !== '*' ? `<label class="ai-l">Welchen Baustein soll ich ändern?<select id="aiBk">${aiBkOpts()}</select></label>` : ''}
        ${ready ? `<textarea id="aiIn" rows="3" placeholder="Was soll sich ändern? Z. B. „Die Kraftpfeile sollen im Gleichgewicht gleich lang sein.“">${esc(aiDraft)}</textarea>
        <div class="ai-btns"><button class="lp-btn sm" data-ai="go">⚡ Ändern</button>${hist.length > 1 ? '<button class="lp-btn alt sm" data-ai="undo" title="Letzte Änderung zurücknehmen">↶ Rückgängig</button>' : ''}</div>` : `<div class="help">Tipp: Tippst du im Lernpfad einen Baustein an, wird er hier ausgewählt.</div>`}`}
        <div class="ai-log">${aiLog.slice(-4).map(x => `<div class="${x.c}">${x.h}</div>`).join('')}</div>
      </div>`;
  }
  const opt2 = (v, t, cur) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${t}</option>`;
  const aiStOpts = () => opt2('', '–', aiSt) + opt2('*', 'Ganzer Lernpfad (teuer!)', aiSt)
    + doc.stations.map((st, i) => opt2(st.id, `Station ${stNr(st) || '–'}: ${esc(plain(st.title).slice(0, 40))}`, aiSt)).join('');
  const blkLabel = b => { const t = plain(b.type === 'quiz' ? b.qs?.[0]?.q || '' : ['match', 'task', 'mark', 'sort', 'order'].includes(b.type) || b.type === 'gap' && b.title ? b.title || '' : b.html || b.caption || b.summary || '').replace(/\s+/g, ' ').trim(); return blkName(b) + (t && !blkName(b).includes(t.slice(0, 10)) ? ': ' + t.slice(0, 34) + (t.length > 34 ? '…' : '') : ''); };
  const aiBkOpts = () => { const st = doc.stations.find(x => x.id === aiSt); return opt2('', '–', aiBk) + opt2('*', 'Ganze Station', aiBk) + (st ? st.blocks.filter(b => b.type !== 'lock' && b.type !== 'page').map((b, i) => opt2(b.id, `${i + 1}. ${esc(blkLabel(b))}`, aiBk)).join('') : ''); };
  /** Auswahl prüfen und Fenster auffrischen (nach Änderungen am Lernpfad) */
  function aiSync() {
    if (!aiEl || aiEl.dataset.busy) return;
    if (aiSt && aiSt !== '*' && !doc.stations.some(x => x.id === aiSt)) { aiSt = ''; aiBk = ''; }
    if (aiBk && aiBk !== '*' && !findBlock(aiBk)) aiBk = '';
    if (aiEl.contains(document.activeElement) && document.activeElement.tagName !== 'BUTTON') return;
    aiDraw();
  }
  /** Wird im Lernpfad ein Baustein angetippt, wählt das Fenster Station und Baustein dazu aus */
  function aiPick(id = selId) {
    if (!aiEl || aiEl.dataset.busy || !id) return; const r = findBlock(id); if (!r || r.b.type === 'lock' || r.b.type === 'page') return;
    if (aiSt === r.st.id && aiBk === r.b.id) return;
    aiSt = r.st.id; aiBk = r.b.id; aiDraw();
  }
  function aiDrag() {
    let sx, sy, ox, oy, moving = false;
    aiEl.addEventListener('pointerdown', e => {
      if (!e.target.closest('[data-drag]') || e.target.closest('button')) return;
      const r = aiEl.getBoundingClientRect(); sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top; moving = true; aiEl.setPointerCapture(e.pointerId); e.preventDefault();
    });
    aiEl.addEventListener('pointermove', e => {
      if (!moving) return; const x = Math.max(4, Math.min(innerWidth - 120, ox + e.clientX - sx)), y = Math.max(4, Math.min(innerHeight - 60, oy + e.clientY - sy));
      aiEl.style.left = x + 'px'; aiEl.style.top = y + 'px'; aiEl.style.right = aiEl.style.bottom = 'auto';
    });
    const end = () => { if (!moving) return; moving = false; const r = aiEl.getBoundingClientRect(); if (r.left < 30) { aiSave({ docked: true }); aiDraw(); } else aiSave({ x: r.left, y: r.top }); };
    aiEl.addEventListener('pointerup', end); aiEl.addEventListener('pointercancel', end);
  }
  function aiChange(e) {
    if (e.target.id === 'aiSt') { aiSt = e.target.value; aiBk = ''; aiDraw(); }
    if (e.target.id === 'aiBk') { aiBk = e.target.value; aiDraw(); $('#aiIn', aiEl)?.focus(); }
  }
  function aiClick(e) {
    const a = e.target.closest('[data-ai]')?.dataset.ai; if (!a) return;
    if (a === 'dock') { aiSave({ docked: true }); aiDraw(); }
    if (a === 'undock') { aiSave({ docked: false }); aiDraw(); $('#aiIn', aiEl)?.focus(); }
    if (a === 'set') apiSettings();
    if (a === 'undo') { undo(); aiLog.push({ c: 'help', h: '↶ Änderung zurückgenommen' }); aiDraw(); }
    if (a === 'go') aiRun();
  }
  /** Kurzname eines Bausteins für Auswahl und Prompt */
  const blkName = b => (b.type === 'info' ? (INFO_KINDS[b.kind]?.[1] || 'Kasten') : T[b.type]?.n || b.type) + (b.title ? ' „' + plain(b.title).slice(0, 30) + '“' : b.type === 'image' && b.caption ? ' „' + plain(b.caption).slice(0, 30) + '“' : '');
  const svgOf = src => { const m = /^data:image\/svg\+xml((?:;[\w.+-]+(?:=[\w.+-]+)?)*),(.*)$/s.exec(src || ''); if (!m) return null; try { return /;base64/i.test(m[1]) ? decodeURIComponent(escape(atob(m[2]))) : decodeURIComponent(m[2]); } catch (e) { return null; } };
  const svgSrc = code => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(code.trim());
  // HTML-Baustein, der nur eine eingebettete Seite (iframe srcdoc) enthält: für die KI ausgepackt, danach wieder eingepackt
  const IFR = /^(\s*<iframe\b[^>]*?\ssrcdoc=")([^"]*)("[^>]*>\s*<\/iframe>\s*)$/i;
  const unent = t => { const x = document.createElement('textarea'); x.innerHTML = t; return x.value; };
  const ent = t => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const htmlGet = h => { const m = IFR.exec(h || ''); return m ? unent(m[2]) : h; };
  const htmlSet = (b, code) => { const m = IFR.exec(b.html || ''); b.html = m ? m[1] + ent(code) + m[3] : code; };
  /* ---------- Versionen: vor einer KI-Anpassung die bisherige Fassung im Dokument sichern (höchstens 3; nicht in Exporten) ---------- */
  const docEmpty = d => !plain(d.title || '').trim() && d.stations.every(s => s.blocks.every(b => b.type === 'text' && !plain(b.html || '').trim()));
  function saveVersion(note) {
    if (pending) commit();
    if (docEmpty(doc)) return false;
    const snap = clone(doc); delete snap.versions;
    doc.versions = [{ at: Date.now(), note, doc: snap }, ...(doc.versions || [])].slice(0, 3);
    return true;
  }
  function versionsDlg() {
    const { el, bd } = dialog(); bd.onclick = () => closeDlg(false); dlg = { el, bd, apply: () => { } };
    const draw = () => {
      const V = doc.versions || [], dt = t => new Date(t).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' });
      el.innerHTML = `<header><b>↶ Versionen</b><button class="ok" data-x="1">Schließen</button></header><div class="ed-form">
        <span class="help">Vor jeder Anpassung mit KI sichert ${esc(appName)} die bisherige Fassung (die letzten drei). Wiederherstellen sichert die aktuelle Fassung ebenfalls als Version.</span>
        ${V.length ? V.map((v, i) => `<div class="ed-ver-row"><span><b>${esc(dt(v.at))}</b><br><span class="help">${esc(v.note || '')} · „${esc(plain(v.doc.title || '') || 'ohne Titel')}“, ${v.doc.stations.length} Station${v.doc.stations.length === 1 ? '' : 'en'}</span></span>
          <span><button class="lp-btn sm" data-vr="${i}">↶ Wiederherstellen</button> <button class="lp-btn alt sm" data-vd="${i}" title="Version löschen">🗑</button></span></div>`).join('') : '<p class="help">Noch keine Versionen.</p>'}</div>`;
    };
    draw();
    el.onclick = ev => {
      const t = ev.target.closest('button'); if (!t) return;
      if (t.dataset.x) { closeDlg(false); return; }
      if (t.dataset.vd != null) { doc.versions.splice(+t.dataset.vd, 1); commit(); draw(); return; }
      if (t.dataset.vr != null) {
        const v = doc.versions[+t.dataset.vr]; if (!v || !confirm('Diese Fassung wiederherstellen? Die jetzige wird als Version gesichert.')) return;
        const rest = doc.versions.filter(x => x !== v), now = clone(doc); delete now.versions;
        for (const k of Object.keys(doc)) delete doc[k];
        Object.assign(doc, clone(v.doc)); doc.versions = [{ at: Date.now(), note: 'vor dem Wiederherstellen', doc: now }, ...rest].slice(0, 3);
        commit(); render(); drawPanel?.(); closeDlg(false); toast('↶ Fassung wiederhergestellt');
      }
    };
  }
  /** Bereich und Text für eine KI-Änderung: scope '' = alles, Stations-ID oder 'b:'+Baustein-ID; ext = Prompt für eine Fremd-KI (Antwort in einem Codeblock) */
  function aiCtx(scope, T2, env, ext = false) {
    // Bereich bestimmen: ein Baustein (b:ID), eine Station (ID) oder alles ('')
    let items = []; // { label, st, b }
    const one = scope.startsWith('b:') ? findBlock(scope.slice(2)) : null;
    const stSel = !one && scope ? doc.stations.find(s => s.id === scope) : null;
    if (scope && !one && !stSel) return { error: 'Der gewählte Bereich existiert nicht mehr' };
    const stations = one ? [one.st] : stSel ? [stSel] : doc.stations;
    let n = 0;
    for (const st of stations) for (const b of st.blocks) if (!one || b === one.b) items.push({ label: 'B' + (++n), st, b });
    const byLabel = Object.fromEntries(items.map(x => [x.label, x]));
    const stLabel = new Map(doc.stations.map((s, i) => [s, 'S' + (i + 1)]));
    // Bausteine als Text: großer Code nur, wenn der Baustein einzeln gewählt ist
    const att = {};
    // HTML-Experimente und SVG-Animationen gehen als Code mit, solange es nicht zu viel wird (sonst nur bei Einzelauswahl)
    let budget = one ? Infinity : stSel ? 80000 : 30000;
    const fits = len => { if (len > budget) return false; budget -= len; return true; };
    const blockText = (st, b) => {
      const svg = b.type === 'image' ? svgOf(b.src) : null;
      if (b.type === 'html') { const h = htmlGet(b.html); return fits(h.length) ? 'HTML-Baustein (Experiment, Simulation o. Ä.):\n```html\n' + h + '\n```' : '(großer HTML-Baustein, z. B. eine Simulation – zum Ändern bitte einzeln oder nur seine Station auswählen)'; }
      if (svg != null && fits(svg.length)) return `Bild/Animation „${plain(b.caption || b.alt || '')}“ als SVG:\n\`\`\`svg\n${svg}\n\`\`\``;
      const out = { refs: true };
      const t = T2.docToText({ ...doc, stations: [{ ...st, blocks: [b] }] }, env, out);
      Object.assign(att, Object.fromEntries(Object.entries(out.attachments).map(([k, v]) => [k.toLowerCase(), v])));
      const L = t.split('\n'), i = L.findIndex(l => /^## Station:/.test(l));
      let body = L.slice(i + 1); const j = body.findIndex(l => /^## (Anhang|Bilder)\s*$/.test(l)); if (j >= 0) body = body.slice(0, j);
      return body.join('\n').trim() + (svg != null ? '\n(Bild/Animation als großes SVG – zum Ändern bitte einzeln oder nur seine Station auswählen)' : '');
    };
    if (one && !['html', 'image'].includes(one.b.type) && /%% (Baustein|Datei) /.test(blockText(one.st, one.b))) return { error: 'Diesen Baustein kann die KI nicht bearbeiten' };
    let ctx = `LERNPFAD: „${plain(doc.title)}“${doc.kicker ? ' (' + plain(doc.kicker) + ')' : ''}\n`;
    let lastSt = null;
    for (const x of items) {
      if (x.st !== lastSt) { ctx += `\n##### STATION ${stLabel.get(x.st)}: ${plain(x.st.title)}${x.st.sub ? ' | ' + plain(x.st.sub) : ''}\n`; lastSt = x.st; }
      ctx += `\n===== ${x.label} (${blkName(x.b)})\n${blockText(x.st, x.b)}\n`;
    }
    const big = /```(html|svg)/.test(ctx);
    const codeOnly = items.every(x => x.b.type === 'html' || (x.b.type === 'image' && svgOf(x.b.src) != null));
    const system = `Du hilfst einer Lehrkraft, einen Lernpfad in pathfinder zu ändern. Du bekommst nur die betroffenen Bausteine, jeweils mit Kennung (B1, B2 …).

ANTWORTE NUR MIT ÄNDERUNGEN, nichts Unverändertes wiederholen. Mögliche Anweisungen, jede auf einer eigenen Zeile:
=== ERSETZE B3          danach der vollständige neue Baustein im pathfinder-Textformat (bei Bildern: \`\`\`svg … \`\`\`, bei HTML: \`\`\`html … \`\`\`)
=== ÄNDERE B3           für HTML-, SVG- und Code-Bausteine IMMER diese Form verwenden (spart viel): eine oder mehrere Ersetzungen
<<<SUCHE
genau vorhandener Text (kurz, aber eindeutig)
===
neuer Text
>>>
=== NEU NACH B3         danach ein oder mehrere neue Bausteine im pathfinder-Textformat
=== NEU VOR B1          wie oben, vor dem Baustein
=== LÖSCHE B3
=== STATION S2          danach nur die Zeile „## Station: Titel | Untertitel“ (neuer Titel)
=== HINWEIS             danach ein kurzer Satz an die Lehrkraft, z. B. wenn etwas nicht geht, weil ein Baustein nicht mitgeschickt wurde

REGELN
- Setze genau den Wunsch um und ändere sonst nichts.
- In HTML-Experimenten und SVG-Animationen nur die nötigen Stellen per ÄNDERE ersetzen; Suchtext muss genau einmal vorkommen (Leerzeichen und Zeilenumbrüche exakt übernehmen). Physikalisch und fachlich korrekt bleiben.
- Bilder stehen als Verweise wie „anhang:bild1“: Verweise unverändert lassen.
- Bausteine im pathfinder-Textformat beginnen mit ### (z. B. „### Quiz“) – außer normalem Text, Kästen [Merke] … und Bildern ![…](…).
${scope ? '' : `=== NEUE STATION NACH S2 danach eine komplette neue Station im pathfinder-Textformat („## Station: Titel | Untertitel“ und ihre Bausteine); „NACH S0“ = ganz vorne
=== KOPFBILD            danach ein \`\`\`svg … \`\`\` (neues Kopfbild des Lernpfads), optional davor eine Zeile „Art: klein“ oder „Art: Hintergrund“
`}- Keine Erklärungen außerhalb von HINWEIS. ${ext ? 'Gib alle Anweisungen zusammen in EINEM Codeblock aus (beginne mit vier Backticks, ende mit vier Backticks), damit die Lehrkraft nur einmal kopieren muss; davor höchstens ein Satz.' : 'Kein Codeblock um die ganze Antwort.'}
${codeOnly ? '- Hier geht es nur um Code (HTML/SVG): Verwende ausschließlich ÄNDERE mit möglichst kurzen, eindeutigen Suchtexten. Niemals den ganzen Code wiederholen.' : '\n' + T2.formatHelp(env)}`;
    return { items, byLabel, stLabel, att, ctx, system, big, codeOnly };
  }
  /**
   * Sparsamer KI-Assistent: Claude bekommt nur den gewählten Baustein (oder die Station) und schickt
   * nur zurück, was sich ändert – als Ersetzen, Neu, Löschen oder Suchen/Ersetzen in großem Code.
   */
  async function aiRun() {
    const wish = $('#aiIn', aiEl).value.trim(); if (!wish) { toast('Schreib zuerst, was geändert werden soll'); return; }
    if (doc.skin) { toast('Lernpfade im Originaldesign kann der KI-Assistent nicht ändern'); return; }
    if (pending) commit();
    if (!(aiSt === '*' || (aiSt && aiBk))) return;
    const scope = aiSt === '*' ? '' : aiBk === '*' ? aiSt : 'b:' + aiBk;
    const [T2, A] = await Promise.all([loadText(), loadApi()]); const env = textEnv();
    const C = aiCtx(scope, T2, env); if (C.error) { toast(C.error); aiDraw(); return; }
    const { byLabel, stLabel, att, ctx, big, system } = C;
    const prompt = `ÄNDERUNGSWUNSCH: ${wish}\n\n${ctx}`;
    aiDraft = wish; aiEl.dataset.busy = '1'; aiDraw();
    const box = $('#aiWait', aiEl), sink = document.createElement('textarea');
    let usd = 0, tin = 0, tout = 0, calls = 0; const track = () => { };
    const ask = (p, title) => runDirect({ prompt: p, system, target: sink, box, maxTokens: big ? 24000 : 12000, what: 'die Änderung', title, onDone: r => { calls++; usd += r.usd; const u = r.usage || {}; tin += (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0); tout += u.output_tokens || 0; } });
    let ans = await ask(prompt, 'Lernpfad wird umgebaut'); track();
    let res = ans != null ? aiPatch(ans, { byLabel, stLabel, att, T2, env }) : null;
    if (res && res.errors.length) {
      ans = await ask(`${prompt}\n\nDEINE LETZTE ANTWORT:\n${ans}\n\nDabei gab es diese Fehler:\n${res.errors.map(e => '- ' + e).join('\n')}\nGib die korrigierte, vollständige Liste der Änderungen aus.`, 'Fast fertig – kleine Reparatur'); track();
      res = ans != null ? aiPatch(ans, { byLabel, stLabel, att, T2, env }) : null;
    }
    delete aiEl.dataset.busy;
    const cost = calls ? ` <span class="help">· ca. ${usd < 0.01 ? '< 0,01' : usd.toFixed(3).replace('.', ',')} $ · ${tin.toLocaleString('de-DE')} Token rein, ${tout.toLocaleString('de-DE')} raus${calls > 1 ? ` · ${calls} Aufrufe (mit Reparatur)` : ''}</span>` : '';
    if (!res) { aiLog.push({ c: 'bad', h: esc(box.textContent.trim() || 'Abgebrochen.') }); aiDraw(); return; }
    if (res.errors.length) { aiLog.push({ c: 'bad', h: `✗ Die Änderung ließ sich nicht übernehmen – nichts geändert.${cost}<br>${res.errors.slice(0, 3).map(esc).join('<br>')}` }); aiDraw(); return; }
    if (res.ops) { res.apply(); commit(); render(); drawPanel?.(); }
    aiLog.push({ c: res.ops ? 'good' : 'help', h: `${res.ops ? '✓' : 'ℹ'} ${esc(wish.length > 60 ? wish.slice(0, 57) + '…' : wish)}${cost}${res.notes.length ? '<br>' + res.notes.map(esc).join('<br>') : ''}` });
    aiDraft = res.ops ? '' : wish; aiDraw(); if (res.ops) { toast('✨ Änderung übernommen – „Rückgängig“ nimmt sie zurück'); }
  }
  /** Antwort mit Änderungsanweisungen prüfen; liefert { errors, notes, ops, apply } */
  function aiPatch(ans, { byLabel, stLabel, att, T2, env }) {
    const errors = [], notes = [], ops = [];
    const fence = ans.match(/(`{4,})[\w-]*[ \t]*\n([\s\S]*?)\n\1/); // Fremd-KI: alles in einem Codeblock mit vier Backticks, davor evtl. ein Satz
    const txt = fence ? fence[2] : ans.replace(/^\s*```+[\w-]*\s*\n/, '').replace(/\n```+\s*$/, '');
    const parts = txt.split(/^===\s+(?=(?:ERSETZE|ÄNDERE|AENDERE|NEUE STATION NACH|NEU NACH|NEU VOR|LÖSCHE|LOESCHE|STATION|KOPFBILD|HINWEIS)\b)/m).slice(1);
    if (!parts.length) { errors.push('Keine Anweisung (=== ERSETZE …, === NEU NACH … usw.) gefunden.'); return { errors, notes, ops: 0, apply: () => { } }; }
    const penv = { ...env, attachments: att };
    const parseBlocks = (body, label) => {
      const code = body.match(/^```(svg|html)\s*\n([\s\S]*?)\n```\s*$/);
      if (code) return { code: code[1], text: code[2] };
      const r = T2.parseText(`# X\n\n## Station: X\n\n${body}`, penv);
      if (r.errors.length) { r.errors.forEach(e => errors.push(`${label}: ${e.m}`)); return null; }
      const bl = r.doc.stations[0]?.blocks || []; if (!bl.length) { errors.push(`${label}: kein Baustein erkannt.`); return null; }
      return { blocks: bl };
    };
    const stByLabel = Object.fromEntries([...stLabel].map(([s, l]) => [l, s]));
    for (const part of parts) {
      const nl = part.indexOf('\n'), head = (nl < 0 ? part : part.slice(0, nl)).trim(), body = nl < 0 ? '' : part.slice(nl + 1).trim();
      const m = head.match(/^(ERSETZE|ÄNDERE|AENDERE|NEUE STATION NACH|NEU NACH|NEU VOR|LÖSCHE|LOESCHE|STATION|KOPFBILD|HINWEIS)\s*([BS]\d+)?/);
      const op = m[1].replace('AENDERE', 'ÄNDERE').replace('LOESCHE', 'LÖSCHE'), lab = m[2];
      if (op === 'HINWEIS') { if (body || head.slice(7).trim()) notes.push((head.slice(7).trim() + ' ' + body).trim()); continue; }
      if (op === 'KOPFBILD') { // neues Kopfbild (SVG), optional „Art: klein | Hintergrund“
        const code = body.match(/```svg\s*\n([\s\S]*?)\n```/), art = (body.match(/^Art:\s*(\S+)/mi) || [])[1] || '';
        if (!code || !/<svg[\s>]/i.test(code[1])) { errors.push('KOPFBILD: kein SVG erkannt.'); continue; }
        ops.push(() => { doc.design.heroImg = svgSrc(code[1]); doc.design.hero = /hinter/i.test(art) ? 'hintergrund' : /gro/i.test(art) ? 'gross' : 'bild'; }); continue;
      }
      if (op === 'NEUE STATION NACH') { // neue Station(en), nach S2 bzw. ganz vorne (S0)
        const k = lab === 'S0' ? 0 : (() => { const st = stByLabel[lab]; return st ? doc.stations.indexOf(st) + 1 : -1; })();
        if (k < 0) { errors.push(`${head}: Station ${lab || '?'} gibt es nicht.`); continue; }
        const r = T2.parseText(`# X\n\n${body}`, penv); if (r.errors.length) { r.errors.forEach(e => errors.push(`${head}: ${e.m}`)); continue; }
        const nst = r.doc.stations.filter(s => s.blocks.length || plain(s.title)); if (!nst.length) { errors.push(`${head}: keine Station erkannt.`); continue; }
        ops.push(() => { const at = Math.min(k, doc.stations.length); doc.stations.splice(at, 0, ...nst); }); continue;
      }
      if (op === 'STATION') {
        const st = stByLabel[lab]; const t = body.match(/^##\s*Station:\s*([^|\n]+?)(?:\s*\|\s*(.+))?$/m);
        if (!st || !t) { errors.push(`${head}: Station oder Titelzeile nicht erkannt.`); continue; }
        ops.push(() => { st.title = esc(t[1].trim()); if (t[2] != null) st.sub = esc(t[2].trim()); }); continue;
      }
      const x = byLabel[lab]; if (!x) { errors.push(`${head}: Baustein ${lab || '?'} gibt es nicht.`); continue; }
      if (op === 'LÖSCHE') { ops.push(() => { const i = x.st.blocks.indexOf(x.b); if (i >= 0) x.st.blocks.splice(i, 1); }); continue; }
      if (op === 'ÄNDERE') {
        const field = x.b.type === 'html' ? 'html' : x.b.type === 'code' ? 'code' : x.b.type === 'image' ? 'svg' : null;
        if (!field) { errors.push(`${head}: Suchen/Ersetzen geht nur bei HTML, SVG oder Code – bitte ERSETZE verwenden.`); continue; }
        let cur = field === 'svg' ? svgOf(x.b.src) : field === 'html' ? htmlGet(x.b.html) : x.b[field]; if (cur == null) { errors.push(`${head}: Bild ist kein SVG.`); continue; }
        const reps = [...body.matchAll(/<<<\s*SUCHE\s*\n([\s\S]*?)\n===\s*\n([\s\S]*?)\n>>>/g)];
        if (!reps.length) { errors.push(`${head}: keine Ersetzung <<<SUCHE … === … >>> gefunden.`); continue; }
        let ok = true;
        for (const [, a, b2] of reps) { const k = cur.split(a).length - 1; if (k !== 1) { errors.push(`${head}: Suchtext ${k ? 'kommt mehrfach vor' : 'nicht gefunden'}: „${a.slice(0, 60)}“`); ok = false; break; } cur = cur.replace(a, () => b2); }
        if (ok) ops.push(() => { if (field === 'svg') x.b.src = svgSrc(cur); else if (field === 'html') htmlSet(x.b, cur); else x.b[field] = cur; });
        continue;
      }
      const p = parseBlocks(body, head); if (!p) continue;
      if (p.code) {
        if (op !== 'ERSETZE') { errors.push(`${head}: Code-Blöcke nur mit ERSETZE.`); continue; }
        if (p.code === 'svg' && x.b.type === 'image') ops.push(() => { x.b.src = svgSrc(p.text); });
        else if (p.code === 'html' && x.b.type === 'html') ops.push(() => { htmlSet(x.b, p.text); });
        else errors.push(`${head}: ${p.code.toUpperCase()} passt nicht zu diesem Baustein.`);
        continue;
      }
      if (op === 'ERSETZE') ops.push(() => { const i = x.st.blocks.indexOf(x.b); if (i < 0) return; const nb = p.blocks.map(b => b.type === 'lock' ? b : b); if (nb.length === 1 && nb[0].type === x.b.type) nb[0].id = x.b.id; x.st.blocks.splice(i, 1, ...nb); });
      if (op === 'NEU NACH' || op === 'NEU VOR') ops.push(() => { const i = x.st.blocks.indexOf(x.b); if (i < 0) return; x.st.blocks.splice(op === 'NEU NACH' ? i + 1 : i, 0, ...p.blocks); });
    }
    return {
      errors, notes, ops: ops.length,
      apply: () => {
        ops.forEach(f => f());
        // Sperren warten immer auf den Baustein direkt davor
        for (const st of doc.stations) st.blocks.forEach((b, i) => { if (b.type === 'lock') { const prev = st.blocks.slice(0, i).reverse().find(x => x.type !== 'lock'); if (prev) b.after = prev.id; } });
        doc = migrate(doc);
      }
    };
  }
  /* ---------- Prüfung aus dem geladenen Lernpfad (Moodle-XML über eine fremde KI) ---------- */
  async function openExam() {
    const [T, X] = await Promise.all([loadText(), import(modUrl('pfexam.js'))]); const env = textEnv();
    const { el, bd } = dialog('ki-dlg'); bd.onclick = () => closeDlg(false); dlg = { el, bd, apply: () => { } };
    const KK = (opts.storage || 'pathfinder') + '.exam', KI = (opts.storage || 'pathfinder') + '.ki';
    let o = {}; try { o = JSON.parse(LS.get(KK)) || {}; } catch (e) { }
    let ki = {}; try { ki = JSON.parse(LS.get(KI)) || {}; } catch (e) { }
    o = { count: 10, p1: 40, p2: 80, types: ['gapselect', 'ddwtos', 'multichoice', 'essay'], fach: ki.fach || '', klasse: ki.klasse || '', extra: '', ...o };
    const save = () => LS.set(KK, JSON.stringify(o));
    let checked = null, direct = false;
    const A = await loadApi();
    const tasks = doc.stations.reduce((n, s) => n + s.blocks.filter(isCheck).length, 0);
    el.innerHTML = `<header><b>${KI_ICON} Fragensammlung für ByCS generieren</b><button class="ok" data-x="1">Schließen</button></header>
      <div class="ed-form">
        <div class="ki-api" id="kiApi"></div>
        <span class="help">Grundlage ist der geöffnete Lernpfad <b>„${esc(plain(doc.title) || 'ohne Titel')}“</b> (${doc.stations.length} Station${doc.stations.length === 1 ? '' : 'en'}, ${tasks} Aufgabe${tasks === 1 ? '' : 'n'}). Die KI erstellt daraus eine Fragensammlung für Moodle.</span>
        <div class="ki-step"><span class="n">1</span><b>Prüfung einstellen</b></div>
        <div class="row"><label>Fach<input type="text" data-o="fach" value="${esc(o.fach)}" placeholder="Informatik"></label><label>Zielgruppe<input type="text" data-o="klasse" value="${esc(o.klasse)}" placeholder="z. B. Gymnasium, 9. Klasse"></label><label>Anzahl Fragen<input type="number" data-o="count" min="1" max="60" value="${o.count}"></label></div>
        <label>Schwierigkeit</label>
        <div class="ex-tri"><div class="ex-bar" id="exBar"></div><input type="range" id="exP1" min="0" max="100" step="5" value="${o.p1}" aria-label="Grenze Basis / Mittel"><input type="range" id="exP2" min="0" max="100" step="5" value="${o.p2}" aria-label="Grenze Mittel / Anspruchsvoll"></div>
        <div class="ex-lv" id="exLv"></div>
        <label>Aufgabenstile</label>
        <div class="ex-types">${X.TYPES.map(([k, n, h]) => `<label class="chk"><input type="checkbox" data-type="${k}"${o.types.includes(k) ? ' checked' : ''}>${n} <span class="help">– ${h}</span></label>`).join('')}</div>
        <label>Weitere Wünsche (optional)<textarea data-o="extra" rows="2" placeholder="z. B. Schwerpunkt auf Station 3, keine Fragen zur Geschichte">${esc(o.extra)}</textarea></label>
        <div class="ki-btns"><button class="lp-btn" data-direct="exam" hidden>⚡ Direkt erstellen</button>${kiB('Prompt kopieren', 'data-copy="exam"')}</div>
        <div class="ki-step"><span class="n">2</span><b>Antwort der KI hier einfügen</b></div>
        <div id="kiLive" class="ki-res"></div>
        <textarea id="kiIn" rows="9" spellcheck="false" placeholder="&lt;?xml version=&quot;1.0&quot; encoding=&quot;UTF-8&quot;?&gt;&#10;&lt;quiz&gt; …"></textarea>
        <div id="exRes" class="ki-res"></div>
        <div class="ki-btns"><button class="lp-btn alt" id="exPv" disabled>👁 Vorschau</button><button class="lp-btn" id="exDl" disabled>⇩ Moodle-XML herunterladen</button></div>
        <div id="exPrev" class="ex-prev" hidden></div>
        <span class="help">In Moodle: Kurs → Fragensammlung → Import → Format „Moodle-XML“ → Datei hochladen. Die Fragen landen in den Kategorien Basis, Mittel und Anspruchsvoll – so kannst du im Test pro Niveau Zufallsfragen ziehen.</span>
      </div>`;
    const lv = () => {
      const [b, m, a] = X.split(o.count, [o.p1, o.p2 - o.p1, 100 - o.p2]);
      $('#exBar', el).style.background = `linear-gradient(90deg, #8fd19e 0 ${o.p1}%, #f6bf3a ${o.p1}% ${o.p2}%, #ef8a7a ${o.p2}% 100%)`;
      $('#exLv', el).innerHTML = `<span><i style="background:#8fd19e"></i>Basis ${o.p1} % · ${b} Frage${b === 1 ? '' : 'n'}</span><span><i style="background:#f6bf3a"></i>Mittel ${o.p2 - o.p1} % · ${m}</span><span><i style="background:#ef8a7a"></i>Anspruchsvoll ${100 - o.p2} % · ${a}</span>`;
    };
    lv();
    const refreshApi = () => { direct = A.hasKey(); $('#kiApi', el).innerHTML = apiBarHtml(A); $$('[data-direct="exam"]', el).forEach(b => b.hidden = !direct); $('[data-copy="exam"]', el).classList.toggle('alt', direct); if (checked) check(); };
    const direktXml = async (prompt, what) => {
      const inp = $('#kiIn', el);
      const t = await runDirect({ prompt, target: inp, box: $('#kiLive', el), maxTokens: 32000, what, title: 'Prüfung wird gebaut' });
      if (t != null) { inp.value = A.extractXml(t); check(); if (!checked?.errors.length) { const b = $('#exPrev', el); if (b.hidden) $('#exPv', el).click(); } }
    };
    const check = () => {
      const r = X.checkXml($('#kiIn', el).value); checked = r; const out = $('#exRes', el);
      if (!r.xml) { out.innerHTML = ''; $('#exDl', el).disabled = true; $('#exPv', el).disabled = true; $('#exPrev', el).hidden = true; return; }
      const names = Object.fromEntries(X.TYPES), typ = Object.entries(r.byType).map(([k, n]) => `${n} × ${names[k] || k}`).join(', ');
      out.innerHTML = (r.errors.length ? `<div class="bad">✗ ${r.errors.length} Problem${r.errors.length === 1 ? '' : 'e'} – bitte die KI um Korrektur bitten:</div><ul>${r.errors.map(e => `<li>${esc(e)}</li>`).join('')}</ul>${direct ? '<div class="ki-btns"><button class="lp-btn" data-direct="err">⚡ Von Claude beheben lassen</button></div>' : ''}` : `<div class="good">✓ ${r.count} Fragen erkannt · Basis ${r.byLevel.B} · Mittel ${r.byLevel.M} · Anspruchsvoll ${r.byLevel.A}</div><div class="help">${esc(typ)}</div>`)
        + (r.count && r.count !== o.count ? `<div class="warn">Bestellt waren ${o.count} Fragen, die KI hat ${r.count} geliefert.</div>` : '')
        + (r.warnings.length ? `<div class="warn">Hinweise:</div><ul>${r.warnings.map(e => `<li>${esc(e)}</li>`).join('')}</ul>` : '');
      $('#exDl', el).disabled = !!r.errors.length || !r.count; $('#exPv', el).disabled = !r.count;
      if (!$('#exPrev', el).hidden) preview();
    };
    // Vorschau: grob wie in Moodle, mit Lösungen, zum frühen Prüfen und Korrigieren
    const clean = h => { const d = new DOMParser().parseFromString(`<div>${h || ''}</div>`, 'text/html'); d.querySelectorAll('script,style,iframe,object,embed,link,meta').forEach(n => n.remove()); d.querySelectorAll('*').forEach(n => [...n.attributes].forEach(a => { if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)) n.removeAttribute(a.name); })); return d.body.firstChild.innerHTML; };
    const notes = {};
    const preview = () => {
      const box = $('#exPrev', el); let qs = [];
      try { qs = X.readQuestions(checked.xml); } catch (e) { box.innerHTML = `<div class="help">Vorschau nicht möglich (${esc(String(e.message || e))}). Lade die Seite einmal neu und versuch es noch einmal.</div>`; return; }
      const names = Object.fromEntries(X.TYPES); let lastCat = null;
      box.innerHTML = qs.map(q => {
        let body = clean(q.text);
        if (q.choices.length) body = body.replace(/\[\[(\d+)\]\]/g, (m, n) => `<span class="ex-gap" title="${q.type === 'gapselect' ? 'Auswahlmenü' : 'Ziehfeld'}">${q.type === 'gapselect' ? '▾ ' : '⇢ '}${esc(q.choices[n - 1]?.t ?? '??')}</span>`);
        const extra = q.choices.length ? `<div class="ex-opts"><b>${q.type === 'gapselect' ? 'Auswahl' : 'Begriffe zum Ziehen'}:</b> ${q.choices.map((c, k) => `<span class="${body.includes('>' + (q.type === 'gapselect' ? '▾ ' : '⇢ ') + esc(c.t) + '<') ? 'ok' : ''}">${esc(c.t)}</span>`).join(' ')}</div>` : '';
        const ans = q.answers.length ? `<ul class="ex-ans">${q.answers.map(a => `<li class="${a.ok ? 'ok' : ''}">${a.ok ? '✓' : '✗'} ${clean(a.t)}${a.fb ? `<small> – ${clean(a.fb)}</small>` : ''}</li>`).join('')}</ul>` : '';
        const head = q.cat !== lastCat ? `<h4>${esc(q.cat || 'ohne Kategorie')}</h4>` : ''; lastCat = q.cat;
        return `${head}<div class="ex-q" data-qi="${q.i}"><div class="ex-qh"><b>${esc(q.name)}</b><span class="ex-tag">${esc(names[q.type] || q.type)}</span>${q.grade ? `<span class="ex-tag">${esc(q.grade)} P.</span>` : ''}<span class="sp"></span><button class="ex-del" data-del="${q.i}" title="Frage entfernen">🗑</button></div>
          <div class="ex-qt">${body}</div>${extra}${ans}${q.grader ? `<div class="ex-fb"><b>Erwartungshorizont:</b> ${clean(q.grader)}</div>` : ''}${q.feedback ? `<div class="ex-fb"><b>Rückmeldung:</b> ${clean(q.feedback)}</div>` : ''}
          <input type="text" class="ex-note" data-note="${esc(q.name)}" value="${esc(notes[q.name] || '')}" placeholder="Korrekturwunsch an die KI (optional)"></div>`;
      }).join('') + `<div class="ki-btns">${direct ? '<button class="lp-btn" data-direct="fix">⚡ Korrekturen direkt umsetzen</button>' : ''}${kiB('Korrektur-Prompt kopieren', 'data-copy="fix"')}<span class="help" style="align-self:center">für alle Fragen mit Korrekturwunsch – die Antwort der KI ersetzt oben die Datei</span></div>`;
    };
    el.addEventListener('input', e => {
      const t = e.target;
      if (t.dataset.o) { o[t.dataset.o] = t.type === 'number' ? Math.max(1, Math.min(60, +t.value || 1)) : t.value; save(); lv(); }
      if (t.id === 'exP1' || t.id === 'exP2') {
        let p1 = +$('#exP1', el).value, p2 = +$('#exP2', el).value;
        if (p1 > p2) { if (t.id === 'exP1') p2 = p1; else p1 = p2; $('#exP1', el).value = p1; $('#exP2', el).value = p2; }
        o.p1 = p1; o.p2 = p2; save(); lv();
      }
      if (t.dataset.type) { o.types = $$('[data-type]', el).filter(x => x.checked).map(x => x.dataset.type); save(); }
      if (t.id === 'kiIn') check();
      if (t.dataset.note != null) notes[t.dataset.note] = t.value;
    });
    el.addEventListener('click', async e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.x) { closeDlg(false); return; }
      if (t.dataset.api) { apiSettings(refreshApi); return; }
      if (t.dataset.direct === 'exam') {
        if (!o.types.length) { toast('Bitte mindestens einen Aufgabenstil wählen'); return; }
        direktXml(X.examPrompt({ ...o, title: plain(doc.title) || 'Lernpfad' }, T.docToText(doc, env)), 'die Fragen');
      }
      if (t.dataset.direct === 'err' && checked) direktXml(X.correctionPrompt(checked.xml, checked.errors.map(e => ['Problem', e])), 'die korrigierte Datei');
      if (t.dataset.direct === 'fix' && checked) {
        const list = Object.entries(notes).filter(([, v]) => v.trim());
        if (!list.length) { toast('Trage zuerst bei mindestens einer Frage einen Korrekturwunsch ein'); return; }
        for (const k in notes) delete notes[k];
        direktXml(X.correctionPrompt(checked.xml, list), 'die überarbeiteten Fragen');
      }
      if (t.id === 'exPv') { const b = $('#exPrev', el); b.hidden = !b.hidden; t.textContent = b.hidden ? '👁 Vorschau' : '👁 Vorschau schließen'; if (!b.hidden) { preview(); b.scrollIntoView({ block: 'start', behavior: 'smooth' }); } }
      if (t.dataset.del != null) {
        const q = X.readQuestions(checked.xml).find(x => x.i === +t.dataset.del);
        if (!confirm(`Frage „${q?.name || ''}“ aus der Sammlung entfernen?`)) return;
        $('#kiIn', el).value = X.removeQuestion(checked.xml, +t.dataset.del); check(); toast('Frage entfernt');
      }
      if (t.dataset.copy === 'fix') {
        const list = Object.entries(notes).filter(([, v]) => v.trim());
        if (!list.length) { toast('Trage zuerst bei mindestens einer Frage einen Korrekturwunsch ein'); return; }
        if (await kiDo(t, X.correctionPrompt(checked.xml, list), { wait: 'die Fragen überarbeitet hat', at: $('#kiIn', el), before: true, answer: $('#kiIn', el) })) { $('#kiIn', el).value = ''; $('#kiIn', el).placeholder = 'Hier die überarbeitete Datei der KI einfügen …'; for (const k in notes) delete notes[k]; check(); $('#kiIn', el).scrollIntoView({ block: 'center' }); }
        else toast('Kopieren ging nicht');
      }
      if (t.dataset.copy === 'exam') {
        if (!o.types.length) { toast('Bitte mindestens einen Aufgabenstil wählen'); return; }
        const p = X.examPrompt({ ...o, title: plain(doc.title) || 'Lernpfad' }, T.docToText(doc, env));
        await kiDo(t, p, { wait: 'die Fragen erstellt hat (eine Moodle-XML-Datei)', answer: $('#kiIn', el) });
      }
      if (t.id === 'exDl' && checked && !checked.errors.length) { download(new Blob([checked.xml], { type: 'application/xml' }), X.fileName(plain(doc.title))); toast('⇩ Moodle-XML gespeichert'); }
    });
    refreshApi();
  }

  let kiBasis = null, kiNach = null; const basisOf = () => kiBasis; // kiNach: Nachholprüfung – alte Prüfung als Text und Optionen (probe)
  /** Angaben aus dem KI-Dialog → Beschreibung für den Prompt */
  /** gewählte App-Umsetzung im KI-Dialog (nur Lernpfade; Liste kommt vom Host: opts.kiApps) */
  function kiAppOf(info, loose = false) {
    if (info.art === 'pruefung' && info.proj) { const e = (opts.examApps || []).find(x => x.id === info.proj); return e && kiAppFits(e, info) ? e : null; } // Prüfung mit App-Aufgaben
    if (!['lernpfad', 'challenge'].includes(info.art || 'lernpfad')) return null; // Lernpfad oder Challenge mit App(s)
    if (kiFrei(info)) return null;
    if (info.proj === 'jpad') { const a = (opts.kiApps || []).find(x => x.id === 'jpad' && x.ready !== false); return a && (kiAppFits(a, info) || loose) ? a : null; }
    return kiSel(info)[0] || null;
  }
  /** gewählte probe-Apps (Lernpfad/Challenge, mehrere möglich): App-Aufgaben öffnen ihre App neben dem Lernpfad; die Wahl gilt auch, wenn Fach/Jahrgang später anders sind */
  /** „App: …“ aus der KI-Antwort: Kennung oder Name einer App → Kennung */
  function appIdOf(v) { const roh = String(v || '').trim(); v = roh.toLowerCase(); if (!v) return ''; const L = opts.kiApps || [], a = L.find(x => x.name === roh) || L.find(x => x.id.toLowerCase() === v) || L.find(x => String(x.name || '').toLowerCase() === v); return a ? a.id : ''; } // genauer Name zuerst: „Diagramme“ (Kennung diagrammlesen) ist nicht die Kennung „diagramme“ (Informatik-Diagramme)
  /** Lernpfad: „KI wählt die Aufgabentypen aus“ (Standard) – dann ohne Pflicht-Arten und ohne Apps (außer der festen App eines App-Lernpfads) */
  const kiFrei = info => (info.art || 'lernpfad') === 'lernpfad' && !opts.kiApp && info.kiFrei !== false;
  /** „App dauerhaft einblenden“: nur bei genau einer App (nicht JPad – dort stehen Lernpfad und Code ohnehin nebeneinander); sonst sichtbar gesperrt */
  function fixUiIn(el, info) {
    const fx = el.querySelector('[data-kfix]'); if (!fx) return;
    const lab = fx.closest('.ki-fix'), jp = info.proj === 'jpad', one = kiSel(info).length === 1, hint = lab.parentElement?.querySelector('.ki-fixjp');
    lab.hidden = jp; if (hint) hint.hidden = !jp;
    fx.disabled = !one; fx.checked = one && !!info.appFix; lab.classList.toggle('off', !one);
    lab.title = one ? '' : 'Erst genau eine App wählen (JPad ausgenommen)';
  }
  function kiSel(info) {
    if (!['lernpfad', 'challenge'].includes(info.art || 'lernpfad') || info.proj === 'jpad' || kiFrei(info)) return [];
    const ids = [...new Set([...(info.projs || []), ...(info.proj ? [info.proj] : [])])];
    return ids.map(id => (opts.kiApps || []).find(x => x.id === id && x.ready !== false)).filter(a => a && kiAppFits(a, info)); // nur Apps, die zu Fach und Jahrgang passen (eine früher gewählte App eines anderen Fachs bleibt sonst unsichtbar im Prompt)
  }
  /** „Weitere Aufgabenarten · 2 gewählt“ im KI-Dialog */
  function kiMoreN() { const n = $('#kiMoreN'); if (!n) return; const k = $$('#kiMore [data-kty]').filter(x => x.checked && !x.closest('[hidden]')).length; n.textContent = k ? '· ' + k + ' gewählt' : ''; }
  function kiAppFits(a, info) {
    const fach = (info.fsel === '*' ? (info.ffrei || '') : (info.fsel || '')).trim().toLowerCase(), L = String(a.fach || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
    if (L.length && (!fach || !L.includes(fach))) return false;
    const n = +info.jg || 0, s = String(a.jg || ''); if (!n || !s) return true;
    const r = s.match(/(\d{1,2})\s*[-–]\s*(\d{1,2})/); if (r) return n >= +r[1] && n <= +r[2];
    const b = s.match(/ab\s*(\d{1,2})/i); return b ? n >= +b[1] : true;
  }
  /* ---------- Aussehen im KI-Dialog (neu, anpassen, importieren): Theme, Schrift, freie Hinweise ---------- */
  const LOOK_PH = 'z. B. Thema ist Regenwald – wähle passende Farben, jede Station beginnt mit einem kleinen Pixelfrosch, das Kopfbild zeigt ein Blätterdach als Hintergrund.';
  function lookHtml(look = {}, T, { keep = false } = {}) {
    const o = (v, t, cur) => `<option value="${esc(v)}"${v === (cur || '') ? ' selected' : ''}>${esc(t)}</option>`;
    return `<fieldset class="ki-look" id="kiLook"><legend>🎨 Aussehen</legend>
      <div class="row"><label>Theme<select data-look="theme">${o('', keep ? 'beibehalten' : 'KI wählt passend zum Thema', look.theme)}${APP_DESIGN || (opts.kiApps || []).some(a => a.theme) ? `<optgroup label="App">${o('app', APP_DESIGN ? 'Design der App ' + (opts.kiApp.name || '') : 'Design der gewählten App', look.theme)}</optgroup>` : ''}<optgroup label="Themes">${T.LOOK_THEMES.map(([k, n]) => o(k, n, look.theme)).join('')}</optgroup><optgroup label="Farbpalette">${PALETTES.map(p => o(p.n, p.n, look.theme)).join('')}</optgroup></select></label>
        <label>Schrift<select data-look="font">${o('', keep ? 'beibehalten' : 'KI wählt passend', look.font)}${T.LOOK_FONTS.map(([k, n]) => o(k, n, look.font)).join('')}</select></label></div>
      <label>Optionale Hinweise für das Aussehen<textarea data-look="hint" rows="3" placeholder="${esc(LOOK_PH)}">${esc(look.hint || '')}</textarea></label>
      <span class="help">Verbindlich ist für die KI nur das Format für ${esc(appName)} – bei der Gestaltung (Kopfbild, Bilder, Figuren, Animationen) hat sie Freiheit.</span></fieldset>`;
  }
  /** gewähltes Theme und Schrift fest übernehmen (die KI schreibt sie zwar in den Kopf – sicher ist sicher) */
  function applyLook(d, look = {}, info = null) {
    if (look.theme === 'app') { const A = appLook(info); if (A) { appDesignTo(d, A.d); if (look.font) d.design.font = look.font; } return; }
    lookTo(d, look);
  }
  function kiPromptInfo(info, L) {
    const fach = info.fsel === '*' ? (info.ffrei || '').trim() : (info.fsel || '');
    const jg = info.jg ? +info.jg : 0;
    const lb = L.lernbereiche(info.fsel, jg).find(x => x.id === info.lb);
    const min = +info.min || 45;
    const ST = { 5: 'eine kurze Station', 10: '1–2 kurze Stationen', 20: '2 Stationen', 30: '3 Stationen', 45: 'etwa 4 Stationen', 60: 'etwa 5 Stationen', 90: '6–7 Stationen' };
    const p1 = info.p1 ?? 40, p2 = info.p2 ?? 80;
    return {
      art: ['challenge', 'pruefung', 'befragung'].includes(info.art) ? info.art : 'lernpfad',
      // Umsetzung mit einer App (probe): JPad (Java-Regeln) bzw. probe-App (Regeln und Ereignisse aus dem Steckbrief)
      jpad: !!kiAppOf(info) && info.proj === 'jpad',
      ...(info.appFix && kiSel(info).length === 1 && !opts.kiApp ? { appRules: kiSel(info)[0].rules || '', appFix: true } : kiSel(info).length && !opts.kiApp ? { appRules: kiSel(info).map(a => a.rulesBlock || a.rules || '').join('\n') + `\n- APPS IM LERNPFAD: ${kiSel(info).map(a => `„${a.name}“ (Kennung ${a.id})`).join(', ')}. Jede App-Aufgabe bekommt direkt unter dem Arbeitsauftrag die Zeile „App: <Kennung>“ der App, die sie öffnet. Verteile die Apps passend auf die Stationen – nicht jede Station braucht eine App.\n${kiSel(info).length > 1 ? `- ZWEI APPS NEBENEINANDER: Braucht eine Aufgabe zwei dieser Apps zugleich – z. B. in einer Simulation messen und die Werte in einer Protokoll- oder Auswerte-App festhalten (etwa in „Experiment“: Messreihe, Diagramm, Protokoll) –, schreibe unter „App: <Kennung der Haupt-App>“ zusätzlich die Zeile „Daneben: <Kennung der zweiten App>“ und einen \`\`\`vorlage daneben-Block im Vorlagenformat der zweiten App (z. B. die Spalten der Messtabelle mit Größe, Formelzeichen und Einheit). Beide Apps öffnen sich dann nebeneinander, der Arbeitsauftrag steht als Karte darüber; die Schüler übertragen die Messwerte von Hand. Gelöst wird die Aufgabe über „Ereignis:“ bzw. „Prüfung:“ der Haupt-App – wähle sie so, dass sie das Messen prüft. Setze das gezielt ein (meist ein bis zwei solche Aufgaben je Lernpfad), nicht bei jeder Aufgabe.\n` : ''}` } : {}),
      // Prüfung mit App-Aufgaben (probe-App mit Prüfungsmodus): Regeln der App für Prüfungen und gewünschter Punkteanteil
      ...(info.art === 'pruefung' && kiAppOf(info) ? { appRules: kiAppOf(info).rules || '', appExam: { id: kiAppOf(info).id, name: kiAppOf(info).name || kiAppOf(info).id, anteil: info.appAnteil || 'haelfte' } } : {}),
      mix: [p1, p2 - p1, 100 - p2],
      thema: (info.thema || '').trim() || (lb ? lb.t : ''),
      gebiet: lb ? lb.t : '', // probe: übergeordnetes Themengebiet (Lernbereich) als Überschrift der ersten Presi-Folie
      ...(info.verlauf ? { verlauf: String(info.verlauf) } : {}), // probe: „Bisher in diesem Kurs“ (Lernzeiten des Kurses) bzw. Prüfungsstoff
      themaEigen: !!(info.thema || '').trim() && !!lb && (info.thema || '').trim() !== lb.t,
      fach, jg, klasse: jg ? `Gymnasium in Bayern, Jahrgangsstufe ${jg}` : '',
      kopf: [fach, jg ? jg + '. Klasse' : ''].filter(Boolean).join(' · '),
      umfang: `ca. ${min} Minuten Bearbeitungszeit für Schüler – ${ST[min] || 'passend viele Stationen'}`, min,
      // probe: Präsentation fürs Plenum und Challenge für Schnellere (nur Lernpfade für neuen Stoff)
      ...(opts.plenum && info.plenum !== false && !['challenge', 'pruefung', 'befragung'].includes(info.art) ? { plenum: true, vorher: info.vorher || '', ...(opts.plenum.presi ? { presi: true, presiFmt: info.presiFmt || opts.plenum.presiFmt || '16:9' } : {}) } : {}),
      lehrplan: lb ? `${L.SOURCE}, ${fach} Jahrgangsstufe ${jg}, Lernbereich ${lb.nr !== '–' ? lb.nr + ' ' : ''}„${lb.t}“${lb.g ? ` (${lb.g})` : ''}` : '',
      inhalte: lb ? (info.inh || []).filter(k => lb.k.includes(k)) : [],
      alleInhalte: lb ? lb.k : [],
      // LehrplanPLUS-Zusatz (pflpzusatz.js): Kompetenzen des Lernbereichs als Kurzfassung, prozessbezogene Kompetenzbereiche des Fachs, Stundenrichtwert – nur Lernpfad/Challenge
      ...(lb && !['pruefung', 'befragung'].includes(info.art) ? { kompetenzen: lb.ko || [], kbereiche: L.kompetenzbereiche?.(fach)?.p || [], lbStd: lb.std ?? lb.stdLb?.std ?? null } : {}),
      extra: info.extra || '',
      look: lookFor(info.look, info),
      ...((info.art || 'lernpfad') === 'lernpfad' && !kiFrei(info) && info.lpTypes?.length ? { lpTypes: info.lpTypes.filter(k => !['essay', 'hand', 'jpad'].includes(k)) } : {}),
      ...(info.art === 'pruefung' || info.art === 'challenge' ? { types: (Array.isArray(info.types) ? info.types : [...(pftext?.EXAM_STYLES_DEFAULT || ['quiz', 'gapbank', 'gap', 'match', 'short', 'essay', 'hand']), ...(/mathe|physik/i.test(fach) ? ['steps'] : [])]).filter(k => info.art === 'pruefung' || (k !== 'essay' && k !== 'hand')) } : {}),
      ...(basisOf() ? { basis: basisOf().text, basisTitle: basisOf().title } : {}),
      ...(kiNach ? { nach: kiNach.text, nachTitle: kiNach.title, nachOpt: { ...kiNach.opt } } : {})
    };
  }

  /**
   * KI-Dialog als Assistent in vier Schritten – 1 Art, Klasse, Fach und Lernbereich, 2 Aufgaben (Anforderungsbereiche,
   * Aufgabenstile), 3 Hinweise, Material und Prompt, 4 Antwort der KI einfügen. Es bleiben dieselben Felder mit derselben
   * Logik; sie werden nur auf Seiten verteilt. Der API-Key steht im Menü „KI-Tools“. EX1: nur Prüfungen (in probe).
   * Gibt go(n) zurück.
   */
  function kiWizard(el, EX1) {
    const form = $('.ed-form', el), q = sel => $(sel, el), up = (x, sel) => x && x.closest(sel), lab = sel => up(q(sel), 'label');
    const P = [
      [EX1 ? 'Klasse & Thema' : 'Art, Klasse & Thema', EX1 ? 'Für welche Klasse und welches Thema? Wähle Jahrgangsstufe, Fach und Lernbereich – oder beschreibe ein eigenes Thema.' : 'Was soll entstehen und für wen? Wähle die Art, Jahrgangsstufe, Fach und Lernbereich – oder beschreibe ein eigenes Thema.',
        [lab('[data-k="art"]'), q('#kiBasis'), up(q('[data-k="jg"]'), '.row'), q('#kiFrei'), lab('#kiLb'), q('#kiLpHint'), q('#kiInh'), lab('[data-k="thema"]'), up(q('[data-k="min"]'), '.row'), q('#kiPlenum')]],
      ['Aufgaben', EX1 ? 'Wie anspruchsvoll, welche Aufgaben? Lege den Anteil der Anforderungsbereiche fest und wähle die Aufgabenstile.' : 'Wie anspruchsvoll, welche Aufgaben? Lege den Anteil der Schwierigkeitsstufen fest und wähle die Aufgabenstile.',
        [q('#kiAppFix'), q('#kiFreiBox'), q('#kiProj'), q('#kiMix'), q('#kiTypes'), Object.assign(document.createElement('p'), { className: 'ed-hint', id: 'kiWizNo2', textContent: 'Bei einem Lernpfad wählt die KI Erklärungen, Beispiele und Übungen passend zum Thema. Weiter mit Schritt 3.' })]],
      ['Hinweise & Prompt', 'Was soll die KI noch wissen? Ergänze Hinweise und Material. Dann den Prompt erstellen – er wird kopiert – und in deiner KI (z. B. ByLKI oder Claude) einfügen und abschicken.' + (EX1 ? '' : ' Mit hinterlegtem API-Key geht es auch direkt.'),
        [lab('[data-k="extra"]'), q('#kiLook'), q('#kiMat'), up(q('[data-copy="prompt"]'), '.ki-btns'), q('#kiDirRow'), q('#kiLive')]],
      ['Antwort einfügen', 'Füge hier die komplette Antwort der KI ein – oder lade ihre Datei. Fehler im Format zeigt pathfinder sofort an.',
        [q('#kiIn'), up(q('#kiFiles'), '.ki-btns'), q('#kiFileList'), q('#kiRes'), up(q('#kiOpen'), '.ki-btns')]],
    ];
    const art = lab('[data-k="art"]'); if (art && EX1) art.hidden = true; // nur „Digitale Prüfung“ möglich
    $$('.ki-step', el).forEach(x => { x.hidden = true; });
    const api = q('#kiApi'); if (api) api.hidden = true;
    const bar = document.createElement('div'); bar.className = 'ki-wiz';
    bar.innerHTML = P.map(([n], i) => `<button type="button" class="ki-wstep" data-wgo="${i + 1}"><b>${i + 1}</b><span>${n}</span></button>`).join('');
    form.prepend(bar);
    const pages = P.map(([, intro, els], i) => {
      const pg = document.createElement('div'); pg.className = 'ki-wpage'; pg.dataset.wpage = i + 1;
      pg.innerHTML = `<p class="help ki-wintro">${intro}</p>`;
      els.filter(Boolean).forEach(x => pg.append(x));
      const nav = document.createElement('div'); nav.className = 'ki-btns ki-wnav';
      nav.innerHTML = (i ? `<button type="button" class="lp-btn alt" data-wgo="${i}">‹ Zurück</button>` : '<button type="button" class="ki-wlink" data-wgo="4">Antwort der KI schon da? Direkt zu Schritt 4 ›</button>')
        + (i < 3 ? `<span class="sp"></span><button type="button" class="lp-btn${i === 2 ? ' alt' : ''}" data-wgo="${i + 2}">${i === 2 ? 'Weiter: Antwort einfügen' : 'Weiter'} ›</button>` : '');
      pg.append(nav); form.append(pg); return pg;
    });
    const man = q('#kiManual'); if (man) man.hidden = true; // leer: alles ist jetzt auf den Seiten
    const go = n => {
      const no2 = q('#kiWizNo2'), pj = q('#kiProj'); if (no2) { const vis = !q('#kiMix').hidden || !q('#kiTypes').hidden; no2.hidden = vis || (!!pj && !pj.hidden) || !!q('#kiAppFix') || !q('#kiFreiBox').hidden; pages[1].querySelector('.ki-wintro').hidden = !vis || !q('#kiFreiBox').hidden; } // Lernpfad: Schritt 2 leer (bei Informatik: Umsetzung als Java-Projekt …)
      pages.forEach(p => { p.hidden = +p.dataset.wpage !== n; });
      $$('.ki-wstep', bar).forEach(b => { const k = +b.dataset.wgo; b.classList.toggle('on', k === n); b.classList.toggle('done', k < n); });
      el.scrollTop = 0; if (n === 4) setTimeout(() => q('#kiIn')?.focus(), 50);
    };
    el.addEventListener('click', e => { const b = e.target.closest('[data-wgo]'); if (b) go(+b.dataset.wgo); });
    go(1); return go;
  }
  /** Assistent-Leiste und Seitenwechsel für die kleineren KI-Dialoge (anpassen, importieren) */
  function wizNav(el, names) {
    const bar = `<div class="ki-wiz" style="grid-template-columns:repeat(${names.length},1fr)">${names.map((n, i) => `<button type="button" class="ki-wstep" data-wgo="${i + 1}"><b>${i + 1}</b><span>${n}</span></button>`).join('')}</div>`;
    const go = n => { $$('.ki-wpage', el).forEach(p => { p.hidden = +p.dataset.wpage !== n; }); $$('.ki-wstep', el).forEach(b => { const k = +b.dataset.wgo; b.classList.toggle('on', k === n); b.classList.toggle('done', k < n); }); el.scrollTop = 0; if (n === names.length) setTimeout(() => $('#kiIn', el)?.focus(), 50); };
    const nav = (i, last) => `<div class="ki-btns ki-wnav">${i > 1 ? `<button type="button" class="lp-btn alt" data-wgo="${i - 1}">‹ Zurück</button>` : ''}<span class="sp"></span>${i < last ? `<button type="button" class="lp-btn${i === last - 1 ? ' alt' : ''}" data-wgo="${i + 1}">${i === last - 1 ? 'Weiter: Antwort einfügen' : 'Weiter'} ›</button>` : ''}</div>`;
    return { bar, go, nav };
  }
  /** Aussehen für den Prompt: beim Design der App auch ihre Farben und ihr Deko-Motiv; vorgewählt ist es bei Lernpfaden einer App */
  /** Design der App zum Lernpfad: fest (opts.kiApp, App-Lernpfad in probe) oder die im KI-Dialog gewählte Umsetzung (opts.kiApps) */
  function appLook(info) {
    if (APP_DESIGN) return { d: APP_DESIGN, name: opts.kiApp.name || 'App', motiv: opts.kiApp.theme?.motiv || '' };
    const a = info ? kiAppOf(info) : null, d = a?.theme ? themeToDesign(a.theme) : null;
    return d ? { d, name: a.name || 'App', motiv: a.theme.motiv || '' } : null;
  }
  function lookFor(look = {}, info = null) {
    const L = appLook(info); if (look.theme !== 'app') return look; if (!L) return { ...look, theme: '' };
    const A = L.d, c = A.theme === 'eigen' ? A.colors?.l || A.colors?.d : null, p = !c && A.pal != null ? PALETTES[A.pal] : null;
    const farben = c ? `Hintergrund ${c.bg}, Fläche ${c.surface}, Schrift ${c.ink}, Akzente ${[...new Set([c.a1, c.a2, c.a3].filter(Boolean))].join(', ')}` : A.theme === 'grid' ? 'dunkel mit Neon-Grün (Design „Hack“)' : A.theme === 'lumi' ? 'Nachtblau, Lila und Gelb (Design „Lumi“)' : p ? `Farbpalette „${p.n}“ (${p.l.a1}, ${p.l.a2}, ${p.l.a3})` : '';
    return { ...look, app: { name: L.name, motiv: L.motiv, farben, font: !!A.font } };
  }
  const lookPre = (look, info = null) => APP_DESIGN ? (!look?.theme ? { ...(look || {}), theme: 'app' } : look) : look?.theme === 'app' && !appLook(info) ? { ...look, theme: '' } : look || {};
  const kiStore = () => { const KK = (opts.storage || 'pathfinder') + '.ki'; let info = {}; try { info = JSON.parse(LS.get(KK)) || {}; } catch (e) { } return { info, save: () => LS.set(KK, JSON.stringify(info)) }; };

  /**
   * „Lernpfad mit KI anpassen“: Bereich wählen (ganzer Lernpfad, eine Station, ein Baustein) und beschreiben, was sich ändern soll;
   * Hinweise und Aussehen; Prompt für eine Fremd-KI. Die KI schickt nur Änderungen (ERSETZE, NEU, LÖSCHE …) – wie der KI-Assistent mit API-Key.
   * Vor dem Übernehmen sichert pathfinder die bisherige Fassung als Version.
   */
  async function openKIEdit() {
    if (doc.skin) { toast('Lernpfade im Originaldesign kann die KI nicht anpassen'); return; }
    if (pending) commit();
    const T = await loadText(), env = textEnv(), { el, bd } = dialog('ki-dlg'); bd.onclick = () => closeDlg(false); dlg = { el, bd, apply: () => { } };
    const S = kiStore(), info = S.info, W = EXAMF() ? 'die Prüfung' : doc.form === 'challenge' ? 'die Challenge' : 'den Lernpfad', Wn = EXAMF() ? 'Prüfung' : doc.form === 'challenge' ? 'Challenge' : 'Lernpfad';
    let st = '*', bk = '', look = {}, res = null;
    const scope = () => st === '*' ? '' : bk === '*' || !bk ? st : 'b:' + bk;
    const { bar, go, nav } = wizNav(el, ['Was ändern?', 'Bereich & Wunsch', 'Hinweise & Prompt', 'Antwort einfügen']);
    const o = (v, t, cur) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(t)}</option>`;
    const stOpts = () => o('*', `Ganze${doc.form === 'challenge' || EXAMF() ? '' : 'r'} ${Wn}`, st) + doc.stations.map((s, i) => o(s.id, `Station ${stNr(s) || '–'}: ${plain(s.title).slice(0, 50) || 'ohne Titel'}`, st)).join('');
    const bkOpts = () => { const s = doc.stations.find(x => x.id === st); return o('*', 'Ganze Station', bk || '*') + (s ? s.blocks.filter(b => b.type !== 'lock' && b.type !== 'page').map((b, i) => o(b.id, `${i + 1}. ${blkLabel(b)}`, bk)).join('') : ''); };
    el.innerHTML = `<header><b>${KI_ICON} ${Wn} mit KI anpassen</b><button class="ok" data-x="1">Schließen</button></header><div class="ed-form">${bar}
      <div class="ki-wpage" data-wpage="1"><p class="help ki-wintro">Was möchtest du mit einer KI (z. B. ByLKI oder Claude) ändern lassen?</p>
        <div class="ex-choices">
          <button type="button" data-ew="doc"><span class="ic">✎</span><span class="tx"><b>Aktuell geöffnete${EXAMF() || doc.form === 'challenge' ? '' : 'n'} ${Wn} ändern</b><span>„${esc(plain(doc.title) || 'ohne Titel')}“ – Inhalte einer Station oder eines Bausteins, ganze Stationen oder das Aussehen.</span></span></button>
          ${formOk('lernpfad') || formOk('challenge') ? `<button type="button" data-ew="import"><span class="ic">⤒</span><span class="tx"><b>Fremden Lernpfad für ${esc(appName)} importieren</b><span>Eine HTML-, Text- oder PDF-Datei einer anderen Plattform oder KI umbauen lassen.</span></span></button>` : ''}
        </div></div>
      <div class="ki-wpage" data-wpage="2" hidden><p class="help ki-wintro">Wähle den Bereich und beschreibe die Änderung. Die KI bekommt nur diesen Bereich und schickt nur zurück, was sich ändert – das spart Zeit und Kosten.</p>
        <label>Welche Station?<select id="keSt">${stOpts()}</select></label>
        <label id="keBkL" hidden>Welcher Inhalt?<select id="keBk"></select></label>
        <label>Was soll sich ändern?<textarea id="keWish" rows="4" placeholder="z. B. Mach die Aufgaben in Station 2 etwas leichter und ergänze einen Tipp. – Oder: Ergänze nach Station 3 eine Station zur Reibung mit einem Lückentext."></textarea></label>
        <p class="help" style="margin:0">Antwort der KI schon da (gleicher Bereich wie beim Prompt)? <button type="button" class="ki-wlink" data-wgo="4">Direkt zum Einfügen ›</button></p>
        ${nav(2, 4)}</div>
      <div class="ki-wpage" data-wpage="3" hidden><p class="help ki-wintro">Was soll die KI noch wissen? Theme und Schrift stellt ${esc(appName)} beim Übernehmen selbst um; Wünsche zum Aussehen setzt die KI um.</p>
        <label>Weitere Bemerkungen für die KI<textarea id="keExtra" rows="3" placeholder="z. B. Jahrgangsstufe 8, Fachbegriffe nach LehrplanPLUS, kurze Sätze"></textarea></label>
        ${lookHtml(look, T, { keep: true })}
        <div class="ki-btns">${kiB('Prompt kopieren', 'data-ecopy="1"')}</div>
        ${nav(3, 4)}</div>
      <div class="ki-wpage" data-wpage="4" hidden><p class="help ki-wintro">Füge hier die komplette Antwort der KI ein. Beim Übernehmen sichert ${esc(appName)} die bisherige Fassung (⋯ → Versionen).</p>
        <textarea id="kiIn" rows="10" spellcheck="false" placeholder="=== ERSETZE B2&#10;…"></textarea>
        <div id="kiRes" class="ki-res"></div>
        <div class="ki-btns ki-wnav"><button type="button" class="lp-btn alt" data-wgo="3">‹ Zurück</button><span class="sp"></span><button class="lp-btn" id="keApply" disabled>✓ Änderungen übernehmen</button></div></div>
    </div>`;
    go(1);
    const drawBk = () => { const L = $('#keBkL', el); L.hidden = st === '*'; if (!L.hidden) $('#keBk', el).innerHTML = bkOpts(); };
    if (selId) { const r = findBlock(selId); if (r) { st = r.st.id; bk = r.b.id; $('#keSt', el).innerHTML = stOpts(); } } // angetippter Baustein ist vorgewählt
    drawBk();
    const ctxNow = () => aiCtx(scope(), T, env, true);
    const lookWish = () => (look.hint || '').trim() ? `\nWÜNSCHE ZUM AUSSEHEN (mit ERSETZE, NEU${scope() ? '' : ', NEUE STATION oder KOPFBILD'} umsetzen; neue Bilder als SVG: im Baustein ![Beschreibung](anhang:name) und in derselben Anweisung darunter „## Anhang“ mit „name: <svg …>“): ${look.hint.trim()}` : '';
    const check = () => {
      const src = $('#kiIn', el).value, out = $('#kiRes', el), ab = $('#keApply', el);
      if (!src.trim()) { out.innerHTML = ''; ab.disabled = true; res = null; return; }
      const C = ctxNow(); if (C.error) { out.innerHTML = `<div class="bad">✗ ${esc(C.error)}</div>`; ab.disabled = true; return; }
      res = aiPatch(src, { byLabel: C.byLabel, stLabel: C.stLabel, att: C.att, T2: T, env });
      out.innerHTML = res.errors.length ? `<div class="bad">✗ ${res.errors.length} Fehler – nichts wird übernommen. Bitte die KI bitten, genau diese Stellen zu korrigieren:</div><ul>${res.errors.map(e => `<li>${esc(e)}</li>`).join('')}</ul>`
        : `<div class="good">✓ ${res.ops} Änderung${res.ops === 1 ? '' : 'en'} erkannt</div>${res.notes.length ? `<ul>${res.notes.map(n => `<li>ℹ ${esc(n)}</li>`).join('')}</ul>` : ''}`;
      ab.disabled = !!res.errors.length || !(res.ops || look.theme || look.font);
    };
    el.addEventListener('input', e => {
      if (e.target.dataset.look) { look = { ...look, [e.target.dataset.look]: e.target.value }; check(); }
      if (e.target.id === 'kiIn') check();
    });
    el.addEventListener('change', e => {
      if (e.target.id === 'keSt') { st = e.target.value; bk = ''; drawBk(); }
      if (e.target.id === 'keBk') bk = e.target.value;
      if (e.target.dataset.look) { look = { ...look, [e.target.dataset.look]: e.target.value }; check(); }
    });
    el.addEventListener('click', async e => {
      const w = e.target.closest('[data-wgo]'); if (w) { if (+w.dataset.wgo === 3 && !$('#keWish', el).value.trim() && !(look.hint || '').trim()) { go(2); toast('Beschreibe zuerst, was sich ändern soll'); $('#keWish', el).focus(); return; } go(+w.dataset.wgo); return; }
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.x) { closeDlg(false); return; }
      if (t.dataset.ew === 'doc') { go(2); setTimeout(() => $('#keWish', el).focus(), 50); return; }
      if (t.dataset.ew === 'import') { closeDlg(false); openKIImport(); return; }
      if (t.dataset.ecopy) {
        const wish = $('#keWish', el).value.trim(), extra = $('#keExtra', el).value.trim();
        if (!wish && !(look.hint || '').trim()) { go(2); toast('Beschreibe zuerst, was sich ändern soll'); return; }
        const C = ctxNow(); if (C.error) { toast(C.error); return; }
        const p = `${C.system}\n\nÄNDERUNGSWUNSCH: ${wish || '(nur das Aussehen, siehe unten)'}${extra ? `\nWEITERE HINWEISE DER LEHRKRAFT: ${extra}` : ''}${lookWish()}\n\n${C.ctx}`;
        await kiDo(t, p, { wait: 'mit den Änderungen fertig ist', next: { label: 'Weiter: Antwort einfügen ›', fn: () => go(4) } });
        return;
      }
      if (t.id === 'keApply' && res && !res.errors.length) {
        if (pending) commit();
        const wish = $('#keWish', el).value.trim() || 'Aussehen';
        const v = saveVersion('vor KI-Anpassung: ' + (wish.length > 60 ? wish.slice(0, 57) + '…' : wish));
        res.apply(); applyLook(doc, look); commit(); render(); drawPanel?.(); closeDlg(false);
        toast(`✨ Änderungen übernommen${v ? ' – die bisherige Fassung liegt unter ⋯ → Versionen' : ''}`, 5000);
      }
    });
  }

  /** Inhalt einer fremden Datei für den Prompt: HTML ohne Stile, Kommentare und eingebettete Bilddaten; zu groß oder binär → in der KI hochladen */
  const IMPORT_MAX = 150000;
  async function importSource(f) {
    const name = f.name || 'Datei', ext = (name.match(/\.(\w+)$/) || [])[1]?.toLowerCase() || '';
    if (!['html', 'htm', 'txt', 'md', 'markdown', 'json', 'xml'].includes(ext)) return { name, text: '', extern: true, note: `${ext.toUpperCase() || 'Datei'}: bitte in der KI mit hochladen – der Prompt kündigt sie an.` };
    let t = await f.text();
    if (ext === 'html' || ext === 'htm') t = t.replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<!--[\s\S]*?-->/g, '').replace(/data:[\w/+.-]+;base64,[A-Za-z0-9+/=]{100,}/g, 'data:…(Bild entfernt)').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n');
    if (t.length > IMPORT_MAX) return { name, text: '', extern: true, note: `Sehr groß (${Math.round(t.length / 1000)} 000 Zeichen): bitte die Datei in der KI mit hochladen – der Prompt kündigt sie an.` };
    return { name, text: t, extern: false, note: `wird vollständig in den Prompt übernommen (${Math.max(1, Math.round(t.length / 1000))} 000 Zeichen)` };
  }
  /**
   * „Fremden Lernpfad für probe importieren“: Datei (HTML, Text, Markdown, PDF …) wählen, Hinweise und Aussehen, Prompt für eine Fremd-KI,
   * Antwort im pathfinder-Textformat einfügen → als neuer Lernpfad öffnen.
   * pre (eingebettet, z. B. probe „Konvertieren“ einer HTML-Einheit): file oder src { name, text, extern }, art, fach, jg, extra,
   *   step (3 = gleich bei „Antwort einfügen“ fortsetzen), fixed (Datei steht fest: kein „Datei wählen“).
   * host.importStarted({ art, fach, jg, extra, name, prompt }) nach dem Erstellen des Prompts (probe merkt sich die offene Umwandlung an der Kachel),
   * host.importDone({ art, title }) beim Übernehmen der Antwort.
   */
  async function openKIImport(pre = {}) {
    const T = await loadText(), env = textEnv(), { el, bd } = dialog('ki-dlg'); bd.onclick = () => closeDlg(false); dlg = { el, bd, apply: () => { } };
    const S = kiStore(), info = S.info; let src = null, parsed = null, fileAtt = {};
    const look = lookPre(info.look), imp = { art: pre.art && formOk(pre.art) ? pre.art : (formOk('lernpfad') ? 'lernpfad' : 'challenge'), extra: '' };
    let lastPrompt = '', notTaken = '';
    const { bar, go, nav } = wizNav(el, ['Datei hochladen', 'Hinweise & Prompt', 'Antwort einfügen']);
    const o = (v, t, cur) => `<option value="${esc(v)}"${String(v) === String(cur) ? ' selected' : ''}>${esc(t)}</option>`;
    el.innerHTML = `<header><b>⤒ Fremden Lernpfad für ${esc(appName)} importieren</b><button class="ok" data-x="1">Schließen</button></header><div class="ed-form">${bar}
      <div class="ki-wpage" data-wpage="1"><p class="help ki-wintro">Wähle den Lernpfad oder das Material, das umgebaut werden soll – z. B. eine HTML-Seite einer anderen Plattform, einen von einer anderen KI erstellten Lernpfad (Text, Markdown) oder ein PDF. Eine KI baut daraus einen Lernpfad im Format von ${esc(appName)}.</p>
        ${pre.fixed ? '' : '<div class="ki-btns"><label class="lp-btn" style="cursor:pointer">📎 Datei wählen<input type="file" id="kiSrc" accept=".html,.htm,.txt,.md,.markdown,.pdf,.docx,.pptx,.odt,.json,.xml" hidden></label></div>'}
        <div id="kiSrcInfo" class="ki-res"></div>
        <div class="row"><label>Daraus wird<select id="kiArt">${formOk('lernpfad') ? o('lernpfad', 'ein Lernpfad', imp.art) : ''}${formOk('challenge') ? o('challenge', 'eine Challenge', imp.art) : ''}</select></label>
          <label>Jahrgangsstufe <span class="help">(optional)</span><select id="kiJg">${o('', '–', '')}${[5, 6, 7, 8, 9, 10, 11, 12, 13].map(j => o(j, j + '. Jahrgangsstufe', pre.jg != null ? pre.jg || '' : info.jg || '')).join('')}</select></label></div>
        <label>Fach <span class="help">(optional)</span><input type="text" id="kiFach" value="${esc(pre.fach != null ? pre.fach : info.fach || '')}" placeholder="z. B. Physik"></label>
        ${nav(1, 3)}</div>
      <div class="ki-wpage" data-wpage="2" hidden><p class="help ki-wintro">Was soll die KI noch wissen? Dann den Prompt erstellen – er wird kopiert – und in deiner KI einfügen und abschicken (bei großen Dateien und PDFs die Datei dort mit hochladen).</p>
        <label>Weitere Bemerkungen für die KI<textarea id="kiExtra" rows="3" placeholder="z. B. Station 3 weglassen, am Ende ein Quiz zur Wiederholung ergänzen">${esc(pre.extra || '')}</textarea></label>
        ${lookHtml(look, T)}
        <div class="ki-btns">${kiB('Prompt kopieren', 'data-icopy="1"')}<button type="button" class="ki-lnk" data-ifile="1" title="Den Prompt als Textdatei speichern – manche KIs nehmen so viel Text nur als Datei an">als Datei</button><span id="kiOrig"></span></div>
        ${nav(2, 3)}</div>
      <div class="ki-wpage" data-wpage="3" hidden><p class="help ki-wintro">Füge hier die komplette Antwort der KI ein – oder lade ihre Datei. Fehler im Format zeigt ${esc(appName)} sofort an.</p>
        <textarea id="kiIn" rows="10" spellcheck="false" placeholder="# Titel des Lernpfads&#10;&#10;## Station: …"></textarea>
        <div class="ki-btns"><label class="lp-btn alt" style="cursor:pointer">📎 Datei der KI laden<input type="file" id="kiFiles" multiple accept=".txt,.md,.svg,.png,.jpg,.jpeg,.webp,.zip" hidden></label></div>
        <div id="kiRes" class="ki-res"></div>
        <div class="ki-btns ki-wnav"><button type="button" class="lp-btn alt" data-wgo="2">‹ Zurück</button><span class="sp"></span>${pre.fixed ? kiB('Korrektur-Prompt kopieren', 'data-ifix="1" title="Die Fehler als Prompt kopieren und der KI zurückgeben" hidden') : ''}<button class="lp-btn" id="kiOpen" disabled>＋ Als neuen Lernpfad öffnen</button></div></div>
    </div>`;
    go(1);
    const showSrc = () => { $('#kiSrcInfo', el).innerHTML = src ? `<div class="good">✓ ${esc(src.name)}</div><div class="help">${esc(src.note)}</div>` : '';
      const og = $('#kiOrig', el); if (og) og.innerHTML = src?.extern && pre.file ? '<button type="button" class="lp-btn alt" data-iorig="1" title="Die Datei speichern, um sie in der KI mit hochzuladen">Datei herunterladen</button>' : ''; };
    if (pre.src) { src = { name: pre.src.name || 'Datei', text: pre.src.text || '', extern: !!pre.src.extern, note: pre.src.note || '' }; showSrc(); }
    else if (pre.file) { src = await importSource(pre.file); showSrc(); }
    if (pre.step && src) go(pre.step);
    const promptNow = () => { const fach = $('#kiFach', el).value.trim(), jg = $('#kiJg', el).value;
      return T.promptConvert({ name: src.name, text: src.text, extern: src.extern, art: imp.art, extra: $('#kiExtra', el).value, look: lookFor(look), fach, jg }, env); };
    const started = p => { lastPrompt = p; try { host.importStarted?.({ art: imp.art, fach: $('#kiFach', el).value.trim(), jg: +$('#kiJg', el).value || 0, extra: $('#kiExtra', el).value, name: src.name, prompt: p }); } catch (e) { } };
    /** Liste „Nicht übernommen:“ hinter dem Codeblock: abtrennen und anzeigen (sie gehört nicht in den Lernpfad) */
    const splitNot = t => { const L = t.replace(/\r\n?/g, '\n').split('\n'), lastF = L.map((l, i) => /^\s*(`{3,}|~{3,})/.test(l) ? i : -1).filter(i => i >= 0).pop() ?? -1;
      const k = L.findIndex((l, i) => i > lastF && /^\s*[*_]*\s*nicht übernommen\s*[*_]*\s*:/i.test(l)); if (k < 0) return { text: t, not: '' };
      return { text: L.slice(0, k).join('\n'), not: L.slice(k).join('\n').replace(/^\s*[*_]*\s*nicht übernommen\s*[*_]*\s*:\s*/i, '').trim() }; };
    const check = () => {
      const t = $('#kiIn', el).value, res = $('#kiRes', el), ob = $('#kiOpen', el);
      if (!t.trim()) { res.innerHTML = ''; ob.disabled = true; parsed = null; return; }
      const sn = splitNot(t); notTaken = sn.not;
      parsed = T.parseText(sn.text, { ...env, attachments: {}, files: fileAtt });
      const { errors, warnings, stats } = parsed;
      res.innerHTML = (errors.length ? `<div class="bad">✗ ${errors.length} Fehler – bitte korrigieren (oder die KI bitten, es zu korrigieren):</div><ul>${errors.map(x => `<li>Zeile ${x.n}: ${esc(x.m)}</li>`).join('')}</ul>`
        : `<div class="good">✓ Erkannt: „${esc(plain(parsed.doc.title))}“ · ${stats.stations} Station${stats.stations === 1 ? '' : 'en'} · ${stats.tasks} Aufgabe${stats.tasks === 1 ? '' : 'n'}</div>`)
        + (warnings.length ? `<div class="warn">Hinweise:</div><ul>${warnings.map(x => `<li>Zeile ${x.n}: ${esc(x.m)}</li>`).join('')}</ul>` : '')
        + (notTaken && !/^nichts\.?$/i.test(notTaken) ? `<div class="warn">Nicht übernommen (laut KI) – entscheide, ob du es ergänzt oder z. B. als App-Baustein nachbaust:</div><ul>${notTaken.split('\n').map(l => l.replace(/^\s*[-*•]\s*/, '').trim()).filter(Boolean).map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : '');
      ob.disabled = !!errors.length; const fx = $('[data-ifix]', el); if (fx) fx.hidden = !errors.length;
    };
    el.addEventListener('input', e => { if (e.target.dataset.look) { look[e.target.dataset.look] = e.target.value; info.look = { ...look }; S.save(); } if (e.target.id === 'kiIn') check(); });
    el.addEventListener('change', async e => {
      const t = e.target;
      if (t.dataset.look) { look[t.dataset.look] = t.value; info.look = { ...look }; S.save(); }
      if (t.id === 'kiArt') imp.art = t.value;
      if (t.id === 'kiSrc' && t.files[0]) { src = await importSource(t.files[0]); t.value = ''; showSrc(); }
      if (t.id === 'kiFiles' && t.files.length) { const r = await T.readFiles([...t.files]); Object.assign(fileAtt, r.att); t.value = ''; if (r.text) $('#kiIn', el).value = r.text; check(); }
    });
    el.addEventListener('click', async e => {
      const w = e.target.closest('[data-wgo]'); if (w) { if (+w.dataset.wgo === 2 && !src) { toast('Bitte zuerst die Datei wählen'); return; } go(+w.dataset.wgo); return; }
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.x) { closeDlg(false); return; }
      if (t.dataset.icopy) {
        if (!src) { go(1); toast('Bitte zuerst die Datei wählen'); return; }
        const p = promptNow(); started(p);
        await kiDo(t, p, { wait: 'mit dem Umbau fertig ist', hint: src.extern ? `<b>Lade dort auch die Datei „${esc(src.name)}“ hoch.</b>` : '', next: { label: 'Weiter: Antwort einfügen ›', fn: () => go(3) }, file: () => $('[data-ifile]', el)?.click() });
        return;
      }
      if (t.dataset.ifile) { if (!src) { go(1); toast('Bitte zuerst die Datei wählen'); return; } const p = promptNow(); started(p);
        download(new Blob([p], { type: 'text/plain;charset=utf-8' }), 'Prompt-Umwandlung-' + (src.name || 'Datei').replace(/\.\w+$/, '').replace(/[^\wäöüÄÖÜß-]+/g, '-').slice(0, 40) + '.txt');
        toast('Prompt gespeichert – lade die Datei in deiner KI hoch und schick sie ab. Danach weiter mit „Antwort einfügen“.', 6000); return; }
      if (t.dataset.iorig && pre.file) { download(pre.file, pre.file.name || 'original.html'); return; }
      if (t.dataset.ifix && parsed?.errors?.length) { const p = `Dein Lernpfad lässt sich noch nicht einlesen. Korrigiere GENAU diese Stellen im pathfinder-Textformat und gib den kompletten Lernpfad noch einmal in EINEM Codeblock aus (danach wieder „Nicht übernommen:“):\n${parsed.errors.map(x => `- Zeile ${x.n}: ${x.m}`).join('\n')}`;
        await kiDo(t, p, { wait: 'den Lernpfad korrigiert hat', hint: 'Füge ihn in <b>derselben</b> KI-Unterhaltung ein.', answer: $('#kiIn', el) }); return; }
      if (t.id === 'kiOpen' && parsed && !parsed.errors.length) {
        const d = parsed.doc; if (imp.art === 'challenge' && d.form === 'lernpfad') d.form = 'challenge';
        const fach = $('#kiFach', el).value.trim(), jg = $('#kiJg', el).value;
        if (!plain(d.kicker || '').trim()) d.kicker = esc([fach, jg ? jg + '. Klasse' : ''].filter(Boolean).join(' · ') || opts.ki?.kopf || '');
        if (fach || jg) d.meta = { ...(d.meta || {}), ...(fach ? { fach } : {}), ...(jg ? { jg: +jg } : {}) };
        if (!formOk(d.form)) { d.form = formOk('lernpfad') ? 'lernpfad' : 'challenge'; delete d.exam; } applyLook(d, look); closeDlg(false);
        try { host.importDone?.({ art: d.form, title: plain(d.title) }); } catch (e) { }
        openDoc(d); toast(`„${esc(plain(d.title))}“ übernommen – jetzt kannst du alles im Editor anpassen.`, 5000);
      }
    });
  }
  /** KI-Dialog „Umfrage erstellen“: Titel, Zielgruppe, was befragt werden soll, Material – dann Prompt bzw. direkt; Antwort einfügen */
  const SV_ALTER = ['Grundschule (1.–4. Klasse)', '5.–6. Klasse', '7.–8. Klasse', '9.–10. Klasse', 'Oberstufe (11.–13. Klasse)', 'Eltern / Erziehungsberechtigte', 'Lehrkräfte / Kollegium', 'Erwachsene'];
  async function openSurveyKI(preset = {}) {
    const [T, A] = await Promise.all([loadText(), loadApi()]); const env = textEnv();
    const { el, bd } = dialog('ki-dlg'); bd.onclick = () => closeDlg(false); dlg = { el, bd, apply: () => { } };
    const KK = (opts.storage || 'pathfinder') + '.kisv';
    let info = {}; try { info = JSON.parse(LS.get(KK)) || {}; } catch (e) { }
    const jg = +(preset.jg || opts.ki?.jg) || 0;
    if (!info.alter && jg) info.alter = SV_ALTER[jg <= 4 ? 0 : jg <= 6 ? 1 : jg <= 8 ? 2 : jg <= 10 ? 3 : 4];
    const save = () => LS.set(KK, JSON.stringify(info));
    let parsed = null, fileAtt = {}, matFiles = [], direct = false;
    const matOk = () => matFiles.filter(m => m.ok);
    const opt = (v, t, sel) => `<option value="${esc(v)}"${String(sel) === String(v) ? ' selected' : ''}>${esc(t)}</option>`;
    el.innerHTML = `<header><b>${KI_ICON} Umfrage erstellen</b><button class="ok" data-x="1">Schließen</button></header>
      <div class="ed-form">
        <div class="ki-wiz" style="grid-template-columns:repeat(2,1fr)"><button type="button" class="ki-wstep" data-wgo="1"><b>1</b><span>Umfrage beschreiben</span></button><button type="button" class="ki-wstep" data-wgo="2"><b>2</b><span>Antwort einfügen</span></button></div>
        <div class="ki-wpage" data-wpage="1">
          <p class="help ki-wintro">Beschreibe, was du wissen möchtest. Die KI schreibt daraus einen Fragebogen mit Skalen, Auswahlfragen, Rastern und wenigen offenen Fragen – ohne richtig und falsch. Danach den Prompt kopieren und in deiner KI (z. B. ByLKI oder Claude) einfügen.</p>
          <div class="ki-api" id="kiApi"></div>
          <label>Titel der Umfrage<input type="text" data-s="titel" value="${esc(info.titel || '')}" placeholder="z. B. Feedback zur Unterrichtseinheit Optik"></label>
          <label>Wer wird befragt?<select data-s="alter">${opt('', '– Altersstufe wählen –', info.alter || '')}${SV_ALTER.map(a => opt(a, a, info.alter)).join('')}</select></label>
          <label>Was möchtest du befragen?<textarea data-s="was" rows="6" placeholder="z. B. Wie gut haben die Schüler:innen die Einheit verstanden, wie fanden sie die Experimente und die Gruppenarbeit, was wünschen sie sich für die nächste Einheit? Etwa 10 Fragen, höchstens 10 Minuten.">${esc(info.was || '')}</textarea></label>
          <div id="kiMat" class="ki-mat"></div>
          <div class="ki-btns">${kiB('Prompt kopieren', 'data-copy="prompt"')}<button class="lp-btn alt" data-copy="show">Format ansehen</button></div>
          <div class="ki-btns" id="kiDirRow" hidden><button class="lp-btn" data-direct="ki">⚡ Umfrage direkt erstellen</button></div>
          <div id="kiLive" class="ki-res"></div>
          <div class="ki-btns ki-wnav"><button type="button" class="ki-wlink" data-wgo="2">Antwort der KI schon da? Direkt zu Schritt 2 ›</button><span class="sp"></span><button type="button" class="lp-btn alt" data-wgo="2">Weiter: Antwort einfügen ›</button></div>
        </div>
        <div class="ki-wpage" data-wpage="2" hidden>
          <p class="help ki-wintro">Füge hier die komplette Antwort der KI ein – oder lade ihre Datei befragung.txt. Fehler im Format zeigt pathfinder sofort an.</p>
          <textarea id="kiIn" rows="10" spellcheck="false" placeholder="# Titel der Umfrage&#10;Art: Befragung&#10;&#10;## Station: …"></textarea>
          <div class="ki-btns"><label class="lp-btn alt" style="cursor:pointer">📎 Datei der KI laden<input type="file" id="kiFiles" multiple accept=".txt,.md,.svg,.png,.jpg,.jpeg,.webp,.zip" hidden></label></div>
          <div id="kiRes" class="ki-res"></div>
          <div class="ki-btns ki-wnav"><button type="button" class="lp-btn alt" data-wgo="1">‹ Zurück</button><span class="sp"></span><button class="lp-btn" id="kiOpen" disabled>＋ Als neue Umfrage öffnen</button></div>
        </div>
      </div>`;
    const go = n => { $$('.ki-wpage', el).forEach(p => { p.hidden = +p.dataset.wpage !== n; }); $$('.ki-wstep', el).forEach(b => { const k = +b.dataset.wgo; b.classList.toggle('on', k === n); b.classList.toggle('done', k < n); }); el.scrollTop = 0; if (n === 2) setTimeout(() => $('#kiIn', el)?.focus(), 50); };
    go(1);
    const res = $('#kiRes', el), openB = $('#kiOpen', el);
    const drawMat = () => {
      const box = $('#kiMat', el), kb = n => n > 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(n / 1e3)) + ' kB';
      box.innerHTML = direct ? `<label>Material <span class="help">(optional – z. B. Arbeitsblätter der Einheit, ein alter Fragebogen, Stichpunkte)</span></label>
        <div class="ki-btns"><label class="lp-btn alt" style="cursor:pointer">📎 Dateien hinzufügen<input type="file" id="kiMatIn" multiple accept=".pdf,.docx,.pptx,.odt,.odp,.txt,.md,image/*" hidden></label><span class="help" style="align-self:center">PDF, Fotos, Word, PowerPoint oder Text – gehen mit an Claude.</span></div>
        ${matFiles.length ? `<ul>${matFiles.map((m, i) => `<li class="${m.ok ? 'good' : 'bad'}">${m.ok ? '✓' : '✗'} ${esc(m.name)} <span class="help">${esc(m.note)}${m.ok ? ' · ' + kb(m.size) : ''}</span> <button class="lp-btn alt sm" data-matdel="${i}" aria-label="entfernen">✕</button></li>`).join('')}</ul>` : ''}`
        : `<label class="chk"><input type="checkbox" data-kmat="1"${info.matExt ? ' checked' : ''}>Zusätzliches Material ergänze ich für die externe KI</label>
        <span class="help">Der Prompt kündigt dein Material an (z. B. Arbeitsblätter der Unterrichtseinheit oder einen bisherigen Fragebogen): Die KI fragt vor dem Erstellen danach, falls du die Dateien nicht gleich mit hochlädst, und baut die Umfrage darauf auf.</span>`;
    };
    const refreshApi = () => { direct = A.hasKey(); $('#kiApi', el).innerHTML = apiBarHtml(A); drawMat(); $('#kiDirRow', el).hidden = !direct; };
    const pInfo = viaApi => ({ art: 'befragung', titel: (info.titel || '').trim(), thema: (info.was || '').trim() || (info.titel || '').trim(), klasse: info.alter || '', kopf: opts.ki?.kopf || 'Umfrage',
      umfang: 'etwa 5–10 Minuten zum Ausfüllen (wenn die Beschreibung nichts anderes sagt)', extra: /Eltern|Lehrkr|Erwachsen/.test(info.alter || '') ? 'Die Befragten sind Erwachsene: Sprich sie mit „Sie“ an (nicht mit „du“).' : '',
      material: viaApi && matOk().length ? { files: matOk().map(m => m.name) } : (!direct && info.matExt) || (direct && matOk().length) ? { extern: true } : null });
    const ready = viaApi => { if (!(info.was || '').trim() && !(info.titel || '').trim()) { toast('Bitte beschreiben, was du befragen möchtest'); $('[data-s="was"]', el).focus(); return null; } return pInfo(viaApi); };
    const check = () => {
      const src = $('#kiIn', el).value;
      if (!src.trim()) { res.innerHTML = ''; openB.disabled = true; parsed = null; return; }
      parsed = T.parseText(src, { ...env, attachments: {}, files: fileAtt });
      const { errors, warnings, stats } = parsed, n = parsed.doc.stations.flatMap(s => s.blocks).filter(b => def(b)?.survey).length;
      res.innerHTML = (errors.length ? `<div class="bad">✗ ${errors.length} Fehler – bitte korrigieren (oder die KI bitten, es zu korrigieren):</div><ul>${errors.map(e => `<li>Zeile ${e.n}: ${esc(e.m)}</li>`).join('')}</ul>`
        : `<div class="good">✓ Erkannt: „${esc(plain(parsed.doc.title))}“ · ${stats.stations} Teil${stats.stations === 1 ? '' : 'e'} · ${n} Frage${n === 1 ? '' : 'n'}</div>`)
        + (warnings.length ? `<div class="warn">Hinweise:</div><ul>${warnings.map(e => `<li>Zeile ${e.n}: ${esc(e.m)}</li>`).join('')}</ul>` : '');
      openB.disabled = !!errors.length;
    };
    el.addEventListener('input', e => { const k = e.target.dataset.s; if (k) { info[k] = e.target.value; save(); } if (e.target.id === 'kiIn') check(); });
    el.addEventListener('change', async e => {
      const t = e.target;
      if (t.dataset.s) { info[t.dataset.s] = t.value; save(); }
      if (t.dataset.kmat != null) { info.matExt = t.checked; save(); }
      if (t.id === 'kiMatIn' && t.files.length) { const fs = [...t.files]; t.value = ''; $('#kiMat', el).insertAdjacentHTML('beforeend', '<div class="help">Dateien werden gelesen …</div>'); matFiles.push(...await A.materialOf(fs, T.unzip)); drawMat(); }
      if (t.id === 'kiFiles' && t.files.length) { const { att, text } = await T.readFiles([...t.files]); Object.assign(fileAtt, att); t.value = ''; if (text) $('#kiIn', el).value = text; check(); }
    });
    el.addEventListener('click', async e => {
      const w = e.target.closest('[data-wgo]'); if (w) { go(+w.dataset.wgo); return; }
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.x) { closeDlg(false); return; }
      if (t.dataset.api) { apiSettings(refreshApi); return; }
      if (t.dataset.matdel != null) { matFiles.splice(+t.dataset.matdel, 1); drawMat(); return; }
      if (t.dataset.copy === 'show') { const pre = document.createElement('pre'); pre.className = 'ki-fmt'; pre.textContent = T.formatHelp(env, 'befragung'); t.closest('.ki-btns').after(pre); t.remove(); return; }
      if (t.dataset.copy === 'prompt') { const p = ready(false); if (!p) return; await kiDo(t, T.promptFor(p, env), { wait: 'mit der Umfrage fertig ist', hint: p.material ? 'Lade dort auch dein Material hoch – sonst fragt die KI zuerst danach.' : '', next: { label: 'Weiter: Antwort einfügen ›', fn: () => go(2) } }); return; }
      if (t.dataset.direct === 'ki') {
        const p = ready(true); if (!p) return; const inp = $('#kiIn', el); inp.value = ''; check();
        const r = await runDirect({ prompt: T.promptFor(p, env), content: matOk().flatMap(m => m.blocks), target: inp, box: $('#kiLive', el), maxTokens: 24000, what: 'die Umfrage', title: 'Umfrage wird gebaut' });
        if (r != null) { check(); if (parsed && !parsed.errors.length) { openB.click(); return; } go(2); }
        return;
      }
      if (t.id === 'kiOpen' && parsed && !parsed.errors.length) {
        const d = parsed.doc; if (d.form !== 'befragung') { d.form = 'befragung'; d.pointsOn = false; d.cert.on = false; d.design.theme = 'lumi'; }
        if (!plain(d.kicker || '').trim() && opts.ki?.kopf) d.kicker = esc(opts.ki.kopf);
        closeDlg(false); openDoc(d); toast(`„${esc(plain(d.title))}“ angelegt – jetzt kannst du alle Fragen im Editor anpassen.`);
      }
    });
    refreshApi();
  }
  /** Inhaltliche Eingaben des KI-Dialogs, die zu einer bestimmten Prüfung bzw. einem Lernpfad gehören (Vorlieben wie Aufgabenstile, Design, Umfang bleiben) */
  const KI_CTX_KEYS = ['lb', 'inh', 'thema', 'titel', 'extra', 'vorher', 'plLp', 'plLpHand', 'plKurs', 'matExt', 'proj', 'projs', 'appFix', 'pick', 'appAnteil'];
  let kiCtxLeft = opts.kiCtx && typeof opts.kiCtx === 'object' ? opts.kiCtx : null;
  async function openKI(preset = {}) {
    if (preset.art === 'befragung' || (FORMS_OK.length === 1 && FORMS_OK[0] === 'befragung')) return openSurveyKI(preset); // Umfragen haben einen eigenen Dialog
    const [T, L, A] = await Promise.all([loadText(), loadLp(), loadApi()]); const env = textEnv();
    const { el, bd } = dialog('ki-dlg'); bd.onclick = () => closeDlg(false); dlg = { el, bd, apply: () => { } };
    const KK = (opts.storage || 'pathfinder') + '.ki';
    let info = {}; try { info = JSON.parse(LS.get(KK)) || {}; } catch (e) { }
    // Vorgaben von außen (probe bzw. URL ?fach=…&jg=…&min=…): Art, Fach, Jahrgangsstufe und Umfang schon ausgefüllt
    // opts.kiCtx (probe, nur beim ersten Öffnen im Editor): { info } = die Eingaben dieser Prüfung von damals, sonst { fresh, lb, inh, thema, von } = leer beginnen, vorbelegt aus dem zuletzt gelaufenen Lernpaket
    const ctx = kiCtxLeft; kiCtxLeft = null;
    const pre = { ...(opts.ki || {}), ...(ctx || {}), ...preset };
    if (pre.info && typeof pre.info === 'object') info = { ...pre.info }; // Host setzt einen gemerkten KI-Auftrag fort (probe: Kachel „wartet auf die KI-Antwort“, Nachholprüfung) – genau diese Eingaben, nichts Altes dazu
    else if (pre.fresh) KI_CTX_KEYS.forEach(k => delete info[k]); // neue Prüfung in einem anderen Zusammenhang: Thema, Lernbereich, Bemerkungen usw. nicht vom letzten Mal
    if (pre.art) info.art = pre.art;
    if (info.art === 'befragung') info.art = 'lernpfad'; // Befragungen: eigener Dialog „Umfrage erstellen“
    const JP = !!(opts.kiApps || []).length || !!(opts.examApps || []).length; // Host bietet Apps als Umsetzung an (probe, Modul Unterricht): JPad, probe-Apps …
    if (info.art === 'jpad') { info.art = 'lernpfad'; info.proj = 'jpad'; } // ältere Angaben
    if (info.proj === 'java') info.proj = 'jpad';
    if (!formOk(info.art || 'lernpfad')) info.art = FORMS_OK.find(f => f !== 'befragung') || 'lernpfad';
    const asApp = (loose = false) => JP ? kiAppOf(info, loose) : null;
    if (pre.fach) {
      const f = String(pre.fach).trim(), hit = L.FAECHER.find(x => x.toLowerCase() === f.toLowerCase()) || '*';
      if (hit !== info.fsel || (hit === '*' && info.ffrei !== f)) { info.lb = ''; info.inh = []; }
      info.fsel = hit; if (hit === '*') info.ffrei = f;
    }
    if (Array.isArray(pre.projs)) { info.projs = pre.projs.slice(); info.proj = ''; } // probe: aus der Demo einer App – App schon gewählt
    if (pre.proj !== undefined) info.proj = pre.proj; // probe: „＋ Neuer Unterricht → JPad-Challenge“ usw.: App schon gewählt
    info.look = lookPre(info.look, info); if (pre.proj && appLook(info) && !info.look.theme) info.look = { ...info.look, theme: 'app' }; // Lernpfad zu einer App: Design der App vorgewählt
    if (+pre.jg >= 5 && +pre.jg <= 13) { if (String(info.jg) !== String(+pre.jg)) { info.lb = ''; info.inh = []; } info.jg = String(+pre.jg); }
    if (pre.lb) { info.lb = String(pre.lb); info.inh = Array.isArray(pre.inh) ? pre.inh.map(String) : []; } // Lernbereich und Inhalte aus dem zuletzt gelaufenen Lernpaket (drawLb prüft sie gegen den Lehrplan)
    const kiVon = pre.von ? String(pre.von) : '';
    if (+pre.min > 0) info.min = Math.round(+pre.min); // genau übernehmen (z. B. 15 Minuten Bearbeitungszeit aus probe) – die Auswahl bekommt den Wert dazu
    if (pre.thema) info.thema = pre.thema;
    if (ctx?.extra && pre.fresh) info.extra = String(ctx.extra); // probe: Prüfung mit Bezug zum Jahresplan – Lernbereiche und Kompetenzen stehen sichtbar in den Bemerkungen
    kiBasis = preset.basis || null; // Lernpfad als Grundlage für eine Prüfung (nicht gespeichert)
    // Nachholprüfung (probe): die bisherige Prüfung kommt als Text in den Prompt, die Lehrkraft sieht das und wählt, was gleich bleiben soll
    kiNach = preset.nach ? { title: String(preset.nach.title || 'Prüfung'), text: preset.nach.text || (preset.nach.doc ? T.docToText(migrate(JSON.parse(JSON.stringify(preset.nach.doc))), env, { refs: true }) : ''), opt: { arten: true, punkte: true, schwer: true, ops: true, neu: true }, old: !!(preset.info && Object.keys(preset.info).length) } : null;
    // ältere Angaben (freie Felder) übernehmen
    if (info.fsel == null && info.fach) { info.fsel = L.FAECHER.includes(info.fach.trim()) ? info.fach.trim() : '*'; info.ffrei = info.fach; }
    if (info.jg == null && info.klasse) { const m = String(info.klasse).match(/\b(5|6|7|8|9|1[0-3])\b/); if (m) info.jg = m[1]; }
    if (info.min == null) { const m = String(info.umfang || '').match(/(\d+)\s*min/i); info.min = m && L.UMFANG.includes(+m[1]) ? +m[1] : 45; }
    if (!Array.isArray(info.inh)) info.inh = [];
    if (info.kiFrei == null) info.kiFrei = !((info.projs || []).length || info.proj || (info.lpTypes || []).length);
    let kiMoreApps = false; // „Mehr Apps …“ aufgeklappt
    const save = () => { const p = kiPromptInfo(info, L); info.fach = p.fach; info.klasse = info.jg ? info.jg + '. Klasse' : ''; LS.set(KK, JSON.stringify(info)); tellIn(true); };
    /** Host merkt sich die Eingaben laufend (probe: Kachel „In Bearbeitung“, auch ohne Prompt) – changed: false = nur Stand/Schritt, ohne Änderung */
    const tellIn = changed => { if (!host.kiInput) return; try { const p = kiPromptInfo(info, L); host.kiInput({ changed: !!changed, art: p.art || info.art || 'lernpfad', info: JSON.parse(JSON.stringify(info)), title: String(info.titel || info.thema || '').trim(), fach: p.fach || '', jg: +info.jg || 0, step: +($('.ki-wpage:not([hidden])', el)?.dataset.wpage || 1) }); } catch (e) { } };
    let parsed = null, lastAtt = {}, fileAtt = {}, tok = 0, matFiles = []; // matFiles: Arbeitsmaterial für Claude (nur mit API-Key, nicht gespeichert)
    let kiX = { challenge: '', plenum: '', presi: '' }, kiCh = null; // probe: Challenge für Schnellere, Plenumstafel und Presi hinter dem Lernpfad
    /* probe: Vorstunde für den Rückblick (Plenumstafel, Presi) – ein Lernpaket wählen; vorausgewählt das zuletzt in einem Kurs mit gleichem Fach
       und gleicher Jahrgangsstufe gelaufene (Host: plenum.pakete, plenum.zuletzt({ fach, jg }), plenum.vorherLp(id) → Titel, Stationen, Merksätze) */
    /* probe: „Bisher in diesem Kurs“ – die letzten Lernzeiten des Kurses (Host: plenum.verlauf = { kurs, items: [{ id, d, title, text }] }, neueste zuerst).
       Angehakte gehen chronologisch in den Prompt (info.verlauf), die jüngste zusätzlich als Rückblick für Presi und Fahrplan (info.vorher). Ersetzt die Wahl der Vorstunde. */
    const VL0 = opts.plenum?.verlauf || opts.verlauf || null, VL = VL0?.items?.length ? VL0 : null; // opts.verlauf: dasselbe für Prüfungen (Prüfungsstoff)
    if (VL) info.vlOff = []; else { info.verlauf = ''; delete info.vlOff; }
    const vlApply = () => { if (!VL) return; const on = VL.items.filter(x => !(info.vlOff || []).includes(String(x.id)));
      info.verlauf = on.slice().reverse().map(x => x.text).join('\n'); info.vorher = on[0]?.text || ''; };
    vlApply();
    const fixUi = () => fixUiIn(el, info);
    let vorherP = null; const PLP = VL ? null : opts.plenum?.pakete || null;
    const plFach = () => info.fsel === '*' ? (info.ffrei || '') : (info.fsel || ''), same = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();
    const plRecap = id => { info.vorher = ''; const h = $('#kiPlVh', el); if (h) h.textContent = id ? 'Vorstunde wird gelesen …' : '';
      if (!id || !opts.plenum?.vorherLp) { save(); return; }
      vorherP = Promise.resolve(opts.plenum.vorherLp(+id)).then(v => { if (String(info.plLp) === String(id)) { info.vorher = v || ''; const h2 = $('#kiPlVh', el); if (h2) h2.textContent = v ? `Rückblick auf: ${v.split('\n')[0].slice(0, 140)}` : 'Die Vorstunde ließ sich nicht lesen – die KI nimmt das Vorwissen zum Thema.'; save(); } }).catch(() => { }).finally(() => { vorherP = null; }); };
    const plDraw = () => { const sel = $('#kiPlLp', el); if (!sel || !PLP) return; const f = plFach(), j = +info.jg || 0;
      const rank = x => (same(x.fach, f) ? 0 : 2) + (+x.jg === j ? 0 : 1), L = [...PLP].sort((a, b) => rank(a) - rank(b) || (b.upd || 0) - (a.upd || 0));
      sel.innerHTML = opt('', '– keins: neues Thema –', info.plLp || '') + L.map(x => opt(x.id, `${x.title || 'ohne Titel'}${x.fach || x.jg ? ` · ${[x.fach, x.jg ? x.jg + '. Jgst.' : ''].filter(Boolean).join(', ')}` : ''}`, info.plLp || '')).join(''); };
    const plAuto = () => { if (!PLP || info.plLpHand) return; const f = plFach(), j = +info.jg || 0;
      Promise.resolve(opts.plenum.zuletzt ? opts.plenum.zuletzt({ fach: f, jg: j }) : null).catch(() => null).then(id => { if (info.plLpHand) return;
        const pick = id || PLP.filter(x => same(x.fach, f) && +x.jg === j).sort((a, b) => (b.upd || 0) - (a.upd || 0))[0]?.id || '';
        if (String(pick) !== String(info.plLp || '')) { info.plLp = pick ? String(pick) : ''; plDraw(); plRecap(info.plLp); } else if (pick && !info.vorher) plRecap(info.plLp); }); };
    const opt = (v, t, sel) => `<option value="${esc(v)}"${String(sel) === String(v) ? ' selected' : ''}>${esc(t)}</option>`;
    const EX1 = FORMS_OK.length === 1 && FORMS_OK[0] === 'pruefung'; // nur Prüfungen (eingebettet in probe): Beschriftungen sprechen von der Prüfung
    const SV1 = FORMS_OK.length === 1 && FORMS_OK[0] === 'befragung';
    const W = EX1 ? { a: 'Prüfung', den: 'die Prüfung', neu: 'neue Prüfung', head: 'Prüfung generieren', file: 'pruefung.txt' } : { a: 'Lernpfad', den: 'den Lernpfad', neu: 'neuen Lernpfad', head: 'Lernpfad, Challenge oder Prüfung erstellen', file: 'lernpfad.txt' };
    el.innerHTML = `<header><b>${KI_ICON} ${W.head}</b><button class="ok" data-x="1">Schließen</button></header>
      <div class="ed-form">
        <div class="ki-api" id="kiApi"></div>
        <div class="ki-step"><span class="n">1</span><b>Beschreibung</b></div>
        <label>Art des Pfades<select data-k="art">${formOk('lernpfad') ? opt('lernpfad', 'Lernpfad für neues Wissen', info.art || 'lernpfad') : ''}${formOk('challenge') ? opt('challenge', 'Challenge – Übungsaufgaben', info.art) : ''}${formOk('pruefung') ? opt('pruefung', 'Digitale Prüfung – mit Punkten, ohne Rückmeldung', info.art) : ''}</select></label>
        <div id="kiBasis"></div>
        <div id="kiMix" hidden>
          <label>Anteil der Aufgaben</label>
          <div class="ex-tri"><div class="ex-bar" id="kiBar"></div><input type="range" id="kiP1" min="0" max="100" step="5" value="${info.p1 ?? 40}" aria-label="Grenze Grundlagen / Fortgeschritten"><input type="range" id="kiP2" min="0" max="100" step="5" value="${info.p2 ?? 80}" aria-label="Grenze Fortgeschritten / Experte"></div>
          <div class="ex-lv" id="kiLv"></div>
        </div>
        <label class="ex-ty ki-frei" id="kiFreiBox" hidden><input type="checkbox" data-kfrei="1"${info.kiFrei !== false ? ' checked' : ''}><span><b>KI wählt die Aufgabentypen aus</b><small>Erklärungen, Beispiele und passende Übungen – ohne App-Aufgaben. Abhaken, um Aufgabenarten und Apps selbst festzulegen.</small></span></label>
        ${JP ? '<div id="kiProj" hidden></div>' : ''}${opts.kiApp ? `<p class="ed-hint" id="kiAppFix">🧩 Umsetzung mit der App <b>${esc(opts.kiApp.name || 'App')}</b> (links). Die KI kennt ihre Ereignisse und baut App-Aufgaben, die die App prüft.</p>` : ''}
        <div id="kiTypes" hidden><label>Aufgabenstile</label>${(() => { const MP = /mathe|physik/i.test(info.fsel === '*' ? info.ffrei || '' : info.fsel || ''), sel = info.types || [...T.EXAM_STYLES_DEFAULT, ...(MP ? ['steps'] : [])], BASIC = ['quiz', 'gapbank', 'gap', 'match', 'short', 'essay', 'hand', ...(MP ? ['steps'] : [])]; // Grundaufgaben: immer sichtbar (Handschrift in jedem Fach, Lösungsschritte in Mathematik und Physik)
          const tile = ([k, n, h]) => `<label class="ex-ty"${k === 'essay' || k === 'hand' || k === 'jpad' ? ' data-exonly="1"' : ''}${k === 'jpad' ? ' data-inf="1"' : ''}><input type="checkbox" data-kty="${k}"${sel.includes(k) ? ' checked' : ''}><span><b>${esc(n)}</b><small>${esc(h)}</small></span></label>`;
          const more = T.EXAM_STYLES.filter(x => !BASIC.includes(x[0]));
          return `<div class="ex-tys">${T.EXAM_STYLES.filter(x => BASIC.includes(x[0])).map(tile).join('')}</div>
          <details class="ex-more" id="kiMore"${more.some(x => sel.includes(x[0])) ? ' open' : ''}><summary>Weitere Aufgabenarten <span id="kiMoreN" class="help"></span></summary><div class="ex-tys">${more.map(tile).join('')}</div></details>`; })()}
          <span class="help" id="kiTyHelp">Die KI nimmt jede angekreuzte Art mindestens einmal auf – und keine anderen.</span></div>
        <div class="row"><label>Jahrgangsstufe<select data-k="jg">${opt('', '– wählen –', info.jg || '')}${[5, 6, 7, 8, 9, 10, 11, 12, 13].map(j => opt(j, j + '. Jahrgangsstufe', info.jg)).join('')}</select></label>
          <label>Fach<select data-k="fsel">${opt('', '– wählen –', info.fsel || '')}${L.FAECHER.map(f => opt(f, f, info.fsel)).join('')}${opt('*', 'anderes Fach …', info.fsel)}</select></label></div>
        <label id="kiFrei" hidden>Fach<input type="text" data-k="ffrei" value="${esc(info.ffrei || '')}" placeholder="z. B. Chemie"></label>
        ${kiVon ? `<div class="ed-hint ki-von">📚 ${pre.vonPlan ? `Vorbelegt aus deinem Jahresplan: ${esc(kiVon)}. Lernbereiche und Kompetenzen stehen in Schritt 3 bei den Bemerkungen.` : `Vorbelegt aus dem zuletzt gelaufenen Lernpaket ${esc(kiVon)} – Lernbereich und Thema bitte prüfen.`}</div>` : ''}
        <label>Lernbereich im LehrplanPLUS<select data-k="lb" id="kiLb"></select></label>
        <div id="kiLpHint" class="help"></div>
        <div id="kiInh" class="ki-inh"></div>
        <label>Thema <span class="help">(optional – sonst der Lernbereich)</span><input type="text" data-k="thema" value="${esc(info.thema || '')}" placeholder="z. B. Relative Zellbezüge in der Tabellenkalkulation"></label>
        <label>Weitere Bemerkungen für die KI<textarea data-k="extra" rows="3" placeholder="${EX1 ? 'z. B. Alltagsbeispiel Pausenverkauf, eine Rechenaufgabe mit Lösungsweg, keine Aufgaben zur Haushaltsinstallation' : 'z. B. mit Alltagsbeispiel Pausenverkauf, eine Station als Challenge, zwischen den Stationen eine Animation, die einen Aspekt erklärt'}">${esc(info.extra || '')}</textarea></label>
        ${lookHtml(info.look, T)}
        <div id="kiMat" class="ki-mat"></div>
        <div class="row"><label>Umfang<select data-k="min">${[...new Set([...L.UMFANG, +info.min || 0])].filter(m => m > 0).sort((a, b) => a - b).map(m => opt(m, m + ' Minuten', info.min)).join('')}</select></label><span></span></div>
        ${VL ? `<div class="ki-vl"><b>Bisher in ${esc(VL.kurs || 'diesem Kurs')}</b> <span class="help">(die KI knüpft daran an – nur Titel, Themengebiet, Stationen, Merksätze und Aufgaben deiner Lernpakete, nichts von den Kindern)</span>
          ${VL.items.map(x => `<label class="ck"><input type="checkbox" data-kvl="${esc(x.id)}"${(info.vlOff || []).includes(String(x.id)) ? '' : ' checked'}> <span><b>${esc(x.d)}</b> · ${esc(x.title)}</span></label>`).join('')}</div>` : ''}
        ${opts.plenum ? `<div id="kiPlenum" class="ki-pl"${info.art && info.art !== 'lernpfad' ? ' hidden' : ''}><label class="ex-ty"><input type="checkbox" data-kpl="1"${info.plenum !== false ? ' checked' : ''}><span><b>${opts.plenum.presi ? 'Presi, Fahrplan und Challenge für Schnellere' : 'Plenumstafel und Challenge für Schnellere'}</b><small>${opts.plenum.presi ? 'Die KI schreibt zum Lernpfad eine Presi für Eröffnung und Abschluss der Stunde (Themengebiet mit Rückblick in Schlagworten, ein Bild ohne Text zum Thema – nichts wird vorweggenommen –, Arbeitsauftrag; zum Schluss Sicherung und Fragen; Folien bauen sich per Tippen auf), den Fahrplan für die Kinder („Wo sind wir stehen geblieben?“, „Das erwartet dich heute“, Ablauf) und eine Challenge für alle, die früher fertig sind.' : 'Die KI schreibt zum Lernpfad eine Tafel für den Einstieg („Wo sind wir stehen geblieben?“, „Das erwartet dich heute“, Ablauf im Umfang oben) und eine Challenge für alle, die früher fertig sind.'}</small></span></label>
          ${opts.plenum.presi ? `<label>Format der Presi<select data-kpfmt="1">${opt('16:9', '16:9 – Breitbild', info.presiFmt || opts.plenum.presiFmt || '16:9')}${opt('4:3', '4:3 – Beamer im alten Format', info.presiFmt || opts.plenum.presiFmt || '16:9')}</select></label>` : ''}
          ${PLP ? `<label>Vorstunde <span class="help">(der Rückblick knüpft daran an – nur Titel, Stationen und Merksätze gehen an die KI)</span><select data-kplp="1" id="kiPlLp"></select></label><span class="help" id="kiPlVh"></span>` : opts.plenum.kurse?.length ? `<label>Wiederholung aus dem Kurs <span class="help">(optional – die letzte Unterrichtseinheit dort)</span><select data-kplk="1">${opt('', '– kein Kurs: Vorwissen zum Thema –', info.plKurs || '')}${opts.plenum.kurse.map(k => opt(k.id, k.name, info.plKurs)).join('')}</select></label>` : ''}</div>` : ''}
        <div class="ki-btns" id="kiDirRow" hidden><button class="lp-btn" data-direct="ki">⚡ ${W.a} direkt erstellen</button></div>
        <div id="kiLive" class="ki-res"></div>
        <details class="ki-manual" id="kiManual" open><summary>Mit Prompt und Fremd-KI arbeiten</summary>
        <div class="ki-btns">${kiB('Prompt kopieren', 'data-copy="prompt"')}<button class="lp-btn alt" data-copy="doc" title="${EX1 ? 'Die geöffnete Prüfung' : 'Den geöffneten Lernpfad'} als Text – z. B. um ${EX1 ? 'sie' : 'ihn'} von der KI überarbeiten zu lassen">📋 ${EX1 ? 'Aktuelle Prüfung' : 'Aktuellen Lernpfad'} als Text</button><button class="lp-btn alt" data-copy="show">Format ansehen</button></div>
        <div class="ki-step"><span class="n">2</span><b>Antwort der KI hier einfügen</b></div>
        <textarea id="kiIn" rows="10" spellcheck="false" placeholder="# Titel ${EX1 ? 'der Prüfung' : 'des Lernpfads'}&#10;&#10;## Station: …"></textarea>
        <div class="ki-btns"><label class="lp-btn alt" style="cursor:pointer">📎 Datei der KI laden<input type="file" id="kiFiles" multiple accept=".txt,.md,.svg,.png,.gif,.jpg,.jpeg,.webp,.zip" hidden></label><span class="help" style="align-self:center">statt Einfügen: ${W.file} – auch zusätzliche Bilder (.svg, .png, .gif, ZIP)</span></div>
        <div id="kiFileList" class="ki-res"></div>
        <div id="kiRes" class="ki-res"></div>
        <div class="ki-btns"><button class="lp-btn" id="kiOpen" disabled>＋ Als ${W.neu} öffnen</button></div>
        </details>
      </div>`;
    const goto = kiWizard(el, EX1); // Assistent in vier Schritten
    if (pre.step) setTimeout(() => goto(pre.step), 0); // fortsetzen: gleich bei „Antwort einfügen“ (bzw. beim gemerkten Schritt)
    setTimeout(() => tellIn(false), 20); // Host kennt die Eingaben ab dem Öffnen (auch wenn nichts geändert wird)
    const res = $('#kiRes', el), openB = $('#kiOpen', el);
    /** Host merkt sich den KI-Auftrag, sobald der Prompt erstellt ist (probe: Kachel „wartet auf die KI-Antwort“ – geht beim Abmelden nicht verloren) */
    const told = (p, prompt) => { try { host.kiStarted?.({ art: p.art, info: JSON.parse(JSON.stringify(info)), title: String(info.titel || info.thema || '').trim(), fach: p.fach || '', jg: +info.jg || 0, lb: info.lb || '', prompt }); } catch (e) { } };
    let imgCheck = Promise.resolve();
    let direct = false;
    const matOk = () => matFiles.filter(m => m.ok);
    /** Arbeitsmaterial: mit API-Key Dateien anhängen, sonst ankündigen, dass die Lehrkraft es der externen KI selbst mitgibt */
    const drawMat = () => {
      const box = $('#kiMat', el), was = info.art === 'befragung' ? 'die Befragung' : info.art === 'pruefung' ? 'die Prüfung' : info.art === 'challenge' ? 'die Challenge' : 'der Lernpfad';
      const kb = n => n > 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(n / 1e3)) + ' kB';
      box.innerHTML = direct ? `<label>Arbeitsmaterial <span class="help">(optional – z. B. Arbeitsblätter, Hefteinträge, Folien, Fotos vom Tafelbild)</span></label>
        <div class="ki-btns"><label class="lp-btn alt" style="cursor:pointer">📎 Dateien hinzufügen<input type="file" id="kiMatIn" multiple accept=".pdf,.docx,.pptx,.odt,.odp,.txt,.md,image/*" hidden></label><span class="help" style="align-self:center">PDF, Fotos, Word, PowerPoint oder Text – gehen mit an Claude, ${was} entsteht auf dieser Grundlage. Jede Seite kostet etwas mehr.</span></div>
        ${matFiles.length ? `<ul>${matFiles.map((m, i) => `<li class="${m.ok ? 'good' : 'bad'}">${m.ok ? '✓' : '✗'} ${esc(m.name)} <span class="help">${esc(m.note)}${m.ok ? ' · ' + kb(m.size) : ''}</span> <button class="lp-btn alt sm" data-matdel="${i}" aria-label="entfernen">✕</button></li>`).join('')}</ul>` : ''}`
        : `<label class="chk"><input type="checkbox" data-kmat="1"${info.matExt ? ' checked' : ''}>Zusätzliches Arbeitsmaterial ergänze ich für die externe KI</label>
        <span class="help">Der Prompt kündigt dein Material (z. B. Arbeitsblätter) an: Die KI fragt vor dem Erstellen danach, falls du die Dateien nicht gleich mit hochlädst, und baut ${was} darauf auf.</span>`;
    };
    /** Prompt-Angaben mit Arbeitsmaterial: viaApi = Dateien gehen direkt mit; sonst wird das Material für die externe KI angekündigt */
    const withMat = (p, viaApi) => ({ ...p, material: viaApi && matOk().length ? { files: matOk().map(m => m.name) } : (!direct && info.matExt) || (direct && matOk().length) ? { extern: true } : null });
    const refreshApi = () => {
      const was = direct; direct = A.hasKey(); $('#kiApi', el).innerHTML = apiBarHtml(A); drawMat();
      $('#kiDirRow', el).hidden = !direct;
      const m = $('#kiManual', el); m.classList.toggle('col', direct);
      if (!direct) m.open = true; else if (!was && !$('#kiIn', el).value.trim()) m.open = false;
      if (parsed) check();
    };
    // Lernbereiche und Inhalte passend zu Jahrgangsstufe und Fach
    const drawLb = () => {
      $('#kiFrei', el).hidden = info.fsel !== '*';
      const sel = $('#kiLb', el), list = L.lernbereiche(info.fsel, +info.jg || 0), hint = $('#kiLpHint', el);
      if (!info.jg || !info.fsel) { sel.innerHTML = opt('', '– zuerst Jahrgangsstufe und Fach wählen –', ''); sel.disabled = true; hint.textContent = ''; }
      else if (!list.length) { sel.innerHTML = opt('', '– eigenes Thema (kein Lehrplan hinterlegt) –', ''); sel.disabled = true; hint.textContent = info.fsel === '*' ? 'Für andere Fächer gibt es noch keine Lehrplan-Auswahl – beschreibe das Thema unten.' : `Für ${info.fsel} in Jahrgangsstufe ${info.jg} ist (noch) kein Fachlehrplan hinterlegt – beschreibe das Thema unten.`; }
      else {
        sel.disabled = false;
        if (!list.some(x => x.id === info.lb)) info.lb = '';
        const groups = [...new Set(list.map(x => x.g))];
        const o = x => opt(x.id, `${x.nr !== '–' ? 'LB ' + x.nr + ': ' : ''}${x.t}`, info.lb);
        sel.innerHTML = opt('', '– Lernbereich wählen (oder eigenes Thema) –', info.lb)
          + groups.map(g => g ? `<optgroup label="${esc(g)}">${list.filter(x => x.g === g).map(o).join('')}</optgroup>` : list.filter(x => !x.g).map(o).join('')).join('');
        hint.innerHTML = `${esc(L.HINWEIS[info.fsel + '|' + info.jg] || '')} <a href="${esc(L.URL(info.fsel, info.jg))}" target="_blank" rel="noopener">Fachlehrplan öffnen ↗</a>`;
      }
      drawInh();
    };
    const drawInh = () => {
      const box = $('#kiInh', el), lb = L.lernbereiche(info.fsel, +info.jg || 0).find(x => x.id === info.lb);
      if (!lb) { box.innerHTML = ''; return; }
      info.inh = info.inh.filter(k => lb.k.includes(k));
      box.innerHTML = `<div class="ki-inh-h"><b>Inhalte für ${info.art === 'pruefung' ? 'die Prüfung' : info.art === 'challenge' ? 'die Challenge' : 'den Lernpfad'}</b><span class="help">nichts angekreuzt = ganzer Lernbereich</span><button class="lp-btn alt sm" data-inh="all">${info.inh.length === lb.k.length ? 'keine' : 'alle'}</button></div>`
        + lb.k.map(k => `<label class="chk"><input type="checkbox" data-kw="${esc(k)}"${info.inh.includes(k) ? ' checked' : ''}>${esc(k)}</label>`).join('')
        + lpZusatz(lb);
    };
    // Stundenrichtwert, Kompetenzen (Kurzfassung) und Kompetenzbereiche des Fachs – fließen bei Lernpfad und Challenge in den Prompt
    const lpZusatz = lb => {
      if (['pruefung', 'befragung'].includes(info.art)) return '';
      const std = lb.std ?? lb.stdLb?.std, kb = L.kompetenzbereiche?.(info.fsel)?.p || [], ko = lb.ko || [];
      if (!ko.length && !kb.length && std == null) return '';
      return `<details class="ki-ko"><summary><b>Lehrplan: Stunden und Kompetenzen</b> <span class="help">${std != null ? `ca. ${esc(std)} Std.${lb.std == null ? ` für den ganzen Lernbereich ${esc(lb.stdLb.nr)}` : ''} · ` : ''}fließt in den KI-Text ein</span></summary>
        ${ko.length ? `<p class="help">Kompetenzen als Kurzfassung von probe – bitte gegenlesen. <a href="${esc(L.URL(info.fsel, info.jg, lb.g))}" target="_blank" rel="noopener">Im Fachlehrplan nachlesen ↗</a></p><ul>${ko.map(k => `<li>${esc(k)}</li>`).join('')}</ul>` : ''}
        ${kb.length ? `<p class="help">Kompetenzbereiche des Fachs: ${kb.map(esc).join(' · ')}. Die KI setzt höchstens zwei als Schwerpunkt.</p>` : ''}</details>`;
    };
    drawLb(); plDraw(); if (PLP) { if (info.plLpHand && info.plLp && !info.vorher) plRecap(info.plLp); else plAuto(); }
    const NOPT = [['arten', 'gleiche Aufgabenarten in derselben Reihenfolge'], ['punkte', 'gleiche Punkte je Aufgabe, gleicher Umfang'], ['schwer', 'gleicher Schwierigkeitsgrad'], ['ops', 'gleiche Operatoren in den Arbeitsaufträgen'], ['neu', 'andere Zahlen, Beispiele und Kontexte – nichts abschreiben']];
    const drawBasis = () => { if (kiNach) { $('#kiBasis', el).innerHTML = `<div class="ed-hint ki-nach"><b>Nachholprüfung zu „${esc(kiNach.title)}“</b><br>Die bisherige Prüfung – Aufgaben, Lösungen und Punkte – wird vollständig in den KI-Prompt eingefügt. Die KI schreibt daraus eine <b>neue, gleichwertige Prüfung</b> zu denselben Themen. ${kiNach.old ? 'Deine Eingaben von damals stehen unten schon drin; passe sie an, wenn nötig.' : 'Prüfe unten Jahrgangsstufe, Fach und Thema; ergänze bei Bedarf Hinweise für die KI.'}
        <div class="ki-nopt">${NOPT.map(([k, t]) => `<label class="ck"><input type="checkbox" data-nopt="${k}"${kiNach.opt[k] ? ' checked' : ''}> ${esc(t)}</label>`).join('')}</div></div>`; return; }
      $('#kiBasis', el).innerHTML = kiBasis ? `<div class="ed-hint">📘 Grundlage: Lernpfad „${esc(kiBasis.title)}“ – die KI schreibt neue Prüfungsaufgaben zu genau diesen Inhalten. <button class="lp-btn alt" data-nobasis="1">✕ ohne Grundlage</button></div>` : ''; };
    drawBasis();
    el.addEventListener('change', ev => { const c = ev.target.closest?.('[data-nopt]'); if (c && kiNach) kiNach.opt[c.dataset.nopt] = c.checked; });
    const drawMix = () => {
      const pj = $('#kiProj', el);
      if (pj) { // Umsetzung: Apps, die zu Fach (und Jahrgangsstufe) passen – höchstens eine
        const EX = info.art === 'pruefung', A0 = EX ? (opts.examApps || []).filter(a => kiAppFits(a, info)) : ['lernpfad', 'challenge'].includes(info.art || 'lernpfad') && !kiFrei(info) ? (opts.kiApps || []).filter(a => kiAppFits(a, info)) : [];
        // Lernpfad: nur die Apps aus „Deine Apps“ des Hosts (dock) und schon gewählte; die übrigen hinter „Mehr Apps …“
        const picked = a => info.proj === a.id || (info.projs || []).includes(a.id), short = (info.art || 'lernpfad') === 'lernpfad' && A0.some(a => 'dock' in a) && !kiMoreApps;
        const A = short ? A0.filter(a => a.dock || picked(a)) : A0, nMore = A0.length - A.length;
        pj.hidden = !A0.length;
        pj.innerHTML = A.length ? `<label>${EX ? 'App-Aufgaben in der Prüfung <span class="help">(die Schüler arbeiten in der App, bewertet wird nach der Abgabe)</span>' : 'Mit Apps <span class="help">(eine oder mehrere – jede App-Aufgabe öffnet ihre App neben dem Lernpfad, bis „Erledigt“ getippt wird)</span>'}</label><div class="ex-tys">${A.map(a => `<label class="ex-ty"><input type="checkbox" data-kproj="${esc(a.id)}"${info.proj === a.id || (!EX && (info.projs || []).includes(a.id)) ? ' checked' : ''}${a.ready === false ? ' disabled' : ''}><span><b>${a.icon ? esc(a.icon) + ' ' : ''}${esc(EX ? a.name : a.label || `Als ${a.name}-Projekt realisieren`)}</b><small>${esc(a.ready === false ? 'in Vorbereitung' : a.hint || a.beschreibung || '')}</small></span></label>`).join('')}</div>` + (EX ? `<div class="row" id="kiAnteil"${info.proj ? '' : ' hidden'}><label>Anteil der App-Aufgaben<select data-kanteil="1">${[['drittel', 'etwa ein Drittel der Punkte'], ['haelfte', 'etwa die Hälfte der Punkte'], ['fast', 'fast alle Punkte (mind. drei Viertel)'], ['nur', 'nur App-Aufgaben']].map(([v, t]) => `<option value="${v}"${(info.appAnteil || 'haelfte') === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div>` : '') + (!EX && opts.appCreate && !opts.kiApp ? `<label class="ex-ty ki-fix"><input type="checkbox" data-kfix="1"${kiSel(info).length === 1 && info.appFix ? ' checked' : ''}${kiSel(info).length === 1 ? '' : ' disabled'}><span><b>App dauerhaft einblenden</b><small>Die App ist das zentrale Werkzeug und steht während der ganzen Bearbeitung neben ${info.art === 'challenge' ? 'der Challenge' : 'dem Lernpfad'} – nur möglich, wenn genau eine App gewählt ist. Ohne Haken öffnen einzelne Aufgaben ihre App, bis „Erledigt“ getippt wird.</small></span></label><p class="help ki-fixjp" hidden>Bei JPad stehen Lernpfad und Code ohnehin die ganze Zeit nebeneinander – „App dauerhaft einblenden“ braucht es dort nicht.</p>` : '') : '';
        fixUi();
        if (nMore) pj.insertAdjacentHTML('beforeend', `<button type="button" class="linkbtn ki-moreapps" data-kmore="1">Mehr Apps … (${nMore})</button>`);
        if (A0.length && !A.length) pj.querySelector('.ex-tys')?.insertAdjacentHTML('beforebegin', '<p class="help" style="margin:2px 0">In „Deine Apps“ ist noch keine App, die zu Fach und Jahrgangsstufe passt.</p>');
      }
      const fb = $('#kiFreiBox', el); if (fb) fb.hidden = (info.art || 'lernpfad') !== 'lernpfad' || !!opts.kiApp;
      // Lernpfad: eigene Auswahl (info.lpTypes, Standard leer) – angekreuzte Arten sind Pflicht, daneben wählt die KI frei
      const LPT = (info.art || 'lernpfad') === 'lernpfad', kt = $('#kiTypes', el); kt.hidden = LPT ? kiFrei(info) : info.art !== 'pruefung' && info.art !== 'challenge';
      if (kt.dataset.mode !== (LPT ? 'lp' : 'ex')) { kt.dataset.mode = LPT ? 'lp' : 'ex';
        const MP = /mathe|physik/i.test(info.fsel === '*' ? info.ffrei || '' : info.fsel || ''), cur = LPT ? (info.lpTypes || []) : (info.types || [...T.EXAM_STYLES_DEFAULT, ...(MP ? ['steps'] : [])]);
        $$('[data-kty]', kt).forEach(x => { x.checked = cur.includes(x.dataset.kty); });
        $('label', kt).textContent = LPT ? 'Aufgabenarten, die unbedingt vorkommen sollen' : 'Aufgabenstile';
        $('#kiTyHelp', kt).textContent = LPT ? 'Jede angekreuzte Art kommt mindestens einmal im Lernpfad vor; daneben wählt die KI passende Übungen selbst. Nichts angekreuzt: Die KI wählt frei.' : 'Die KI nimmt jede angekreuzte Art mindestens einmal auf – und keine anderen.'; }
      const kpl = $('#kiPlenum', el); if (kpl) kpl.hidden = !!info.art && info.art !== 'lernpfad';
      $$('[data-exonly]', el).forEach(x => { x.hidden = info.art !== 'pruefung'; }); // Freitext gibt es nur in Prüfungen
      const inf = /informatik/i.test(info.fsel === '*' ? info.ffrei || '' : info.fsel || ''); $$('[data-inf]', el).forEach(x => { x.hidden = info.art !== 'pruefung' || !inf; }); // JPad nur in Informatik
      kiMoreN();
      const ch = info.art === 'challenge' || info.art === 'pruefung'; $('#kiMix', el).hidden = !ch; if (!ch) return;
      const p1 = info.p1 ?? 40, p2 = info.p2 ?? 80, N = info.art === 'pruefung' ? ['AFB I – Reproduktion', 'AFB II – Transfer', 'AFB III – Problemlösen'] : ['Grundlagen', 'Fortgeschritten', 'Experte'];
      $('#kiBar', el).style.background = `linear-gradient(90deg, #8fd19e 0 ${p1}%, #f6bf3a ${p1}% ${p2}%, #ef8a7a ${p2}% 100%)`;
      $('#kiLv', el).innerHTML = `<span><i style="background:#8fd19e"></i>${N[0]} ${p1} %</span><span><i style="background:#f6bf3a"></i>${N[1]} ${p2 - p1} %</span><span><i style="background:#ef8a7a"></i>${N[2]} ${100 - p2} %</span>`;
    };
    drawMix();
    const check = () => {
      const src = $('#kiIn', el).value;
      if (!src.trim()) { res.innerHTML = ''; openB.disabled = true; parsed = null; return; }
      if (!/^\s*(```[\w-]*\s*)?#\s/.test(src) && /```\s*svg/i.test(src) && !/^##\s/m.test(src.replace(/^##\s+(anhang|bilder)\s*$/gim, ''))) {
        // nur ein Anhang eingefügt? Dann wie eine Anhang-Datei behandeln
        Object.assign(fileAtt, T.readAttachments(src)); $('#kiIn', el).value = ''; res.innerHTML = `<div class="good">✓ ${Object.keys(fileAtt).length} Bild${Object.keys(fileAtt).length === 1 ? '' : 'er'} als Anhang übernommen – jetzt den Text ${EX1 ? 'der Prüfung' : 'des Lernpfads'} einfügen.</div>`; return;
      }
      kiX = opts.plenum ? T.splitExtras(src) : { main: src, challenge: '', plenum: '', presi: '' };
      parsed = T.parseText(kiX.main, { ...env, attachments: lastAtt, files: fileAtt });
      kiCh = null; if (kiX.challenge) { try { const c = T.parseText(kiX.challenge, { ...env, attachments: lastAtt, files: fileAtt }); if (!c.errors.length) kiCh = c.doc; } catch (e) { } }
      const { errors, warnings, stats } = parsed;
      res.innerHTML = (errors.length ? `<div class="bad">✗ ${errors.length} Fehler – bitte korrigieren (oder die KI bitten, es zu korrigieren):</div><ul>${errors.map(e => `<li>Zeile ${e.n}: ${esc(e.m)}</li>`).join('')}</ul>${direct ? '<div class="ki-btns"><button class="lp-btn" data-direct="fix">⚡ Von Claude beheben lassen</button></div>' : ''}` : `<div class="good">✓ Erkannt: „${esc(parsed.doc.title)}“ · ${stats.stations} Station${stats.stations === 1 ? '' : 'en'} · ${stats.blocks} Bausteine · ${stats.tasks} Aufgabe${stats.tasks === 1 ? '' : 'n'}${stats.images ? ` · ${stats.images} Bild${stats.images === 1 ? '' : 'er'}` : ''}</div>`)
        + (warnings.length ? `<div class="warn">Hinweise:</div><ul>${warnings.map(e => `<li>Zeile ${e.n}: ${esc(e.m)}</li>`).join('')}</ul>` : '');
      openB.disabled = !!errors.length;
      if (!errors.length && kiX.presi) res.insertAdjacentHTML('beforeend', `<div class="good">✓ Presi dabei (${(kiX.presi.match(/<section[^>]*class="[^"]*\bfolie\b/gi) || []).length} Folien)</div>`);
      if (!errors.length && (kiX.challenge || kiX.plenum)) res.insertAdjacentHTML('beforeend', `<div class="good">${kiX.plenum ? '✓ Fahrplan dabei' : ''}${kiX.plenum && kiX.challenge ? ' · ' : ''}${kiX.challenge ? (kiCh ? `✓ Challenge für Schnellere „${esc(plain(kiCh.title || ''))}“ dabei` : '⚠ Die Challenge für Schnellere hat Fehler und wird weggelassen') : ''}</div>`);
      // App-Aufgaben, aber keine App gewählt (z. B. Seite zwischendurch neu geladen): nachfragen statt die App stillschweigend wegzulassen
      const Sel = kiSel(info), noApp = b => b.type === 'apptask' && !appIdOf(b.app);
      if (!errors.length && JP && info.art !== 'pruefung' && info.proj !== 'jpad' && Sel.length !== 1 && parsed.doc.stations.some(st => st.blocks.some(noApp))) {
        const A = Sel.length ? Sel : (opts.kiApps || []).filter(a => a.ready !== false && a.id !== 'jpad');
        if (A.length) {
          res.insertAdjacentHTML('beforeend', `<div class="warn">Diese Antwort enthält App-Aufgaben. Zu welcher App gehören sie? Dann steht die App rechts neben ${info.art === 'challenge' ? 'der Challenge' : 'dem Lernpfad'}.</div>
            <select id="kiAppPick" class="ki-apppick" style="min-height:44px;font:inherit;margin:4px 0 8px"><option value="">– bitte wählen –</option>${A.map(a => `<option value="${esc(a.id)}">${a.icon ? esc(a.icon) + ' ' : ''}${esc(a.name)}</option>`).join('')}<option value="-">ohne App (App-Aufgaben lassen sich dann nicht lösen)</option></select>`);
          openB.disabled = true;
          $('#kiAppPick', el).onchange = ev => { const v = ev.target.value; info.pick = v && v !== '-' ? v : ''; openB.disabled = !v; };
        }
      }
      // Bilder wirklich laden – erfundenes Base64 fällt erst hier auf
      const my = ++tok, bad = [];
      imgCheck = Promise.all((parsed.images || []).map(im => new Promise(ok => { const x = new Image(); x.onload = () => ok(); x.onerror = () => { bad.push(im); ok(); }; x.src = im.src; }))).then(() => {
        if (my !== tok || !bad.length) return;
        const all = new Set(bad.map(x => x.src));
        for (const st of parsed.doc.stations) for (const b of st.blocks) for (const k of ['src', 'img']) if (all.has(b[k])) b[k] = '';
        if (all.has(parsed.doc.design.heroImg)) { parsed.doc.design.heroImg = ''; parsed.doc.design.hero = 'logo'; }
        res.insertAdjacentHTML('beforeend', `<div class="warn">${bad.length} Bild${bad.length === 1 ? ' lässt' : 'er lassen'} sich nicht anzeigen und ${bad.length === 1 ? 'wird' : 'werden'} weggelassen:</div><ul>${bad.map(x => `<li>Zeile ${x.n}</li>`).join('')}</ul>`);
      });
    };
    const ready = () => {
      const p = kiPromptInfo(info, L);
      if (!p.thema && !p.extra.trim() && !p.basis && !p.nach && !(direct ? matOk().length : info.matExt)) { toast('Bitte einen Lernbereich wählen oder ein Thema eintragen'); return null; }
      if (p.art === 'pruefung' && !p.types?.length) { toast('Bitte mindestens einen Aufgabenstil wählen'); return null; }
      return p;
    };
    el.addEventListener('change', async e => {
      if (e.target.id === 'kiMatIn' && e.target.files.length) {
        const fs = [...e.target.files]; e.target.value = '';
        $('#kiMat', el).insertAdjacentHTML('beforeend', '<div class="help" data-matwait>Dateien werden gelesen …</div>');
        matFiles.push(...await A.materialOf(fs, T.unzip)); drawMat(); return;
      }
      if (e.target.id !== 'kiFiles' || !e.target.files.length) return;
      const { att, notes, text } = await T.readFiles([...e.target.files]); Object.assign(fileAtt, att); e.target.value = '';
      if (text) $('#kiIn', el).value = text;
      $('#kiFileList', el).innerHTML = `${Object.keys(fileAtt).length ? `<div class="good">${Object.keys(fileAtt).length} Bild${Object.keys(fileAtt).length === 1 ? '' : 'er'} aus Dateien</div>` : ''}<ul>${notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>`;
      check();
    });
    const onInput = e => {
      const t = e.target, k = t.dataset.k;
      if (k) {
        info[k] = t.value;
        if (k === 'jg' || k === 'fsel') { info.lb = ''; info.inh = []; drawLb(); }
        if (k === 'fsel' || k === 'ffrei' || k === 'jg') { drawMix(); plDraw(); plAuto(); } // Umsetzung als App hängt an Fach und Jahrgangsstufe; Vorstunde ebenso
        if (k === 'lb') { info.inh = []; drawInh(); }
        if (k === 'art') { drawMix(); drawMat(); }
        save();
      }
      if (t.dataset.kmat != null) { info.matExt = t.checked; save(); }
      if (t.dataset.kfrei) { info.kiFrei = t.checked; drawMix(); const pg = t.closest('.ki-wpage'), wi = pg?.querySelector('.ki-wintro'); if (wi) wi.hidden = true; save(); } // Lernpfad: der Text über Schwierigkeitsstufen passt nicht
      if (t.dataset.look) { info.look = { ...(info.look || {}), [t.dataset.look]: t.value }; save(); }
      if (t.dataset.kproj) { const id = t.dataset.kproj, multi = info.art !== 'pruefung' && id !== 'jpad'; // probe-Apps: mehrere; JPad und Prüfung: höchstens eine
        if (multi) { const P = new Set((info.projs || []).concat(info.proj && info.proj !== 'jpad' ? [info.proj] : [])); if (t.checked) P.add(id); else P.delete(id); info.projs = [...P]; info.proj = ''; $$('[data-kproj="jpad"]', el).forEach(x => { x.checked = false; }); }
        else { info.proj = t.checked ? id : ''; info.projs = []; $$('[data-kproj]', el).forEach(x => { if (x !== t) x.checked = false; }); }
        { const an = $('#kiAnteil', el); if (an) an.hidden = !info.proj; }
        const ls = $('#kiLook [data-look="theme"]', el), A = appLook(info); if (ls) { if (A && !info.look?.theme) { info.look = { ...(info.look || {}), theme: 'app' }; ls.value = 'app'; } else if (!A && info.look?.theme === 'app') { info.look = { ...info.look, theme: '' }; ls.value = ''; } } // App mit eigenem Design gewählt: vorwählen
        if (kiSel(info).length !== 1) info.appFix = false; fixUi();
        save(); } // höchstens eine Umsetzung
      if (t.dataset.kanteil) { info.appAnteil = t.value; save(); }
      if (t.dataset.kfix) { info.appFix = t.checked && kiSel(info).length === 1; save(); }
      if (t.dataset.kpl) { info.plenum = t.checked; save(); }
      if (t.dataset.kpfmt) { info.presiFmt = t.value; try { opts.plenum?.setFmt?.(t.value); } catch (e) { } save(); }
      if (t.dataset.kplp) { info.plLpHand = true; info.plLp = t.value; plRecap(t.value); }
      if (t.dataset.kvl !== undefined) { const id = String(t.dataset.kvl), off = new Set(info.vlOff || []); if (t.checked) off.delete(id); else off.add(id); info.vlOff = [...off]; vlApply(); save(); }
      if (t.dataset.kplk) { info.plKurs = t.value; info.vorher = ''; save(); if (t.value && opts.plenum?.vorher) { const k = t.value; Promise.resolve(opts.plenum.vorher(k)).then(v => { if (info.plKurs === k) { info.vorher = v || ''; save(); } }).catch(() => { }); } }
      if (t.dataset.kty != null) { const L = $$('[data-kty]', el).filter(x => x.checked).map(x => x.dataset.kty); if ((info.art || 'lernpfad') === 'lernpfad') info.lpTypes = L; else info.types = L; kiMoreN(); save(); }
      if (t.id === 'kiP1' || t.id === 'kiP2') {
        let p1 = +$('#kiP1', el).value, p2 = +$('#kiP2', el).value;
        if (p1 > p2) { if (t.id === 'kiP1') p2 = p1; else p1 = p2; $('#kiP1', el).value = p1; $('#kiP2', el).value = p2; }
        info.p1 = p1; info.p2 = p2; drawMix(); save();
      }
      if (t.dataset.kw != null) { info.inh = $$('[data-kw]', el).filter(x => x.checked).map(x => x.dataset.kw); const b = $('[data-inh]', el); const lb = L.lernbereiche(info.fsel, +info.jg || 0).find(x => x.id === info.lb); if (b && lb) b.textContent = info.inh.length === lb.k.length ? 'keine' : 'alle'; save(); }
      if (t.id === 'kiIn') check();
    };
    el.addEventListener('input', onInput);
    el.addEventListener('change', e => { if (e.target.tagName === 'SELECT' || e.target.type === 'checkbox') onInput(e); });
    el.addEventListener('click', async e => {
      const t = e.target.closest('button'); if (!t) return;
      setTimeout(() => tellIn(false), 0); // z. B. Schritt gewechselt: Host kennt den aktuellen Schritt
      if (t.dataset.x) { closeDlg(false); return; }
      if (t.dataset.kmore) { kiMoreApps = true; drawMix(); return; }
      if (t.dataset.api) { apiSettings(refreshApi); return; }
      if (t.dataset.nobasis) { kiBasis = null; drawBasis(); return; }
      if (t.dataset.matdel != null) { matFiles.splice(+t.dataset.matdel, 1); drawMat(); return; }
      if (t.dataset.inh) { const lb = L.lernbereiche(info.fsel, +info.jg || 0).find(x => x.id === info.lb); if (!lb) return; info.inh = info.inh.length === lb.k.length ? [] : [...lb.k]; drawInh(); save(); return; }
      if (t.dataset.copy === 'prompt') { if (vorherP) await vorherP; const p = ready(); if (!p) return; const pm = withMat(p, false), pr = T.promptFor(pm, env); told(p, pr); await kiDo(t, pr, { wait: EX1 ? 'mit der Prüfung fertig ist' : 'mit dem Lernpfad fertig ist', hint: pm.material ? 'Lade dort auch dein Arbeitsmaterial hoch (z. B. Arbeitsblätter als PDF oder Foto) – sonst fragt die KI zuerst danach.' : '', ...(goto ? { next: { label: 'Weiter: Antwort einfügen ›', fn: () => goto(4) } } : { answer: $('#kiIn', el) }) }); }
      if (t.dataset.direct === 'ki') {
        if (vorherP) await vorherP; const p = ready(); if (!p) return;
        const inp = $('#kiIn', el); inp.value = ''; check();
        const prD = T.promptFor(withMat(p, true), env); told(p, T.promptFor(withMat(p, false), env));
        const r = await runDirect({ prompt: prD, content: matOk().flatMap(m => m.blocks), target: inp, box: $('#kiLive', el), maxTokens: 48000, what: p.art === 'challenge' ? 'die Challenge' : p.art === 'pruefung' ? 'die Prüfung' : 'den Lernpfad', title: p.art === 'challenge' ? 'Challenge wird gebaut' : p.art === 'pruefung' ? 'Prüfung wird gebaut' : 'Lernpfad wird gebaut' });
        if (r != null) {
          check(); await imgCheck;
          if (parsed && !parsed.errors.length) { openB.click(); return; }
          $('#kiManual', el).open = true; goto && goto(4); res.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }
      }
      if (t.dataset.direct === 'fix' && parsed) {
        const inp = $('#kiIn', el), src = inp.value;
        const prompt = 'Hier ist ein Lernpfad im unten beschriebenen Textformat. Beim Einlesen gab es diese Fehler:\n'
          + parsed.errors.map(x => `- Zeile ${x.n}: ${x.m}`).join('\n')
          + '\n\nKorrigiere genau diese Stellen und lass alles andere unverändert. Antworte nur mit dem vollständigen Lernpfad in einem Codeblock (vier Backticks, „text“).\n\n'
          + T.formatHelp(env) + '\nLERNPFAD:\n' + src;
        const r = await runDirect({ prompt, target: inp, box: $('#kiLive', el), maxTokens: 48000, what: 'die Korrektur', title: `${W.a} wird repariert` });
        if (r == null) inp.value = src; check();
        if (r != null) { await imgCheck; if (parsed && !parsed.errors.length) { openB.click(); return; } }
      }
      if (t.dataset.copy === 'doc') { const o = {}; const txt = T.docToText(doc, env, o); lastAtt = Object.fromEntries(Object.entries(o.attachments).map(([k, v]) => [k.toLowerCase(), v])); }
      if (t.dataset.copy === 'doc') await kiDo(t, 'Überarbeite diesen Lernpfad. Behalte das Format genau bei und antworte nur mit dem vollständigen Lernpfad in einem Codeblock. Verweise wie anhang:bild1 ohne Eintrag im Anhang einfach stehen lassen.\n\n' + T.formatHelp(env) + '\nLERNPFAD:\n' + T.docToText(doc, env), { wait: 'fertig ist', ...(goto ? { next: { label: 'Weiter: Antwort einfügen ›', fn: () => goto(4) } } : { answer: $('#kiIn', el) }) });
      if (t.dataset.copy === 'show') { const pre = document.createElement('pre'); pre.className = 'ki-fmt'; pre.textContent = T.formatHelp(env); t.closest('.ki-btns').after(pre); t.remove(); }
      if (t.id === 'kiOpen' && parsed && !parsed.errors.length) {
        const d = parsed.doc, pi = kiPromptInfo(info, L); if (!plain(d.kicker || '').trim()) d.kicker = esc(pi.kopf); applyLook(d, info.look, info);
        const app0 = asApp(true), app = app0 && info.art !== 'pruefung' ? app0 : null; if (app) { d.form = app.id !== 'jpad' && (d.form === 'challenge' || info.art === 'challenge') ? 'challenge' : 'lernpfad'; delete d.exam; } // Challenge bleibt Challenge, nur JPad braucht einen Lernpfad
        if (info.art !== 'pruefung' && !(app && app.id === 'jpad')) { const Sel = kiSel(info), one = Sel.length === 1 ? Sel[0].id : info.pick || ''; // App-Aufgaben öffnen ihre App neben dem Lernpfad
          d.stations.forEach(s => s.blocks.forEach(b => { if (b.type !== 'apptask') return; const id = appIdOf(b.app) || one; if (id) b.app = id; else delete b.app;
            if (b.app2 != null) { const id2 = appIdOf(b.app2); if (id2 && id2 !== b.app) b.app2 = id2; else { delete b.app2; delete b.vorlage2; } } })); } // zweite App daneben: nur bekannte, nicht dieselbe
        if (app0 && info.art === 'pruefung') d.stations.forEach(s => s.blocks.forEach(b => { if (b.type === 'apptask') { b.app = app0.id; delete b.event; delete b.xp; } })); // Prüfung mit App-Aufgaben
        if (d.form !== 'pruefung' && d.form !== 'befragung' && (pi.fach || info.jg)) { // Einordnung aus dem KI-Dialog übernehmen
          const lb = L.lernbereiche(info.fsel, +info.jg || 0).find(x => x.id === info.lb);
          const ko = L.koIds?.(pi.fach, d.meta?.kon) || []; // Schwerpunkte aus der Zeile „Kompetenzen: …“ der KI → feste Kennungen
          d.meta = { ...(pi.fach ? { fach: pi.fach } : {}), ...(info.jg ? { jg: +info.jg } : {}), ...(lb ? { lb: lb.id, lbt: (lb.nr !== '–' ? lb.nr + ' ' : '') + lb.t } : {}), ...(ko.length ? { ko, kon: L.koNamen(pi.fach, ko) } : {}) };
          // Inhalte und Thema aus dem KI-Dialog im (verschlüsselten) Dokument – damit kann probe eine spätere Prüfung des Kurses vorbelegen
          const kc = { ...(lb && info.inh?.length ? { inh: info.inh.slice() } : {}), ...(String(info.thema || '').trim() ? { thema: String(info.thema).trim().slice(0, 300) } : {}) }; if (Object.keys(kc).length) d.kiCtx = kc;
        }
        if (d.form !== 'pruefung' && d.form !== 'befragung' && +info.min > 0) d.meta = { ...(d.meta || {}), min: +info.min }; // geplante Dauer = Umfang aus dem KI-Dialog
        if (kiCh || kiX.plenum || kiX.presi) { // probe: Challenge für Schnellere, Plenumstafel und Presi an den Host (er legt sie zum Lernpfad) – vor JPad und fester App, sonst gingen sie dort verloren
          if (kiCh) { kiCh.form = 'challenge'; if (!plain(kiCh.kicker || '').trim()) kiCh.kicker = esc(pi.kopf); applyLook(kiCh, info.look, info); if (d.meta) { kiCh.meta = { ...d.meta }; delete kiCh.meta.min; } } // Dauer gilt für den Lernpfad, nicht für die Challenge dazu
          let bilder = []; try { const A = { ...fileAtt, ...T.readAttachments(kiX.main) }, want = new Set([...String(kiX.plenum || '').matchAll(/^\s*bild\s*:\s*anhang:\s*(\S+)/gim)].map(m => m[1].toLowerCase()));
            bilder = Object.entries(A).filter(([n, src]) => want.has(String(n).toLowerCase()) && typeof src === 'string' && /^data:image\//.test(src)).map(([name, src]) => ({ name: String(name).toLowerCase(), src })); } catch (e) { }
          try { host.kiExtras?.({ challenge: kiCh, plenum: kiX.plenum || '', presi: kiX.presi || '', min: pi.min || 45, bilder }); } catch (e) { } }
        if (info.appFix && info.art !== 'pruefung' && kiSel(info).length === 1 && opts.appCreate) { // App dauerhaft einblenden: der Host baut daraus einen Lernpfad mit fester App
          d.stations.forEach(s => s.blocks.forEach(b => { if (b.type === 'apptask') delete b.app; })); delete d.apps; closeDlg(false); opts.appCreate(kiSel(info)[0].id, d); return; }
        if (app && app.id === 'jpad' && opts.jpad?.create) { closeDlg(false); opts.jpad.create(d); return; } // JPad: weiter in JPad (Startcode und Lernpfad nebeneinander); probe-Apps: normaler Lernpfad, die App öffnet sich an ihren Aufgaben
        closeDlg(false); openDoc(d); toast(`„${esc(d.title)}“ angelegt – jetzt kannst du alles im Editor anpassen.`);
      }
    });
    refreshApi();
  }

  /* ---------- Zertifikat: Daten, Vorschau, PDF ---------- */
  function certData(name) {
    const c = doc.cert, mins = Math.max(1, Math.round((prog.active || 0) / 60000));
    const rows = SV().map(s => { const ch = checksOf(s), n = ch.filter(id => prog.solved[id]).length; const tips = s.blocks.reduce((a, b) => a + Object.keys(prog.tips).filter(k => k.startsWith(b.id + ':')).length, 0); const sols = s.blocks.filter(b => prog.sol[b.id]).length;
      return { title: plain(s.title) || 'Station', done: ch.length ? `${n} / ${ch.length}` : '–', help: tips || sols ? `${tips} Tipp${tips === 1 ? '' : 's'}${sols ? `, ${sols} Lösung${sols === 1 ? '' : 'en'}` : ''}` : (n ? 'ohne Hilfe' : '–') }; });
    const all = allChecks(), solved = all.filter(id => prog.solved[id]).length;
    const pct = all.length ? Math.round(100 * solved / all.length) : 100;
    const pts = doc.pointsOn ? (() => { const bl = xpBlocks(); return `${bl.filter(b => prog.solved[b.id]).reduce((a, b) => a + ptsOf(b), 0)} von ${bl.reduce((a, b) => a + ptsOf(b), 0)} Punkten`; })() : '';
    const xp = c.show.xp && doc.form === 'challenge' ? `${xpNow()} von ${xpMax()} XP` : '';
    const from = new Date(prog.start || Date.now()).toLocaleDateString('de-DE'), to = new Date().toLocaleDateString('de-DE');
    const code = certCode([doc.id, (name || '').trim().toLowerCase(), pct, mins, to]);
    // „erfolgreich“ nur, wenn mindestens 80 % gelöst sind; sonst neutral „mit folgendem Ergebnis“
    let text = c.text || '';
    if (pct >= 80) text = text.replace(/mit folgendem Ergebnis bearbeitet/i, 'erfolgreich bearbeitet');
    else text = /erfolgreich bearbeitet\.?/i.test(text) ? text.replace(/erfolgreich bearbeitet\.?/i, 'mit folgendem Ergebnis bearbeitet:') : text.replace(/\s*erfolgreich\b/i, '');
    return { c, text, name: (name || '').trim(), mins, rows, pct, solved, total: all.length, pts, xp, from, to, code, head: c.need === 'immer' ? 'Nachweis' : doc.form === 'challenge' ? 'Challenge-Urkunde' : 'Zertifikat' };
  }
  function certView(D) {
    const p = PALETTES[doc.design.pal].l, c = D.c;
    return `<div class="ed-certprev" style="border-color:${p.a1}"><div style="font-size:12px;letter-spacing:.14em;color:#888">${esc(plain(doc.kicker)).toUpperCase()}</div>
      <h2 style="color:${p.a1}">${D.head}</h2><div style="font-size:20px;font-weight:700;margin:8px 0">${esc(D.name || '(dein Name)')}</div>
      <div>${esc(D.text)}</div><div style="font-weight:700;margin-top:4px">„${esc(plain(doc.title))}“</div>
      ${c.show.zeit ? `<div style="margin-top:8px;font-size:14px">Aktive Bearbeitungszeit: <b>${D.mins} min</b> · ${D.from}${D.from !== D.to ? ' – ' + D.to : ''}</div>` : ''}
      ${c.show.quiz ? `<table><tr><td><b>Station</b></td><td><b>gelöst</b></td>${c.show.tipps ? '<td><b>Hilfen</b></td>' : ''}</tr>${D.rows.map(r => `<tr><td>${esc(r.title)}</td><td>${r.done}</td>${c.show.tipps ? `<td>${r.help}</td>` : ''}</tr>`).join('')}</table>` : ''}
      <div style="font-weight:700;margin-top:6px">${D.total ? `${D.solved} von ${D.total} Aufgaben gelöst (${D.pct} %)` : ''}${D.pts ? ' · ' + D.pts : ''}${D.xp ? ' · ⚡ ' + D.xp : ''}</div>
      <div class="code">Prüfcode ${D.code}</div></div>`;
  }
  async function certPdf(D) {
    const P = PALETTES[doc.design.pal].l, c = D.c, pdf = new Pdf(), W = 595, M = 46;
    pdf.rect(0, 0, W, 842, P.bg);
    pdf.rect(M - 18, M - 18, W - 2 * (M - 18), 842 - 2 * (M - 18), null, P.a1, 3);
    pdf.rect(M - 10, M - 10, W - 2 * (M - 10), 842 - 2 * (M - 10), null, P.a2s || P.a1s, 1);
    pdf.rect(M - 18, M - 18, W - 2 * (M - 18), 10, P.a1); pdf.rect(M - 18, M - 8, (W - 2 * (M - 18)) / 3, 4, P.a2); pdf.rect(M - 18 + (W - 2 * (M - 18)) / 3, M - 8, (W - 2 * (M - 18)) / 3, 4, P.a3);
    let y = 92;
    const d = doc.design, src = (d.hero === 'bild' || d.hero === 'gross') && d.heroImg ? d.heroImg : opts.logo;
    const img = await jpegOf(src);
    if (img) { const s = 76 / Math.max(img.w, img.h); pdf.image(img, W / 2 - img.w * s / 2, y, img.w * s, img.h * s); y += img.h * s + 26; } else y += 10;
    pdf.text(plain(doc.kicker).toUpperCase(), W / 2, y, 9, { col: '#888888', align: 'center', spacing: 1.6 }); y += 40;
    pdf.text(D.head, W / 2, y, 34, { bold: true, col: P.a1, align: 'center' }); y += 50;
    pdf.text(fitText(D.name || ' ', 24, true, W - 2 * M - 40), W / 2, y, 24, { bold: true, col: '#1f1b2e', align: 'center' }); y += 10;
    pdf.line(W / 2 - 120, y, W / 2 + 120, y, P.a3, 1.5); y += 26;
    for (const l of wrapText(D.text, 13, false, W - 2 * M - 60)) { pdf.text(l, W / 2, y, 13, { col: '#333333', align: 'center' }); y += 18; }
    for (const l of wrapText('„' + plain(doc.title) + '“', 16, true, W - 2 * M - 60)) { pdf.text(l, W / 2, y + 4, 16, { bold: true, col: '#1f1b2e', align: 'center' }); y += 22; }
    y += 14;
    if (c.show.zeit) { pdf.text(`Aktive Bearbeitungszeit: ${D.mins} min   ·   ${D.from}${D.from !== D.to ? ' – ' + D.to : ''}`, W / 2, y, 11, { col: '#555555', align: 'center' }); y += 28; }
    if (c.show.quiz && D.rows.length) {
      const x0 = M + 20, x1 = W - M - 20, cw = c.show.tipps ? [x1 - x0 - 200, 70, 130] : [x1 - x0 - 90, 90];
      pdf.rect(x0, y - 14, x1 - x0, 20, P.a1);
      const hd = ['Station', 'gelöst'].concat(c.show.tipps ? ['Hilfen'] : []); let xx = x0 + 8;
      hd.forEach((t, i) => { pdf.text(t, xx, y, 10, { bold: true, col: '#ffffff' }); xx += cw[i]; }); y += 20;
      const max = Math.min(D.rows.length, 14);
      D.rows.slice(0, max).forEach((r, k) => {
        if (k % 2) pdf.rect(x0, y - 14, x1 - x0, 20, P['surface-2'] || '#f3f3f3');
        let xx = x0 + 8; [r.title, r.done].concat(c.show.tipps ? [r.help] : []).forEach((t, i) => { pdf.text(fitText(t, 10, false, cw[i] - 12), xx, y, 10, { col: '#333333' }); xx += cw[i]; }); y += 20;
      });
      if (D.rows.length > max) { pdf.text(`… und ${D.rows.length - max} weitere Stationen`, x0 + 8, y, 9, { col: '#888888' }); y += 16; }
      pdf.line(x0, y - 14, x1, y - 14, P.line || '#dddddd', 1); y += 14;
    }
    const sum = [D.total ? `${D.solved} von ${D.total} Aufgaben gelöst (${D.pct} %)` : '', D.pts, D.xp].filter(Boolean).join('   ·   ');
    if (sum) { pdf.text(sum, W / 2, y, 12, { bold: true, col: '#1f1b2e', align: 'center' }); y += 20; }
    pdf.text(`Prüfcode ${D.code}`, W / 2, 842 - M - 24, 10, { bold: true, col: P.a1, align: 'center', spacing: 1 });
    pdf.text(`Ausgestellt am ${D.to}`, W / 2, 842 - M - 10, 8, { col: '#999999', align: 'center' });
    return new Blob([pdf.bytes()], { type: 'application/pdf' });
  }
  function certPreview() {
    const { el, bd } = dialog(); bd.onclick = () => closeDlg(false); dlg = { el, bd, apply: () => { } };
    const NK = `${opts.storage || 'pathfinder'}.certname`;
    let name = PLAYER ? (LS.get(NK) || '') : 'Max Muster';
    el.classList.add('cert-dlg');
    const draw = () => { $('.cert-body', el).innerHTML = certView(certData(name)); };
    el.innerHTML = `<header><b>★ ${doc.cert.need === 'immer' ? (PLAYER ? 'Dein Nachweis' : 'Nachweis – Muster') : (PLAYER ? 'Dein Zertifikat' : 'Zertifikat – Muster')}</b><button data-pdf="1">⬇︎ PDF speichern</button><button class="ok" data-x="ok">Schließen</button></header>
      <div class="ed-form"><label>Dein Name<input type="text" id="certName" value="${esc(name)}" placeholder="Vor- und Nachname" autocomplete="name"></label></div>
      <div class="cert-body"></div>
      <div class="ed-form"><span class="help">${PLAYER ? 'Das PDF entsteht direkt hier im Browser. Lade es danach z. B. in Moodle hoch.' : 'So sieht das Zertifikat für Schüler aus (mit Musterwerten). Das PDF entsteht bei ihnen direkt im Browser.'} Die Zeit zählt nur, solange der Lernpfad offen ist und benutzt wird. Der Prüfcode ändert sich, wenn Name, Ergebnis, Zeit oder Datum nachträglich verändert werden – prüfen kannst du ihn im Editor unter ⋯ → „Zertifikat prüfen“.</span></div>`;
    draw();
    el.addEventListener('input', e => { if (e.target.id === 'certName') { name = e.target.value; if (PLAYER) LS.set(NK, name); draw(); } });
    el.addEventListener('click', async e => {
      if (e.target.closest('[data-x]')) closeDlg(false);
      if (e.target.closest('[data-pdf]')) {
        if (!name.trim()) { toast('Bitte zuerst deinen Namen eintragen.'); $('#certName', el).focus(); return; }
        const D = certData(name); const blob = await certPdf(D);
        download(blob, `${D.head}_${name.trim().replace(/[^\wäöüÄÖÜß-]+/g, '_')}.pdf`);
      }
    });
  }
  function certCheck() {
    const { el, bd } = dialog(); bd.onclick = () => closeDlg(false); dlg = { el, bd, apply: () => { } };
    el.innerHTML = `<header><b>✓ Zertifikat prüfen</b><button class="ok" data-x="ok">Schließen</button></header>
      <div class="ed-form"><span class="help">Trage die Angaben vom Zertifikat ein. Stimmt der Prüfcode, wurden Name, Ergebnis, Zeit und Datum nicht verändert. (Das Zertifikat muss zu diesem Lernpfad gehören.)</span>
      <label>Name<input type="text" data-c="n"></label><div class="row"><label>gelöst in %<input type="number" data-c="p" min="0" max="100"></label><label>Zeit in min<input type="number" data-c="m" min="1"></label><label>Ausgestellt am<input type="text" data-c="d" placeholder="TT.MM.JJJJ"></label></div>
      <label>Prüfcode<input type="text" data-c="c" placeholder="ABC-DEF"></label><div id="ccRes" style="font-weight:700;font-size:17px;min-height:24px"></div></div>`;
    el.addEventListener('click', e => { if (e.target.closest('[data-x]')) closeDlg(false); });
    el.addEventListener('input', () => {
      const v = k => $(`[data-c=${k}]`, el).value.trim();
      const d = v('d').replace(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/, (m, a, b, c) => `${+a}.${+b}.${c}`);
      const want = certCode([doc.id, v('n').toLowerCase(), +v('p'), +v('m'), d]);
      const res = $('#ccRes', el);
      if (!v('c')) { res.textContent = ''; return; }
      const ok = v('c').toUpperCase().replace(/\s/g, '') === want;
      res.innerHTML = ok ? '<span style="color:#2e8b57">✓ Prüfcode stimmt.</span>' : '<span style="color:#c0392b">✗ Prüfcode passt nicht zu diesen Angaben.</span>';
    });
  }

  /* ---------- Digitale Prüfung: Protokoll (PDF), Abgabe, Probe-Auswertung ---------- */
  const fmtPts = x => String(Math.round(x * 100) / 100).replace('.', ',');
  function examTitle(b) {
    const t = plain(b.title || '').trim(); if (t) return t;
    return { quiz: 'Quiz', gap: 'Lückentext', match: 'Zuordnen', essay: 'Freitext', mark: 'Markieren', sort: 'Sortieren', order: b.words ? 'Satzpuzzle' : 'Reihenfolge', app: appN(b.app) + '-Aufgabe', widget: 'Experiment' }[b.type] || 'Aufgabe';
  }
  /* ---------- App-Aufgaben (JPad …): Fenster mit der App, Stand als Antwort ---------- */
  let APPM = null;
  const loadAppMod = async () => APPM || (APPM = await import(modUrl('pfapp.js')));
  /** Aufgaben desselben Projekts (gleiches „Projekt“ und gleiche App) in Dokument-Reihenfolge, sonst nur die Aufgabe selbst */
  const appGroup = b => b.project ? doc.stations.flatMap(s => s.blocks).filter(x => x.type === 'app' && x.project === b.project && (x.app || 'jpad') === (b.app || 'jpad')) : [b];
  const startFiles = x => (x.files || []).filter(f => (f.text || '').trim()).map(f => ({ name: f.name, text: f.text }));
  /** Prüfwert über den Code (wie codeSig in pfapp.js): leere Dateien und Leerzeichen am Zeilenende zählen nicht */
  const codeKey = files => { let h = 0x811c9dc5; const t = JSON.stringify((files || []).map(f => [String(f.name || '').toLowerCase(), String(f.text || '').replace(/[ \t]+$/gm, '').replace(/\s+$/, '')]).filter(f => f[1]));
    for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
  /**
   * Ausgangsstand einer App-Aufgabe: eigener Startcode (von der Lehrkraft) – sonst der Stand der nächsten Aufgabe davor
   * im selben Projekt, die schon bearbeitet wurde (bzw. deren Startcode). So baut jede Aufgabe auf einer Kopie der vorigen auf
   * und behält danach ihren eigenen Stand. → { files, from: Aufgabe, deren Stand kopiert wird, at }
   */
  function appBase(b) {
    const g = appGroup(b), k = g.findIndex(x => x.id === b.id);
    if (startFiles(b).length) return { files: startFiles(b) };
    for (let i = k - 1; i >= 0; i--) {
      const a = EXAM() ? prog.ans?.[g[i].id] : null;
      if (a?.files?.length) return { files: a.files, from: g[i], at: a.at || 0 };
      if (startFiles(g[i]).length) return { files: startFiles(g[i]), from: g[i], at: 0 };
    }
    return { files: [] };
  }
  /** App-Fenster (JPad) für eine Aufgabe in Lernpfad oder Challenge: Aufgabentext im Reiter „Aufgabe“, kleiner Fortschritt oben;
   *  onState bekommt jeden Stand (files, run) – prüfen und speichern macht die Erweiterung. → Modul pfapp.js (appNote) */
  async function openBlockApp({ b, app = 'jpad', files = [], onState }) {
    let M; try { M = await loadAppMod(); } catch (e) { toast('Die App lässt sich nicht laden.'); return null; }
    const sum = () => { const s = progSummary(); return { done: s.solved, total: s.total }; };
    const info = { html: M.taskPage({ head: [plain(doc.kicker || ''), plain(doc.title || '')].filter(Boolean).join(' · '),
      tasks: [{ title: plain(b.title) || 'Programmier-Aufgabe', html: b.html || '', img: b.img || '', current: true }] }) };
    M.openApp({ app, url: opts.apps?.[app], mode: 'unterricht', task: 'lp-' + b.id, title: plain(b.title) || '', files, readonly: !!opts.readonly, info,
      closeLabel: doc.form === 'challenge' ? '‹ Zurück zur Challenge' : '‹ Zurück zum Lernpfad', progress: sum(),
      onState: st => { try { onState?.(st, M); } finally { M.appProgress(sum()); } },
      onClose: () => { const y = scroller.scrollTop; render(); scroller.scrollTop = y; } });
    return M;
  }
  async function openAppTask(id) {
    const r = findBlock(id); if (!r) return; const b = r.b;
    let M; try { M = await loadAppMod(); } catch (e) { toast('Die App lässt sich nicht laden.'); return; }
    const exam = EXAM(), done = EXAM_DONE();
    let own = exam ? prog.ans?.[id] : null;
    const base = appBase(b), files = own?.files || base.files, loadSig = M.codeSig(files);
    const note = !b.project ? '' : own ? `🔗 Projekt „${b.project}“ · dein Code aus dieser Aufgabe` : base.from ? `🔗 Projekt „${b.project}“ · baut auf „${plain(base.from.title) || 'der Aufgabe davor'}“ auf – dein Code von dort ist schon übernommen.` : `🔗 Projekt „${b.project}“`;
    // Aufgabenstellung für die App (JPad zeigt sie im Reiter „Aufgabe“): nur die geöffnete Aufgabe
    const info = { html: M.taskPage({ head: [plain(doc.kicker || ''), plain(doc.title || '')].filter(Boolean).join(' · '), project: b.project || '', note,
      tasks: [{ title: plain(b.title) || appN(b.app) + '-Aufgabe', html: b.html || '', img: b.img || '', pts: doc.pointsOn ? ptsOf(b) : null, current: true }] }) };
    M.openApp({ app: b.app || 'jpad', url: opts.apps?.[b.app || 'jpad'], task: id, title: plain(b.title) || '', files, readonly: !exam || done, info,
      closeLabel: !exam ? 'Schließen (Änderungen werden nicht gespeichert)' : undefined,
      onState: st => {
        if (!exam || EXAM_DONE()) return;
        const edited = M.codeSig(st.files) !== loadSig;
        if (!own && !edited && !st.run) return; // nur angesehen: keine Antwort, die Aufgabe bleibt „nicht begonnen“
        own = prog.ans[id] = { files: st.files, sig: st.sig, at: st.at, ed: !!own?.ed || edited, ...(st.run ? { run: st.run } : own?.run ? { run: own.run } : {}),
          ...(own?.base ? { base: own.base } : base.from ? { base: { from: base.from.id, sig: codeKey(base.files) } } : {}) };
        examChanged(id);
      },
      onClose: () => { if (exam) render(); } });
  }
  /* ---------- probe-App in einer Prüfung ----------
     Die App steckt in der Schülerfassung (doc.papps, von probe eingesetzt) bzw. kommt vom Host (opts.examApps: Editor, Vorschau).
     Sie läuft im Prüfungsmodus (keine Rückmeldung richtig/falsch); „task“ bringt nur die Vorlage – die Prüfung (Lösung) bleibt bei der Lehrkraft. */
  const pappOf = b => { if (doc.papps?.[b.app]) return doc.papps[b.app]; const L = opts.examApps || host.examApps || [], v = String(b.app || '').trim(); return L.find(x => x.name === v) || L.find(x => x.id === v) || L.find(x => (x.name || '').toLowerCase() === v.toLowerCase()) || null; };
  const PAPPX = { left: true, off: false }; // Aufgabenstellung neben der App: Seite und ein-/ausgeblendet (nur für diese Sitzung)
  async function openPappExam(id) {
    const r = findBlock(id); if (!r) return; const b = r.b, P = pappOf(b); if (!P?.html) { toast('Die App zu dieser Aufgabe fehlt.'); return; }
    let M; try { M = await import(modUrl('pfpapp.js')); } catch (e) { toast('Die App lässt sich nicht laden.'); return; }
    const exam = EXAM(), done = EXAM_DONE(), teacher = !doc.exam?.student; // Vorschau im Editor: die Lehrkraft darf die Prüfung testen
    const solOk = teacher && !PLAYER && !!(b.pruefung || b.appsol), sol = solOk && solvedView; // Lösungsansicht: die App zeigt gleich die Musterlösung (nie auf Schülergeräten)
    const own = prog.ans?.[id];
    const w = document.createElement('div'); w.className = 'pf-pappx'; for (const k of lp.style) if (k.startsWith('--')) w.style.setProperty(k, lp.style.getPropertyValue(k)); // Farben und Schrift wie die Prüfung (auch dunkle Gestaltungen)
    w.innerHTML = `<div class="pf-pappx-bar"><button class="lp-btn" data-x>‹ Zurück zur Prüfung</button><span class="pf-clock" data-pf-clock hidden></span><b>${esc(P.icon || '🧩')} ${esc(plain(b.title) || P.name || 'App')}</b>${teacher && b.pruefung && !sol ? '<button class="lp-btn alt" data-chk>Prüfung testen</button>' : ''}${solOk && !sol ? '<button class="lp-btn alt" data-sol>✓ Lösung zeigen</button>' : ''}${sol ? '<span class="pf-pappx-sol">✓ Musterlösung</span>' : ''}<span class="pf-pappx-st"></span><button class="lp-btn alt" data-tside title="Aufgabe und App tauschen" aria-label="Aufgabe und App tauschen">⇄</button><button class="lp-btn alt" data-tfold aria-pressed="true">Aufgabe ausblenden</button></div>`
      + `<div class="pf-pappx-main"><div class="pf-pappx-app"></div><aside class="pf-pappx-task" aria-label="Aufgabenstellung"><div class="pf-pappx-tin"><div class="pf-pappx-th"><b>${esc(plain(b.title) || 'Aufgabe')}</b>${doc.pointsOn ? `<span>${fmtPts(ptsOf(b))} P.</span>` : ''}</div>${b.imgSize === 'app' ? '' : imgHtml(b.img, '', b.imgSize === 'gross' ? 'gross' : '')}<div class="lp-rich">${safeHtml(b.html, b.type === 'html' || !!doc?.skin) || '<p class="help">Bearbeite die Aufgabe in der App.</p>'}</div></div></aside></div>`;
    // Aufgabenstellung dort, wo sonst der Lernpfad neben der App steht: Standard Aufgabe links, App rechts (für Rechtshänder) (⇄ tauscht, gilt bis zum Neuladen)
    w.classList.toggle('t-left', PAPPX.left); w.classList.toggle('t-off', PAPPX.off);
    const fold = $('[data-tfold]', w), fl = () => { fold.textContent = w.classList.contains('t-off') ? 'Aufgabe einblenden' : 'Aufgabe ausblenden'; fold.setAttribute('aria-pressed', String(!w.classList.contains('t-off'))); }; fl();
    document.body.appendChild(w); document.documentElement.style.overflow = 'hidden';
    const st = $('.pf-pappx-st', w), show = s => { st.textContent = s ? '✎ ' + s : ''; };
    const solT = () => ({ id: b.id, title: plain(b.title), vorlage: b.vorlage || '', pruefung: b.pruefung || '', loesung: b.appsol || '', ...(b.img ? { bild: b.img } : {}) });
    const A = M.mountApp($('.pf-pappx-app', w), { html: P.html, state: sol ? null : own?.state ?? null, readonly: sol || !exam || done, exam: true, ...(b.img ? { bilder: { [b.id]: b.img } } : {}),
      onReady: () => setTimeout(() => sol ? M.showLoesung(A, solT(), m => toast(m, 6000)) : A.task({ id: b.id, title: plain(b.title), vorlage: b.vorlage || '', pruefung: '', ...(b.img ? { bild: b.img } : {}) }), 60),
      onState: (s, sum) => { if (!exam || EXAM_DONE()) return; prog.ans[id] = { state: s, summary: sum || null, at: Date.now() }; show(sum?.text); examChanged(id); },
      onError: m => toast('⚠ App: ' + esc(m), 5000) });
    show(own?.summary?.text);
    const close = async () => { if (exam && !done) { const f = await A.flush(800); if (f && f.state != null) { prog.ans[id] = { state: f.state, summary: f.summary || prog.ans[id]?.summary || null, at: Date.now() }; examChanged(id); } } A.destroy(); w.remove(); document.documentElement.style.overflow = ''; render(); };
    w.addEventListener('click', async e => {
      if (e.target.closest('[data-x]')) close();
      if (e.target.closest('[data-sol]')) { M.showLoesung(A, solT(), m => toast(m, 6000)); e.target.closest('[data-sol]').replaceWith(Object.assign(document.createElement('span'), { className: 'pf-pappx-sol', textContent: '✓ Musterlösung' })); }
      if (e.target.closest('[data-tside]')) { PAPPX.left = !PAPPX.left; w.classList.toggle('t-left', PAPPX.left); }
      if (e.target.closest('[data-tfold]')) { PAPPX.off = !PAPPX.off; w.classList.toggle('t-off', PAPPX.off); fl(); }
      if (e.target.closest('[data-chk]')) { const c = await A.check({ id: b.id, vorlage: b.vorlage || '', pruefung: b.pruefung || '' }); toast(!c ? 'Die App antwortet nicht auf die Prüfung.' : `${c.ok ? '✓ erfüllt' : '✗ nicht erfüllt'} · ${Math.round(c.score * 100)} %${c.note ? ' – ' + esc(c.note) : ''}`, 5000); }
    });
  }
  /** Stand der Aufgabe davor erneut übernehmen (wenn sie nach dem Kopieren noch geändert wurde) */
  function appTakeBase(id) {
    const r = findBlock(id); if (!r || !EXAM() || EXAM_DONE()) return;
    const base = appBase({ ...r.b, files: [] }); if (!base.from) return;
    if (!confirm(`Deinen Code in dieser Aufgabe durch den aktuellen Code aus „${plain(base.from.title) || 'der Aufgabe davor'}“ ersetzen? Was du hier geändert hast, geht verloren.`)) return;
    prog.ans[id] = { files: clone(base.files), sig: '', at: Date.now(), ed: true, base: { from: base.from.id, sig: codeKey(base.files) } };
    examChanged(id); render(); toast('Code übernommen – führe ihn in JPad noch einmal aus.');
  }
  /** Antworten einer Aufgabe als Textzeilen – für Protokoll und Vorschau */
  function answerLines(b) {
    const a = prog.ans?.[b.id], none = '– keine Antwort –';
    if (b.type === 'widget') {
      const fill = (html, ph, got) => { let i = 0; return plain(String(html || '').replace(/<br\s*\/?>/gi, ' ').replace(/\[\[(.+?)\]\]/g, () => { const v = got?.[ph + i++]; return ` [${v != null && String(v).trim() ? esc(v) : '___'}] `; })).replace(/\s+/g, ' ').replace(/\s+([.,;:!?])/g, '$1').trim(); };
      const L = [], rows = a?.rows || [];
      if (/\[\[/.test(b.hyp || '')) L.push('Hypothese: ' + fill(b.hyp, 'h', a?.h));
      L.push(rows.length ? 'Messungen:' : 'Messungen: ' + none);
      rows.forEach((r, k) => L.push(`  ${k + 1}) ${r.s.map((oi, i) => `${b.vars[i]?.sym} = ${xFmt(b.vars[i]?.opts[oi]?.v)} ${b.vars[i]?.unit || ''}`.trim()).join(', ')} → ${b.res?.sym} = ${xFmt(r.y)} ${b.res?.unit || ''}`.trimEnd()));
      if (/\[\[/.test(b.evalHtml || '')) L.push('Auswertung: ' + fill(b.evalHtml, 'e', a?.e));
      return L;
    }
    if (b.type === 'apptask') return a?.state != null ? [`In der App bearbeitet: ${a.summary?.text || '(ohne Zusammenfassung)'}`] : [none];
    if (b.type === 'app') { if (!a?.files?.length) return [none]; const L = []; a.files.forEach(f => { L.push(`Datei ${f.name}:`, ...String(f.text).replace(/\s+$/, '').split('\n').map(l => '  ' + l)); }); L.push(a.run ? `Letzter Programmlauf${a.run.error ? ' (mit Fehler abgebrochen)' : ''}: ${String(a.run.output || '').trim().replace(/\s*\n\s*/g, ' | ').slice(0, 300) || '(keine Ausgabe)'}` : 'Programm nie ausgeführt.'); return L; }
    if (b.type === 'quiz') return b.qs.flatMap((q, qi) => { const o = q.opts.find(x => x.k != null && x.k === a?.[qi]); return [`${b.qs.length > 1 ? qi + 1 + '. ' : ''}${plain(q.q)}`, `Antwort: ${o ? plain(o.t) : none}`]; });
    if (b.type === 'gap') { let i = 0; const t = plain(String(b.html || '').replace(/\[\[(.+?)\]\]/g, () => { const v = a?.[i++]; return ` [${v != null && String(v).trim() ? esc(v) : '___'}] `; })).replace(/\s+/g, ' ').replace(/\s+([.,;:!?])/g, '$1').trim(); return [t, ...(gapCount(b) && !answered(b) ? ['(nicht alle Lücken ausgefüllt)'] : [])]; }
    if (b.type === 'match') { const { L, R } = matchSides(b); return R.map(r => { const g = L.find(x => x.k === a?.[r.k]); return `${plain(r.t)}: ${g ? plain(g.t) : none}`; }); }
    if (b.type === 'mark') { const P = markParse(b.html), sel = Object.keys(a || {}).filter(k => a[k]).map(Number).sort((x, y) => x - y); return [sel.length ? 'Markiert: ' + sel.map(k => P.words[k]).join(', ') : none]; }
    if (b.type === 'sort') { const { I, G } = sortSides(b); return G.map((g, gi) => `${plain(g)}: ${I.filter(x => a?.[x.k] === gi).map(x => plain(x.t)).join(', ') || '–'}`); }
    if (b.type === 'order') { const byK = Object.fromEntries(orderPool(b).map(x => [x.k, x])), s = Array.isArray(a) ? a : []; return s.length ? (b.words ? [s.map(k => plain(byK[k]?.t)).join(' ').replace(/^./, c => c.toUpperCase())] : s.map((k, i) => `${i + 1}. ${plain(byK[k]?.t)}`)) : [none]; }
    return typeof a === 'string' && a.trim() ? a.split(/\n/) : [none];
  }
  /** Prüfcode über Name und Antworten: zeigt, ob ein Protokoll nachträglich verändert wurde */
  async function examCode(name) {
    const txt = JSON.stringify([doc.id, (name || '').trim().toLowerCase(), host.examToken?.() || '', prog.ans || {}]);
    try {
      const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)));
      const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c = ''; for (let i = 0; i < 9; i++) c += A[h[i] % 32];
      return c.slice(0, 3) + '-' + c.slice(3, 6) + '-' + c.slice(6);
    } catch (e) { return certCode([txt]); } // ohne sichere Verbindung (z. B. Datei) gibt es kein crypto.subtle
  }
  async function examPdf(name, code) {
    const pdf = new Pdf(), W = 595, M = 50, BOT = 842 - 64, P = (PALETTES[doc.design.pal] || PALETTES[0]).l;
    let y = 64;
    const need = h => { if (y + h > BOT) { pdf.addPage(); y = 64; } };
    pdf.text((plain(doc.kicker) || 'Digitale Prüfung').toUpperCase(), M, y, 9, { col: '#888888', spacing: 1.2 }); y += 26;
    for (const l of wrapText(plain(doc.title) || 'Prüfung', 20, true, W - 2 * M)) { pdf.text(l, M, y, 20, { bold: true, col: P.a1 }); y += 24; }
    pdf.text('Prüfungsprotokoll', M, y + 4, 13, { bold: true }); y += 28;
    const now = new Date();
    [['Name', name], ['Erstellt', `${now.toLocaleDateString('de-DE')}, ${now.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} Uhr`], ['Stand', examCount()], ['Prüfcode', code]]
      .forEach(([k, v]) => { pdf.text(k, M, y, 10, { col: '#666666' }); pdf.text(fitText(v, 10, true, W - 2 * M - 80), M + 80, y, 10, { bold: true }); y += 15; });
    y += 4; pdf.line(M, y, W - M, y, '#cccccc', 1); y += 24;
    let n = 0;
    for (const s of SV()) {
      const tasks = s.blocks.filter(isCheck); if (!tasks.length) continue;
      if (plain(s.title).trim()) { need(48); pdf.text(fitText(plain(s.title), 13, true, W - 2 * M), M, y, 13, { bold: true, col: P.a1 }); y += 20; }
      for (const b of tasks) {
        n++; need(34);
        pdf.text(fitText(`Aufgabe ${n}: ${examTitle(b)}`, 11, true, W - 2 * M - 60), M, y, 11, { bold: true });
        pdf.text(`${fmtPts(ptsOf(b))} P.`, W - M, y, 10, { col: '#666666', align: 'right' }); y += 16;
        for (const para of answerLines(b)) for (const l of wrapText(para || ' ', 10, false, W - 2 * M - 14)) { need(14); pdf.text(l, M + 14, y, 10, { col: /^– keine Antwort –$|^\(nicht alle/.test(l) ? '#999999' : '#222222' }); y += 14; }
        y += 10;
      }
    }
    const N = pdf.pages.length;
    for (let i = 0; i < N; i++) { pdf.page(i); pdf.text(fitText(`${plain(doc.title)} · ${name} · Prüfcode ${code}`, 8, false, W - 2 * M - 80), M, 842 - 36, 8, { col: '#999999' }); pdf.text(`Seite ${i + 1} von ${N}`, W - M, 842 - 36, 8, { col: '#999999', align: 'right' }); }
    return new Blob([pdf.bytes()], { type: 'application/pdf' });
  }
  function examProtocol() {
    const { el, bd } = dialog(); bd.onclick = () => closeDlg(false); dlg = { el, bd, apply: () => { } };
    const NK = `${opts.storage || 'pathfinder'}.examname`, fixed = host.studentName?.() || '';
    let name = fixed || (PLAYER ? (LS.get(NK) || '') : 'Max Muster');
    el.classList.add('cert-dlg');
    const draw = () => { $('#exProt', el).innerHTML = SV().map(s => { const t = s.blocks.filter(isCheck); return t.length ? `<h4>${esc(plain(s.title))}</h4>` + t.map(b => `<div class="ex-a"><b>${esc(examTitle(b))}</b> <span class="help">${fmtPts(ptsOf(b))} P.</span>${answerLines(b).map(l => `<div>${esc(l)}</div>`).join('')}</div>`).join('') : ''; }).join(''); };
    el.innerHTML = `<header><b>📄 ${PLAYER ? 'Protokoll deiner Antworten' : 'Protokoll – Muster'}</b><button data-pdf="1">⬇︎ PDF speichern</button><button class="ok" data-x="1">Schließen</button></header>
      <div class="ed-form">${fixed ? `<div>Name: <b>${esc(fixed)}</b></div>` : `<label>Vor- und Nachname<input type="text" id="exName" value="${esc(name)}" placeholder="Vor- und Nachname" autocomplete="name"></label>`}
      <span class="help">Das Protokoll enthält alle ${PLAYER ? 'deine' : ''} Antworten mit Datum, Uhrzeit und Prüfcode. Es entsteht direkt hier auf dem Gerät – auch ohne Internet. ${PLAYER ? 'Speichere es, wenn deine Lehrkraft dich darum bittet, z. B. wenn das Internet ausfällt.' : 'Hier mit deinen Antworten aus der Vorschau.'} Es enthält keine Punkte und keine Lösungen.</span>
      <div class="ex-prot" id="exProt"></div></div>`;
    draw();
    el.addEventListener('input', e => { if (e.target.id === 'exName') { name = e.target.value; if (PLAYER) LS.set(NK, name); } });
    el.addEventListener('click', async e => {
      if (e.target.closest('[data-x]')) closeDlg(false);
      if (e.target.closest('[data-pdf]')) {
        if (!name.trim()) { toast('Bitte zuerst deinen Namen eintragen.'); $('#exName', el)?.focus(); return; }
        const code = await examCode(name), blob = await examPdf(name.trim(), code);
        download(blob, `Pruefungsprotokoll_${name.trim().replace(/[^\wäöüÄÖÜß-]+/g, '_')}.pdf`);
      }
    });
  }
  async function examSubmit() {
    if (host.submit) {
      const open = examTasks().filter(b => !answered(b)).length;
      if (!confirm(open ? `${open} Aufgabe${open > 1 ? 'n sind' : ' ist'} noch nicht vollständig beantwortet. Trotzdem abgeben?` : 'Prüfung jetzt abgeben? Danach kannst du nichts mehr ändern.')) return;
      if (APPM) { await APPM.flushApp(); await APPM.closeApp(true); }
      await host.submit({ answers: clone(prog.ans || {}) });
      return;
    }
    if (!PLAYER) { examTrial(); return; }
    toast('Abgeben geht nur über die Prüfungsplattform. Erstelle stattdessen das Protokoll (PDF).', 4000);
  }
  /** Im Editor: so würde die Plattform die Antworten aus der Vorschau bewerten */
  async function examTrial() {
    let S; try { S = await import(modUrl('pfsplit.js')); } catch (e) { toast('Die Auswertung konnte nicht geladen werden.'); return; }
    const { key, warnings } = S.splitExam(doc), R = S.gradeExam(key, prog.ans || {});
    const { el, bd } = dialog(); bd.onclick = () => closeDlg(false); dlg = { el, bd, apply: () => { } };
    el.classList.add('cert-dlg');
    const row = it => `<tr><td><b>${esc(it.title)}</b>${it.parts.map(p => `<div class="ex-part ${p.ok ? 'ok' : 'no'}">${p.ok ? '✓' : '✗'} ${esc(p.label)} → ${esc(p.given || '–')}${p.ok ? '' : ` <span class="help">richtig: ${esc(p.expected)}</span>`}${p.w != null ? ` <span class="help">${fmtPts(p.got)}/${fmtPts(p.w)} P.</span>` : ''}</div>`).join('')}${it.abzug ? `<div class="help">Abzug für falsche Markierungen: −${fmtPts(it.abzug)} P.</div>` : ''}${it.auto ? '' : `<div class="help">Freitext – bewertest du nach der Abgabe${it.text ? `: „${esc(it.text.slice(0, 120))}${it.text.length > 120 ? '…' : ''}“` : ' (keine Antwort)'}</div>`}</td><td style="text-align:right;white-space:nowrap">${it.pts == null ? '?' : fmtPts(it.pts)} / ${fmtPts(it.max)}</td></tr>`;
    el.innerHTML = `<header><b>Probe-Auswertung</b><button class="ok" data-x="1">Schließen</button></header><div class="ed-form">
      <span class="help">So bewertet die Prüfungsplattform deine Antworten aus der Vorschau. Teilpunkte werden auf halbe Punkte abgerundet. ${R.pending ? 'Freitext zählt hier noch mit 0 Punkten.' : ''}</span>
      <div style="font-weight:700;font-size:18px">${fmtPts(R.total)} von ${fmtPts(R.max)} Punkten (${Math.round(R.pct)} %) · Note ${S.gradeFor(R.pct)}</div><span class="help">Note nach Standard-Notenschlüssel (wie im Abitur: ab 20 % Note 5, ab 40 % Note 4, ab 55 % Note 3, ab 70 % Note 2, ab 85 % Note 1)</span>
      ${warnings.length ? `<div class="ed-hint">${warnings.map(esc).join('<br>')}</div>` : ''}
      <table class="ex-trial">${R.items.map(row).join('')}</table></div>`;
    el.addEventListener('click', e => { if (e.target.closest('[data-x]')) closeDlg(false); });
  }

  /* ---------- Digitale Prüfung: aus einem Lernpfad, Startdialog ---------- */
  /** Lernpfad oder Challenge → Prüfung (Kopie): Aufgaben mit Punkten, ohne Tipps, Sperren, Zertifikat und App-Bausteine */
  function toExam(src) {
    const d = migrate(clone(src)), from = plain(d.title || '').trim();
    d.id = uid(); d.form = 'pruefung'; d.pointsOn = true; d.cert = { ...d.cert, on: false }; d.goals = []; d.rank = ''; d.typeLines = []; delete d.skin; delete d.pass;
    d.title = from ? `Prüfung: ${from}` : '';
    if (opts.ki?.kopf) d.kicker = opts.ki.kopf;
    let tasks = 0, removed = 0, apps = 0; const EA = opts.examApps || host.examApps || [];
    for (const s of d.stations) {
      s.check = false; delete s.skin;
      s.blocks = s.blocks.filter(b => {
        if (b.type === 'lock') return false;
        if (b.type === 'apptask' && EA.length) { // App-Aufgabe → Prüfungsaufgabe der App (nur Apps mit Prüfungsmodus); ohne Ereignis, Tipps und XP
          if (!b.app) { // welche App? eine einzige – sonst die, die das Ereignis kennt bzw. deren Vorlagen-Format zum Anfang der Vorlage passt
            const w = (String(b.vorlage || '').trim().match(/^[\p{L}-]+/u) || [''])[0].toLowerCase();
            const C = EA.length === 1 ? EA : b.event && EA.filter(x => (x.events || []).includes(b.event)).length === 1 ? EA.filter(x => (x.events || []).includes(b.event))
              : w ? EA.filter(x => String(x.vorlagen || '').toLowerCase().includes(w)) : [];
            if (C.length === 1) b.app = C[0].id; }
          ['event', 'count', 'xp', 'tips', 'solution', 'tipsHide', 'solHide'].forEach(k => delete b[k]); if (b.pts == null) b.pts = 2; tasks++; apps++; return true; }
        if (!CORE[b.type] || (b.type === 'widget' && b.kind !== 'experiment')) { removed++; return false; } return true; });
      for (const b of s.blocks) {
        if (b.type === 'task') { delete b.tips; delete b.tipsHide; delete b.solHide; }
        if (CORE_CHECK.has(b.type)) { tasks++; if (b.pts == null) b.pts = b.type === 'quiz' ? (b.qs || []).length || 1 : b.type === 'gap' ? Math.max(1, gapCount(b)) : b.type === 'match' ? Math.max(1, (b.pairs || []).length) : b.type === 'mark' ? Math.max(1, markParse(b.html).targets.size) : b.type === 'sort' ? Math.max(1, sortSides(b).I.length) : b.type === 'order' ? Math.max(1, Math.ceil((b.items || []).length / 2)) : b.type === 'essay' ? 4 : b.answer ? 1 : 2; }
        else if (b.type === 'widget' && b.kind === 'experiment') { tasks++; if (b.pts == null) b.pts = 2 + xGapsN(b.evalHtml); }
      }
      if (!s.blocks.length) s.blocks.push({ id: uid(), type: 'text', html: '' });
    }
    return { d, from, tasks, removed, apps, appOpen: apps && EA.length > 1 };
  }
  const examTakenMsg = r => `Aus „${esc(r.from || 'Lernpfad')}“ übernommen: ${r.tasks} Aufgabe${r.tasks === 1 ? '' : 'n'}${r.apps ? ` (davon ${r.apps} App-Aufgabe${r.apps === 1 ? '' : 'n'}${r.appOpen ? ' – wähle bei jeder die App' : ''})` : ''}${r.removed ? `, ${r.removed} App-Baustein${r.removed === 1 ? '' : 'e'} weggelassen` : ''}. Lösche Erklärungen, die nicht in die Prüfung gehören, und prüfe die Punkte.`;
  /** Neue Prüfung: aus einem Lernpfad, mit KI oder leer beginnen. Eingebettet nur für Befragungen (probe-Umfragen): gleicher Dialog für Befragungen */
  function examStart(view = 'start') {
    const SV = FORMS_OK.length === 1 && FORMS_OK[0] === 'befragung', LPM = !SV && !formOk('pruefung'); // LPM: nur Lernpfade/Challenges (probe, Modul Unterricht)
    const CH = LPM && opts.newArt === 'challenge'; // probe: „＋ Neuer Unterricht → Einfache Challenge“
    const F = SV ? 'befragung' : CH ? 'challenge' : LPM ? 'lernpfad' : 'pruefung', W = SV ? 'Befragung' : CH ? 'Challenge' : LPM ? 'Lernpfad' : 'Prüfung';
    const fitForm = d => { if (LPM && !formOk(d.form)) { d.form = 'lernpfad'; delete d.exam; } return d; };
    const svN = d => (d.stations || []).flatMap(s => s.blocks || []).filter(b => def(b)?.survey).length;
    const asSurvey = d => { if (SV && d.form !== 'befragung') { d.form = 'befragung'; d.pointsOn = false; if (d.cert) d.cert.on = false; d.design = { ...(d.design || {}), theme: 'lumi' }; } return d; };
    if (pending) commit();
    closeDlg(false);
    const { el, bd } = dialog('ex-start'); bd.onclick = () => closeDlg(false); dlg = { el, bd, apply: () => { } };
    const SRC = opts.lernpfadStorage || P; // eingebettet in probe: die Lernpfade aus pathfinder (gleiche Adresse)
    const list = () => { try { return (JSON.parse(LS.get(SRC + '.docs')) || []).filter(d => d.form !== 'pruefung').sort((a, b) => b.t - a.t); } catch (e) { return []; } };
    const load = id => { try { return JSON.parse(LS.get(SRC + '.doc.' + id)); } catch (e) { return null; } };
    let sel = null;
    const draw = () => {
      if (view === 'start' && SV) { el.innerHTML = `<header><b>📋 Neue Befragung</b><button data-x="1">Abbrechen</button></header><div class="ed-form"><span class="help">Womit möchtest du beginnen? Danach kannst du alles bearbeiten und Fragen ergänzen.</span>
        <div class="ex-choices">
          ${(opts.vorlagen || []).length ? `<button data-v="vor"><span class="ic">📋</span><span class="tx"><b>Aus einer Vorlage</b><span>${esc(opts.vorlagenText || 'Eine fertige Befragung übernehmen und anpassen.')}</span></span></button>` : ''}
          <button data-v="ki"><span class="ic">${KI_ICON}</span><span class="tx"><b>Mit KI erstellen</b><span>Zielgruppe, Anlass und Thema angeben – die KI schreibt den ganzen Fragebogen.</span></span></button>
          <button data-v="new"><span class="ic">＋</span><span class="tx"><b>Leere Befragung</b><span>Fragen selbst zusammenstellen: Skalen, Auswahl, Raster, offene Fragen.</span></span></button>
          <button data-v="load"><span class="ic">⤒</span><span class="tx"><b>Fertige Befragung laden</b><span>Eine Befragung im pathfinder-Textformat einfügen oder als Datei öffnen – z. B. von einer anderen KI erstellt. <span class="ex-plink" data-v="prompt" role="link" tabindex="0">Prompt für externe KI anzeigen ›</span></span></span></button>
        </div></div>`; return; }
      if (view === 'vor') { el.innerHTML = `<header><button data-v="start">‹ Zurück</button><b>Aus einer Vorlage</b><button data-x="1">Abbrechen</button></header><div class="ed-form">
        <div class="ex-lplist">${opts.vorlagen.map((v, i) => `<div class="ex-lp"><button data-vor="${i}"><b>📋 ${esc(v.title)}</b><span>${esc(v.sub || '')}</span></button></div>`).join('')}</div></div>`; return; }
      if (view === 'start' && LPM) { el.innerHTML = `<header><b>${CH ? '⚡ Neue Challenge' : '📘 Neuer Lernpfad'}</b><button data-x="1">Abbrechen</button></header><div class="ed-form"><span class="help">Womit möchtest du beginnen? Danach kannst du alles bearbeiten und Stationen ergänzen.</span>
        <div class="ex-choices">
          <button data-v="ki"><span class="ic">${KI_ICON}</span><span class="tx"><b>Mit KI erstellen</b><span>Jahrgangsstufe, Fach und Lernbereich wählen – die KI schreibt ${CH ? 'die ganze Challenge' : 'den ganzen Lernpfad'}.</span></span></button>
          <button data-v="new"><span class="ic">＋</span><span class="tx"><b>${CH ? 'Leere Challenge' : 'Leerer Lernpfad'}</b><span>${CH ? 'Stufen und Aufgaben' : 'Stationen und Bausteine'} selbst zusammenstellen.</span></span></button>
          <button data-v="load"><span class="ic">⤒</span><span class="tx"><b>${CH ? 'Fertige Challenge laden' : 'Fertigen Lernpfad laden'}</b><span>Einen kompatiblen Lernpfad oder einen von einer anderen KI erstellten Lernpfad laden – pathfinder-Datei, Text, HTML oder PDF. <span class="ex-plink" data-v="prompt" role="link" tabindex="0">Prompt für externe KI anzeigen ›</span></span></span></button>
        </div></div>`; return; }
      if (view === 'start') { el.innerHTML = `<header><b>📝 Neue Prüfung</b><button data-x="1">Abbrechen</button></header><div class="ed-form"><span class="help">Womit möchtest du beginnen? Danach kannst du alles bearbeiten, Aufgaben ergänzen und Punkte anpassen.</span>
        <div class="ex-choices">
          ${opts.examFromLernpfad === false ? '' : `<button data-v="lp"><span class="ic">📘</span><span class="tx"><b>Aus einem Lernpfad</b><span>Aufgaben eines Lernpfads übernehmen, mit dem deine Klasse gelernt hat – oder die KI neue Prüfungsaufgaben zu seinem Inhalt schreiben lassen.</span></span></button>`}
          <button data-v="ki"><span class="ic">${KI_ICON}</span><span class="tx"><b>Mit KI erstellen</b><span>Jahrgangsstufe, Fach und Lernbereich wählen – die KI schreibt die ganze Prüfung.</span></span></button>
          <button data-v="new"><span class="ic">＋</span><span class="tx"><b>Leere Prüfung</b><span>Aufgaben selbst zusammenstellen.</span></span></button>
          <button data-v="load"><span class="ic">⤒</span><span class="tx"><b>Fertige Prüfung laden</b><span>Eine Prüfung im pathfinder-Textformat einfügen oder als Datei öffnen – z. B. von einer anderen KI erstellt. <span class="ex-plink" data-v="prompt" role="link" tabindex="0">Prompt für externe KI anzeigen ›</span></span></span></button>
        </div></div>`; return; }
      if (view === 'prompt') {
        el.innerHTML = `<header><button data-v="start">‹ Zurück</button><b>Prompt für externe KI</b><button data-x="1">Abbrechen</button></header><div class="ed-form">
          <span class="help">Mit diesem Prompt erstellt jede KI (ByLKI, ChatGPT, Gemini, Copilot, Mistral, Claude …) ${LPM ? 'einen Lernpfad' : 'eine ' + W}, die ${esc(appName)} ohne Nacharbeit einlesen kann. ${SV ? 'Die KI fragt zuerst nach Zielgruppe, Anlass und Thema.' : 'Die KI fragt zuerst nach Fach, Jahrgangsstufe, Thema, Zeit und Aufgabenarten.'}</span>
          <ol class="ex-steps"><li><b>Prompt kopieren</b> und in den KI-Chat einfügen.</li><li>Die <b>Rückfragen der KI</b> beantworten${SV ? '' : ' – gern mit Arbeitsblättern als Datei'}.</li><li>Den <b>Textblock</b> der Antwort kopieren (oder die Datei ${F}.txt laden).</li><li>Hier unter <b>${LPM ? 'Fertigen Lernpfad' : 'Fertige ' + W} laden</b> einfügen.</li></ol>
          <div class="ki-btns">${kiB('Prompt kopieren', 'data-pcopy="1"')}<button class="lp-btn alt" data-v="load">Weiter: ${W} laden ›</button></div>
          <pre class="ki-fmt" id="exPrompt">lädt …</pre></div>`;
        loadText().then(T => { const p = $('#exPrompt', el); if (p) p.textContent = promptText(T); });
        return;
      }
      if (view === 'load') {
        el.innerHTML = `<header><button data-v="start">‹ Zurück</button><b>${LPM ? 'Fertigen Lernpfad' : 'Fertige ' + W} laden</b><button data-x="1">Abbrechen</button></header><div class="ed-form">
          <span class="help">Füge den Text ${LPM ? 'des Lernpfads' : 'der ' + W} ein (beginnt mit „# Titel“) oder wähle eine Datei.${LPM ? ' Ist es kein pathfinder-Lernpfad (z. B. eine HTML-Seite einer anderen Plattform oder ein PDF), hilft dir der Import mit KI weiter.' : ''} Noch ${LPM ? 'kein Lernpfad' : 'keine ' + W}? <span class="ex-plink" data-v="prompt" role="link" tabindex="0">Prompt für externe KI anzeigen ›</span></span>
          <textarea id="exIn" rows="10" spellcheck="false" placeholder="# Titel ${LPM ? 'des Lernpfads' : 'der ' + W}&#10;Art: ${W}&#10;&#10;## Station: ${SV ? 'Teil 1' : 'Teil A'} | …">${esc(pasted)}</textarea>
          <div class="ki-btns"><label class="lp-btn alt" style="cursor:pointer">📎 Datei wählen<input type="file" id="exFiles" multiple accept="${SV ? '.txt,.md,.json' : '.txt,.md,.json,.html,.htm,.zip,.svg,.png,.gif,.jpg,.jpeg,.webp' + (LPM ? ',.pdf,.docx,.pptx,.odt' : '')}" hidden></label><span class="help" style="align-self:center">${SV ? 'befragung.txt einer KI oder eine gesicherte Befragung (.json)' : 'pruefung.txt einer KI (gern mit Bildern), eine gesicherte Prüfung (.probe.json) oder ein pathfinder-Export (.html, .zip)'}</span></div>
          <div id="exRes" class="ki-res"></div>
          <div class="ki-btns"><button class="lp-btn" id="exOpen" disabled>＋ Als ${LPM ? 'neuen' : 'neue'} ${W} öffnen</button></div></div>`;
        exCheck(); return;
      }
      const L = list();
      el.innerHTML = `<header><button data-v="start">‹ Zurück</button><b>Aus einem Lernpfad</b><button data-x="1">Abbrechen</button></header><div class="ed-form">
        <span class="help">Wähle den Lernpfad, mit dem deine Klasse gelernt hat. Er selbst bleibt unverändert.</span>
        <div class="ex-lplist">${L.length ? L.map(d => `<div class="ex-lp${sel === d.id ? ' on' : ''}"><button data-pick="${esc(d.id)}"><b>${d.form === 'challenge' ? '⚡' : '📘'} ${esc(d.title)}</b><span>zuletzt ${new Date(d.t).toLocaleDateString('de-DE')}</span></button>${sel === d.id ? `<div class="ex-lpact"><button class="lp-btn" data-take="${esc(d.id)}">Aufgaben übernehmen</button><button class="lp-btn alt" data-kib="${esc(d.id)}">${KI_ICON} Neue Aufgaben mit KI</button></div><span class="help"><b>Übernehmen:</b> Quiz, Lückentexte, Zuordnungen und Aufgaben werden Prüfungsaufgaben mit Punkten; Tipps, Sperren und Zertifikat fallen weg. <b>Neue Aufgaben mit KI:</b> Die KI schreibt eine neue Prüfung zu genau diesen Inhalten.</span>` : ''}</div>`).join('') : '<span class="help">In diesem Browser sind keine Lernpfade gespeichert.</span>'}</div>
        <button class="lp-btn alt" data-file="1">⤒ Lernpfad-Datei wählen</button><span class="help">Eine aus pathfinder exportierte HTML-Datei oder ein SCORM-Paket (.zip). Ihre Aufgaben werden übernommen.</span></div>`;
    };
    // „Fertige Prüfung laden“: eingefügter Text oder Datei im pathfinder-Textformat
    let pasted = '', files = {}, parsed = null;
    const promptText = T => T.promptFor({ art: F, ask: true }, textEnv());
    const exCheck = async () => {
      const res = $('#exRes', el), ob = $('#exOpen', el); if (!res) return;
      if (!pasted.trim()) { parsed = null; ob.disabled = true; res.innerHTML = Object.keys(files).length ? `<div class="good">✓ ${Object.keys(files).length} Bild${Object.keys(files).length === 1 ? '' : 'er'} geladen – jetzt den Text der Prüfung einfügen.</div>` : ''; return; }
      const T = await loadText(); parsed = T.parseText(pasted, { ...textEnv(), attachments: {}, files });
      const { errors, warnings, stats } = parsed;
      res.innerHTML = errors.length
        ? `<div class="bad">✗ ${errors.length} Fehler – bitte korrigieren oder die KI bitten, genau diese Stellen zu korrigieren:</div><ul>${errors.map(x => `<li>Zeile ${x.n}: ${esc(x.m)}</li>`).join('')}</ul>${LPM && !/^##\s*Station:/mi.test(pasted) ? '<div class="ki-btns"><button class="lp-btn" data-toimp="1">⤒ Kein pathfinder-Text? Mit KI umbauen lassen ›</button></div>' : ''}`
        : SV ? `<div class="good">✓ Erkannt: „${esc(plain(parsed.doc.title))}“ · ${stats.stations} Teil${stats.stations === 1 ? '' : 'e'} · ${svN(parsed.doc)} Frage${svN(parsed.doc) === 1 ? '' : 'n'}</div>`
        : `<div class="good">✓ Erkannt: „${esc(plain(parsed.doc.title))}“ · ${stats.stations} Station${stats.stations === 1 ? '' : 'en'} · ${stats.tasks} Aufgabe${stats.tasks === 1 ? '' : 'n'}${!LPM && parsed.doc.form !== 'pruefung' ? ' · wird zur Prüfung umgewandelt' : ''}</div>`
          + (warnings.length ? `<div class="warn">Hinweise:</div><ul>${warnings.map(x => `<li>Zeile ${x.n}: ${esc(x.m)}</li>`).join('')}</ul>` : '');
      ob.disabled = !!errors.length;
    };
    draw();
    el.addEventListener('input', e => { if (e.target.id === 'exIn') { pasted = e.target.value; exCheck(); } });
    el.addEventListener('change', async e => {
      if (e.target.id !== 'exFiles' || !e.target.files.length) return;
      const fs = [...e.target.files]; e.target.value = '';
      const js = fs.find(f => /\.json$/i.test(f.name)); // gesicherte Prüfung: als neue Prüfung (eigene ID, nicht abgegeben) öffnen
      if (js) {
        let d; try { d = JSON.parse(await js.text()); if (!Array.isArray(d?.stations)) throw new Error('keine Prüfungsdatei'); } catch (er) { toast('Datei ließ sich nicht öffnen: ' + esc(er.message), 4000); return; }
        d.id = uid(); delete d.exam; if (opts.ki?.kopf) d.kicker = esc(opts.ki.kopf); asSurvey(d);
        closeDlg(false); fitForm(d); if (!LPM && d.form !== F) convertNext = true; openDoc(d); toast(`„${esc(plain(d.title || 'ohne Titel'))}“ geladen – passe Titel, Aufgaben und Punkte für die neue Prüfung an.`, 5000); return;
      }
      // Lernpfad: kein pathfinder-Format (fremde HTML-Seite, PDF, Word, Text ohne Stationen) → Import mit KI
      const foreign = LPM && (await Promise.all(fs.map(async f => /\.(pdf|docx|pptx|odt)$/i.test(f.name) || (/\.html?$/i.test(f.name) && !/id="pf-doc/.test(await f.text())) || (/\.(txt|md)$/i.test(f.name) && !/^##\s*Station:/mi.test(await f.text()))))).indexOf(true);
      if (foreign >= 0) { closeDlg(false); openKIImport({ file: fs[foreign], art: F }); toast('Das ist kein pathfinder-Lernpfad – eine KI kann ihn umbauen.', 4000); return; }
      const whole = !SV && fs.find(f => /\.(html?|zip)$/i.test(f.name)); // pathfinder-Export: direkt öffnen
      if (whole) { closeDlg(false); convertNext = !LPM; try { await openFile(whole); } finally { convertNext = false; } return; }
      const T = await loadText(), r = await T.readFiles(fs); Object.assign(files, r.att);
      if (r.text) { pasted = r.text; $('#exIn', el).value = r.text; }
      await exCheck(); if (r.notes.some(n => !n.startsWith('✓'))) $('#exRes', el).insertAdjacentHTML('beforeend', `<ul>${r.notes.filter(n => !n.startsWith('✓')).map(n => `<li>${esc(n)}</li>`).join('')}</ul>`);
    });
    el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains('ex-plink')) { e.preventDefault(); e.stopPropagation(); view = 'prompt'; draw(); } });
    el.addEventListener('click', async e => {
      const t = e.target.closest('.ex-plink, button'); if (!t) return;
      if (t.dataset.x) { closeDlg(false); return; }
      if (t.dataset.vor) { const v = opts.vorlagen[+t.dataset.vor]; if (!v) return; let src = v.doc; if (!src && v.text) { const T = await loadText(), r = T.parseText(v.text, { ...textEnv(), attachments: {}, files: {} }); if (r.errors.length) { toast('Vorlage fehlerhaft: ' + esc(r.errors[0].m)); return; } src = r.doc; } const d = asSurvey(migrate(JSON.parse(JSON.stringify(src)))); d.id = uid(); if (opts.ki?.kopf && !plain(d.kicker || '').trim()) d.kicker = esc(opts.ki.kopf); closeDlg(false); openDoc(d); toast(`„${esc(plain(d.title))}“ übernommen – passe die Fragen an.`); return; }
      if (t.dataset.v === 'start' || t.dataset.v === 'lp' || t.dataset.v === 'load' || t.dataset.v === 'prompt' || t.dataset.v === 'vor') { view = t.dataset.v; sel = null; draw(); return; }
      if (t.dataset.pcopy) { const T = await loadText(); await kiDo(t, promptText(T), { hint: 'Die KI stellt zuerst Rückfragen – beantworte sie. Den fertigen Textblock fügst du danach unter „Weiter: … laden“ ein.' }); return; }
      if (t.id === 'exOpen' && parsed && !parsed.errors.length) { const d = asSurvey(parsed.doc); if (!plain(d.kicker || '').trim() && opts.ki?.kopf) d.kicker = esc(opts.ki.kopf); closeDlg(false); fitForm(d); if (!LPM && d.form !== F) convertNext = true; openDoc(d); toast(SV ? `„${esc(plain(d.title))}“ geladen – prüfe die Fragen im Editor.` : LPM ? `„${esc(plain(d.title))}“ geladen – prüfe ihn im Editor.` : `„${esc(plain(d.title))}“ geladen – prüfe Aufgaben und Punkte im Editor.`); return; }
      if (t.dataset.v === 'new') { closeDlg(false); const d = emptyDoc(F); if (opts.ki?.kopf) d.kicker = opts.ki.kopf; openDoc(d); toast(SV ? 'Leere Befragung angelegt – Titel antippen, Fragen über ＋ einfügen' : LPM ? 'Leerer Lernpfad angelegt – Titel antippen, Bausteine über ＋ einfügen' : 'Leere Prüfung angelegt – Titel antippen, Aufgaben über ＋ einfügen'); return; }
      if (t.dataset.v === 'ki') { closeDlg(false); openKI({ art: F }); return; }
      if (t.dataset.toimp) { closeDlg(false); openKIImport({ file: new File([pasted], 'eingefuegter-text.txt', { type: 'text/plain' }), art: F }); return; }
      if (t.dataset.pick) { sel = sel === t.dataset.pick ? null : t.dataset.pick; draw(); return; }
      if (t.dataset.take) { const d = load(t.dataset.take); if (!d) { toast('Lernpfad nicht gefunden'); return; } closeDlg(false); convertNext = true; openDoc(d); return; }
      if (t.dataset.kib) { const d = load(t.dataset.kib); if (!d) { toast('Lernpfad nicht gefunden'); return; } const T = await loadText(); closeDlg(false); openKI({ art: 'pruefung', basis: { title: plain(d.title) || 'ohne Titel', text: T.docToText(migrate(d), textEnv(), { refs: true }) } }); return; }
      if (t.dataset.file) {
        closeDlg(false); const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.html,.htm,text/html,.zip,application/zip';
        inp.onchange = async () => { const f = inp.files[0]; if (!f) return; convertNext = true; try { await openFile(f); } finally { convertNext = false; } }; inp.click();
      }
    });
  }

  /* ---------- Knöpfe in Lernpfaden ---------- */
  /* ---------- Rechenweg: Werkzeug an Rechenaufgaben (nicht in Prüfungen) ---------- */
  var rwOpen = null, rwT = 0; // var: render() läuft schon, bevor diese Zeile erreicht ist
  function rwCount(id) { const n = prog.rw?.[id]?.lines?.length || 0; return n ? ` <span data-rwn>(${n})</span>` : ' <span data-rwn></span>'; }
  /** Einstellungen des Rechenwegs für eine Aufgabe – null, wenn er dort nicht erscheint */
  function rwSetup(b) {
    if (!b || b.type !== 'task' || !b.answer || EXAMF() || NOLEARN() || doc.skin) return null;
    const own = b.rw || {}, all = doc.rw || {}, view = own.view || all.view || '';
    const has = !!(prog.rw?.[b.id]?.lines?.length || prog.rw?.[b.id]?.geg?.length || prog.rw?.[b.id]?.terms?.length); // schon etwas notiert: bleibt erreichbar (auch für die Lehrkraft im Nur-Lesen)
    if (PLAYER && opts.readonly && !has) return null;
    if (view === 'aus' && !has) return null;
    const fachText = [doc.meta?.fach, opts.fach, doc.kicker].filter(Boolean).join(' '), numeric = /^\s*[-+]?\d/.test(String(b.answer).split('|')[0]);
    if (!has && !view && !own.guide && !own.start && !own.term && !own.formeln && !own.geg && !own.ges && !(fachText.trim() ? RW_MINT.test(fachText) : numeric)) return null; // ohne Angabe nur in MINT-Fächern
    const jg = +doc.meta?.jg || +opts.jg || +((String(doc.kicker || '').match(/\b(5|6|7|8|9|1[0-3])\b/) || [])[1] || 0);
    return { view: 'geteilt', // nur noch geteilt (auf schmalen Bildschirmen unten); „fenster“ aus älteren Lernpfaden ebenfalls
      guide: own.guide || all.guide || 'halb', cfg: { geg: own.geg || [], ges: own.ges || [], start: own.start || '', formeln: own.formeln || [], nur: !!own.nur, fach: fachText, jg, groessen: own.groessen || all.groessen || [], angaben: own.angaben || all.angaben || '', umrechnen: own.umrechnen || all.umrechnen || '', term: own.term || '', ziel: own.ziel || '', reihe: own.reihe || '' } };
  }
  /** Aufgaben mit Rechenweg in Reihenfolge: [{ b, st }] */
  /** Aufgaben mit Rechenweg in Reihenfolge: [{ b, st, state }] – das Werkzeug an Rechenaufgaben und App-Aufgaben der probe-App „Rechenweg“
   *  (deren Blätter hält die Plattform: host.rwState(b) liefert das Blatt, null = noch leer, undefined = keine Rechenweg-App) */
  function rwTasks() {
    const out = []; for (const st of SV()) for (const b of st.blocks) {
      if (b.hide || b.type === 'page') continue;
      if (b.type === 'apptask') { let x; try { x = host.rwState?.(b); } catch (e) { } if (x !== undefined) out.push({ b, st, state: x || null }); continue; }
      if (rwSetup(b)) out.push({ b, st, state: prog.rw?.[b.id] || null });
    }
    return out;
  }
  const rwItems = T => T.map(({ b, st, state }) => ({ title: plain(b.title), station: plain(st.title), html: b.html || '', state, solved: !!prog.solved?.[b.id] }));
  function rwHeftHtml() {
    if (NOLEARN()) return ''; const T = rwTasks(), fT = [doc.meta?.fach, opts.fach, doc.kicker].filter(Boolean).join(' '); if (!T.length && !(E() && (!fT.trim() || RW_MINT.test(fT)))) return ''; // im Editor als Hinweis nur in MINT-Fächern (oder ohne Fach)
    const ico = '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/></svg>';
    return `<div class="lp-cert lp-heft"><div class="seal">${ico}</div><div><b>Rechenwege fürs Heft</b><br>${E() ? 'Erscheint am Ende automatisch, sobald es Rechenweg-Aufgaben gibt: alle Aufgaben mit Aufgabenstellung und sauber gesetztem Rechenweg als A4-PDF.' : `Alle Aufgaben mit Aufgabenstellung und deinem Rechenweg als A4-PDF – füge es in dein digitales Heft ein.`}<br><button class="lp-btn" data-act="rwheft">PDF herunterladen</button></div></div>`;
  }
  async function rwHeft() {
    let M; try { M = await loadRW(); } catch (e) { toast('Der Rechenweg konnte nicht geladen werden.'); return; }
    const T = rwTasks(); if (!T.length) { toast('Hier gibt es keine Rechenweg-Aufgaben.'); return; }
    toast('PDF wird erstellt …', 1600);
    try {
      const hand = await fetch(new URL('../fonts/Caveat-Heft.ttf', import.meta.url)).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null); // Aufgabenstellung in Handschrift (blau)
      const u8 = await M.heftPdf({ title: plain(doc.title), sub: plain(doc.kicker), items: rwItems(T), hand });
      download(new Blob([u8], { type: 'application/pdf' }), (plain(doc.title) || 'Rechenwege').replace(/[^\wäöüÄÖÜß -]+/g, '').trim().replace(/\s+/g, '-').slice(0, 60) + '-Rechenwege.pdf');
    } catch (e) { console.error(e); toast('Das PDF konnte nicht erstellt werden.'); }
  }
  function rwClose() { if (rwOpen) { const r = rwOpen; rwOpen = null; try { r.api.close(); } catch (e) { } } }
  async function openRw(id) {
    const r = findBlock(id), cf = r && rwSetup(r.b); if (!cf) return; const b = r.b;
    if (rwOpen) { const same = rwOpen.id === id; rwClose(); if (same) return; } // derselbe Knopf schließt wieder
    let M; try { M = await loadRW(); } catch (e) { toast('Der Rechenweg konnte nicht geladen werden.'); return; }
    if (!prog.rw) prog.rw = {}; if (solvedView && progReal) { progReal.rw = progReal.rw || {}; if (!prog.rw[id] && progReal.rw[id]) prog.rw[id] = progReal.rw[id]; } // Vorschau „gelöst“: Rechenweg bleibt benutzbar, notiert wird im echten Vorschau-Stand
    const mark = () => { const n = $(`.blk[data-id="${id}"] [data-rwn]`, lp), k = prog.rw[id]?.lines?.length || 0; if (n) n.textContent = k ? `(${k})` : ''; };
    const pos = { was: null }; // Seite der App neben dem Lernpfad (Host: appSide()) – Rechenweg liegt dann über dem Lernpfad; geht die App zu, nimmt er ihren Platz ein
    // Ist eine App daneben offen und kann der Host sie wegnehmen (rwTakeSide), tritt der Rechenweg an ihre Stelle – der Lernpfad bleibt stehen
    const sd0 = opts.host?.appSide?.(); let took = false;
    if ((sd0 === 'links' || sd0 === 'rechts') && opts.host?.rwTakeSide) { try { await opts.host.rwTakeSide(); took = true; pos.was = sd0; } catch (e) { } }
    const where = () => { const sd = opts.host?.appSide?.(); if (sd === 'links' || sd === 'rechts') { pos.was = sd; return { cover: true }; } return { side: pos.was || 'rechts' }; };
    const api = M.openRechenweg({ dock: scroller, theme: lp, where, jg: doc.meta?.jg || doc.kiInfo?.jg || 0, view: cf.view, guide: cf.guide, title: plain(b.title), text: plain(b.html), cfg: cf.cfg, state: prog.rw[id] || null, readonly: !!(PLAYER && opts.readonly),
      onChange: s => { prog.rw[id] = s; if (solvedView && progReal) progReal.rw[id] = s; mark(); clearTimeout(rwT); rwT = setTimeout(() => { if (PLAYER) progSave(); else prevSave(); }, 400); },
      onResult: v => { const inp = $(`.blk[data-id="${id}"] [data-ans]`, lp); if (!inp) return; const fr = inp.closest('[data-fracans]');
        if (fr) { const z = fr.querySelector('[data-fz]'), n = fr.querySelector('[data-fd]'); if (z.disabled) return; const s = String(v), i = s.indexOf('/'); z.value = i < 0 ? s : s.slice(0, i); n.value = i < 0 ? '' : s.slice(i + 1); inp.value = s; return; }
        if (!inp.disabled) { inp.value = v; inp.dispatchEvent(new Event('input', { bubbles: true })); } },
      onClose: () => { if (rwOpen && rwOpen.api === api) rwOpen = null; if (took) try { opts.host?.rwGiveBack?.(); } catch (e) { } } });
    rwOpen = { id, api };
  }
  /** Website: in der iPad-App neben dem Lernpfad und nur mit dem Freigegebenen, sonst ein neuer Tab */
  function openWeb(b) {
    const u = webUrl(b.url); if (!u || doc.form === 'pruefung' || doc.form === 'befragung') return;
    const tab = () => { document.documentElement.setAttribute('data-pf-web', String(Date.now())); window.open(u, '_blank', 'noopener,noreferrer'); }; // Marke: dieser Wechsel ist gewollt (probe zählt ihn nicht als „Lernpfad verlassen“)
    if (!window.pfNative?.call) { tab(); return; }
    window.pfNative.call('web.open', { url: u, title: plain(b.title || '') || webHost(u), scope: b.scope === 'website' ? 'website' : 'seite', side: doc.appSide === 'links' ? 'links' : 'rechts', group: String(doc.id || '') }).catch(tab); // ältere App ohne Browserfenster: Safari
  }
  function runAction(id, a) {
    const r = findBlock(id); if (!r) return;
    const b = r.b, t = def(b);
    if (t?.run) { t.run(a, b, ctx); return; }
    if (E() && a !== 'download') { toast('In der <b>Vorschau</b> (⌘P) ausprobieren'); return; }
    if (b.type === 'widget') { expRun(a, b); return; }
    if (a === 'web') { openWeb(b); return; }
    if (a === 'rw') { openRw(id); return; }
    if (a === 'done') { prog.solved[id] = !prog.solved[id]; render(); }
    if (a === 'answer') {
      const inp = $(`.blk[data-id="${id}"] [data-ans]`, lp), v = inp?.value || '';
      const okA = isAnswer(b.answer, v); prog.quiz[id] = { v, ok: okA };
      if (okA) solve(id); else { miss(id); render(); }
    }
    if (a === 'copy') { if (host.copyCode) host.copyCode(b); else { navigator.clipboard?.writeText(b.code || '').then(() => toast('⧉ kopiert'), () => toast('Kopieren nicht möglich')); } }
    if (a === 'markcheck') {
      const P = markParse(b.html), got = prog.quiz[id] || {}, sel = Object.keys(got).filter(k => got[k]).map(Number);
      const wrong = sel.filter(k => !P.targets.has(k)).length, miss = [...P.targets].filter(k => !got[k]).length; prog.quiz[id + ':chk'] = 1;
      if (!wrong && !miss) solve(id); else { miss(id); render(); toast(`Noch nicht ganz: ${[wrong ? `${wrong} falsch markiert` : '', miss ? `${miss} ${miss === 1 ? 'Wort fehlt' : 'Wörter fehlen'} noch` : ''].filter(Boolean).join(', ')}.`); }
    }
    if (a === 'sortcheck') {
      const { I } = sortSides(b), got = prog.quiz[id] || {}; prog.quiz[id + ':chk'] = 1;
      if (I.every(x => got[x.k] === x.g)) solve(id); else { miss(id); render(); toast(I.some(x => got[x.k] == null) ? 'Erst alle Begriffe einsortieren.' : 'Noch nicht alles richtig – rote Begriffe nochmal ansehen.'); }
    }
    if (a === 'ordercheck') {
      const pool = orderPool(b), byK = Object.fromEntries(pool.map(x => [x.k, x])), seq = seqOf(b, false), T = seq.map(k => ordText(byK[k]?.t)).join('\u0001'); prog.quiz[id + ':chk'] = 1;
      if (seq.length === pool.length && [b.items || [], ...(b.alts || [])].some(s => s.map(ordText).join('\u0001') === T)) solve(id);
      else { miss(id); render(); toast(seq.length < pool.length ? 'Erst alle Teile anordnen.' : 'Noch nicht richtig – rote Teile stehen an der falschen Stelle.'); }
    }
    if (a === 'gapcheck') { prog.quiz[id + ':chk'] = 1; const n = [...(b.html || '').matchAll(/\[\[(.+?)\]\]/g)].length, got = prog.quiz[id] || {}; let all = true; for (let i = 0; i < n; i++) if (got[i] == null || !isGapOk(b, i, got[i], got)) all = false; if (all) solve(id); else { miss(id); render(); toast('Noch nicht alles richtig – rote Lücken nochmal ansehen.'); } }
    if (a === 'download') { if (!b.data) { toast('Noch keine Datei – ⚙'); return; } const bin = atob(b.data), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); const url = URL.createObjectURL(new Blob([u8])); const l = document.createElement('a'); l.href = url; l.download = b.name || 'datei'; document.body.appendChild(l); l.click(); setTimeout(() => { URL.revokeObjectURL(url); l.remove(); }, 3000); }
    if (host.runFile && a.startsWith('file:')) host.runFile(a.slice(5), b);
  }

  /* ---------- Öffnen ---------- */
  async function openChooser(anchor) {
    closePop(); pop = document.createElement('div'); pop.className = 'ed-pop';
    pop.innerHTML = '<h3>Dokumente</h3><div class="ed-pal" id="openList"><div class="grp">lädt …</div></div>';
    document.body.appendChild(pop); placePop(anchor);
    let ex = []; if (opts.examples) { try { ex = await (await fetch(opts.examples, { cache: 'no-cache' })).json(); } catch (e) { } }
    const base = opts.examples ? opts.examples.replace(/[^/]*$/, '') : '';
    // Demos (pin: true in beispiele/index.json) und „Willkommen“ stehen fest oben in „Meine Dokumente“
    const pins = ex.filter(e => e.pin && e.id), pinIds = new Set([...pins.map(e => e.id), ...(opts.sample ? ['willkommen'] : [])]);
    const icon = f => f === 'challenge' ? '⚡' : f === 'pruefung' ? '📝' : f === 'befragung' ? '📋' : '📘';
    const mine = docList().filter(d => !pinIds.has(d.id));
    let h = '<div class="grp">Meine Dokumente (in diesem Browser)</div>';
    h += pins.map(e => `<button data-ex="${esc(e.file)}" data-exid="${esc(e.id)}" class="pin${e.id === doc.id ? ' hi' : ''}"><b>${icon(e.form)} ${esc(e.title)}</b><span>${esc(e.note || '')}</span></button>`).join('');
    if (opts.sample) h += `<button data-welcome="1" class="pin${doc.id === 'willkommen' ? ' hi' : ''}"><b>📘 Willkommen bei ${esc(appName)}</b><span>kurze Einführung zum Ausprobieren</span></button>`;
    h += mine.map(d => `<button data-open="${esc(d.id)}" class="${d.id === doc.id ? 'hi' : ''}"><b>${icon(d.form)} ${esc(d.title)}</b><span>zuletzt ${new Date(d.t).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' })}</span></button>`).join('') || (pins.length || opts.sample ? '' : '<div class="grp" style="text-transform:none;letter-spacing:0">noch keine</div>');
    h += '<div class="grp">Neu</div>'
      + (formOk('lernpfad') ? '<button data-new="lernpfad"><b>＋ Neuer Lernpfad</b><span>leer beginnen</span></button>' : '')
      + (formOk('challenge') ? '<button data-new="challenge"><b>＋ Neue Challenge</b><span>leer beginnen</span></button>' : '')
      + (formOk('befragung') ? '<button data-new="befragung"><b>＋ Neue Befragung</b><span>Umfrage, Fragebogen, Gesprächsbogen – für probe</span></button>' : '')
      + (formOk('pruefung') ? '<button data-exstart="1"><b>＋ Neue digitale Prüfung</b><span>leer, aus einem Lernpfad oder mit KI – für probe</span></button>' : '')
      + '<div class="grp">Datei</div><button data-imp="1"><b>⤒ Datei öffnen</b><span>HTML-Lernpfad, SCORM-Paket (.zip) oder Prüfungsdatei (.json) aus pathfinder · fremde Lernpfad-Seiten behalten ihr Design</span></button>';
    const more = ex.filter(e => !(e.pin && e.id));
    if (more.length) h += `<div class="grp">${esc(opts.examplesTitle || 'Beispiele')}</div>` + more.map(e => `<button data-ex="${esc(e.file)}"><b>${esc(e.title)}</b><span>${esc(e.note || '')}</span></button>`).join('');
    $('#openList', pop).innerHTML = h; placePop(anchor);
    pop.onclick = async ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.open) { const d = loadDoc(b.dataset.open); closePop(); if (d) openDoc(d); }
      if (b.dataset.new) { closePop(); openDoc(emptyDoc(b.dataset.new)); }
      if (b.dataset.exstart) { closePop(); examStart(); }
      if (b.dataset.imp) {
        closePop(); const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.html,.htm,text/html,.zip,application/zip,.json,application/json';
        inp.onchange = async () => { const f = inp.files[0]; if (f) openFile(f); }; inp.click();
      }
      if (b.dataset.welcome) { closePop(); openDoc(loadDoc('willkommen') || migrate(sample())); return; }
      if (b.dataset.exid && loadDoc(b.dataset.exid)) { closePop(); openDoc(loadDoc(b.dataset.exid)); return; } // eigene Fassung der Demo (evtl. verändert)
      if (b.dataset.ex) {
        closePop(); toast('lädt …');
        try {
          const d = await (await fetch(base + b.dataset.ex, { cache: 'no-cache' })).json();
          const have = loadDoc(d.id);
          if (have && !confirm('Diesen Lernpfad hast du schon geöffnet und vielleicht verändert. Neu laden und deine Änderungen verwerfen?')) { openDoc(have); return; }
          openDoc(d); toast('„' + esc(d.title) + '“ geöffnet');
        } catch (e) { toast('Konnte nicht geladen werden.'); }
      }
    };
  }
  /** Vorhandene HTML-Lernpfad-Seite übernehmen: Inhalte werden Bausteine, das Design bleibt */
  /** Datei öffnen: HTML-Lernpfad (eigener Export oder fremde Seite) oder SCORM-Paket (ZIP) aus pathfinder */
  async function openFile(f) {
    if (/\.zip$/i.test(f.name) || f.type.includes('zip')) {
      try {
        const T = await loadText(), files = await T.unzip(await f.arrayBuffer());
        const page = files.find(x => /(^|\/)index\.html?$/i.test(x.name)) || files.find(x => /\.html?$/i.test(x.name));
        if (!page) { toast('Im ZIP ist keine HTML-Seite – ist das ein SCORM-Paket aus pathfinder?', 4000); return; }
        return importPage(new TextDecoder().decode(page.data));
      } catch (e) { toast('ZIP ließ sich nicht öffnen: ' + esc(e.message), 4000); return; }
    }
    if (/\.json$/i.test(f.name) || f.type.includes('json')) { // Prüfungsdatei oder gespeichertes Dokument
      try { const d = JSON.parse(await f.text()); if (!Array.isArray(d?.stations)) throw new Error('kein pathfinder-Dokument'); openDoc(d); toast(`„${esc(plain(d.title || 'ohne Titel'))}“ geöffnet`); return doc; }
      catch (e) { toast('Datei ließ sich nicht öffnen: ' + esc(e.message), 4000); return null; }
    }
    return importPage(await f.text());
  }
  async function importPage(html) {
    // eigener Export (HTML-Datei, SCORM-Paket, Lernpfad für eine App): das gespeicherte Dokument übernehmen
    const own = html.match(/<script type="application\/json" id="pf-doc(-app)?">([\s\S]*?)<\/script>/g);
    if (own) {
      try {
        const pick = own.find(s => s.includes('id="pf-doc-app"') && plugins.length) || own.find(s => s.includes('id="pf-doc"'));
        const d = migrate(JSON.parse(pick.replace(/^<script[^>]*>/, '').replace(/<\/script>$/, '')));
        const have = d.id && loadDoc(d.id);
        if (have && confirm(`Diesen Lernpfad hast du hier schon („${plain(have.title)}“). Die Datei enthält keine verborgenen Tipps und Lösungen.\n\nOK = als Kopie öffnen · Abbrechen = deine vorhandene Fassung öffnen`)) { d.id = uid(); d.title = (d.title || '') + ' (Kopie)'; }
        else if (have) { openDoc(have); return have; }
        openDoc(d); toast(`„${esc(plain(d.title))}“ geöffnet`); return d;
      } catch (e) { toast('Datei ließ sich nicht öffnen: ' + esc(e.message), 4000); return null; }
    }
    try {
      await loadSkin();
      const d = await SK.importHtml(html, { uid, appName });
      if (!d) { toast('Keine Stationen gefunden – erwartet werden Abschnitte &lt;section class="station"&gt;.', 4000); return null; }
      openDoc(d); toast(`„${esc(d.title)}“ übernommen – das Design bleibt wie im Original`); return d;
    } catch (e) { toast('Import fehlgeschlagen: ' + esc(e.message)); return null; }
  }
  function placePop(anchor) { const r = anchor.getBoundingClientRect(); pop.style.left = Math.max(10, Math.min(innerWidth - pop.offsetWidth - 10, r.right - pop.offsetWidth)) + 'px'; pop.style.top = (r.bottom + 6) + 'px'; }

  /* ---------- Schreibgeschützt (opts.readOnly) ---------- */
  // Die Bearbeiten-Ansicht bleibt (mit Lösungen, Punkten, Erwartungen), aber nichts lässt sich ändern; die Vorschau zum Ausprobieren bleibt.
  function roSetup() {
    document.documentElement.classList.add('pf-ro');
    ['#bKI', '#bDesign', '#bUndo', '#bRedo', '#bOpen', '#bMore', '#saved'].forEach(s => { const x = $(s); if (x) x.style.display = 'none'; });
    $$('.ed-bar .ed-sep').forEach(x => { x.style.display = 'none'; });
    const tag = document.createElement('span'); tag.className = 'ed-ro'; tag.textContent = '🔒 ' + (opts.readOnlyLabel || 'Nur ansehen');
    tag.title = opts.readOnlyTitle || 'Schreibgeschützt: Du kannst alles ansehen und in der Vorschau ausprobieren, aber nichts ändern.';
    const sp = $('.ed-bar .sp'); if (sp) sp.after(tag); else $('.ed-bar')?.appendChild(tag);
    if (opts.roExport && !EXAMF()) { // z. B. probe „Vorlage ansehen“: Lernpfad/Challenge herunterladen (HTML, SCORM, Projektdatei) – Prüfungen nie (enthielte die Lösungen)
      const dl = document.createElement('button'); dl.className = 'ed-btn ed-lbl'; dl.id = 'bRoDl'; dl.textContent = '⇩ Herunterladen'; dl.title = 'Als HTML-Datei, SCORM-Lernpaket oder pathfinder-Projekt herunterladen';
      dl.onclick = () => openExport(); tag.after(dl); }
    const eb = $('#modeSeg [data-mode="edit"]'); if (eb) { eb.textContent = EXAMF() ? 'Mit Lösungen' : 'Ansicht'; eb.title = 'Alles ansehen – bei Prüfungen mit Lösungen, Punkten und Erwartungen'; }
    const fix = () => { if (!E()) return; $$('[contenteditable="true"]', lp).forEach(x => x.setAttribute('contenteditable', 'false')); $$('input, select, textarea', lp).forEach(x => { x.disabled = true; }); };
    new MutationObserver(fix).observe(lp, { childList: true, subtree: true }); fix();
    const free = t => t.closest?.('[data-fz], #stops a, [data-skst], summary');
    lp.addEventListener('click', ev => { if (!E() || free(ev.target)) return; ev.stopImmediatePropagation(); if (ev.target.closest('input, button, label, a')) ev.preventDefault(); }, true);
    ['pointerdown', 'dblclick', 'paste', 'drop', 'dragstart', 'beforeinput', 'keydown'].forEach(n => lp.addEventListener(n, ev => {
      if (!E() || free(ev.target)) return; ev.stopImmediatePropagation(); if (n !== 'pointerdown' && n !== 'keydown') ev.preventDefault();
    }, true));
  }

  /* ---------- Gelöste Vorschau: alle Aufgaben richtig gelöst, Sperren offen – zum schnellen Durchsehen ---------- */
  let solvedView = false, progReal = null;
  function solvedProg(upto) {
    const P = freshProg(), V = SV(), ui = V.findIndex(x => x.id === upto);
    for (const st of ui < 0 ? V : V.slice(0, ui + 1)) {
      P.visited[st.id] = 1; if (st.check) P.solved['st:' + st.id] = true;
      for (const b of st.blocks) solveInto(P, b);
    }
    return P;
  }
  /** Prüfung: alle Antworten richtig eintragen (wie die Schüler sie geben würden) – für „✓ Lösung“ im Editor */
  function examSolvedProg() {
    const P = freshProg(), first = a => String(a || '').split('|')[0].trim();
    for (const st of doc.stations) { P.visited[st.id] = 1; for (const b of st.blocks) {
      if (b.hide) continue;
      if (b.type === 'quiz') P.ans[b.id] = Object.fromEntries((b.qs || []).map((q, qi) => { for (const o of q.opts) o.k = o.k || keyOf(); return [qi, (q.opts.find(o => o.ok) || {}).k]; }).filter(x => x[1]));
      else if (b.type === 'gap') P.ans[b.id] = Object.fromEntries([...String(b.html || '').matchAll(/\[\[(.+?)\]\]/g)].map((m, i) => [i, first(m[1])]));
      else if (b.type === 'match') { matchSides(b); P.ans[b.id] = Object.fromEntries((b.pairs || []).map(p => [p.kb, p.ka])); }
      else if (b.type === 'mark') P.ans[b.id] = Object.fromEntries([...markParse(b.html).targets].map(k => [k, 1]));
      else if (b.type === 'sort') P.ans[b.id] = Object.fromEntries(sortSides(b).I.map(x => [x.k, x.g]));
      else if (b.type === 'order') P.ans[b.id] = (b.items || []).map((_, i) => 'o' + i);
      else if (b.type === 'task' && (b.answer || b.short)) P.ans[b.id] = first(b.answer);
      else if (b.type === 'app' && String(b.solution || '').trim()) P.ans[b.id] = { files: [{ name: startFiles(b)[0]?.name || ({ jpad: 'Hauptprogramm', qpad: 'Abfrage' }[b.app || 'jpad'] || 'Programm'), text: b.solution }], ed: true, at: Date.now() };
    } }
    return P;
  }
  /** „✓ Lösung“ einer Prüfung: Erwartungshorizont, Musterlösung bzw. Prüfung der App unter der Aufgabe (offene und App-Aufgaben) */
  function solBox(b) {
    const R = (b.rubric || []).filter(r => String(r.t || '').trim()), rows = [];
    if (R.length) rows.push(`<ul class="lp-solr">${R.map(r => `<li>${esc(plain(r.t))} <span class="help">(${String(r.p).replace('.', ',')} P)</span></li>`).join('')}</ul>`);
    if (b.type === 'apptask' && String(b.pruefung || '').trim()) rows.push(`<div><span class="help">Prüfung der App (wertet probe nach der Abgabe aus):</span><pre class="lp-app-out">${esc(b.pruefung)}</pre></div>`);
    const sol = String(b.solution || '').trim();
    if (sol && ['essay', 'task', 'apptask', 'app'].includes(b.type)) rows.push(b.type === 'app' ? `<div><span class="help">Musterlösung:</span><pre class="lp-app-out">${esc(sol)}</pre></div>` : `<div class="lp-mtext">${/<[a-z][^>]*>/i.test(sol) ? sol : mdLite(sol)}</div>`); // Rich-Text-Feld (Formeln als pf-tex) wie in der Bearbeiten-Ansicht; Klartext mit $…$ über mdLite
    if (b.type === 'task' && !b.answer && !b.short && !sol && !R.length) rows.push('<div class="help">Keine Musterlösung hinterlegt.</div>');
    if ((b.type === 'essay' || b.type === 'apptask') && !rows.length) rows.push('<div class="help">Kein Erwartungshorizont hinterlegt.</div>');
    return rows.length ? `<div class="lp-solbox"><b>✓ Lösung</b>${rows.join('')}</div>` : '';
  }
  /** Einen Baustein im Fortschritt P richtig lösen */
  function solveInto(P, b) {
    const first = a => String(a || '').split('|')[0].trim();
    {
      {
        if (isCheck(b)) P.solved[b.id] = true;
        if (b.type === 'quiz') P.quiz[b.id] = Object.fromEntries((b.qs || []).map((q, qi) => [qi, Math.max(0, q.opts.findIndex(o => o.ok))]));
        else if (b.type === 'gap') { const G = [...String(b.html || '').matchAll(/\[\[(.+?)\]\]/g)].map(m => first(m[1])); P.quiz[b.id] = Object.fromEntries(G.map((g, i) => [i, g])); P.quiz[b.id + ':chk'] = 1; }
        else if (b.type === 'match') P.quiz[b.id] = Object.fromEntries((b.pairs || []).map((_, i) => [i, i]));
        else if (b.type === 'task' && b.answer) P.quiz[b.id] = { v: first(b.answer), ok: true };
        else if (b.type === 'mark') { P.quiz[b.id] = Object.fromEntries([...markParse(b.html).targets].map(k => [k, 1])); P.quiz[b.id + ':chk'] = 1; }
        else if (b.type === 'sort') { P.quiz[b.id] = Object.fromEntries(sortSides(b).I.map(x => [x.k, x.g])); P.quiz[b.id + ':chk'] = 1; }
        else if (b.type === 'order') { P.quiz[b.id] = (b.items || []).map((_, i) => 'o' + i); P.quiz[b.id + ':chk'] = 1; }
        else if (b.type === 'widget' && b.kind === 'experiment') {
          const x = { h: {}, hok: 1, e: {}, eok: 1, echk: 1 }, mv = xMain(b), sel = xSel(b, {});
          xGaps(b.hyp).forEach((a, i) => { x.h['h' + i] = a[0]; });
          xGaps(b.evalHtml).forEach((a, i) => { x.e['e' + i] = a[0]; });
          x.sel = sel; x.rows = mv < 0 ? [{ s: sel, y: xCalc(b, sel) }] : b.vars[mv].opts.slice(0, 3).map((_, oi) => { const z = sel.slice(); z[mv] = oi; return { s: z, y: xCalc(b, z) }; });
          P.quiz[b.id] = x;
        }
      }
    }
  }
  /** Bearbeiten → Vorschau: alles vor dem Baustein (bzw. vor der Station) als erledigt markieren, den Baustein selbst frisch machen */
  function prepareAt(bid, sid, keep) {
    const si = doc.stations.findIndex(x => x.id === sid); if (si < 0) return 0;
    let n = 0;
    doc.stations.forEach((st, i) => {
      if (i > si) return;
      prog.visited[st.id] = 1;
      if (i < si && st.check && !prog.solved['st:' + st.id]) { prog.solved['st:' + st.id] = true; n++; }
      for (const b of st.blocks) {
        if (i === si && (!bid || b.id === bid)) break;
        if (isCheck(b) && !prog.solved[b.id]) { solveInto(prog, b); n++; }
      }
    });
    if (bid && !keep) { delete prog.solved[bid]; delete prog.quiz[bid]; delete prog.quiz[bid + ':chk']; delete prog.tries[bid]; delete prog.sol[bid]; delete prog.tips[bid]; if (prog.rw) delete prog.rw[bid]; }
    return n;
  }
  /** zum Baustein (oder zur Station) springen, ohne dass die Stationsleiste ihn verdeckt */
  function jumpToBlock(bid, sid) {
    if (sid) goStation(sid, false);
    const el = bid && $(`.blk[data-id="${bid}"]`, lp); if (!el) return;
    jumpUntil = Date.now() + 300;
    scroller.scrollTop += el.getBoundingClientRect().top - scroller.getBoundingClientRect().top - (trailEl()?.offsetHeight || 0) - 14;
  }
  const SOLVEDKEY = () => 'pathfinder.geloestBis.' + doc.id;
  const solvedTo = upto => { const V = SV(), i = V.findIndex(x => x.id === upto); return i < 0 || i === V.length - 1 ? '✓ Alles gelöst' : `✓ Gelöst bis Station ${stNr(V[i])}`; };
  /** „Gelöst“ antippen: kurz fragen, bis zu welcher Station – die letzte Wahl ist vorausgewählt */
  function askSolved(anchor) {
    if (pending) commit();
    closePop(); pop = document.createElement('div'); pop.className = 'ed-pop';
    const last = LS.get(SOLVEDKEY()) || '*', V = SV(), n = V.length;
    pop.innerHTML = `<h3>Gelöst bis …</h3><div style="font-size:12px;color:#776d88;margin:-4px 0 8px">Spätere Stationen sind wie neu – zum Ausprobieren.</div><div class="ed-pal">${V.map((st, i) => i === n - 1 ? '' : `<button data-upto="${st.id}"${st.id === last ? ' class="hi"' : ''}><b>bis Station ${esc(stNr(st))}</b><span>${esc(plain(st.title || '').slice(0, 60))}</span></button>`).join('')}<button data-upto="*"${last === '*' || !doc.stations.some(st => st.id === last) ? ' class="hi"' : ''}><b>Alles</b><span>alle ${n} Stationen gelöst</span></button></div>`;
    document.body.appendChild(pop); placePop(anchor);
    $('button.hi', pop)?.focus();
    pop.onclick = ev => { const u = ev.target.closest('[data-upto]')?.dataset.upto; if (!u) return; closePop(); LS.set(SOLVEDKEY(), u); setMode('solved', u === '*' ? null : u); };
  }
  const modeBtns = () => $$('#modeSeg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === (solvedView ? 'solved' : mode))));
  /* ---------- Leiste oben ---------- */
  /** Welcher Baustein steht gerade oben (unter der Stationsleiste)? – damit ein Moduswechsel an derselben Stelle bleibt */
  function viewAnchor() {
    const top = (trailEl()?.getBoundingClientRect().bottom ?? scroller.getBoundingClientRect().top);
    for (const el of $$('.blk[data-id]', lp)) { const r = el.getBoundingClientRect(); if (r.height && r.bottom > top + 20) return { id: el.dataset.id, off: r.top - top }; }
    return null;
  }
  function toAnchor(a) {
    const f = a && findBlock(a.id); if (!f) return;
    const PG = pagesNow(); if ((single && curSid !== f.st.id) || (PG && pageOfSid(PG, f.st.id) !== pageNo)) goStation(f.st.id, false);
    const el = $(`.blk[data-id="${a.id}"]`, lp); if (!el) return;
    const top = (trailEl()?.getBoundingClientRect().bottom ?? scroller.getBoundingClientRect().top);
    jumpUntil = Date.now() + 300; curSid = f.st.id;
    scroller.scrollTop += el.getBoundingClientRect().top - top - a.off;
  }
  function setMode(m, upto) {
    rwClose();
    if (pending) commit();
    const anchor = viewAnchor();
    const fromEdit = mode === 'edit' && m !== 'edit', tBid = fromEdit && selId && findBlock(selId) ? selId : null;
    const aBid = fromEdit && !tBid && anchor && findBlock(anchor.id) ? anchor.id : null; // nichts ausgewählt: dort weiter, wo du gerade stehst
    const tSid = tBid ? findBlock(tBid).st.id : aBid ? findBlock(aBid).st.id : curSid;
    if (m === 'solved') { if (!solvedView) progReal = prog; prog = EXAMF() ? examSolvedProg() : solvedProg(upto); solvedView = true; examSol = EXAMF(); m = 'preview'; }
    else if (solvedView) { prog = progReal || freshProg(); progReal = null; solvedView = false; examSol = false; }
    mode = m; selId = null; closePop();
    modeBtns();
    if (m === 'preview') { prog.visited[curSid] = 1; animDone.clear(); panelBack = panelOpen; hidePanel(); }
    else if (panelBack && panelFits()) showPanel();
    const prep = fromEdit && !solvedView && !EXAMF() && tSid && (tBid || aBid || tSid !== doc.stations[0]?.id);
    const nPrep = prep ? prepareAt(tBid || aBid, tSid, !tBid) : 0;
    render();
    if (tBid) jumpToBlock(tBid, tSid); else toAnchor(anchor);
    if (prep && (tBid || nPrep)) { toast(tBid ? (nPrep ? '▶ Vorschau bei deinem Baustein – alles davor ist als erledigt markiert, der Baustein selbst ist frisch.' : '▶ Vorschau bei deinem Baustein – frisch zum Ausprobieren.') : '▶ Vorschau an dieser Stelle – alles davor ist als erledigt markiert.', 4500); return; }
    toast(examSol ? '✓ Lösung – so sehen es die Schüler, alle Aufgaben richtig ausgefüllt (nur ansehen). Darunter Erwartungen und Musterlösungen.' : solvedView ? (solvedTo(upto) + ' – richtig gelöst, Sperren dort offen. Dein Vorschau-Fortschritt bleibt erhalten.') : m === 'preview' ? (EXAMF() ? '▶ Vorschau – so sehen es die Schüler, ohne Rückmeldung. „Abgeben“ zeigt eine probe-Auswertung.' : '▶ Vorschau – so sehen es die Schüler. Dein Fortschritt bleibt auch nach dem Neuladen; zurücksetzen über ⋯') : RO ? (EXAMF() ? '👁 Mit Lösungen' : '👁 Ansicht') : '✎ Bearbeiten');
  }
  if (!PLAYER) {
  $('#modeSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.mode === 'solved') { e.stopPropagation(); if (EXAMF()) setMode('solved'); else askSolved(b); } else setMode(b.dataset.mode); });
  if ($('#modeSeg') && !$('#modeSeg [data-mode="solved"]')) { const sb = document.createElement('button'); sb.dataset.mode = 'solved'; sb.setAttribute('aria-pressed', 'false'); sb.title = 'Gelöste Vorschau: alle Aufgaben richtig gelöst, Sperren offen – zum schnellen Durchsehen'; sb.textContent = 'Gelöst'; $('#modeSeg').appendChild(sb); }
  $('#bUndo').onclick = undo; $('#bRedo').onclick = redo;
  const setSingle = v => { single = v; const b = $('#bSingle'); if (b) { b.classList.toggle('on', single); b.setAttribute('aria-pressed', String(single)); } document.querySelectorAll('#viewSeg button').forEach(x => x.setAttribute('aria-pressed', String((x.dataset.view === 'one') === single))); render(); scroller.scrollTop = 0; };
  if ($('#bSingle')) $('#bSingle').onclick = () => setSingle(!single);
  if ($('#viewSeg')) $('#viewSeg').onclick = e => { const x = e.target.closest('button[data-view]'); if (x) setSingle(x.dataset.view === 'one'); };
  $('#bDesign').onclick = openDesign;
  $('#bOpen').onclick = e => openChooser(e.currentTarget);
  if (RO) roSetup();
  if (host.done) { // eingebettet (probe): nur diese eine Prüfung; „Fertig“ gibt sie zurück
    $('#bOpen').style.display = 'none';
    const bDone = document.createElement('button'); bDone.className = 'ed-btn ed-lbl ed-done'; bDone.id = 'bDone';
    bDone.textContent = host.doneLabel || 'Fertig'; bDone.title = host.doneTitle || 'Prüfung fertigstellen'; $('#bMore').before(bDone);
    bDone.onclick = async () => {
      if (pending) commit();
      let warn = []; if (EXAMF()) try { warn = (await import(modUrl('pfsplit.js'))).splitExam(doc).warnings; } catch (e) { } // nur Prüfungen (nicht Befragungen)
      if (!RO && warn.length && !confirm('Bitte prüfen:\n\n• ' + warn.join('\n• ') + '\n\nTrotzdem fertigstellen?')) return;
      await host.done(clone(doc));
    };
  }
  if ($('#bKI')) $('#bKI').onclick = e => { // nur in der eigenständigen WebApp: Auswahl der KI-Prompts
    closePop(); pop = document.createElement('div'); pop.className = 'ed-pop ki-menu';
    const ONLY_EXAM = FORMS_OK.length === 1 && FORMS_OK[0] === 'pruefung', ONLY_SV = FORMS_OK.length === 1 && FORMS_OK[0] === 'befragung'; // eingebettet in probe
    pop.innerHTML = `<h3>KI-Tools</h3><div class="ed-pal ed-pal1">
      ${ONLY_SV ? `<button data-k="sv"><b>${KI_ICON} Umfrage erstellen</b><span>einen Fragebogen von einer KI schreiben lassen</span></button>` : ONLY_EXAM ? `<button data-k="ki"><b>${KI_ICON} Prüfung generieren</b><span>eine digitale Prüfung Schritt für Schritt von einer KI erstellen lassen</span></button>`
        : `<button data-k="ki"><b>${KI_ICON} Lernpfad, Challenge oder Prüfung erstellen</b><span>einen neuen Lernpfad, eine Challenge oder eine digitale Prüfung von einer KI schreiben lassen</span></button>`}
      ${!ONLY_SV && !ONLY_EXAM && formOk('befragung') ? `<button data-k="sv"><b>${KI_ICON} Umfrage erstellen</b><span>Fragebogen, Feedback oder Selbstreflexion – ohne richtig und falsch, mit Auswertung</span></button>` : ''}
      ${ONLY_SV ? '' : `<button data-k="edit"><b>${KI_ICON} ${EXAMF() ? 'Prüfung' : doc.form === 'challenge' ? 'Challenge' : 'Lernpfad'} mit KI anpassen</b><span>Inhalte, Stationen oder das Aussehen des offenen ${EXAMF() ? 'Prüfung' : doc.form === 'challenge' ? 'Challenge' : 'Lernpfads'} ändern lassen – die bisherige Fassung bleibt als Version</span></button>`}
      ${ONLY_SV || ONLY_EXAM || !(formOk('lernpfad') || formOk('challenge')) ? '' : `<button data-k="import"><b>⤒ Fremden Lernpfad für ${esc(appName)} importieren</b><span>HTML, Text, Markdown oder PDF einer anderen Plattform oder KI umbauen lassen</span></button>`}
      ${ONLY_SV ? '' : `<button data-k="exam"><b>${KI_ICON} Fragensammlung für ByCS generieren</b><span>aus dem offenen Lernpfad: Fragen für Moodle/ByCS (Moodle-XML)</span></button>`}</div>`;
    pop.insertAdjacentHTML('beforeend', '<button class="ki-menu-link" data-k="api">KI API Key verwenden</button>');
    document.body.appendChild(pop); placePop(e.currentTarget);
    pop.onclick = ev => { const k = ev.target.closest('[data-k]')?.dataset.k; if (!k) return; closePop(); if (k === 'ki') openKI(); else if (k === 'sv') openSurveyKI(); else if (k === 'api') apiSettings(); else if (k === 'edit') openKIEdit(); else if (k === 'import') openKIImport(); else openExam(); };
  };
  const bWide = $('#bWide'); if (bWide) bWide.onclick = () => $('#app').classList.toggle('lp-only');
  function infoDlg(title, html) { const { el, bd } = dialog(); bd.onclick = () => closeDlg(false); dlg = { el, bd, apply: () => { } }; el.innerHTML = `<header><b>${title}</b><button class="ok" data-x="1">Schließen</button></header>${html}`; el.onclick = ev => { if (ev.target.closest('[data-x]')) closeDlg(false); }; }
  $('#bMore').onclick = e => {
    closePop(); pop = document.createElement('div'); pop.className = 'ed-pop ed-menu'; pop.setAttribute('role', 'menu');
    // nach Themen gruppiert, Zurücksetzen und Löschen getrennt am Ende; eingebettet (probe) gibt es kein „Löschen nur in diesem Browser“
    const mi = (m, ic, b, sub = '', cls = '') => `<button data-m="${m}" role="menuitem" class="ed-mi${cls ? ' ' + cls : ''}"><span class="ic">${ic}</span><span class="tx"><b>${b}</b>${sub ? `<span>${sub}</span>` : ''}</span></button>`;
    pop.innerHTML = `<div class="ed-mlist">
      <div class="grp">Datei</div>
      ${EXAMF() ? mi('keep', ICO.save, 'Diese Prüfung sichern', 'als Datei – Grundlage z. B. für eine Nachschrift') : ''}
      ${mi('export', ICO.exp, 'Exportieren', 'HTML-Datei für Moodle · SCORM-Lernpaket')}
      ${doc.versions?.length ? mi('ver', ICO.ver, `Versionen (${doc.versions.length})`, 'Fassungen vor den letzten KI-Anpassungen') : ''}
      <div class="grp">Mit KI</div>
      ${mi('ki', KI_ICON, 'Vorlage für eine KI', 'Lernpfad von einer KI schreiben lassen und einfügen')}
      ${mi('exam', KI_ICON, 'Fragensammlung für ByCS', 'Fragen für Moodle/ByCS von einer KI erstellen lassen')}
      <div class="grp">Werkzeuge</div>
      ${mi('json', ICO.json, 'Dokument ansehen', 'so wird der Lernpfad gespeichert')}
      ${mi('certcheck', ICO.cert, 'Zertifikat prüfen', 'Prüfcode eines Schüler-Zertifikats nachrechnen')}
      ${mi('keys', ICO.keys, 'Tastenkürzel', 'für die iPad-Tastatur')}
      <div class="ed-msep" role="separator"></div>
      ${mi('reset', ICO.reset, 'Vorschau-Fortschritt zurücksetzen', 'Haken, Quiz, Sperren wieder leer')}
      ${host.done ? '' : mi('del', ICO.del, 'Diesen Lernpfad löschen …', 'nur in diesem Browser', 'danger')}</div>
      <div class="ed-ver">pathfinder-Version ${PF_BUILD}</div>`;
    document.body.appendChild(pop); placePop(e.currentTarget);
    pop.onclick = ev => {
      const m = ev.target.closest('[data-m]')?.dataset.m; if (!m) return; closePop();
      if (m === 'export') { openExport(); return; }
      if (m === 'ver') { versionsDlg(); return; }
      if (m === 'keep') { if (pending) commit(); const d = clone(doc); delete d.exam; download(new Blob([JSON.stringify(d, null, 1)], { type: 'application/json' }), fileName('.probe.json')); toast('💾 Prüfung als Datei gesichert – mit den Lösungen, also nicht an Schüler weitergeben. Wieder öffnen: Neue Prüfung → Fertige Prüfung laden.', 6000); return; }
      if (m === 'reset') { if (solvedView) progReal = freshProg(); else prog = freshProg(); host.reset?.(); if (!solvedView) wReset(); render(); toast(solvedView ? 'Vorschau-Fortschritt zurückgesetzt – die gelöste Vorschau bleibt, bis du sie verlässt' : 'Fortschritt zurückgesetzt'); }
      if (m === 'del') { if (!confirm('„' + (doc.title || 'ohne Titel') + '“ in diesem Browser löschen?')) return; LS.del(DOCKEY(doc.id)); saveDocList(docList().filter(x => x.id !== doc.id)); const next = docList()[0]; openDoc(next ? loadDoc(next.id) : sample()); }
      if (m === 'json') infoDlg('{ } Dokument', `<pre style="margin:0;padding:12px;font:12px/1.4 ui-monospace,Menlo,monospace;white-space:pre-wrap;word-break:break-all">${esc(JSON.stringify(doc, (k, v) => typeof v === 'string' && v.length > 200 && /^(data:|[A-Za-z0-9+/=]{200})/.test(v) ? v.slice(0, 40) + '…' : v, 2))}</pre>`);
      if (m === 'certcheck') { certCheck(); return; }
      if (m === 'ki') { openKI(); return; }
      if (m === 'exam') { openExam(); return; }
      if (m === 'keys') infoDlg('⌘ Tastenkürzel', `<div class="ed-form"><table style="border-collapse:collapse;font-size:15px">${[['⌘B / ⌘I', 'fett / kursiv'], ['⌘E', 'Code'], ['⌘K', 'Link'], ['⌘Z / ⇧⌘Z', 'rückgängig / wiederholen'], ['⌘↵', 'neuer Textbaustein darunter'], ['⌥↑ / ⌥↓', 'gewählten Baustein verschieben'], ['⌘P', 'Vorschau ein/aus'], ['/', 'in leerem Text: Bausteinauswahl, weitertippen filtert (z. B. /quiz ↵)'], ['Esc', 'Auswahl aufheben']].map(([k, v]) => `<tr><td style="padding:5px 14px 5px 0;font-weight:700;white-space:nowrap">${k}</td><td>${v}</td></tr>`).join('')}</table></div>`);
    };
  };
  addEventListener('beforeunload', () => { if (pending) commit(); });
  } // Ende Editor-Leiste
  if (scorm) { addEventListener('pagehide', () => scorm.finish(JSON.stringify(prog))); }

  /* ---------- Export: HTML-Datei und SCORM-Lernpaket ---------- */
  async function appHtml(st) {
    const { d } = exportDoc(st), a = clone(doc); a.cert = { ...a.cert, on: !!st.cert }; a.pass = st.pass;
    stripHidden(a); // auch in der Fassung für die App: Verborgenes nicht mitliefern (sonst im Seitenquelltext lesbar)
    return buildHtml(d, !!st.scorm, { plugin: plugins.find(p => p.bundle), doc: a });
  }
  // was die Lehrkraft verborgen hat, kommt gar nicht erst in die Datei
  function stripHidden(d) {
    d.stations = d.stations.filter(st => !st.hide); // ausgeblendete Stationen gar nicht mitliefern
    for (const st of d.stations) st.blocks = st.blocks.filter(b => !b.hide); // ausgeblendete Bausteine gar nicht mitliefern
    for (const st of d.stations) for (const b of st.blocks) {
      if (b.tipsHide && b.tips) { b.tips = b.tips.filter((t, i) => !b.tipsHide[i]); delete b.tipsHide; }
      if (b.solHide) { b.solution = ''; delete b.solHide; }
    }
  }
  function exportDoc(settings) {
    const d = clone(doc); let converted = 0;
    const env = { doc: d, sheetBefore(st, i) { for (let k = i - 1; k >= 0; k--) { const x = st.blocks[k]; if (x.sheet?.cells) return x.sheet; } for (const s2 of d.stations) { if (s2 === st) break; for (let k = s2.blocks.length - 1; k >= 0; k--) if (s2.blocks[k].sheet?.cells) return s2.blocks[k].sheet; } return null; } };
    stripHidden(d);
    for (const st of d.stations) {
      const out = [];
      st.blocks.forEach((b, i) => {
        const t = def(b);
        if (t?.exportAs) { const r = t.exportAs(b, { ...env, station: st, index: i, ctx }); converted++; [].concat(r || []).forEach(x => out.push({ id: x.id || uid(), ...x })); }
        else out.push(b);
      });
      st.blocks = out;
    }
    d.cert = { ...d.cert, on: !!settings.cert };
    d.pass = settings.pass;
    return { d, converted };
  }
  const BASE = new URL('.', import.meta.url);
  async function fetchText(u) { const r = await fetch(new URL(u, BASE), { cache: 'no-cache' }); if (!r.ok) throw new Error(u); return r.text(); }
  async function fetchData(u, type) { const r = await fetch(new URL(u, BASE)); if (!r.ok) throw new Error(u); const buf = new Uint8Array(await r.arrayBuffer()); let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000)); return `data:${type};base64,${btoa(bin)}`; }

  /** Für Apps (z. B. FlowPad): Erweiterung mit in die Datei packen. Läuft der Lernpfad in der App, prüft die App selbst;
   *  sonst wird der umgewandelte Lernpfad (Selbstkontrolle) gezeigt. */
  async function appScripts(app, SC) {
    const B = app.plugin.bundle, mods = [];
    for (const m of B.modules) { const r = await fetch(m.url, { cache: 'no-cache' }); if (!r.ok) throw new Error(m.url); mods.push({ name: m.name, map: m.map || {}, code: await r.text() }); }
    const j = x => JSON.stringify(x).replace(/</g, '\\u003c');
    return `
<script type="application/json" id="pf-doc-app">${j(app.doc)}${SC}
<script type="application/json" id="pf-mods">${j({ mods, entry: B.entry, plugin: B.exportName, host: B.hostExport, inside: B.inside })}${SC}
<script>
async function pfLoadApp() {
  try {
    const M = JSON.parse(document.getElementById('pf-mods').textContent);
    if (!(await new Function('return ' + M.inside)())) return null; // darf auch ein Promise sein (Handschlag mit der App)
    const urls = {};
    for (const m of M.mods) { let c = m.code; for (const [spec, name] of Object.entries(m.map)) c = c.split("'" + spec + "'").join("'" + urls[name] + "'").split('"' + spec + '"').join('"' + urls[name] + '"'); urls[m.name] = URL.createObjectURL(new Blob([c], { type: 'text/javascript' })); }
    const P = await import(urls[M.entry]);
    return { doc: JSON.parse(document.getElementById('pf-doc-app').textContent), plugins: [P[M.plugin]], host: P[M.host]() };
  } catch (e) { console.warn('App-Erweiterung nicht geladen', e); return null; }
}
${SC}`;
  }
  async function buildHtml(d, scormMode, app) {
    const SC = '<' + '/script>';
    d = { ...d }; delete d.versions; if (app?.doc?.versions) { app = { ...app, doc: { ...app.doc } }; delete app.doc.versions; } // ältere Fassungen gehören nicht in die Datei
    if (d.skin) { // Originaldesign: die Seite der Vorlage, dazu das Dokument zum späteren Bearbeiten
      await loadSkin();
      const keep = app?.doc || d;
      return SK.pageHtml(d, { json: JSON.stringify(keep).replace(/</g, '\\u003c') });
    }
    let css = await fetchText('pathfinder.css');
    if (d.design?.font !== 'hand' && !(d.stations || []).some(st => st.blocks.some(b => b.heft && b.heftFont === 'hand'))) css = css.replace(/@font-face \{ font-family: "Caveat";[^}]*\}\n?/, '');
    const fonts = {}; for (const m of css.matchAll(/url\(\.\.\/fonts\/([^)]+)\)/g)) fonts[m[1]] = fonts[m[1]] || await fetchData('../fonts/' + m[1], 'font/ttf');
    css = css.replace(/url\(\.\.\/fonts\/([^)]+)\)/g, (m, f) => `url(${fonts[f]})`);
    css += plugins.map(p => p.css || '').join('\n');
    const js = (await fetchText('pathfinder.js')).replace(/<\/script/gi, '<\\/script');
    const json = JSON.stringify(d).replace(/</g, '\\u003c');
    let texSrc = ''; if (/\$[^$\s]/.test(json)) try { texSrc = (await fetchText('pftex.js')).replace(/<\/script/gi, '<\\/script'); } catch (e) { } // Formeln in Karten: offline mitliefern
      let opsSrc = ''; try { opsSrc = (await fetchText('pfops.js')).replace(/<\/script/gi, '<\\/script'); } catch (e) { } // Operatoren fett: offline mitliefern
    let rwSrc = ''; if (!NOLEARN() && (d.stations || []).some(st => st.blocks.some(b => rwSetup(b)))) try { const sc = t => t.replace(/<\/script/gi, '<\\/script'); rwSrc = `\n<script type="text/plain" id="pf-rwcore">${sc(await fetchText('pfrwcore.js'))}${SC}\n<script type="text/plain" id="pf-rw">${sc(await fetchText('pfrechenweg.js'))}${SC}`; } catch (e) { } // Rechenweg: offline mitliefern
    let logo = ''; if (opts.logo) { try { logo = opts.logo.startsWith('data:') ? opts.logo : await fetchData(new URL(opts.logo, location.href).href, /\.svg(\?|$)/i.test(opts.logo) ? 'image/svg+xml' : 'image/png'); } catch (e) { } }
    return `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(d.title || 'Lernpfad')}</title><meta name="generator" content="pathfinder">
<style>${css}</style></head>
<body class="pf-player"><div class="app"><section class="lpwrap"><div class="lp-scroll" id="scroll"><div class="lp" id="lp"></div></div></section></div>
<script type="application/json" id="pf-doc">${json}${SC}${texSrc ? `
<script type="text/plain" id="pf-tex">${texSrc}${SC}` : ''}${opsSrc ? `
<script type="text/plain" id="pf-ops">${opsSrc}${SC}` : ''}${rwSrc}${app ? await appScripts(app, SC) : ''}
<script type="module">
${js}
${app ? 'const pfApp = await pfLoadApp();' : 'const pfApp = null;'}
startPathFinder({ player: true, scorm: ${scormMode ? 'true' : 'false'}, appName: ${JSON.stringify(appName)}, logo: ${JSON.stringify(logo)}, storage: ${JSON.stringify(opts.storage || 'pathfinder')}, doc: pfApp ? pfApp.doc : JSON.parse(document.getElementById('pf-doc').textContent), plugins: pfApp ? pfApp.plugins : [], host: pfApp ? pfApp.host : undefined });
${SC}
</body></html>`;
  }
  const fileName = (ext) => (doc.title || 'Lernpfad').replace(/[^\wäöüÄÖÜß -]+/g, '').trim().replace(/\s+/g, '_').slice(0, 60) + ext;
  function download(blob, name) { const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 4000); }
  function manifest(d) {
    const t = esc(d.title || 'Lernpfad'), id = 'pathfinder-' + String(d.id).replace(/[^\w-]/g, '');
    return `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="${id}" version="1.0" xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2" xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.imsglobal.org/xsd/imsmd_rootv1p2p1 imsmd_rootv1p2p1.xsd http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
  <metadata><schema>ADL SCORM</schema><schemaversion>1.2</schemaversion></metadata>
  <organizations default="org1">
    <organization identifier="org1"><title>${t}</title>
      <item identifier="item1" identifierref="res1" isvisible="true"><title>${t}</title><adlcp:masteryscore>${d.pass}</adlcp:masteryscore></item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="res1" type="webcontent" adlcp:scormtype="sco" href="index.html"><file href="index.html"/></resource>
  </resources>
</manifest>
`;
  }
  function openExport() {
    if (pending) commit();
    const { el, bd } = dialog(); bd.onclick = () => closeDlg(false); dlg = { el, bd, apply: () => { } };
    if (EXAMF()) { // eine exportierte Datei enthielte die Lösungen
      el.innerHTML = `<header><b>⇩ Export</b><button class="ok" data-x="1">Schließen</button></header><div class="ed-form"><span class="help"><b>Digitale Prüfungen</b> werden nicht als HTML-Datei oder Lernpaket exportiert: Die Datei enthielte die Lösungen. Sie laufen über die Prüfungsplattform, die den Schülern nur eine Fassung ohne Lösungen schickt.</span><button class="lp-btn" data-json="1">⇩ Prüfungsdatei für probe (.json)</button><span class="help">Die vollständige Prüfung mit Lösungen – nur für dich: In probe lädst du sie in deine Prüfung (oder öffnest sie hier über 📂 Dokumente → Datei öffnen). Nicht an Schüler weitergeben.</span><span class="help">Für Moodle: ⋯ → „Fragensammlung für ByCS generieren“ erstellt Fragen für Moodle/ByCS (Moodle-XML).</span></div>`;
      el.onclick = e => { if (e.target.closest('[data-x]')) closeDlg(false); if (e.target.closest('[data-json]')) { download(new Blob([JSON.stringify(doc, null, 1)], { type: 'application/json' }), fileName('.probe.json')); closeDlg(false); toast('⇩ Prüfungsdatei erstellt'); } };
      return;
    }
    const appBlocks = doc.stations.flatMap(s => s.blocks.filter(b => def(b)?.exportAs && b.type !== 'apptask')), pappBlocks = doc.stations.flatMap(s => s.blocks.filter(b => b.type === 'apptask'));
    const bundled = plugins.find(p => p.bundle);
    const st = { fmt: bundled && host.adopt ? 'app' : 'html', pass: doc.pass || 80, cert: doc.cert.on };
    const draw = () => {
      el.innerHTML = `<header><b>⇩ Export</b><button data-x="1">Abbrechen</button><button class="ok" data-go="1">Exportieren</button></header><div class="ed-form">
        <span class="ed-dseg" data-eseg="fmt"><button data-v="html" aria-pressed="${st.fmt === 'html'}">📄 HTML-Datei</button>${doc.skin ? '' : `<button data-v="scorm" aria-pressed="${st.fmt === 'scorm'}">🎓 SCORM-Lernpaket</button>`}${bundled ? `<button data-v="app" aria-pressed="${st.fmt === 'app'}">${esc(bundled.bundle.icon || '📦')} für ${esc(bundled.name)}</button>` : ''}</span>
        ${st.fmt === 'app' ? `<span class="help">Lernpfad für <b>${esc(bundled.name)}-Projekte</b>: In ${esc(bundled.name)} unter „Lernpfad einbetten“ öffnen – die Aufgaben prüft dann ${esc(bundled.name)} selbst. Im normalen Browser stellt sich die Datei automatisch auf Selbstkontrolle um.</span>${host.adopt ? `<button class="lp-btn" data-adopt="1">⤵ In dieses ${esc(bundled.name)}-Projekt übernehmen</button>` : ''}${host.exportProject ? `<button class="lp-btn" data-xproj="1">⇩ Als ${esc(bundled.name)}-Projekt exportieren</button><span class="help">${esc(host.exportProjectHelp || `Projektdatei mit diesem Lernpfad und allem, was gerade im ${bundled.name}-Projekt steht (z. B. Startcode).`)}</span>` : ''}` : ''}
        ${st.fmt === 'app' ? '' : `<span class="help">`}${st.fmt === 'app' ? '' : st.fmt === 'html' ? 'Eine einzige Datei mit Schriften und Bildern – läuft offline. In Moodle/ByCS als <b>Datei</b> hochladen. Der Fortschritt bleibt im Browser des Schülers.' : 'ZIP-Datei für die Aktivität <b>„Lernpaket“</b> in Moodle/ByCS. Moodle speichert den Fortschritt (auch beim Gerätewechsel) und trägt Punkte, Bestanden, Zeit und die Ergebnisse der einzelnen Aufgaben ein.'}${st.fmt === 'app' ? '' : '</span>'}
        ${st.fmt === 'scorm' ? `<label>Bestanden ab (% der Aufgaben${doc.form === 'challenge' ? ' bzw. XP' : ''})<input type="number" min="0" max="100" id="exPass" value="${st.pass}"></label>` : ''}
        ${doc.skin ? '<span class="help">Originaldesign: Die Datei ist die ursprüngliche Seite mit deinen Änderungen. Sie lässt sich später wieder in pathfinder öffnen und bearbeiten.</span><input type="checkbox" id="exCert" hidden>' : `<label class="chk"><input type="checkbox" id="exCert"${st.cert ? ' checked' : ''}>Zertifikat am Ende anbieten</label>`}
        ${appBlocks.length && st.fmt !== 'app' ? `<div class="ed-hint" style="font-size:13px">${appBlocks.length} App-Baustein${appBlocks.length > 1 ? 'e werden' : ' wird'} für den Export umgewandelt: Aufgaben werden zur <b>Selbstkontrolle</b> (Schüler tippen das Ergebnis ein, das vorher berechnet wird), Tabellen werden als Tabelle gezeigt.</div>` : ''}
        ${pappBlocks.length && st.fmt !== 'app' ? `<div class="ed-hint" style="font-size:13px">${pappBlocks.length} Aufgabe${pappBlocks.length > 1 ? 'n laufen' : ' läuft'} mit einer probe-App – die gibt es nur in probe. In der Datei steht nur die Aufgabenstellung, ohne App.</div>` : ''}
        ${st.fmt === 'html' && !doc.skin ? '<span class="help">Die HTML-Datei lässt sich in pathfinder auch wieder öffnen und weiterbearbeiten (Dokumente → Öffnen).</span>' : ''}
        <span class="help">Alles entsteht hier im Browser; nichts wird hochgeladen.</span>
        <div style="margin-top:6px"><b>Nur die Projektdatei</b> <span class="help">– zum Öffnen in pathfinder, ohne Schriften und Player</span><br><button class="lp-btn alt" data-pjson="1">{ } pathfinder-Projekt (.json)</button></div></div>`;
    };
    draw();
    el.addEventListener('click', async e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.x) { closeDlg(false); return; }
      if (t.dataset.pjson) { const d = clone(doc); delete d.exam; delete d.versions; download(new Blob([JSON.stringify(d, null, 1)], { type: 'application/json' }), fileName('.json')); closeDlg(false); toast('⇩ Projektdatei gespeichert'); return; }
      const sg = t.closest('[data-eseg]'); if (sg) { st.fmt = t.dataset.v; draw(); return; }
      if (t.dataset.adopt) {
        st.cert = $('#exCert', el).checked; t.disabled = true; t.textContent = 'übernehme …';
        try { await host.adopt(await appHtml(st), doc.title); closeDlg(false); toast(`⤵ Lernpfad in ${esc(bundled.name)} übernommen`); }
        catch (er) { t.disabled = false; toast('Übernehmen fehlgeschlagen: ' + esc(er.message)); }
        return;
      }
      if (t.dataset.xproj) {
        st.cert = $('#exCert', el).checked; t.disabled = true; t.textContent = 'exportiere …';
        try { await host.exportProject(await appHtml(st), doc.title); closeDlg(false); }
        catch (er) { t.disabled = false; toast('Export fehlgeschlagen: ' + esc(er.message)); }
        return;
      }
      if (t.dataset.go) {
        st.pass = Math.max(0, Math.min(100, +($('#exPass', el)?.value ?? st.pass))); st.cert = $('#exCert', el).checked;
        t.disabled = true; t.textContent = 'erstelle …';
        try {
          const { d } = exportDoc(st);
          const html = st.fmt === 'app' ? await appHtml(st) : await buildHtml(d, st.fmt === 'scorm');
          if (st.fmt === 'app') download(new Blob([html], { type: 'text/html' }), fileName(`_${bundled.name}.html`));
          else if (st.fmt === 'html') download(new Blob([html], { type: 'text/html' }), fileName('.html'));
          else download(new Blob([zip({ 'imsmanifest.xml': manifest(d), 'index.html': html })], { type: 'application/zip' }), fileName('_SCORM.zip'));
          closeDlg(false); toast(st.fmt === 'app' ? `⇩ Lernpfad für ${esc(bundled.name)} erstellt` : st.fmt === 'html' ? '⇩ HTML-Datei erstellt' : '⇩ SCORM-Lernpaket erstellt – in Moodle als „Lernpaket“ hochladen');
        } catch (er) { t.disabled = false; t.textContent = 'Exportieren'; toast('Export fehlgeschlagen: ' + esc(er.message)); }
      }
    });
  }

  /* ---------- SCORM 1.2: Verbindung zur Lernplattform ---------- */
  function scormConnect() {
    let API = null;
    try { let w = window; for (let n = 0; w && n < 12; n++) { if (w.API) { API = w.API; break; } if (w === w.parent) break; w = w.parent; } } catch (e) { }
    try { if (!API && window.opener && window.opener.API) API = window.opener.API; } catch (e) { }
    if (!API) return { ok: false, get: () => '', report() { }, finish() { } };
    const t0 = Date.now();
    API.LMSInitialize('');
    const st = API.LMSGetValue('cmi.core.lesson_status');
    if (!st || st === 'not attempted') API.LMSSetValue('cmi.core.lesson_status', 'incomplete');
    const nInter = () => +API.LMSGetValue('cmi.interactions._count') || 0;
    return {
      ok: true,
      get: k => API.LMSGetValue(k),
      report(txt) {
        const checks = SV().flatMap(s => { const c = s.blocks.filter(isCheck); return c.map(b => ({ id: b.id, w: doc.pointsOn ? ptsOf(b) : doc.form === 'challenge' ? (+b.xp || 1) : 1 })).concat(s.check ? [{ id: 'st:' + s.id, w: doc.form === 'challenge' || doc.pointsOn ? 0 : 1 }] : []); });
        const max = checks.reduce((a, c) => a + c.w, 0) || 1, got = checks.filter(c => prog.solved[c.id]).reduce((a, c) => a + c.w, 0);
        const pct = Math.round(100 * got / max);
        API.LMSSetValue('cmi.core.score.min', '0'); API.LMSSetValue('cmi.core.score.max', '100'); API.LMSSetValue('cmi.core.score.raw', String(pct));
        const allDone = checks.every(c => prog.solved[c.id]);
        API.LMSSetValue('cmi.core.lesson_status', pct >= (doc.pass ?? 80) ? 'passed' : allDone ? 'failed' : 'incomplete');
        prog.sent = prog.sent || []; // schon gemeldete Ergebnisse (SCORM 1.2 kann sie nicht zurücklesen)
        for (const c of checks) if (prog.solved[c.id] && !prog.sent.includes(c.id)) {
          const n = nInter(); prog.sent.push(c.id);
          API.LMSSetValue(`cmi.interactions.${n}.id`, String(c.id).replace(/[^\w:-]/g, '_'));
          API.LMSSetValue(`cmi.interactions.${n}.type`, 'performance');
          API.LMSSetValue(`cmi.interactions.${n}.result`, 'correct');
        }
        API.LMSSetValue('cmi.suspend_data', JSON.stringify({ ...JSON.parse(txt), sent: prog.sent }).slice(0, 4096));
        API.LMSCommit('');
      },
      finish(txt) {
        const s = Math.round((Date.now() - t0) / 1000), hh = String(Math.floor(s / 3600)).padStart(4, '0'), mm = String(Math.floor(s / 60) % 60).padStart(2, '0'), ss = String(s % 60).padStart(2, '0');
        API.LMSSetValue('cmi.core.session_time', `${hh}:${mm}:${ss}`);
        API.LMSSetValue('cmi.core.exit', 'suspend');
        API.LMSCommit(''); API.LMSFinish('');
      },
    };
  }

  /* ---------- Schnittstelle für Erweiterungen und die App ---------- */
  const ctx = {
    E, esc, plain, uid, ce, toast, imgHtml, xpTag, taskCard, shuffled, findBlock, blockLabel, host,
    get prog() { return prog; }, get doc() { return doc; }, get mode() { return mode; }, get solvedView() { return solvedView; }, // solvedView: Lösungsansicht im Editor (nur Lehrkraft)
    solve: id => solve(id), render: () => render(),
    /** App-Fenster für eine Aufgabe im Lernpfad/in der Challenge (probe gibt die Adressen in opts.apps): JPad-Aufgaben */
    canApp: app => PLAYER && !EXAMF() && !!opts.apps?.[app],
    openApp: o => openBlockApp(o),
    keepApp: (id, files) => { if (!PLAYER || opts.readonly) return; prog.app = prog.app || {}; prog.app[id] = { files, at: Date.now() }; progSave(); },
    /** Live-Ansicht (probe): Stand einer Schülerin, eines Schülers zeigen; follow = zur Station springen, in der sie gerade ist */
    refresh: () => { const s = scroller.scrollTop; render(); scroller.scrollTop = s; }, // Host hat etwas geändert (z. B. abgegeben)
    /** Player: korrigierte Fassung übernehmen, Fortschritt bleibt (er hängt an den Kennungen der Bausteine; gelöschte zählen nicht mehr) */
    replaceDoc: d => { const s = scroller.scrollTop; doc = migrate(clone(d)); if (!doc.stations.some(x => x.id === curSid)) curSid = doc.stations[0]?.id; render(); scroller.scrollTop = s; if (PLAYER) progSave(); },
    setProgress: (p, follow = false) => { const s = scroller.scrollTop; prog = { ...freshProg(), ...clone(p || {}) }; render(); for (const [id, f] of wFrames) wSend(id, f); if (follow && p?.here && doc.stations.some(x => x.id === p.here)) goStation(p.here, true); else scroller.scrollTop = s; },
    goStation: sid => goStation(sid, true),
    openDoc: d => openDoc(d), get current() { return doc; },
    /** Lernpfad als Datei für die App (Erweiterung eingebaut) – für „Fertig“ im Editor der App */
    buildForApp: (o = {}) => { if (pending) commit(); return appHtml({ pass: doc.pass || 80, cert: doc.cert?.on !== false, scorm: !!o.scorm }); }, // scorm: Lernpfad meldet an ein SCORM-API (z. B. die App als Lernpaket in Moodle)
    get dirty() { return hist.length > 1; },
    /** Digitale Prüfung: aktuelle Antworten, Protokoll-Dialog, „abgegeben“ anzeigen */
    get answers() { return prog.ans; },
    examProtocol: () => examProtocol(),
    examPdf: async name => examPdf(name, await examCode(name)),
    /** Mappe am Ende der Lerneinheit (Schüler-App pathfinder): Rechenwege (nur wenn etwas notiert ist) und Nachweis/Zertifikat als PDF-Bytes */
    mappeTeile: async (name = '') => {
      const out = {};
      try { const T = rwTasks(); if (!NOLEARN() && T.some(({ state }) => state?.lines?.length || state?.geg?.length)) { const M = await loadRW();
        out.rw = await M.heftPdf({ title: plain(doc.title), sub: plain(doc.kicker), items: rwItems(T) }); } } catch (e) { console.error(e); }
      try { if (!EXAMF() && !SURVEYF() && doc.cert?.on !== false && certReady() && String(name).trim()) out.cert = new Uint8Array(await (await certPdf(certData(String(name).trim()))).arrayBuffer()); } catch (e) { console.error(e); }
      return out;
    },
    get certName() { return LS.get(`${opts.storage || 'pathfinder'}.certname`) || ''; },
    examStart: () => examStart(),
    /** Prüfung: Fortschritt für das Dashboard der Lehrkraft – beantwortete Aufgaben und ihre Punkte (wie die Anzeige „beantwortet“) */
    examProgress: () => { const T = examTasks(), A = T.filter(answered), sum = L => Math.round(L.reduce((x, b) => x + ptsOf(b), 0) * 100) / 100; return { a: A.length, n: T.length, p: sum(A), pm: sum(T) }; },
    setSubmitted: (v = true) => { doc.exam = { ...(doc.exam || {}), submitted: !!v }; render(); },
    /** App-Fenster (JPad …): aktuellen Stand holen bzw. schließen, z. B. vor der automatischen Abgabe */
    flushApp: async () => { if (APPM) await APPM.flushApp(); }, closeApp: async () => { if (APPM) await APPM.closeApp(true); },
    /** vorhandene HTML-Lernpfad-Seite öffnen (Originaldesign); liefert das Dokument oder null */
    importHtml: html => importPage(html), openFile: f => openFile(f),
  };
  save(); render(); updUndo();
  aiFloat();
  host.attach?.(ctx);
  if (!PLAYER && opts.startDialog === 'import') setTimeout(() => openKIImport(opts.importPreset || {}), 250); // eingebettet (probe „Konvertieren“): gleich der Import-Dialog mit der Datei
  else if (!PLAYER && opts.startDialog === 'ki') setTimeout(() => openKI({ art: 'lernpfad', ...(opts.kiPreset || {}) }), 250); // eingebettet (probe, App-Lernpfad „Mit KI erstellen“): gleich der KI-Dialog, Art und Fach vorgewählt
  else if (!PLAYER && ((startHere && (formOk('pruefung') || FORMS_OK[0] === 'befragung')) || opts.startDialog)) setTimeout(() => examStart(), 250);
  else if (!PLAYER && opts.startSolved) setMode('solved'); // eingebettet (probe „Lösungen“ an einer laufenden Einheit): gleich „Alles gelöst“
  return ctx;
}
