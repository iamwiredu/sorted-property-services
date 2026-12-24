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

// Quote form: opens a text message to Frank with the details filled in.
(function () {
  var form = document.getElementById('quote-form');
  var msg = document.getElementById('form-message');
  if (!form || !msg) return;
  function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    var job = document.getElementById('job-type');
    var lines = [
      'Quote request',
      'Name: ' + val('name'),
      'Phone: ' + val('phone'),
      'Suburb: ' + val('suburb'),
      'Job: ' + (job ? job.options[job.selectedIndex].text : '')
    ];
    if (val('details')) lines.push('Details: ' + val('details'));
    msg.classList.add('show');
    msg.focus();
    window.location.href = 'sms:+61420493946?&body=' + encodeURIComponent(lines.join('\n'));
  });
})();

// ===== Motion add-ons =====
// All of these leave content fully visible without JavaScript and do nothing when reduced motion is on.
var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Headings marked data-words reveal word by word (each word slides up out of a mask).
(function () {
  var heads = document.querySelectorAll('[data-words]');
  if (!heads.length || REDUCED) return;
  heads.forEach(function (h) {
    var idx = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var outer = document.createElement('span');
            outer.className = 'w';
            var inner = document.createElement('span');
            inner.textContent = part;
            inner.style.setProperty('--i', idx++);
            outer.appendChild(inner);
            frag.appendChild(outer);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) {
          walk(n);
        }
      });
    })(h);
    h.classList.add('words-ready');
  });
  var show = function (el) { el.classList.add('words-in'); };
  if (!('IntersectionObserver' in window)) { heads.forEach(show); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  heads.forEach(function (h) {
    if (h.hasAttribute('data-words-now')) requestAnimationFrame(function () { requestAnimationFrame(function () { show(h); }); });
    else io.observe(h);
  });
})();

// Photos marked .curtain are uncovered by a colour panel sliding away.
(function () {
  var els = document.querySelectorAll('.curtain');
  if (!els.length) return;
  if (REDUCED || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('open'); }); return; }
  document.documentElement.classList.add('curtains');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('open'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px 15% 0px' });
  els.forEach(function (e) { io.observe(e); });
  // Safety net: never leave a photo covered.
  window.addEventListener('load', function () { setTimeout(function () { els.forEach(function (e) { e.classList.add('open'); }); }, 4000); });
})();

// Lists marked data-preview show the row's photo following the cursor (desktop, mouse only).
(function () {
  var list = document.querySelector('[data-preview]');
  if (!list || REDUCED || !window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 960px)').matches) return;
  var box = document.createElement('div');
  box.className = 'cursor-preview';
  box.setAttribute('aria-hidden', 'true');
  var img = document.createElement('img');
  img.alt = '';
  box.appendChild(img);
  document.body.appendChild(box);
  var x = 0, y = 0, cx = 0, cy = 0, running = false;
  var loop = function () {
    cx += (x - cx) * 0.18; cy += (y - cy) * 0.18;
    box.style.transform = 'translate(' + (cx + 24) + 'px,' + (cy - 90) + 'px)';
    if (running) requestAnimationFrame(loop);
  };
  list.querySelectorAll('a').forEach(function (a) {
    var src = a.querySelector('img');
    a.addEventListener('mouseenter', function () {
      if (src) img.src = src.getAttribute('src');
      box.classList.add('show');
    });
  });
  list.addEventListener('mousemove', function (e) {
    x = e.clientX; y = e.clientY;
    if (!running) { running = true; cx = x; cy = y; requestAnimationFrame(loop); }
  });
  list.addEventListener('mouseleave', function () { box.classList.remove('show'); running = false; });
})();

// Numbers marked data-count count up when they scroll into view.
(function () {
  var nums = document.querySelectorAll('[data-count]');
  if (!nums.length || REDUCED || !('IntersectionObserver' in window)) return;
  var run = function (el) {
    var target = parseInt(el.getAttribute('data-count'), 10), start = null, dur = 1400;
    var tick = function (ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
  }, { threshold: 0.6 });
  nums.forEach(function (el) { io.observe(el); });
})();
