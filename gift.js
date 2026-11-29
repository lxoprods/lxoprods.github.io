// Page après paiement : personnalisation et téléchargement de la carte cadeau
(function () {
  var FORMULES = { A2: ['A', '2'], A3: ['A', '3'], B2: ['B', '2'], B3: ['B', '3'] };
  var FRONT = "<div class=\"gift-card gc-front\">\n            <img src=\"/images/logo-3d.jpg\" class=\"gc-front-logo\" alt=\"La Capsule Studio\">\n            <div class=\"gc-front-name\"><span>STUDIO <i>{{S}}</i></span><span class=\"gc-dot\"></span><span class=\"gc-front-hours\">{{H}} HEURES</span></div>\n            <div class=\"gc-front-line\"></div>\n            <div class=\"gc-front-title\">Carte cadeau</div>\n          </div>";
  var BACK = "<div class=\"gift-card gc-back\">\n            <div class=\"gc-head\"><img src=\"/images/logo-3d.jpg\" class=\"gc-logo\" alt=\"\"><div class=\"gc-kicker\">Carte cadeau</div></div>\n            <div class=\"gc-left\">\n              <div class=\"gc-studio\">STUDIO <span>{{S}}</span></div>\n              <div class=\"gc-duration\">{{H}} HEURES</div>\n              <div class=\"gc-sub\">Session d'enregistrement<br>avec Ingénieur du son</div>\n            </div>\n            <div class=\"gc-right\">\n              <div class=\"gc-field\"><span>De la part de</span><b class=\"gc-from\"></b></div>\n              <div class=\"gc-field\"><span>Pour</span><b class=\"gc-to\"></b></div>\n              <div><span class=\"gc-msg-label\">Message</span><div class=\"gc-msg\"><p class=\"gc-text\"></p></div></div>\n            </div>\n            <div class=\"gc-bottom\">\n              <div>Code <b>{{CODE}}</b></div>\n              <div>Achetée le <b class=\"gc-bought\">{{BOUGHT}}</b></div>\n              <div>Valable jusqu'au <b class=\"gc-valid\">{{VALID}}</b></div>\n            </div>\n            <div class=\"gc-legal\">Sur réservation · Non remboursable · Utilisable en une fois · À présenter à l'arrivée au studio · 06 13 25 17 20 · lacapsulestudio@gmail.com</div>\n          </div>";
  var params = new URLSearchParams(location.search);
  var f = (params.get('f') || '').toUpperCase();
  var ref = params.get('ref') || '';
  var form = document.getElementById('gpForm');
  var invalid = document.getElementById('gpInvalid');

  if (!FORMULES[f] || !/^cs_(test|live)_[A-Za-z0-9]{10,}$/.test(ref)) { invalid.hidden = false; return; }

  var now = new Date();
  var end = new Date(now); end.setFullYear(end.getFullYear() + 1);
  var fmt = function (d) { return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }); };
  var code = 'LCS-' + f + '-' + ref.slice(-8).toUpperCase();
  var backHtml = BACK.replace('{{S}}', FORMULES[f][0]).replace('{{H}}', FORMULES[f][1])
    .replace('{{CODE}}', code).replace('{{VALID}}', fmt(end)).replace('{{BOUGHT}}', fmt(now));

  var wrap = document.getElementById('gpCardWrap');
  var exp = document.getElementById('gpExport');
  var frontHtml = FRONT.replace('{{S}}', FORMULES[f][0]).replace('{{H}}', FORMULES[f][1]);
  wrap.innerHTML = '<p class="gp-face">Recto</p>' + frontHtml + '<p class="gp-face">Verso</p>' + backHtml;
  exp.innerHTML = '<div class="gp-sheet">' + frontHtml + backHtml + '</div>';
  var prt = document.getElementById('gpPrint');
  if (prt) prt.innerHTML = backHtml + frontHtml; // verso à gauche, recto à droite : pli au milieu
  form.hidden = false;

  var inFrom = document.getElementById('gFrom'), inTo = document.getElementById('gTo'), inMsg = document.getElementById('gMsg');
  function sync() {
    [wrap, exp, prt].filter(Boolean).forEach(function (root) {
      root.querySelector('.gc-from').textContent = inFrom.value.trim();
      root.querySelector('.gc-to').textContent = inTo.value.trim();
      root.querySelector('.gc-text').textContent = inMsg.value.trim();
    });
    document.getElementById('gCount').textContent = inMsg.value.length;
  }
  [inFrom, inTo, inMsg].forEach(function (el) { el.addEventListener('input', sync); });
  sync();

  var printBtn = document.getElementById('gPrint');
  if (printBtn) printBtn.addEventListener('click', function () {
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { window.print(); });
  });

  var btn = document.getElementById('gDownload');
  btn.addEventListener('click', function () {
    if (typeof html2canvas !== 'function') { alert('Téléchargement indisponible, réessayez dans un instant.'); return; }
    btn.disabled = true; btn.textContent = 'Préparation…';
    var card = exp.querySelector('.gp-sheet');
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
      return html2canvas(card, { scale: 2, backgroundColor: '#000000', useCORS: true });
    }).then(function (canvas) {
      var a = document.createElement('a');
      a.download = 'carte-cadeau-la-capsule-studio-' + f + '.png';
      a.href = canvas.toDataURL('image/png');
      document.body.appendChild(a); a.click(); a.remove();
    }).catch(function () {
      alert('Le téléchargement a échoué. Faites une capture d\'écran de la carte ou contactez-nous : 06 13 25 17 20 · lacapsulestudio@gmail.com.');
    }).then(function () { btn.disabled = false; btn.textContent = 'Télécharger ma carte cadeau'; });
  });
})();
