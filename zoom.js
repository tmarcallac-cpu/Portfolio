/* AMPLIAR IMÁGENES
   Uso: enlazar zoom.css y zoom.js, y poner data-zoom en cada <img> que se pueda ampliar.
   Con data-zoom="ruta" se abre otro archivo en lugar del de la página.
   No depende del marco: si el contenedor recorta márgenes de la imagen, la vista ampliada muestra lo mismo que se ve. */
(function(){
  var images = document.querySelectorAll('img[data-zoom]');
  if(!images.length || !window.HTMLDialogElement) return;

  function icon(size, path){
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">' + path + '</svg>';
  }

  var view = document.createElement('dialog');
  view.className = 'zoom-view';
  view.setAttribute('role', 'dialog');
  view.setAttribute('aria-modal', 'true');
  view.innerHTML =
    '<button class="zoom-close" type="button" aria-label="Cerrar">' + icon(20, '<path d="M6 6l12 12M18 6L6 18"/>') + '</button>' +
    '<div class="zoom-scroll" tabindex="-1"><div class="zoom-stage"><button class="zoom-frame" type="button"><img alt=""></button></div></div>';
  document.body.appendChild(view);

  var closeBtn = view.querySelector('.zoom-close');
  var scroller = view.querySelector('.zoom-scroll');
  var stage = view.querySelector('.zoom-stage');
  var frame = view.querySelector('.zoom-frame');
  var big = frame.querySelector('img');
  var opener = null, crop = null, detail = false;

  /* Parte de la imagen que se ve en la página, en proporción de 0 a 1 */
  function visiblePart(button, img){
    var b = button.getBoundingClientRect(), i = img.getBoundingClientRect();
    var x = Math.max(0, b.left - i.left), y = Math.max(0, b.top - i.top);
    var w = Math.min(i.right, b.right) - Math.max(i.left, b.left);
    var h = Math.min(i.bottom, b.bottom) - Math.max(i.top, b.top);
    if(!i.width || !i.height || w <= 0 || h <= 0) return {x:0, y:0, w:1, h:1};
    return {x:x / i.width, y:y / i.height, w:w / i.width, h:h / i.height};
  }

  function resize(){
    if(!view.open || !big.naturalWidth) return;
    var pad = parseFloat(getComputedStyle(stage).paddingLeft) * 2;
    var full = big.naturalWidth * crop.w;
    var fit = Math.min(scroller.clientWidth - pad, full);
    var width = !detail ? fit : full > fit * 1.1 ? full : fit * 1.5; /* al 100%, y si ya cabía entera se acerca un poco más */
    var imgW = width / crop.w, imgH = imgW * big.naturalHeight / big.naturalWidth;
    frame.style.width = width + 'px';
    frame.style.height = imgH * crop.h + 'px';
    big.style.width = imgW + 'px';
    big.style.left = -crop.x * imgW + 'px';
    big.style.top = -crop.y * imgH + 'px';
    frame.classList.toggle('is-detail', detail);
    frame.setAttribute('aria-label', detail ? 'Alejar imagen' : 'Acercar imagen');
  }

  function open(button, img){
    opener = button;
    crop = visiblePart(button, img);
    detail = window.matchMedia('(max-width:760px)').matches; /* en móvil se abre directamente a tamaño completo */
    view.setAttribute('aria-label', img.alt || 'Imagen ampliada');
    var root = document.documentElement, bar = window.innerWidth - root.clientWidth;
    root.style.overflow = 'hidden';
    if(bar > 0) document.body.style.paddingRight = bar + 'px';
    big.src = img.getAttribute('data-zoom') || img.currentSrc || img.src;
    view.showModal();
    closeBtn.focus();
    scroller.scrollTo(0, 0);
    resize();
  }

  big.addEventListener('load', resize);
  window.addEventListener('resize', resize);

  /* Acercar o alejar, manteniendo a la vista el punto pulsado */
  frame.addEventListener('click', function(e){
    var r = frame.getBoundingClientRect(), mouse = e.detail > 0;
    var px = mouse ? (e.clientX - r.left) / r.width : .5, py = mouse ? (e.clientY - r.top) / r.height : 0;
    detail = !detail;
    resize();
    var n = frame.getBoundingClientRect();
    scroller.scrollBy({left:n.left + px * n.width - scroller.clientWidth / 2, top:n.top + py * n.height - scroller.clientHeight / 2, behavior:'instant'});
  });

  closeBtn.addEventListener('click', function(){ view.close(); });
  scroller.addEventListener('click', function(e){ if(!frame.contains(e.target)) view.close(); });
  view.addEventListener('keydown', function(e){
    if(e.key === 'Escape'){ e.preventDefault(); view.close(); }
    if(e.key === 'Tab'){ /* solo hay dos controles, el foco alterna entre ellos */
      e.preventDefault();
      (document.activeElement === closeBtn ? frame : closeBtn).focus({preventScroll:true});
    }
  });
  view.addEventListener('close', function(){
    document.documentElement.style.overflow = '';
    document.body.style.paddingRight = '';
    big.removeAttribute('src');
    if(opener) opener.focus({preventScroll:true});
    opener = null;
  });

  images.forEach(function(img, n){
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'zoom-btn';
    button.setAttribute('aria-label', 'Ampliar imagen');
    if(!img.id) img.id = 'zoom-img-' + (n + 1);
    button.setAttribute('aria-describedby', img.id); /* así se sigue leyendo el alt */
    img.parentNode.insertBefore(button, img);
    button.appendChild(img);
    button.insertAdjacentHTML('beforeend', '<span class="zoom-icon">' + icon(15, '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.8-4.8M10.5 8v5M8 10.5h5"/>') + '</span>');
    button.addEventListener('click', function(){ open(button, img); });
  });
})();
