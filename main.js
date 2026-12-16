// Nav móvil (hamburguesa)
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');
if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });
  navLinks.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => navLinks.classList.remove('open'));
  });
}

// Marca el link activo según la página actual
const currentPage = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-links a').forEach((a) => {
  const href = a.getAttribute('href');
  if (href === currentPage) a.setAttribute('aria-current', 'page');
});

// Revelado 3D de "escenas" al entrar en viewport (una sola vez cada una).
// threshold bajo (no 0.2): algunas escenas son bloques largos (la lista de
// publicaciones, por ejemplo) — pedir que el 20% de un bloque así esté
// visible significaba scrollear mucho más de lo normal antes de que
// aparezca, dejando esa sección "invisible" en la práctica. Con un umbral
// casi en 0, alcanza con que la escena empiece a asomar en pantalla.
const scenes = document.querySelectorAll('.scene');
if ('IntersectionObserver' in window && scenes.length) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0, rootMargin: '0px 0px -5% 0px' }
  );
  scenes.forEach((scene) => io.observe(scene));
} else {
  scenes.forEach((scene) => scene.classList.add('in-view'));
}

// La transición de "vuelta de página" entre las páginas del sitio se activa
// por CSS (@view-transition { navigation: auto; } en styles.css) — es la
// API nativa de navegación entre documentos, no hace falta JS acá.

const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ============================================================
// VISTA PREVIA EMERGENTE — al pasar el mouse sobre una ficha con
// [data-preview], su infografía aparece en grande centrada en
// pantalla (.hover-preview), sin necesidad de clic. En táctil, donde
// no existe :hover, tocar la ficha cumple el mismo rol (toggle) y
// tocar afuera la cierra.
// ============================================================
const hoverPreview = document.querySelector('.hover-preview');
if (hoverPreview) {
  const previewImg = hoverPreview.querySelector('img');
  const closeBtn = hoverPreview.querySelector('.hover-preview-close');
  let activeCard = null;

  const showPreview = (card, src, alt) => {
    previewImg.src = src;
    previewImg.alt = alt || '';
    hoverPreview.classList.add('is-open');
    activeCard = card;
  };
  const hidePreview = () => {
    hoverPreview.classList.remove('is-open');
    activeCard = null;
  };

  // En equipos con mouse real usamos SOLO hover; en táctil, SOLO clic/toque.
  // Mezclar los dos en el mismo dispositivo es lo que rompía el toque: en
  // touch, el navegador a veces dispara un mouseenter fantasma justo antes
  // del click, así que si el click además "togglea" contra ese estado,
  // termina abriendo y cerrando en el mismo toque.
  const supportsHover = window.matchMedia('(hover: hover)').matches;
  document.querySelectorAll('[data-preview]').forEach((card) => {
    const src = card.getAttribute('data-preview');
    const alt = card.getAttribute('data-preview-alt');
    if (supportsHover) {
      card.addEventListener('mouseenter', () => showPreview(card, src, alt));
      card.addEventListener('mouseleave', hidePreview);
    } else {
      card.addEventListener('click', () => {
        if (activeCard === card) hidePreview();
        else showPreview(card, src, alt);
      });
    }
  });
  closeBtn && closeBtn.addEventListener('click', hidePreview);
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-preview]') && !e.target.closest('.hover-preview-close')) hidePreview();
  });
}

// ============================================================
// IDIOMA — el botón ES/EN del nav guarda la elección (localStorage
// 'site-lang'). El script en el <head> de cada página lo lee antes
// de pintar la página y redirige a la versión correspondiente si
// existe, así la elección queda para todo el sitio, no por sección.
// ============================================================
document.querySelectorAll('[data-lang-switch]').forEach((link) => {
  link.addEventListener('click', () => {
    localStorage.setItem('site-lang', link.getAttribute('data-lang-switch'));
  });
});
