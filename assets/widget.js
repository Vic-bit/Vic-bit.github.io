(function(){var e=class extends Error{code;constructor(e,t){super(t),this.name=`ApiError`,this.code=e}};function t(e){if(typeof e!=`object`||!e)return!1;let t=e;switch(t.type){case`token`:case`replace`:return typeof t.text==`string`;case`sources`:return Array.isArray(t.sources)&&t.sources.every(e=>typeof e==`string`);case`error`:return typeof t.code==`string`&&typeof t.message==`string`;case`done`:return!0;default:return!1}}function n(n){let r=n.replaceAll(`\r
`,`
`).split(`

`),i=r.pop()??``,a=[];for(let n of r){let r=n.split(`
`).filter(e=>e.startsWith(`data:`)).map(e=>e.slice(5).trimStart()).join(`
`);if(r===``)continue;let i;try{i=JSON.parse(r)}catch{throw new e(`bad_stream`,`El servidor mandó un evento que no es JSON.`)}if(!t(i))throw new e(`bad_stream`,`El servidor mandó un evento con formato inesperado.`);a.push(i)}return{events:a,rest:i}}function r(e){if(typeof e!=`object`||!e)return!1;let t=e.error;if(typeof t!=`object`||!t)return!1;let n=t;return typeof n.code==`string`&&typeof n.message==`string`}async function i(t){let n;try{n=await t.json()}catch{n=null}return r(n)?new e(n.error.code,n.error.message):new e(`http_error`,`El servidor respondió ${t.status}.`)}async function a(t,n,r){let i=new AbortController,a=setTimeout(()=>i.abort(),r);try{return await fetch(t,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify(n),signal:i.signal})}catch(t){throw t instanceof DOMException&&t.name===`AbortError`?new e(`timeout`,`El servidor tardó demasiado en responder.`):new e(`network_error`,`No se pudo conectar con el servidor.`)}finally{clearTimeout(a)}}async function*o(t,r,o=15e3){let s=await a(`${t}/chat/stream`,r,o);if(!s.ok)throw await i(s);if(s.body===null)throw new e(`bad_stream`,`La respuesta no trae cuerpo.`);let c=s.body.getReader(),l=new TextDecoder,u=``,d=!1;try{for(;;){let{done:e,value:t}=await c.read();if(e)break;u+=l.decode(t,{stream:!0});let r=n(u);u=r.rest;for(let e of r.events)(e.type===`done`||e.type===`error`)&&(d=!0),yield e}}catch(t){throw t instanceof e?t:new e(`network_error`,`Se cortó la conexión durante la respuesta.`)}if(!d)throw new e(`stream_ended_early`,`La respuesta terminó antes de tiempo.`)}var s=2e3,c={timeout:`El servidor tardó demasiado. Probá de nuevo en un momento.`,network_error:`No pude conectarme. Revisá tu conexión e intentá otra vez.`,llm_unavailable:`Estoy sobrecargado ahora mismo. Probá de nuevo en un minuto.`,stream_ended_early:`La respuesta se cortó. Probá de nuevo.`};function l(t){return t instanceof e?c[t.code]??t.message:`Ocurrió un error inesperado.`}function u(e){throw Error(`Evento sin manejar: ${JSON.stringify(e)}`)}function d(e,t){let n=[];return async function(r){e.addUserMessage(r),e.startAssistantMessage();let i=``,a=!1;try{let s={question:r,history:n.slice(-10)};for await(let n of o(t,s))switch(n.type){case`token`:i+=n.text,e.appendToken(n.text);break;case`replace`:i=n.text,e.replaceAnswer(n.text);break;case`sources`:e.setSources(n.sources);break;case`error`:a=!0,e.showError(c[n.code]??n.message);break;case`done`:break;default:u(n)}}catch(t){a=!0,e.showError(l(t))}finally{e.finish()}!a&&i!==``&&(n.push({role:`user`,content:r}),n.push({role:`assistant`,content:i.slice(0,s)}))}}function f(e=document){let t=(e.currentScript??e.querySelector(`script[data-api]`))?.getAttribute(`data-api`);if(!t)return null;try{let e=new URL(t);if(e.protocol!==`http:`&&e.protocol!==`https:`)return null}catch{return null}return t.replace(/\/+$/,``)}var p=`
  <style>
  /* Paleta del portfolio (index.html :root). Siempre oscuro, como el sitio. */
  :host { all: initial;
    --bg: #0c1f17; --surface: #12291f; --text: #e6f2ea; --muted: #9bb7a7;
    --line: #1f3d2f; --accent: #b794ff; --accent-soft: #2a2342; --chip: #173226;
    --on-accent: #0c1f17; }
  * { box-sizing: border-box; font-family: system-ui, sans-serif; }
  .bubble {
    position: fixed; right: 16px; bottom: 16px; z-index: 2147483647;
    width: 56px; height: 56px; border: 0; border-radius: 50%;
    background: var(--accent); color: var(--on-accent); font-size: 24px; cursor: pointer;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
  }
  .panel {
    position: fixed; right: 16px; bottom: 84px; z-index: 2147483647;
    width: min(380px, calc(100vw - 32px)); height: min(560px, calc(100vh - 110px));
    display: flex; flex-direction: column; overflow: hidden;
    background: var(--surface); color: var(--text); border: 1px solid var(--line);
    border-radius: 12px; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
  }
  .panel[hidden] { display: none; }
  header { display: flex; justify-content: space-between; align-items: center;
    padding: 12px 16px; background: var(--accent-soft); color: var(--accent);
    border-bottom: 1px solid var(--line); font-weight: 600; }
  header button { background: none; border: 0; color: inherit; font-size: 20px; cursor: pointer; }
  .messages { flex: 1; overflow-y: auto; padding: 12px; display: flex;
    flex-direction: column; gap: 8px; }
  .msg { max-width: 85%; padding: 8px 12px; border-radius: 12px; white-space: pre-wrap;
    overflow-wrap: anywhere; font-size: 14px; line-height: 1.4; }
  .msg.user { align-self: flex-end; background: var(--accent); color: var(--on-accent); }
  .msg.assistant { align-self: flex-start; background: var(--chip); color: var(--text); }
  .msg.error { align-self: flex-start; background: #3b1f24; color: #fca5a5; }
  .sources { align-self: flex-start; font-size: 12px; color: var(--muted); }
  .typing { padding: 0 16px 8px; font-size: 12px; color: var(--muted); }
  .typing[hidden] { display: none; }
  form { display: flex; gap: 8px; padding: 12px; border-top: 1px solid var(--line); }
  input { flex: 1; padding: 8px 12px; border: 1px solid var(--line); border-radius: 8px;
    background: var(--bg); color: var(--text); font-size: 14px; }
  input::placeholder { color: var(--muted); }
  form button { padding: 8px 14px; border: 0; border-radius: 8px; font-weight: 600;
    background: var(--accent); color: var(--on-accent); cursor: pointer; }
  button:disabled, input:disabled { opacity: 0.6; cursor: not-allowed; }
  :focus-visible { outline: 2px solid #7fe0a6; outline-offset: 2px; }
</style>
  <button class="bubble" type="button" aria-label="Abrir chat" aria-expanded="false">💬</button>
  <section class="panel" role="dialog" aria-label="Chat con el asistente de Victor" hidden>
    <header>
      <span>Preguntale a mi asistente</span>
      <button class="close" type="button" aria-label="Cerrar chat">×</button>
    </header>
    <div class="messages" role="log" aria-live="polite"></div>
    <div class="typing" role="status" hidden>Escribiendo…</div>
    <form>
      <input type="text" maxlength="500" placeholder="Escribí tu pregunta…"
        aria-label="Tu pregunta" autocomplete="off" />
      <button type="submit">Enviar</button>
    </form>
  </section>
`;function m(e,t){let n=e.querySelector(t);if(n===null)throw Error(`Falta el elemento ${t} en el widget.`);return n}function h(e){let t=document.createElement(`div`);t.id=`ask-victor-widget`;let n=t.attachShadow({mode:`open`});n.innerHTML=p,document.body.append(t);let r=m(n,`.bubble`),i=m(n,`.panel`),a=m(n,`.close`),o=m(n,`.messages`),s=m(n,`.typing`),c=m(n,`form`),l=m(n,`input`),u=m(n,`form button`),d=null,f=!1;function h(e){f=e,i.hidden=!e,r.setAttribute(`aria-expanded`,String(e)),r.setAttribute(`aria-label`,e?`Cerrar chat`:`Abrir chat`),(e?l:r).focus()}function g(e){l.disabled=e,u.disabled=e,s.hidden=!e}function _(e,t){let n=document.createElement(`div`);return n.className=`msg ${e}`,n.textContent=t,e===`error`&&n.setAttribute(`role`,`alert`),o.append(n),o.scrollTop=o.scrollHeight,n}return _(`assistant`,`¡Hola! Soy el asistente de Victor. Preguntame sobre su perfil.`),r.addEventListener(`click`,()=>h(!f)),a.addEventListener(`click`,()=>h(!1)),i.addEventListener(`keydown`,e=>{e.key===`Escape`&&h(!1)}),c.addEventListener(`submit`,t=>{t.preventDefault();let n=l.value.trim();n===``||l.disabled||(l.value=``,e(n))}),{addUserMessage(e){_(`user`,e)},startAssistantMessage(){d=_(`assistant`,``),g(!0)},appendToken(e){d!==null&&(d.textContent+=e,o.scrollTop=o.scrollHeight)},replaceAnswer(e){d!==null&&(d.textContent=e,o.scrollTop=o.scrollHeight)},setSources(e){if(e.length===0)return;let t=document.createElement(`div`);t.className=`sources`,t.textContent=`Fuentes: ${e.join(`, `)}`,o.append(t)},showError(e){d!==null&&d.textContent===``&&d.remove(),_(`error`,e)},finish(){d=null,g(!1),l.focus()}}}var g=f();function _(){if(g===null){console.error(`[ask-victor] Falta un atributo data-api válido en el <script> del widget.`);return}let e=d(h(t=>{e(t)}),g)}document.readyState===`loading`?document.addEventListener(`DOMContentLoaded`,_):_()})();