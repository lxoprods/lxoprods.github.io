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

// ===== PANIER DES CARTES CADEAUX =====
var PANIER_API = 'https://capsule-panier.serveur-panier.workers.dev';
var CARTES = {
  A2: { s: 'A', h: '2', prix: 100 }, A3: { s: 'A', h: '3', prix: 150 },
  B2: { s: 'B', h: '2', prix: 70 },  B3: { s: 'B', h: '3', prix: 105 }
};
var panier = (function () { try { return JSON.parse(localStorage.getItem('lcs-panier') || '{}') || {}; } catch (e) { return {}; } })();
function savePanier() { try { localStorage.setItem('lcs-panier', JSON.stringify(panier)); } catch (e) {} }
function euros(n) { return n.toLocaleString('fr-FR') + ' €'; }

var cartDrawer = document.getElementById('cartDrawer'), cartOverlay = document.getElementById('cartOverlay');
function openCart() {
  cartOverlay.hidden = false; requestAnimationFrame(function () { cartOverlay.classList.add('show'); cartDrawer.classList.add('open'); });
  cartDrawer.setAttribute('aria-hidden', 'false'); document.body.classList.add('cart-lock');
}
function closeCart() {
  cartOverlay.classList.remove('show'); cartDrawer.classList.remove('open'); cartDrawer.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('cart-lock'); setTimeout(function () { cartOverlay.hidden = true; }, 350);
}
function miniCard() {
  return '<div class="cart-mini"><img src="/images/logo-3d.jpg" alt=""></div>';
}
function renderCart() {
  var ids = Object.keys(CARTES).filter(function (k) { return panier[k] > 0; });
  var count = ids.reduce(function (t, k) { return t + panier[k]; }, 0);
  var total = ids.reduce(function (t, k) { return t + panier[k] * CARTES[k].prix; }, 0);
  var badge = document.getElementById('cartCount');
  badge.textContent = count; badge.hidden = count === 0;
  document.getElementById('cartSub').textContent = count ? count + (count > 1 ? ' cartes' : ' carte') : '';
  document.getElementById('cartItems').innerHTML = ids.map(function (k) {
    var c = CARTES[k];
    return '<div class="cart-item" data-id="' + k + '"><div class="cart-thumb">' + miniCard(c) + '</div><div class="cart-info">' +
      '<div class="cart-top"><div class="cart-name">Studio <i>' + c.s + '</i> · ' + c.h + ' heures</div><div class="cart-line">' + euros(panier[k] * c.prix) + '</div></div>' +
      '<div class="cart-unit">' + euros(c.prix) + ' l\'unité · avec Ingénieur du son</div>' +
      '<div class="cart-actions"><div class="cart-qty"><button type="button" data-q="-1" aria-label="Retirer une carte">−</button><span>' + panier[k] + '</span><button type="button" data-q="1" aria-label="Ajouter une carte">+</button></div>' +
      '<button type="button" class="cart-remove">Retirer</button></div></div></div>';
  }).join('');
  document.getElementById('cartItems').hidden = count === 0;
  document.getElementById('cartEmpty').hidden = count > 0;
  document.getElementById('cartFoot').hidden = count === 0;
  document.getElementById('cartTotal').textContent = euros(total);
  document.getElementById('cartPay').textContent = 'Payer · ' + euros(total);
  document.getElementById('cartError').hidden = true;
}
document.querySelectorAll('[data-gift]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var k = btn.getAttribute('data-gift');
    panier[k] = Math.min(10, (panier[k] || 0) + 1); savePanier(); renderCart();
    var badge = document.getElementById('cartCount'); badge.classList.remove('bump'); void badge.offsetWidth; badge.classList.add('bump');
    openCart();
  });
});
document.getElementById('cartItems').addEventListener('click', function (e) {
  var row = e.target.closest('.cart-item'); if (!row) return;
  var k = row.getAttribute('data-id');
  if (e.target.closest('.cart-remove')) panier[k] = 0;
  var q = e.target.closest('[data-q]');
  if (q) panier[k] = Math.max(0, Math.min(10, (panier[k] || 0) + Number(q.getAttribute('data-q'))));
  if (!panier[k]) delete panier[k];
  savePanier(); renderCart();
});
document.getElementById('cartBtn').addEventListener('click', openCart);
document.getElementById('cartClose').addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cartDrawer.classList.contains('open')) closeCart(); });
document.getElementById('cartPay').addEventListener('click', function () {
  var pay = this, err = document.getElementById('cartError');
  var items = Object.keys(panier).filter(function (k) { return CARTES[k] && panier[k] > 0; }).map(function (k) { return { id: k, qty: panier[k] }; });
  if (!items.length) return;
  pay.disabled = true; pay.textContent = 'Redirection vers le paiement…'; err.hidden = true;
  fetch(PANIER_API + '/checkout', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items: items, test: location.hostname === 'localhost' })
  }).then(function (r) { return r.json(); }).then(function (d) {
    if (d && d.url) { location.href = d.url; return; }
    throw new Error(d && d.error);
  }).catch(function (e) {
    err.textContent = (e && e.message) || 'Le paiement n\'a pas pu être lancé. Réessayez ou appelez le 06 13 25 17 20.';
    err.hidden = false; pay.disabled = false; renderCart(); err.hidden = false;
  });
});
renderCart();
// Retour arrière (depuis Stripe ou après un achat) : on relit le panier et on débloque le bouton
window.addEventListener('pageshow', function (e) {
  if (!e.persisted) return;
  try { panier = JSON.parse(localStorage.getItem('lcs-panier') || '{}') || {}; } catch (er) { panier = {}; }
  document.getElementById('cartPay').disabled = false;
  renderCart();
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
