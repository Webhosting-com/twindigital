// Twin Digital: menu, support form to WhatsApp, quote form to email.
window.TD_CONFIG = Object.assign({
  WHATSAPP: '447742012353',
  BOT_WEBHOOK_URL: '',
  NOTIFY_EMAIL: 'twindigitalweb.co@gmail.com',
  CC_EMAIL: 'theaudiobox.pr@gmail.com'
}, window.TD_CONFIG || {});
(function () {
  var CFG = window.TD_CONFIG;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var wa = function (text) { return 'https://wa.me/' + CFG.WHATSAPP + '?text=' + encodeURIComponent(text); };

  // Limited offer: countdown, then back to full price when it ends
  var offer = $('[data-offer]');
  if (offer) {
    var end = Date.parse(offer.dataset.end), cd = $('[data-countdown]', offer), pr = $('[data-offer-price]');
    var tick = function () {
      var ms = end - Date.now();
      if (ms <= 0) { offer.remove(); if (pr) pr.innerHTML = pr.dataset.full + '<small> one-off</small>'; clearInterval(timer); return; }
      var d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
      cd.textContent = d + 'd ' + String(h).padStart(2, '0') + 'h ' + String(m).padStart(2, '0') + 'm ' + String(s).padStart(2, '0') + 's left';
    };
    var timer = setInterval(tick, 1000); tick();
  }

  // Mobile menu
  var btn = $('.menu-btn'), nav = $('#nav');
  if (btn) btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });

  function check(form) {
    var ok = true;
    $$('[required]', form).forEach(function (f) {
      var v = (f.value || '').trim();
      var bad = !v || (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
      f.classList.toggle('bad', bad);
      if (bad) ok = false;
    });
    if (!ok) { var first = $('.bad', form); if (first) first.focus(); }
    return ok;
  }
  $$('form').forEach(function (f) { f.addEventListener('input', function (e) { e.target.classList.remove('bad'); }); });

  // Support: issue or change request, sent as a WhatsApp message
  var sf = $('#support-form');
  if (sf) {
    var type = 'Issue';
    $$('.seg button', sf).forEach(function (b) {
      b.addEventListener('click', function () {
        type = b.dataset.type;
        $$('.seg button', sf).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        $('#detail-label').textContent = type === 'Issue' ? "What's the issue?" : 'What would you like changed?';
      });
    });
    sf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!check(sf)) return;
      var v = function (n) { return (sf.elements[n].value || '').trim(); };
      var lines = ['Hi Twin Digital, ' + (type === 'Issue' ? "I'd like to report an issue." : "I'd like to request a change."), '',
        'Name: ' + v('name'), 'Website: ' + v('site')];
      if (v('page')) lines.push('Page: ' + v('page'));
      lines.push('', (type === 'Issue' ? 'Issue: ' : 'Change: ') + v('details'));
      window.open(wa(lines.join('\n')), '_blank', 'noopener');
    });
  }

  // Quote / free concept: email (or your own endpoint if set)
  var qf = $('#quote-form');
  if (qf) {
    var pk = new URLSearchParams(location.search).get('package');
    if (pk) { var sel = qf.elements['package']; Array.prototype.forEach.call(sel.options, function (o) { if (o.value === pk) sel.value = pk; }); }
    var loadedAt = Date.now();
    qf.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!check(qf)) return;
      var v = function (n) { return (qf.elements[n].value || '').trim(); };
      var data = { submittedAt: new Date().toISOString(), source: 'twindigital.uk', name: v('name'), business: v('business'), email: v('email'), phone: v('phone'), businessType: v('businessType'), package: v('package'), currentSite: v('currentSite'), details: v('details') };
      var done = function (mode) {
        qf.style.display = 'none';
        if (mode === 'mail') { $('#done-title').textContent = 'Almost there: press Send.'; $('#done-msg').innerHTML = 'Your email app should have opened with your details ready. Press <strong>Send</strong>. Nothing opened? <a href="' + wa('Hi Twin Digital, I\'d like a quote for ' + data.business + '.') + '" target="_blank" rel="noopener">Message us on WhatsApp</a>.'; }
        var d = $('#quote-done'); d.classList.add('show'); d.scrollIntoView({ behavior: 'smooth', block: 'center' });
      };
      if (qf.elements.company_website.value || Date.now() - loadedAt < 3000) return done('bot');
      var mode = 'mail';
      if (CFG.BOT_WEBHOOK_URL) { try { var r = await fetch(CFG.BOT_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(data) }); if (r.ok) mode = 'bot'; } catch (_) {} }
      if (mode === 'mail') {
        var body = ['NEW QUOTE REQUEST', '', 'Name: ' + data.name, 'Business: ' + data.business, 'Email: ' + data.email, 'Phone: ' + data.phone, '', 'Business type: ' + data.businessType, 'Package: ' + data.package + (data.package === 'Professional' && Date.now() < Date.parse('2027-01-10T23:59:59Z') ? ' (offer: £440, 20% off until 10 Jan)' : ''), 'Current site: ' + (data.currentSite || '-'), '', 'Details:', data.details].join('\n');
        location.href = 'mailto:' + CFG.NOTIFY_EMAIL + '?cc=' + CFG.CC_EMAIL + '&subject=' + encodeURIComponent('Quote request - ' + data.business + ' (' + data.name + ')') + '&body=' + encodeURIComponent(body);
      }
      done(mode);
    });
  }
})();
