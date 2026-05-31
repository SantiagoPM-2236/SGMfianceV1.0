function getPaleta() { return localStorage.getItem('paleta') || 'normal'; }
function getModo()   { return localStorage.getItem('modo')   || 'claro';  }

function aplicarTema(paleta, modo) {
  document.body.className = paleta === 'normal' ? modo : `${paleta} ${modo}`;
  localStorage.setItem('paleta', paleta);
  localStorage.setItem('modo', modo);

  const moon = document.getElementById('icon-moon');
  const sun  = document.getElementById('icon-sun');
  if (moon) moon.style.display = modo === 'oscuro' ? 'none'  : 'block';
  if (sun)  sun.style.display  = modo === 'oscuro' ? 'block' : 'none';

  _actualizarPopupEstado();
}

function toggleTema() {
  aplicarTema(getPaleta(), getModo() === 'oscuro' ? 'claro' : 'oscuro');
}

function seleccionarPaleta(paleta) {
  aplicarTema(paleta, getModo());
}

function togglePopupTemas() {
  const popup = document.getElementById('popup-temas');
  if (!popup) return;
  const abierto = popup.style.display === 'block';
  popup.style.display = abierto ? 'none' : 'block';
  if (!abierto) _actualizarPopupEstado();
}

function _actualizarPopupEstado() {
  const paleta = getPaleta();
  const modo   = getModo();
  ['normal', 'calido', 'invierno'].forEach(p => {
    const btn = document.getElementById('tema-btn-' + p);
    if (btn) btn.classList.toggle('tema-btn-activo', p === paleta);
  });
  const chk = document.getElementById('popup-modo-toggle');
  if (chk) chk.checked = modo === 'oscuro';
}

function toggleMenu() {
  document.getElementById('nav-menu').classList.toggle('nav-open');
  document.getElementById('hamburger').classList.toggle('active');
}

function cerrarMenu() {
  const menu = document.getElementById('nav-menu');
  const hb   = document.getElementById('hamburger');
  if (menu) menu.classList.remove('nav-open');
  if (hb)   hb.classList.remove('active');
}

document.addEventListener('click', function(e) {
  // Cerrar popup de temas al hacer clic fuera
  const popup = document.getElementById('popup-temas');
  const nav   = document.getElementById('btn-temas-nav');
  if (popup && nav && popup.style.display === 'block') {
    if (!popup.contains(e.target) && !nav.contains(e.target)) {
      popup.style.display = 'none';
    }
  }
  // Cerrar menú hamburguesa al hacer clic fuera
  const menu   = document.getElementById('nav-menu');
  const hb     = document.getElementById('hamburger');
  const navbar = document.querySelector('.navbar');
  if (menu && menu.classList.contains('nav-open') && navbar && !navbar.contains(e.target)) {
    cerrarMenu();
  }
});
