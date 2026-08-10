/* SNMask landing — behaviour, dependency-free.
   Mirrors the original design component logic without React/dc-runtime. */
(function () {
  'use strict';

  var REPO = 'https://github.com/guilhermebatista-gbs/snmask';

  function F(n, p, l, ph, x) {
    var o = { n: n, p: p, l: l, ph: ph, im: 'text' };
    if (x) { for (var k in x) { if (Object.prototype.hasOwnProperty.call(x, k)) { o[k] = x[k]; } } }
    return o;
  }
  var num = { im: 'numeric' };

  var DATA = {
    eu: {
      label: 'European Union',
      featured: [
        F('iban_de', 'iban_de', 'IBAN · Germany', 'DE89 3704 0044 0532 0130 00'),
        F('valor_eur', 'currency_eur', 'Amount · EUR', '1.234,56 €', num)
      ],
      rest: [
        F('iban_fr', 'iban_fr', 'IBAN · France', 'FR14 2004 1010 0505 0001 3M02 606'),
        F('iban_nl', 'iban_nl', 'IBAN · Netherlands', 'NL91 ABNA 0417 1643 00'),
        F('iban_es', 'iban_es', 'IBAN · Spain', 'ES91 2100 0418 4502 0005 1332'),
        F('vat_de', 'vat_de', 'VAT · Germany', 'DE811907980', num),
        F('vat_fr', 'vat_fr', 'VAT · France', 'FR40303265045'),
        F('vat_nl', 'vat_nl', 'VAT · Netherlands', 'NL999999999B01', num),
        F('postal_nl', 'postal_nl', 'Postal · Netherlands', '1012 AB', num),
        F('postal_pt', 'postal_pt', 'Postal · Portugal', '1000-205', num),
        F('eircode', 'eircode', 'Eircode · Ireland', 'D02 X285'),
        F('phone_fr', 'phone_fr', 'Phone · France', '01 42 68 53 00', num),
        F('date_de', 'date_de', 'Date · Germany', '24.12.2026', num),
        F('date_eu', 'date_eu', 'Date · dd/mm/yyyy', '31/12/2026', num)
      ]
    },
    us: {
      label: 'United States',
      featured: [
        F('phone_number', 'phone', 'Phone · US', '(415) 555-0132', num),
        F('amount', 'currency', 'Amount · USD', '$ 1,299.00', num)
      ],
      rest: [
        F('phone_intl_f', 'phone_intl', 'Phone · intl', '+1 (415) 555-0132', num),
        F('ssn', 'ssn', 'SSN', '123-45-6789', num),
        F('ein', 'ein', 'EIN', '12-3456789', num),
        F('zip_code', 'zip4', 'ZIP / ZIP+4', '94103-1420', num),
        F('credit_card', 'credit_card', 'Credit card', '4242 4242 4242 4242', num),
        F('start_date', 'date_us', 'Date · mm/dd/yyyy', '12/31/2026', num),
        F('start_time', 'time', 'Time · 24 h', '09:30', num),
        F('ip_address', 'ip', 'IP address', '10.16.32.64', num),
        F('plate', 'license_plate', 'License plate', 'SNW-2026'),
        F('pct', 'percent', 'Percent', '12.50 %', num),
        F('qty', 'integer', 'Integer', '25,000', num),
        F('dec', 'decimal', 'Decimal', '1,234.56', num)
      ]
    },
    latam: {
      label: 'Latin America',
      featured: [
        F('cnpj', 'cnpj', 'CNPJ · Brazil', '12.ABC.345/01DE-35', {
          badge: 'NEW FORMAT',
          note: 'Alphanumeric since July 2026 (Receita Federal). The same mask still accepts legacy all-digit CNPJs — digits are a subset of the W token.'
        }),
        F('tel_br', 'phone_br', 'Telefone · Brazil', '(11) 91234-5678', {
          im: 'numeric', note: 'Dynamic mask — grows from 8 to 9 digits as you type.'
        })
      ],
      rest: [
        F('cpf', 'cpf', 'CPF · Brazil', '123.456.789-09', num),
        F('doc', 'cpf_cnpj', 'CPF ou CNPJ', 'starts as CPF, grows to CNPJ'),
        F('cep', 'cep', 'CEP · Brazil', '01310-100', num),
        F('valor', 'currency_brl', 'Moeda · BRL', 'R$ 1.234,56', num),
        F('placa_br', 'placa', 'Placa Mercosul', 'BRA0S17'),
        F('rfc', 'rfc', 'RFC · Mexico', 'GODE561231GR8'),
        F('curp', 'curp', 'CURP · Mexico', 'GODE561231HDFNZR08'),
        F('tel_mx', 'phone_mx', 'Teléfono · Mexico', '55 1234 5678', num),
        F('cuit', 'cuit', 'CUIT · Argentina', '20-12345678-6', num),
        F('rut', 'rut', 'RUT · Chile', '12.345.678-5'),
        F('nit_co', 'nit_co', 'NIT · Colombia', '900.123.456-7', num),
        F('ruc_pe', 'ruc_pe', 'RUC · Peru', '20512345678', num)
      ]
    }
  };

  var ORDER_TABS = ['eu', 'us', 'latam'];
  var flat = {}, all = [];
  ORDER_TABS.forEach(function (k) {
    DATA[k].featured.concat(DATA[k].rest).forEach(function (f) { flat[f.n] = f; all.push(f); });
  });

  var state = { order: [], last: null, pattern: 'AAA-0000', lazy: false, customUsed: false };

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  var CHECK = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>';

  function featCard(f) {
    return '<div class="card feat">' +
      '<div class="fieldhead" style="margin-bottom:12px">' +
        '<label class="flabel" for="sp_formfield_' + f.n + '">' + esc(f.l) + '</label>' +
        (f.badge ? '<span class="badge">' + esc(f.badge) + '</span>' : '') +
        '<code class="fpreset">\'' + esc(f.p) + '\'</code>' +
      '</div>' +
      '<input class="in-lg" id="sp_formfield_' + f.n + '" type="text" inputmode="' + f.im + '" placeholder="' + esc(f.ph) + '" autocomplete="off" autocapitalize="off" spellcheck="false">' +
      '<div class="rawrow">' +
        '<span class="rawkey">unmasked</span>' +
        '<span class="rawval" data-raw="' + f.n + '">—</span>' +
        '<span class="done" data-done="' + f.n + '">' + CHECK + '<span>complete</span></span>' +
      '</div>' +
      (f.note ? '<p class="note">' + esc(f.note) + '</p>' : '') +
    '</div>';
  }

  function miniCard(f) {
    return '<div class="mini">' +
      '<div class="top">' +
        '<label for="sp_formfield_' + f.n + '">' + esc(f.l) + '</label>' +
        '<code>\'' + esc(f.p) + '\'</code>' +
      '</div>' +
      '<input class="in-sm" id="sp_formfield_' + f.n + '" type="text" inputmode="' + f.im + '" placeholder="' + esc(f.ph) + '" autocomplete="off" autocapitalize="off" spellcheck="false">' +
      '<div class="rawrow">' +
        '<span class="rawval" data-raw="' + f.n + '">—</span>' +
        '<span class="done" data-done="' + f.n + '" style="margin-left:auto">' + CHECK + '</span>' +
      '</div>' +
    '</div>';
  }

  function buildPanels() {
    var host = document.getElementById('panels');
    host.innerHTML = ORDER_TABS.map(function (k) {
      var d = DATA[k];
      return '<div class="panel" id="panel-' + k + '" role="tabpanel" aria-label="' + esc(d.label) + '"' + (k === 'eu' ? '' : ' hidden') + '>' +
        '<div class="grid-feat">' + d.featured.map(featCard).join('') + '</div>' +
        '<div class="grid-rest">' + d.rest.map(miniCard).join('') + '</div>' +
      '</div>';
    }).join('');
  }

  function selectTab(k) {
    ORDER_TABS.forEach(function (t) {
      var btn = document.getElementById('tab-' + t);
      var pan = document.getElementById('panel-' + t);
      var on = t === k;
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
      btn.tabIndex = on ? 0 : -1;
      if (on) { pan.removeAttribute('hidden'); } else { pan.setAttribute('hidden', ''); }
    });
  }

  /* ---------- snippet ---------- */

  function snippetLines() {
    var L = [];
    function P(a, b, o) {
      var l = { a: a, b: b || '' };
      if (o) { for (var k in o) { l[k] = o[k]; } }
      L.push(l);
    }
    P('function onLoad() {');
    P('    snmask(function (SNMask) {');
    P(' ');
    P('        SNMask.applyAll({');
    if (!state.order.length) {
      P('            // type in any field — it lands here', '', { m: 1 });
    } else {
      var w = 0;
      state.order.forEach(function (n) { if (n.length > w) { w = n.length; } });
      state.order.forEach(function (n, i) {
        var f = flat[n] || { p: '' };
        var pad = new Array(w - n.length + 2).join(' ');
        P('            ' + n + ':' + pad, "'" + f.p + "'" + (i < state.order.length - 1 ? ',' : ''), { h: state.last === n });
      });
    }
    P('        });');
    if (state.customUsed) {
      P(' ');
      P('        // custom pattern', '', { m: 1 });
      var pat = (state.pattern || '0').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
      P("        SNMask.apply('your_field', ", "'" + pat + "'" + (state.lazy ? ', { lazy: false }' : '') + ');', { h: state.last === 'custom_try' });
    }
    P(' ');
    P('    });');
    P(' ');
    P('    /* loader — copy as-is */', '', { m: 1 });
    ['    function snmask(cb) {',
     '        var w; try { w = window.top.document ? window.top : window; } catch (e) { w = window; }',
     '        if (w.SNMask) { return cb(w.SNMask); }',
     '        var d = w.document;',
     "        if (!d.getElementById('snmask-lib')) {",
     "            var s = d.createElement('script'); s.id = 'snmask-lib'; s.src = '/snmask.jsdbx';",
     '            (d.head || d.body).appendChild(s);',
     '        }',
     '        var n = 0, t = setInterval(function () {',
     '            if (w.SNMask) { clearInterval(t); cb(w.SNMask); } else if (++n > 200) { clearInterval(t); }',
     '        }, 25);',
     '    }',
     '}'].forEach(function (t) { P(t); });
    return L;
  }

  function snippetText() {
    return snippetLines().map(function (l) { return (l.a + l.b).replace(/\s+$/, ''); }).join('\n');
  }

  function renderSnippet() {
    var lines = snippetLines();
    document.getElementById('snipbody').innerHTML = lines.map(function (l) {
      var cls = (l.m ? ' m' : '') + (l.h ? ' h' : '');
      return '<div class="' + cls.trim() + '">' + esc(l.a) + (l.b ? '<span class="s">' + esc(l.b) + '</span>' : '') + '</div>';
    }).join('');
    var n = state.order.length + (state.customUsed ? 1 : 0);
    document.getElementById('wired').textContent = n ? (n + (n === 1 ? ' field wired' : ' fields wired')) : 'nothing wired yet';
  }

  /* ---------- clipboard ---------- */

  function toClipboard(text, btn, label) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text)['catch'](fallback); }
      else { fallback(); }
    } catch (e) { fallback(); }
    if (btn) {
      var old = btn.getAttribute('data-label') || btn.textContent;
      btn.setAttribute('data-label', old);
      btn.textContent = label || 'Copied';
      setTimeout(function () { btn.textContent = old; }, 1600);
    }
  }

  /* The library source is embedded in this page, so "copy snmask.js"
     never depends on a network request. */
  function libText() {
    var el = document.getElementById('snmask-source');
    return el ? el.textContent : '';
  }

  /* ---------- field wiring ---------- */

  function onField(n, raw, complete) {
    var rawEl = document.querySelector('[data-raw="' + n + '"]');
    var doneEl = document.querySelector('[data-done="' + n + '"]');
    if (rawEl) {
      rawEl.textContent = raw || '—';
      rawEl.className = 'rawval' + (raw ? ' on' : '');
    }
    if (doneEl) { doneEl.className = 'done' + (complete ? ' show' : ''); }

    var prev = state[n + '__raw'] || '';
    state[n + '__raw'] = raw;
    if (raw && raw !== prev) {
      if (state.order.indexOf(n) === -1) { state.order.push(n); }
      state.last = n;
      renderSnippet();
    } else if (!raw && prev) {
      renderSnippet();
    }
  }

  function fire(el) {
    var ev;
    try { ev = new Event('input', { bubbles: true }); }
    catch (e) { ev = document.createEvent('HTMLEvents'); ev.initEvent('input', true, false); }
    el.dispatchEvent(ev);
  }

  /* ---------- hero auto-demo ---------- */

  function heroDemo() {
    var el = document.getElementById('sp_formfield_demo_phone');
    if (!el) { return; }
    var reduce = false;
    try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    if (reduce) { el.value = '4155550132'; fire(el); return; }

    var nums = ['4155550132', '3125550148'], ni = 0, ci = 0, phase = 0, hold = 0, timer;
    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
      el.removeEventListener('pointerdown', stop);
      el.removeEventListener('keydown', stop);
      el.removeEventListener('focus', stop);
      if (el.value) { el.value = ''; fire(el); }
    }
    el.addEventListener('pointerdown', stop);
    el.addEventListener('keydown', stop);
    el.addEventListener('focus', stop);
    timer = setInterval(function () {
      if (document.hidden) { return; }
      if (phase === 0) {
        el.value += nums[ni].charAt(ci++); fire(el);
        if (ci >= nums[ni].length) { phase = 1; hold = 0; }
      } else if (phase === 1) {
        if (++hold >= 11) { phase = 2; }
      } else {
        el.value = ''; fire(el);
        ni = (ni + 1) % nums.length; ci = 0; phase = 0;
      }
    }, 125);
  }

  /* ---------- custom pattern ---------- */

  var patTimer;
  function applyCustom() {
    var el = document.getElementById('custom_try');
    if (!el || !window.SNMask) { return; }
    try { SNMask.destroy('custom_try'); } catch (e) {}
    el.value = '';
    onCustom('', false);
    SNMask.apply(el, state.pattern || '0', {
      lazy: !state.lazy, watch: false,
      onAccept: function (v, raw, m) {
        onCustom(raw, m.complete);
        if (raw) {
          state.customUsed = true;
          state.last = 'custom_try';
          renderSnippet();
        }
      }
    });
  }

  function onCustom(raw, complete) {
    var r = document.getElementById('try-raw');
    var d = document.getElementById('try-done');
    r.textContent = raw || '—';
    r.className = 'rawval' + (raw ? ' on' : '');
    d.className = 'done' + (complete ? ' show' : '');
  }

  /* ---------- boot ---------- */

  function boot() {
    buildPanels();

    ORDER_TABS.forEach(function (k) {
      document.getElementById('tab-' + k).addEventListener('click', function () { selectTab(k); });
    });
    document.querySelector('.tabs').addEventListener('keydown', function (e) {
      var i = ORDER_TABS.indexOf(
        (document.querySelector('.tab[aria-selected="true"]') || {}).id ?
          document.querySelector('.tab[aria-selected="true"]').id.replace('tab-', '') : 'eu'
      );
      var j = -1;
      if (e.key === 'ArrowRight') { j = (i + 1) % ORDER_TABS.length; }
      if (e.key === 'ArrowLeft') { j = (i - 1 + ORDER_TABS.length) % ORDER_TABS.length; }
      if (j > -1) { e.preventDefault(); selectTab(ORDER_TABS[j]); document.getElementById('tab-' + ORDER_TABS[j]).focus(); }
    });

    all.forEach(function (f) {
      SNMask.apply(f.n, f.p, {
        watch: false,
        onAccept: function (v, raw, m) { onField(f.n, raw, m.complete); }
      });
    });

    SNMask.apply('demo_phone', 'phone', {
      watch: false,
      onAccept: function (v, raw, m) {
        var r = document.getElementById('hero-raw');
        var d = document.getElementById('hero-done');
        r.textContent = raw || '—';
        r.className = 'rawval' + (raw ? ' on' : '');
        d.className = 'done' + (m.complete ? ' show' : '');
      }
    });

    var pat = document.getElementById('cp_pattern');
    pat.value = state.pattern;
    pat.addEventListener('input', function (e) {
      state.pattern = e.target.value;
      clearTimeout(patTimer);
      patTimer = setTimeout(applyCustom, 160);
    });
    document.getElementById('cp_lazy').addEventListener('change', function (e) {
      state.lazy = e.target.checked;
      applyCustom();
    });
    applyCustom();

    document.getElementById('copy-hero').addEventListener('click', function () {
      toClipboard(libText(), this, 'Copied snmask.js');
    });
    document.getElementById('copy-pane').addEventListener('click', function () {
      toClipboard(snippetText(), this, 'Copied');
    });
    document.getElementById('copy-s1').addEventListener('click', function () {
      toClipboard(libText(), this, 'Copied library');
    });
    document.getElementById('copy-s2').addEventListener('click', function () {
      toClipboard(snippetText(), this, 'Copied script');
    });

    var pc = Object.keys(SNMask.presets).length;
    document.getElementById('presetcount').textContent = pc + ' presets';

    Array.prototype.forEach.call(document.querySelectorAll('[data-repo]'), function (a) {
      a.href = REPO;
    });

    renderSnippet();
    heroDemo();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
