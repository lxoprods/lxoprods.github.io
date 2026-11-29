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
var GIFT_LINKS = {
  A2: 'https://buy.stripe.com/00wfZg1HF2oe8eK7cFao800',
  A3: 'https://buy.stripe.com/3cI6oGdqn3si9iOaoRao801',
  B2: 'https://buy.stripe.com/dRm3cufyvaUK2Uq8gJao802',
  B3: 'https://buy.stripe.com/eVq4gy3PNd2SeD8aoRao803'
};

document.querySelectorAll('[data-gift]').forEach(function (btn) {
  var url = GIFT_LINKS[btn.getAttribute('data-gift')];
  if (url) { btn.href = url; }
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
  if (window.matchMedia('(hover: hover)').matches) return; // à la souris : le survol suffit
  el.classList.toggle('flipped');
}
document.querySelectorAll('.gift-flip').forEach(function (el) {
  el.addEventListener('click', function () { flipCard(el); });
  el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flipCard(el); } });
});

// Apparition des cartes cadeaux, une à une (recto visible, verso au survol)
(function () {
  var offers = Array.prototype.slice.call(document.querySelectorAll('.gift-offer'));
  if (!offers.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    offers.forEach(function (o) { o.classList.remove('gift-pending'); }); return;
  }
  var next = 0;
  var io = new IntersectionObserver(function (entries) {
    entries.filter(function (e) { return e.isIntersecting; })
      .sort(function (a, b) { return offers.indexOf(a.target) - offers.indexOf(b.target); })
      .forEach(function (e) {
        io.unobserve(e.target);
        var now = Date.now(), at = Math.max(now, next); next = at + 220;
        setTimeout(function () { e.target.classList.remove('gift-pending'); }, at - now);
      });
  }, { threshold: 0.15 });
  offers.forEach(function (o) { io.observe(o); });
})();
