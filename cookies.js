/* Aviso de cookies: Microsoft Clarity solo se carga si el visitante acepta. */
(function () {
  var CLAVE = 'cookies-analitica'; // "aceptado" | "rechazado"

  function leerEleccion() {
    try { return localStorage.getItem(CLAVE); } catch (e) { return null; }
  }
  function guardarEleccion(valor) {
    try { localStorage.setItem(CLAVE, valor); } catch (e) {}
  }

  function cargarClarity() {
    (function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
    })(window, document, "clarity", "script", "1013xaftiyq");
  }

  var eleccion = leerEleccion();
  if (eleccion === 'aceptado') { cargarClarity(); return; }
  if (eleccion === 'rechazado') return;

  var ingles = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
  var textos = ingles
    ? { zona: 'Cookie notice', aviso: 'This website uses analytics cookies to improve the experience.', si: 'Accept', no: 'Decline' }
    : { zona: 'Aviso de cookies', aviso: 'Esta web utiliza cookies de analítica para mejorar la experiencia.', si: 'Aceptar', no: 'Rechazar' };

  /* Colores propios para que funcione también en las páginas sin modo oscuro */
  var estilos = document.createElement('style');
  estilos.textContent = [
    '#aviso-cookies{--ac-fondo:#DDE3FB; --ac-texto:#15161A; --ac-borde:#B4C0F2; --ac-borde-btn:#666B88; --ac-hover:#CBD4F8; --ac-btn:#15161A; --ac-btn-texto:#FFFFFF; --ac-foco:#4A5FE8;',
    '  position:fixed; right:20px; bottom:20px; z-index:9000; box-sizing:border-box; width:300px; margin:0; padding:14px 16px;',
    '  background:var(--ac-fondo); color:var(--ac-texto); border:1px solid var(--ac-borde); border-radius:14px; box-shadow:0 12px 32px rgba(0,0,0,.22);',
    "  font-family:'IBM Plex Sans', system-ui, sans-serif; font-size:13px; line-height:1.5; text-align:left;",
    '  opacity:0; transition:opacity .4s ease;}',
    '[data-theme="dark"] #aviso-cookies{--ac-fondo:#3A3266; --ac-texto:#F4F2ED; --ac-borde:#5F559B; --ac-borde-btn:#A9A2D0; --ac-hover:#4A4180; --ac-btn:#F4F2ED; --ac-btn-texto:#151318; --ac-foco:#C9C5FF;}',
    '#aviso-cookies.visible{opacity:1;}',
    '#aviso-cookies p{margin:0 0 12px; padding:0; max-width:none; font:inherit; color:inherit;}',
    '#aviso-cookies div{display:flex; gap:8px;}',
    '#aviso-cookies button{margin:0; padding:6px 14px; width:auto; height:auto; border:1px solid var(--ac-borde-btn); border-radius:7px; background:transparent; color:var(--ac-texto); font:500 13px/1.4 \'IBM Plex Sans\', system-ui, sans-serif; cursor:pointer; transition:background .2s ease, opacity .2s ease;}',
    '#aviso-cookies button:hover{background:var(--ac-hover);}',
    '#aviso-cookies button.aceptar{background:var(--ac-btn); border-color:var(--ac-btn); color:var(--ac-btn-texto);}',
    '#aviso-cookies button.aceptar:hover{opacity:.85;}',
    '#aviso-cookies button:focus-visible{outline:2px solid var(--ac-foco); outline-offset:2px;}',
    '@media (max-width:600px){',
    '  #aviso-cookies{left:12px; right:12px; bottom:12px; width:auto;}',
    '  html.con-aviso-cookies{padding-bottom:130px;}', /* deja llegar al final de la página sin que la tarjeta lo tape */
    '}',
    '@media (prefers-reduced-motion:reduce){#aviso-cookies{transition:none;}}',
    '@media print{#aviso-cookies{display:none;}}'
  ].join('\n');
  document.head.appendChild(estilos);

  var aviso = document.createElement('section');
  aviso.id = 'aviso-cookies';
  aviso.setAttribute('aria-label', textos.zona);

  var parrafo = document.createElement('p');
  parrafo.textContent = textos.aviso;

  function crearBoton(texto, clase, valor) {
    var boton = document.createElement('button');
    boton.type = 'button';
    boton.className = clase;
    boton.textContent = texto;
    boton.addEventListener('click', function () { elegir(valor); });
    return boton;
  }
  var botones = document.createElement('div');
  botones.appendChild(crearBoton(textos.si, 'aceptar', 'aceptado'));
  botones.appendChild(crearBoton(textos.no, 'rechazar', 'rechazado'));

  aviso.appendChild(parrafo);
  aviso.appendChild(botones);
  document.body.appendChild(aviso);
  document.documentElement.classList.add('con-aviso-cookies');
  setTimeout(function () { aviso.classList.add('visible'); }, 50);

  var elegido = false;
  function elegir(valor) {
    if (elegido) return; // evita cargar Clarity dos veces con un doble clic
    elegido = true;
    guardarEleccion(valor);
    if (valor === 'aceptado') cargarClarity();
    aviso.classList.remove('visible');
    document.documentElement.classList.remove('con-aviso-cookies');
    setTimeout(function () { aviso.remove(); }, 400);
  }
})();
