# SNMask

[![test](https://github.com/guilhermebatista-gbs/snmask/actions/workflows/test.yml/badge.svg)](https://github.com/guilhermebatista-gbs/snmask/actions/workflows/test.yml)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![size](https://img.shields.io/badge/gzipped-5.3%20KB-brightgreen)
![deps](https://img.shields.io/badge/dependencies-0-brightgreen)

**[▶ Live playground](https://guilhermebatista-gbs.github.io/snmask/)** — type in any field and copy the generated Catalog Client Script.

**Zero-dependency input masking for ServiceNow.** One UI Script, one line per field, no Service Portal theme change, no CDN.

```js
SNMask.applyAll({
    phone_number: 'phone',      // (555) 123-4567
    ssn:          'ssn',        // 123-45-6789
    amount:       'currency',   // $ 1,234.56
    serial:       'AAA-0000'    // ABC-1234
});
```

---

## Why this exists

The [servicenow-javascript-mask](https://github.com/guilhermebatista-gbs/servicenow-javascript-mask) guide showed how to bolt [iMask.js](https://imask.js.org) onto Service Portal. It works, but every implementation carries the same three costs:

| | iMask + portal theme | SNMask |
|---|---|---|
| Install | Edit the **Service Portal theme** and add a JS Include per portal | Import **one UI Script** — nothing portal-specific |
| Where it works | Only pages using that theme | Service Portal, Employee Center **and** the classic platform UI |
| Network | Fetches `unpkg.com` from the end user's browser | Served from your own instance (`/snmask.jsdbx`) |
| Per-field code | ~9 lines (`setTimeout` + `top.document.getElementById` + config object) | 1 line |
| Element timing | Fixed `setTimeout(…, 100)` — a guess | Polls until the element exists, then re-attaches if the Portal re-renders it |
| Angular sync | Implicit | Explicit `input` + `change` re-dispatch |
| Size | ~15 KB gzipped | ~5.3 KB gzipped |

The theme dependency is the real blocker in practice. It means a platform-team ticket for every portal, it breaks the moment someone clones a theme, and it does nothing for records opened in the native UI. Moving the library to a UI Script that the client script loads on demand removes all of that.

**The concept you described is exactly right.** The one thing that cannot be avoided is a single global load point — Service Portal genuinely does not auto-load UI Scripts. But that load point can be moved *out of the theme and into the client script*, which is a ~10-line loader you paste once and never think about again.

---

## Install

### 1. Import the UI Script

**System Update Sets → Retrieved Update Sets → Import Update Set from XML** and upload `servicenow/sys_ui_script_snmask.xml`.

Or create it by hand: **System UI → UI Scripts → New**

| Field | Value |
|---|---|
| Name | `snmask` |
| API Name / Script Name | `snmask` |
| UI Type | `All` |
| Global | ✅ checked |
| Active | ✅ checked |
| Script | contents of `snmask.min.js` |

The UI Script is now served at `https://<instance>.service-now.com/snmask.jsdbx`. Open that URL once to confirm before moving on.

> Scoped app? The name becomes `x_<scope>_snmask` and the URL `/x_<scope>_snmask.jsdbx`. Change `s.src` in the loader accordingly.

### 2. Add a Catalog Client Script

**Catalog Item → Catalog Client Scripts → New**

| Field | Value |
|---|---|
| Type | `onLoad` |
| UI Type | `All` |
| Isolate script | ✅ checked |
| Applies to | A Catalog Item / A Variable Set |

```js
function onLoad() {

    snmask(function (SNMask) {

        SNMask.applyAll({
            phone_number: 'phone',
            ssn:          'ssn',
            zip_code:     'zip4',
            amount:       'currency'
        });

    });

    /* loader — paste as-is, never edit */
    function snmask(cb) {
        var w; try { w = window.top.document ? window.top : window; } catch (e) { w = window; }
        if (w.SNMask) { return cb(w.SNMask); }
        var d = w.document;
        if (!d.getElementById('snmask-lib')) {
            var s = d.createElement('script');
            s.id = 'snmask-lib'; s.src = '/snmask.jsdbx';
            (d.head || d.body).appendChild(s);
        }
        var n = 0, t = setInterval(function () {
            if (w.SNMask) { clearInterval(t); cb(w.SNMask); }
            else if (++n > 200) { clearInterval(t); }
        }, 25);
    }
}
```

That is the whole installation. The library is fetched once per page, cached by the browser, and shared by every client script on that page.

---

## API

### `SNMask.apply(target, mask, options)`

`target` is a catalog variable name, a field name, or a DOM element (`g_form.getControl('u_phone')` works). The element does not have to exist yet — SNMask waits for it.

```js
SNMask.apply('phone_number', 'phone');
SNMask.apply('serial', 'AAA-0000', { lazy: false });
SNMask.apply(g_form.getControl('u_tax_id'), 'ein');
```

### `SNMask.applyAll(map, options)`

```js
SNMask.applyAll({ phone_number: 'phone', ssn: 'ssn', amount: 'currency' });
```

### `SNMask.raw(name)` / `SNMask.value(name)` / `SNMask.isComplete(name)`

```js
SNMask.raw('phone_number');        // "5551234567"
SNMask.value('phone_number');      // "(555) 123-4567"
SNMask.isComplete('ssn');          // true when every slot is filled
```

### `SNMask.format(value, mask)` / `SNMask.unmask(value, mask)`

Pure functions, no DOM. Useful in `onSubmit`, or anywhere you need to format a value you already have.

```js
SNMask.format('5551234567', 'phone');       // "(555) 123-4567"
SNMask.unmask('$ 1,234.56', 'currency');    // "123456"
```

### `SNMask.definePreset(name, def)`

```js
SNMask.definePreset('employee_id', { pattern: 'EMP-000000' });
SNMask.apply('emp_id', 'employee_id');
```

### `SNMask.destroy(name)`

Removes the mask and its listeners. Call with no argument to clear everything on the page.

---

## Presets

All formats verified against official sources in 2026 — see `AUDITORIA.md` for the full verification table with sources. Every preset carries a `region` metadata field (`us` / `eu` / `latam` / `generic`).

### European Union

| Preset | Output |
|---|---|
| `iban_de` `iban_fr` `iban_es` `iban_it` `iban_nl` `iban_pt` | `DE89 3704 0044 0532 0130 00` — per-country lengths and letter/digit positions per the SWIFT IBAN Registry (NL bank code is 4 letters, IT has a CIN letter, FR/IT accounts are alphanumeric) |
| `iban` | generic ISO 13616, up to 34 chars |
| `vat_de` `vat_fr` `vat_es` `vat_it` `vat_nl` `vat_pt` `vat_pl` | `NL123456789B01`, `FRXX123456789`, `ESX1234567X`… structures per EC/VIES |
| `postal_de` `postal_fr` `postal_it` `postal_es` `postal_nl` `postal_pt` `postal_pl` `eircode` | `1234 AB`, `1000-205`, `00-950`, `D02 AF30` |
| `phone_fr` `phone_es` `phone_pt` `phone_e164` | `01 42 68 53 00`, `612 345 678`, `+4915123456789` — German numbers are variable-length (BNetzA), so no fixed `phone_de` exists; use `phone_e164` |
| `date_eu` `date_de` | `25/12/2025`, `25.12.2025` |
| `currency_eur` | `1.234,56 €` (majority euro-zone style; Ireland/Malta put € before the amount — override with `definePreset` if you need that) |

### United States

`phone`, `phone_intl`, `ssn`, `ein`, `zip`, `zip4`, `credit_card`, `date_us`, `license_plate`, `currency` (`$ 1,234.56`) — plus generics `date_iso`, `time`, `time_sec`, `ip`, `percent`, `integer`, `decimal`, `serial`.

### Latin America

| Country | Presets |
|---|---|
| Brazil | `cpf`, `cnpj`, `cpf_cnpj`, `cep`, `phone_br`, `date_br`, `currency_brl` (`R$ 1.234,56`), `placa` (Mercosul `BRA2E19` + legacy `ABC-1234`) |
| Mexico | `rfc` (12/13, dynamic), `curp`, `cp_mx`, `phone_mx`, `currency_mxn` |
| Argentina | `cuit` (`20-12345678-6`), `dni_ar`, `currency_ars` (`$ 1.234,56`) |
| Chile | `rut` (`12.345.678-5` / `9.876.543-K`) |
| Colombia | `nit_co` (`900.123.456-7`) |
| Peru | `ruc_pe`, `dni_pe` |

> **⚠️ CNPJ is alphanumeric since July 2026.** Per [Receita Federal](https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2024/outubro/cnpj-tera-letras-e-numeros-a-partir-de-julho-de-2026), positions 1–12 now accept letters and digits; the two check digits stay numeric (mod 11 over ASCII−48 values). The `cnpj` preset uses `WW.WWW.WWW/WWWW-00`, which accepts **both** old numeric CNPJs (`12.345.678/0001-99`) and new alphanumeric ones (`12.ABC.345/01DE-35`) in a single mask — digits are a subset of the alphanumeric token. `cpf_cnpj` now picks by *content*, not just length: type a letter and it switches to the CNPJ pattern immediately.

---

## Custom patterns

Any string is a valid mask. Non-token characters are literals.

| Token | Accepts |
|---|---|
| `0` | digit |
| `a` | letter, kept as typed |
| `A` | letter, forced UPPERCASE |
| `z` | letter, forced lowercase |
| `*` | letter or digit |
| `W` | letter or digit, UPPERCASE |
| `S` | any non-space character |
| `K` | digit or the letter K (Chilean RUT check char) |
| `\` | escape — `\0` is a literal zero, `\S` a literal S |

```js
SNMask.apply('asset_tag', 'AA-0000-AA');    // US-1234-EA
SNMask.apply('room', '\\0-000');            // 0-421  (leading zero is a literal)
```

### Dynamic masks

Pass an array and SNMask picks the shortest pattern that still fits what the user typed.

```js
SNMask.apply('zip_code', ['00000', '00000-0000']);
SNMask.apply('doc', ['000.000.000-00', '00.000.000/0000-00']);
```

---

## Options

| Option | Default | Description |
|---|---|---|
| `lazy` | `true` | `false` shows the full skeleton: `(___) ___-____` |
| `placeholderChar` | `'_'` | Character used when `lazy: false` |
| `timeout` | `10000` | How long to wait for the element before giving up |
| `watch` | `true` | Re-attach if Service Portal re-renders the variable |
| `onAccept(value, raw, mask)` | — | Fires on every accepted change |
| `onComplete(value, raw, mask)` | — | Fires when the mask is fully filled |

```js
SNMask.apply('ssn', 'ssn', {
    lazy: false,
    onComplete: function (value, raw) {
        g_form.setValue('ssn_last4', raw.slice(-4));
    }
});
```

---

## Saving the raw value

ServiceNow stores whatever the input displays — i.e. the **masked** value. If the backend wants raw digits, strip them in an `onSubmit` script:

```js
function onSubmit() {
    var w; try { w = window.top.SNMask ? window.top : window; } catch (e) { w = window; }
    var M = w.SNMask;

    ['phone_number', 'ssn', 'amount'].forEach(function (name) {
        var shown = g_form.getValue(name);
        if (!shown) { return; }
        var raw = M ? M.raw(name) : shown.replace(/[^0-9A-Za-z]/g, '');
        if (raw !== shown) { g_form.setValue(name, raw); }
    });

    return true;
}
```

The alternative — keep the mask for display and strip server-side in a **before insert/update** Business Rule — is often the better call when the same table is written by integrations too.

---

## Zero-script mode

`snippets/05-variable-set-global.js` infers the mask from the variable name (`*_phone*` → phone, `*ssn*` → ssn, `*amount*` → currency…). Put it on a Variable Set named "Input Masks", attach that set to any catalog item, and masking works with no further scripting per item.

---

## Where it works

| Interface | Status |
|---|---|
| Service Portal / Employee Center | ✅ full support |
| Classic platform UI (forms, native catalog) | ✅ full support |
| Agent / Configurable Workspace, UI Builder | ❌ client scripts are sandboxed with no DOM access — use a Now Experience component instead |
| Native mobile app | ❌ no DOM |

---

## Troubleshooting

| Symptom | Check |
|---|---|
| Nothing happens | Open `https://<instance>/snmask.jsdbx` in a tab. If it 404s, the UI Script name is wrong. |
| `SNMask is not defined` | The loader was edited, or **Isolate script** is unchecked and the page CSP blocked the injection. |
| Mask applies then disappears | A UI Policy is re-rendering the variable. Leave `watch: true` (the default). |
| Value saves formatted | Expected — strip it in `onSubmit` or a before-insert Business Rule. |
| Wrong field masked | Variable **Name**, not the question label. The element id is `sp_formfield_<name>`. |
| Debugging | `SNMask.debug = true` in the console, then reload. |

---

## Files

```
snmask.js                          source (commented)
snmask.min.js                      minified build, ~5.3 KB gzipped
servicenow/sys_ui_script_snmask.xml importable UI Script record
snippets/                          ready-to-paste Catalog Client Scripts
SNMask-playground.html             self-contained interactive demo
test.js / test-dom.js              158 logic tests + 17 jsdom tests
AUDITORIA.md                       2026 format verification table w/ sources
CHANGELOG.md                       what changed per release
```

---

MIT · Guilherme Batista da Silva — ServiceNow Rising Star 2024 & 2025
