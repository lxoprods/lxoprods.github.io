// Page cartes cadeaux
function toggleMenu() {
  var nav = document.getElementById('navLinks');
  var btn = document.querySelector('.mobile-menu-btn');
  nav.classList.toggle('open');
  btn.textContent = nav.classList.contains('open') ? '✕' : '☰';
}
function showToast(msg, type) {
  var t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast show ' + (type || '');
  setTimeout(function () { t.className = 'toast'; }, 3500);
}

// ===== CARTES CADEAUX =====
// Liens de paiement Stripe (à remplir une fois le compte Stripe créé)
var GIFT_LINKS = { A2: '', A3: '', B2: '', B3: '' };

document.querySelectorAll('[data-gift]').forEach(function (btn) {
  var url = GIFT_LINKS[btn.getAttribute('data-gift')];
  if (url) { btn.href = url; btn.target = '_blank'; btn.rel = 'noopener'; }
  else btn.addEventListener('click', function (e) { e.preventDefault(); showToast('Paiement en ligne bientôt disponible. Appelez-nous au 06 13 25 17 20.', 'success'); });
});

// Neige légère dans la section cartes cadeaux
(function () {
  var box = document.querySelector('.gift-snow');
  if (!box || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var n = window.innerWidth < 768 ? 18 : 40;
  for (var i = 0; i < n; i++) {
    var s = document.createElement('i');
    var size = 2 + Math.random() * 3;
    s.style.left = (Math.random() * 100) + '%';
    s.style.width = s.style.height = size + 'px';
    s.style.opacity = (0.25 + Math.random() * 0.5).toFixed(2);
    s.style.animationDuration = (12 + Math.random() * 14) + 's';
    s.style.animationDelay = (-Math.random() * 26) + 's';
    box.appendChild(s);
  }
})();

// Retourner les cartes cadeaux au toucher / clavier
function flipCard(el) {
  if (el.classList.contains('flipped')) { el.classList.remove('flipped'); el.classList.add('unflipped'); }
  else { el.classList.remove('unflipped'); el.classList.add('flipped'); }
}
document.querySelectorAll('.gift-flip').forEach(function (el) {
  el.addEventListener('click', function () { flipCard(el); });
  el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flipCard(el); } });
});

// Dévoilement des cartes cadeaux : apparition (recto) puis retournement une à une
(function () {
  var offers = Array.prototype.slice.call(document.querySelectorAll('.gift-offer'));
  if (!offers.length) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var next = 0, timers = [];
  function show(o) { o.classList.remove('gift-pending'); o.querySelector('.gift-flip').classList.add('flipped'); }
  if (reduce || !('IntersectionObserver' in window)) { offers.forEach(show); return; }
  function schedule(o) {
    var now = Date.now(), at = Math.max(now, next);
    next = at + 450;
    timers.push(setTimeout(function () { o.classList.remove('gift-pending'); }, at - now));
    timers.push(setTimeout(function () { o.querySelector('.gift-flip').classList.add('flipped'); }, at - now + 1000));
  }
  var io = new IntersectionObserver(function (entries) {
    entries.filter(function (e) { return e.isIntersecting; })
      .sort(function (a, b) { return offers.indexOf(a.target) - offers.indexOf(b.target); })
      .forEach(function (e) { io.unobserve(e.target); schedule(e.target); });
  }, { threshold: 0.35 });
  offers.forEach(function (o) { io.observe(o); });
})();
