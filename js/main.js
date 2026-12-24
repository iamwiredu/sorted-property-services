// Sample site scripts (shared by the concept projects)
document.documentElement.classList.add('js');
var REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Header state once the page scrolls
(function () {
  var header = document.querySelector('.site-header');
  if (!header) return;
  var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 8); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
})();

// Mobile menu: toggle, close on Escape or when a link is chosen
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (!toggle || !nav) return;
  var setOpen = function (open) {
    nav.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  toggle.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); toggle.focus(); }
  });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
})();

// Scroll reveals (.rv). Groups with data-stagger reveal in turn. Nothing is hidden without JS.
(function () {
  document.querySelectorAll('[data-stagger]').forEach(function (group) {
    var step = parseInt(group.getAttribute('data-stagger'), 10) || 90;
    group.querySelectorAll(':scope > .rv, :scope > li.rv').forEach(function (el, i) {
      el.style.setProperty('--d', (i * step) + 'ms');
    });
  });
  var items = document.querySelectorAll('.rv');
  if (REDUCE || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  items.forEach(function (el) { io.observe(el); });
})();

// Gentle parallax on the hero photo (desktop only)
(function () {
  var img = document.querySelector('.hero-img img');
  if (!img || REDUCE || window.innerWidth < 960) return;
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = Math.min(window.scrollY, 800);
      img.style.transform = 'translateY(' + (y * 0.08) + 'px) scale(1.06)';
      ticking = false;
    });
  }, { passive: true });
})();

// Footer year
(function () {
  var el = document.getElementById('year');
  if (el) el.textContent = new Date().getFullYear();
})();

// Pre-select job type when arriving from a service link, e.g. quote.html?job=greenwaste
(function () {
  var select = document.getElementById('job-type');
  if (!select) return;
  var job = new URLSearchParams(window.location.search).get('job');
  if (!job) return;
  for (var i = 0; i < select.options.length; i++) {
    if (select.options[i].value === job) { select.selectedIndex = i; break; }
  }
})();

// Photo preview on the quote form
(function () {
  var input = document.getElementById('photos');
  var preview = document.getElementById('photo-preview');
  if (!input || !preview) return;
  input.addEventListener('change', function () {
    preview.innerHTML = '';
    Array.prototype.slice.call(input.files, 0, 6).forEach(function (file, i) {
      if (!file.type.match(/^image\//)) return;
      var img = document.createElement('img');
      img.alt = 'Selected photo: ' + file.name;
      img.src = URL.createObjectURL(file);
      img.style.animationDelay = (i * 60) + 'ms';
      preview.appendChild(img);
    });
  });
})();

// Quote form: PLACEHOLDER. Not connected to email or any service yet. Nothing is sent.
(function () {
  var form = document.getElementById('quote-form');
  var msg = document.getElementById('form-message');
  if (!form || !msg) return;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    msg.classList.add('show');
    msg.focus();
  });
})();
