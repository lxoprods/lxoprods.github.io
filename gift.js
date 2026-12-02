// Page après paiement : une carte cadeau par carte achetée, à personnaliser, télécharger ou imprimer
(function () {
  var PANIER_API = 'https://capsule-panier.serveur-panier.workers.dev';
  var FORMULES = { A2: ['A', '2'], A3: ['A', '3'], B2: ['B', '2'], B3: ['B', '3'] };
  var FRONT = "<div class=\"gift-card gc-front\">\n            <img src=\"/images/logo-3d.jpg\" class=\"gc-front-logo\" alt=\"La Capsule Studio\">\n            <div class=\"gc-front-name\"><span>STUDIO <i>{{S}}</i></span><span class=\"gc-dot\"></span><span class=\"gc-front-hours\">{{H}} HEURES</span></div>\n            <div class=\"gc-front-line\"></div>\n            <div class=\"gc-front-title\">Carte cadeau</div>\n          </div>";
  var BACK = "<div class=\"gift-card gc-back\">\n            <div class=\"gc-head\"><img src=\"/images/logo-3d.jpg\" class=\"gc-logo\" alt=\"\"><div class=\"gc-kicker\">Carte cadeau</div></div>\n            <div class=\"gc-left\">\n              <div class=\"gc-studio\">STUDIO <span>{{S}}</span></div>\n              <div class=\"gc-duration\">{{H}} HEURES</div>\n              <div class=\"gc-sub\">Session d'enregistrement<br>avec Ingénieur du son</div>\n            </div>\n            <div class=\"gc-right\">\n              <div class=\"gc-field\"><span>De la part de</span><b class=\"gc-from\"></b></div>\n              <div class=\"gc-field\"><span>Pour</span><b class=\"gc-to\"></b></div>\n              <div><span class=\"gc-msg-label\">Message</span><div class=\"gc-msg\"><p class=\"gc-text\"></p></div></div>\n            </div>\n            <div class=\"gc-bottom\">\n              <div>Code <b>{{CODE}}</b></div>\n              <div>Achetée le <b class=\"gc-bought\">{{BOUGHT}}</b></div>\n              <div>Valable jusqu'au <b class=\"gc-valid\">{{VALID}}</b></div>\n            </div>\n            <div class=\"gc-legal\">Sur réservation · Non remboursable · Utilisable en une fois · À présenter à l'arrivée au studio · 06 13 25 17 20 · lacapsulestudio@gmail.com</div>\n          </div>";
  var params = new URLSearchParams(location.search);
  var form = document.getElementById('gpForm');
  var invalid = document.getElementById('gpInvalid');
  var loading = document.getElementById('gpLoading');
  var fmt = function (d) { return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }); };
  var REF_OK = /^cs_(test|live)_[A-Za-z0-9]{10,}$/;

  function fail() { if (loading) loading.hidden = true; invalid.hidden = false; }

  // Ancien lien de paiement (une seule carte) : ?f=A2&ref=cs_...
  var f = (params.get('f') || '').toUpperCase(), ref = params.get('ref') || '';
  // Panier : ?session=cs_...
  var session = params.get('session') || '';

  if (FORMULES[f] && REF_OK.test(ref)) {
    start([{ id: f, code: 'LCS-' + f + '-' + ref.slice(-8).toUpperCase() }], new Date());
  } else if (REF_OK.test(session)) {
    if (loading) loading.hidden = false;
    fetch(PANIER_API + '/session?id=' + encodeURIComponent(session))
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.paid || !d.items || !d.items.length) return fail();
        var cards = [], n = 0, suffix = session.slice(-6).toUpperCase();
        d.items.forEach(function (it) {
          for (var i = 0; i < it.qty; i++) { n++; cards.push({ id: it.id, code: 'LCS-' + it.id + '-' + suffix + '-' + n }); }
        });
        start(cards, new Date((d.created || Date.now() / 1000) * 1000));
        try { localStorage.removeItem('lcs-panier'); } catch (e) {} // commande payée : on vide le panier
      })
      .catch(fail);
  } else {
    fail();
  }

  function start(cards, bought) {
    if (loading) loading.hidden = true;
    var end = new Date(bought); end.setFullYear(end.getFullYear() + 1);
    cards.forEach(function (c) { c.from = ''; c.to = ''; c.msg = ''; });
    var cur = 0;

    var wrap = document.getElementById('gpCardWrap');
    var exp = document.getElementById('gpExport');
    var prt = document.getElementById('gpPrint');
    var tabs = document.getElementById('gpTabs');
    var inFrom = document.getElementById('gFrom'), inTo = document.getElementById('gTo'), inMsg = document.getElementById('gMsg');

    function html(c) {
      var F = FORMULES[c.id];
      return {
        front: FRONT.replace('{{S}}', F[0]).replace('{{H}}', F[1]),
        back: BACK.replace('{{S}}', F[0]).replace('{{H}}', F[1]).replace('{{CODE}}', c.code)
          .replace('{{VALID}}', fmt(end)).replace('{{BOUGHT}}', fmt(bought))
      };
    }
    function render() {
      var c = cards[cur], h = html(c);
      wrap.innerHTML = '<p class="gp-face">Recto</p>' + h.front + '<p class="gp-face">Verso</p>' + h.back;
      exp.innerHTML = '<div class="gp-sheet">' + h.front + h.back + '</div>';
      if (prt) prt.innerHTML = h.back + h.front; // verso à gauche, recto à droite : pli au milieu
      inFrom.value = c.from; inTo.value = c.to; inMsg.value = c.msg;
      fill();
      if (tabs) {
        tabs.hidden = cards.length < 2;
        tabs.innerHTML = cards.map(function (k, i) {
          var F = FORMULES[k.id];
          return '<button type="button" class="gp-tab' + (i === cur ? ' active' : '') + '" data-i="' + i + '">Carte ' + (i + 1) +
            '<small>Studio ' + F[0] + ' · ' + F[1] + ' h</small></button>';
        }).join('');
      }
    }
    function fill() {
      var c = cards[cur];
      [wrap, exp, prt].filter(Boolean).forEach(function (root) {
        root.querySelector('.gc-from').textContent = c.from.trim();
        root.querySelector('.gc-to').textContent = c.to.trim();
        root.querySelector('.gc-text').textContent = c.msg.trim();
      });
      document.getElementById('gCount').textContent = c.msg.length;
    }
    [['from', inFrom], ['to', inTo], ['msg', inMsg]].forEach(function (p) {
      p[1].addEventListener('input', function () { cards[cur][p[0]] = p[1].value; fill(); });
    });
    if (tabs) tabs.addEventListener('click', function (e) {
      var b = e.target.closest('.gp-tab'); if (!b) return;
      cur = Number(b.getAttribute('data-i')); render();
    });

    render();
    form.hidden = false;

    var printBtn = document.getElementById('gPrint');
    if (printBtn) printBtn.addEventListener('click', function () {
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { window.print(); });
    });

    var btn = document.getElementById('gDownload');
    var label = btn.textContent;
    btn.addEventListener('click', function () {
      if (typeof html2canvas !== 'function') { alert('Téléchargement indisponible, réessayez dans un instant.'); return; }
      btn.disabled = true; btn.textContent = 'Préparation…';
      var sheet = exp.querySelector('.gp-sheet');
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
        return html2canvas(sheet, { scale: 2, backgroundColor: '#000000', useCORS: true });
      }).then(function (canvas) {
        var name = 'carte-cadeau-la-capsule-studio-' + cards[cur].code + '.png';
        var dataUrl = canvas.toDataURL('image/png');
        var mobile = /iP(hone|ad|od)|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
        if (!mobile) {
          var a = document.createElement('a');
          a.download = name; a.href = dataUrl;
          document.body.appendChild(a); a.click(); a.remove();
          return;
        }
        // iPhone / mobile : on affiche la carte avec un bouton Enregistrer / Partager
        return new Promise(function (res) { canvas.toBlob(res, 'image/png'); }).then(function (blob) {
          var file = blob ? new File([blob], name, { type: 'image/png' }) : null;
          var box = document.getElementById('gpDl');
          document.getElementById('gpDlImg').src = dataUrl;
          var share = document.getElementById('gpDlShare');
          var canShare = file && navigator.canShare && navigator.canShare({ files: [file] });
          share.hidden = !canShare;
          share.onclick = function () { navigator.share({ files: [file], title: 'Carte cadeau – La Capsule Studio' }).catch(function () {}); };
          document.getElementById('gpDlClose').onclick = function () { box.hidden = true; };
          box.hidden = false;
        });
      }).catch(function () {
        alert('Le téléchargement a échoué. Faites une capture d\'écran de la carte ou contactez-nous : 06 13 25 17 20 · lacapsulestudio@gmail.com.');
      }).then(function () { btn.disabled = false; btn.textContent = label; });
    });
  }
})();
