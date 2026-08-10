/*!
 * SNMask v1.1.0 - Zero-dependency input masking for ServiceNow
 * Works in Service Portal, Employee Center and the classic platform UI.
 * No CDN. No Service Portal theme change. No external library.
 *
 * Author: Guilherme Batista da Silva
 * License: MIT
 */
(function (root) {
    'use strict';

    if (root.SNMask && root.SNMask.version) { return; }

    /* ------------------------------------------------------------------ *
     * Token definitions
     * ------------------------------------------------------------------ */

    var TOKENS = {
        '0': { re: /[0-9]/ },                                        // any digit
        'a': { re: /[A-Za-z]/ },                                     // any letter
        'A': { re: /[A-Za-z]/, tr: function (c) { return c.toUpperCase(); } },
        'z': { re: /[A-Za-z]/, tr: function (c) { return c.toLowerCase(); } },
        '*': { re: /[A-Za-z0-9]/ },                                  // alphanumeric
        'W': { re: /[A-Za-z0-9]/, tr: function (c) { return c.toUpperCase(); } },
        'S': { re: /\S/ },                                           // any non-space
        'K': { re: /[0-9Kk]/, tr: function (c) { return c.toUpperCase(); } } // digit or K (Chilean RUT check char)
    };

    /* ------------------------------------------------------------------ *
     * Presets
     * ------------------------------------------------------------------ */

    var PRESETS = {
        /* --- United States (region: us) -------------------------------- */
        phone:        { pattern: '(000) 000-0000', region: 'us' },
        phone_us:     { pattern: '(000) 000-0000', region: 'us' },
        phone_intl:   { pattern: ['(000) 000-0000', '+0 (000) 000-0000'], region: 'us' },
        ssn:          { pattern: '000-00-0000', region: 'us' },
        ein:          { pattern: '00-0000000', region: 'us' },
        zip:          { pattern: '00000', region: 'us' },
        zip4:         { pattern: ['00000', '00000-0000'], region: 'us' },
        credit_card:  { pattern: '0000 0000 0000 0000', region: 'us' },
        date:         { pattern: '00/00/0000', sanitize: 'date_mdy', region: 'us' },
        date_us:      { pattern: '00/00/0000', sanitize: 'date_mdy', region: 'us' },
        date_iso:     { pattern: '0000-00-00', sanitize: 'date_ymd', region: 'generic' },
        time:         { pattern: '00:00', sanitize: 'time_hm', region: 'generic' },
        time_sec:     { pattern: '00:00:00', sanitize: 'time_hms', region: 'generic' },
        currency:     { type: 'number', prefix: '$ ', scale: 2, thousands: ',', radix: '.', region: 'us' },
        currency_usd: { type: 'number', prefix: '$ ', scale: 2, thousands: ',', radix: '.', region: 'us' },
        percent:      { type: 'number', suffix: ' %', scale: 2, thousands: ',', radix: '.', max: 100, region: 'generic' },
        integer:      { type: 'number', scale: 0, thousands: ',', region: 'generic' },
        decimal:      { type: 'number', scale: 2, thousands: ',', radix: '.', region: 'generic' },
        ip:           { type: 'ip', region: 'generic' },
        license_plate:{ pattern: 'AAA-0000', region: 'us' },
        serial:       { pattern: 'AAA-0000', region: 'generic' },

        /* --- European Union (region: eu) --------------------------------
           IBAN per SWIFT IBAN Registry (ISO 13616): lengths and letter/digit
           positions differ per country, so per-country presets + a generic. */
        iban:         { pattern: 'AA00 WWWW WWWW WWWW WWWW WWWW WWWW WWWW WW', region: 'eu' },
        iban_de:      { pattern: 'DE00 0000 0000 0000 0000 00', region: 'eu' },
        iban_fr:      { pattern: 'FR00 0000 0000 00WW WWWW WWWW W00', region: 'eu' },
        iban_es:      { pattern: 'E\\S00 0000 0000 0000 0000 0000', region: 'eu' }, // \S escapes the literal S (S alone is a token)
        iban_it:      { pattern: 'IT00 A000 0000 000W WWWW WWWW WWWW', region: 'eu' },
        iban_nl:      { pattern: 'NL00 AAAA 0000 0000 00', region: 'eu' },
        iban_pt:      { pattern: 'PT00 0000 0000 0000 0000 0000 0', region: 'eu' },
        /* VAT structures per EC/VIES */
        vat_de:       { pattern: 'DE000000000', region: 'eu' },
        vat_fr:       { pattern: 'FRWW000000000', region: 'eu' },
        vat_es:       { pattern: 'E\\SW0000000W', region: 'eu' },
        vat_it:       { pattern: 'IT00000000000', region: 'eu' },
        vat_nl:       { pattern: 'NL000000000B00', region: 'eu' },
        vat_pt:       { pattern: 'PT000000000', region: 'eu' },
        vat_pl:       { pattern: 'PL0000000000', region: 'eu' },
        postal_de:    { pattern: '00000', region: 'eu' },
        postal_fr:    { pattern: '00000', region: 'eu' },
        postal_it:    { pattern: '00000', region: 'eu' },
        postal_es:    { pattern: '00000', region: 'eu' },
        postal_nl:    { pattern: '0000 AA', region: 'eu' },
        postal_pt:    { pattern: '0000-000', region: 'eu' },
        postal_pl:    { pattern: '00-000', region: 'eu' },
        eircode:      { pattern: 'AWW WWWW', region: 'eu' },
        phone_fr:     { pattern: '00 00 00 00 00', region: 'eu' },
        phone_es:     { pattern: '000 000 000', region: 'eu' },
        phone_pt:     { pattern: '000 000 000', region: 'eu' },
        /* German subscriber numbers are variable length (BNetzA) - no honest
           fixed mask exists. Use phone_e164 (ITU-T E.164, up to 15 digits). */
        phone_e164:   { pattern: '+000000000000000', region: 'eu' },
        date_eu:      { pattern: '00/00/0000', sanitize: 'date_dmy', region: 'eu' },
        date_de:      { pattern: '00.00.0000', sanitize: 'date_dmy', region: 'eu' },
        /* Majority euro-zone locale style "1.234,56 EUR-sign"; IE/MT put the
           sign before the amount - override with definePreset if needed. */
        currency_eur: { type: 'number', suffix: ' €', scale: 2, thousands: '.', radix: ',', region: 'eu' },

        /* --- Latin America (region: latam) ----------------------------- */
        /* Brazil. CNPJ is ALPHANUMERIC since July 2026 (Receita Federal):
           positions 1-12 accept letters and digits, check digits stay numeric.
           One mask covers old numeric and new alphanumeric CNPJs, because
           digits are a subset of the W token. */
        cpf:          { pattern: '000.000.000-00', region: 'latam' },
        cnpj:         { pattern: 'WW.WWW.WWW/WWWW-00', region: 'latam' },
        cpf_cnpj:     { pattern: ['000.000.000-00', 'WW.WWW.WWW/WWWW-00'], region: 'latam' },
        cep:          { pattern: '00000-000', region: 'latam' },
        phone_br:     { pattern: ['(00) 0000-0000', '(00) 00000-0000'], region: 'latam' },
        date_br:      { pattern: '00/00/0000', sanitize: 'date_dmy', region: 'latam' },
        currency_brl: { type: 'number', prefix: 'R$ ', scale: 2, thousands: '.', radix: ',', region: 'latam' },
        placa:        { pattern: ['AAA-0000', 'AAA0A00'], region: 'latam' },
        /* Mexico */
        rfc:          { pattern: ['AAA000000WWW', 'AAAA000000WWW'], region: 'latam' },
        curp:         { pattern: 'AAAA000000AAAAAAW0', region: 'latam' },
        cp_mx:        { pattern: '00000', region: 'latam' },
        phone_mx:     { pattern: '00 0000 0000', region: 'latam' },
        currency_mxn: { type: 'number', prefix: '$ ', scale: 2, thousands: ',', radix: '.', region: 'latam' },
        /* Argentina */
        cuit:         { pattern: '00-00000000-0', region: 'latam' },
        dni_ar:       { pattern: ['0.000.000', '00.000.000'], region: 'latam' },
        currency_ars: { type: 'number', prefix: '$ ', scale: 2, thousands: '.', radix: ',', region: 'latam' },
        /* Chile - check char accepts digit or K (token K) */
        rut:          { pattern: ['0.000.000-K', '00.000.000-K'], region: 'latam' },
        /* Colombia */
        nit_co:       { pattern: '000.000.000-0', region: 'latam' },
        /* Peru */
        ruc_pe:       { pattern: '00000000000', region: 'latam' },
        dni_pe:       { pattern: '00000000', region: 'latam' }
    };

    /* ------------------------------------------------------------------ *
     * Pattern parsing / formatting
     * ------------------------------------------------------------------ */

    var parseCache = {};

    function parsePattern(pattern) {
        if (parseCache[pattern]) { return parseCache[pattern]; }
        var out = [], i = 0, ch;
        while (i < pattern.length) {
            ch = pattern.charAt(i);
            if (ch === '\\' && i + 1 < pattern.length) {
                out.push({ lit: pattern.charAt(i + 1) });
                i += 2;
                continue;
            }
            if (TOKENS[ch]) { out.push({ tok: ch }); }
            else { out.push({ lit: ch }); }
            i++;
        }
        parseCache[pattern] = out;
        return out;
    }

    function capacity(parsed) {
        var n = 0;
        for (var i = 0; i < parsed.length; i++) { if (parsed[i].tok) { n++; } }
        return n;
    }

    /* Regex matching every character that can be *typed into* a pattern. */
    function keepFlags(parsed, f) {
        f = f || { d: false, l: false, k: false, any: false };
        for (var i = 0; i < parsed.length; i++) {
            var t = parsed[i].tok;
            if (!t) { continue; }
            if (t === '0') { f.d = true; }
            else if (t === 'a' || t === 'A' || t === 'z') { f.l = true; }
            else if (t === '*' || t === 'W') { f.d = true; f.l = true; }
            else if (t === 'K') { f.d = true; f.k = true; }
            else if (t === 'S') { f.any = true; }
        }
        return f;
    }

    function flagsToRegex(f) {
        if (f.any) { return /\S/; }
        var cls = '';
        if (f.d) { cls += '0-9'; }
        if (f.l) { cls += 'A-Za-z'; }
        else if (f.k) { cls += 'Kk'; }
        if (!cls) { cls = '0-9'; }
        return new RegExp('[' + cls + ']');
    }

    function keepRegex(parsed) {
        return flagsToRegex(keepFlags(parsed));
    }

    /* Union of accepted characters across every pattern of a dynamic mask. */
    function keepRegexUnion(patterns) {
        var f = null;
        for (var i = 0; i < patterns.length; i++) {
            f = keepFlags(parsePattern(patterns[i]), f);
        }
        return flagsToRegex(f || { d: true });
    }

    /* Leading literals ("+1 ", "R$ ") must be stripped before extraction,
       otherwise a literal digit would be mistaken for user input. */
    function leadingLiterals(parsed) {
        var s = '';
        for (var i = 0; i < parsed.length; i++) {
            if (parsed[i].lit === undefined) { break; }
            s += parsed[i].lit;
        }
        return s;
    }

    function extract(value, parsed, placeholderChar, re) {
        var lead = leadingLiterals(parsed);
        if (lead && value.slice(0, lead.length).toUpperCase() === lead.toUpperCase()) {
            value = value.slice(lead.length);
        }
        re = re || keepRegex(parsed);
        var out = '', c;
        for (var i = 0; i < value.length; i++) {
            c = value.charAt(i);
            if (placeholderChar && c === placeholderChar) { continue; }
            if (re.test(c)) { out += c; }
        }
        return out;
    }

    function build(raw, parsed, opts) {
        var lazy = opts.lazy !== false;
        if (!raw.length && lazy) { return { out: '', used: '' }; }
        var out = '', used = '', ri = 0, i, p, t, c;
        for (i = 0; i < parsed.length; i++) {
            p = parsed[i];
            if (p.lit !== undefined) {
                out += p.lit;
                continue;
            }
            t = TOKENS[p.tok];
            if (ri >= raw.length) {
                if (lazy) { break; }
                out += opts.placeholderChar || '_';
                continue;
            }
            c = raw.charAt(ri++);
            if (!t.re.test(c)) { i--; continue; }   // char invalid here -> drop it
            c = t.tr ? t.tr(c) : c;
            out += c;
            used += c;
        }
        return { out: out, used: used };
    }

    /* Remove dangling literals left over after a deletion ("123-" -> "123"). */
    function trimTrailing(str, re) {
        while (str.length && !re.test(str.charAt(str.length - 1))) {
            str = str.slice(0, str.length - 1);
        }
        return str;
    }

    /* ------------------------------------------------------------------ *
     * Sanitizers (auto-fix out-of-range values as the user types)
     * ------------------------------------------------------------------ */

    function clampBlock(raw, start, len, min, max) {
        if (raw.length <= start) { return raw; }
        var block = raw.substr(start, len);
        if (block.length === 1) {
            // First digit: if it can never lead to a valid value, prefix a zero.
            var maxFirst = Math.floor(max / Math.pow(10, len - 1));
            if (parseInt(block, 10) > maxFirst) {
                return raw.slice(0, start) + '0' + raw.slice(start);
            }
            return raw;
        }
        if (block.length < len) { return raw; }
        var n = parseInt(block, 10);
        if (n > max) { block = String(max); }
        if (n < min) { block = pad(String(min), len); }
        return raw.slice(0, start) + block + raw.slice(start + len);
    }

    function pad(s, n) { while (s.length < n) { s = '0' + s; } return s; }

    var SANITIZERS = {
        date_mdy: function (raw) {
            raw = clampBlock(raw, 0, 2, 1, 12);
            raw = clampBlock(raw, 2, 2, 1, 31);
            return raw.slice(0, 8);
        },
        date_dmy: function (raw) {
            raw = clampBlock(raw, 0, 2, 1, 31);
            raw = clampBlock(raw, 2, 2, 1, 12);
            return raw.slice(0, 8);
        },
        date_ymd: function (raw) {
            raw = clampBlock(raw, 4, 2, 1, 12);
            raw = clampBlock(raw, 6, 2, 1, 31);
            return raw.slice(0, 8);
        },
        time_hm: function (raw) {
            raw = clampBlock(raw, 0, 2, 0, 23);
            raw = clampBlock(raw, 2, 2, 0, 59);
            return raw.slice(0, 4);
        },
        time_hms: function (raw) {
            raw = clampBlock(raw, 0, 2, 0, 23);
            raw = clampBlock(raw, 2, 2, 0, 59);
            raw = clampBlock(raw, 4, 2, 0, 59);
            return raw.slice(0, 6);
        }
    };

    /* ------------------------------------------------------------------ *
     * Number / currency formatter (cents-first typing)
     * ------------------------------------------------------------------ */

    function formatNumber(digits, o) {
        if (!digits.length) { return ''; }
        digits = digits.replace(/\D/g, '').slice(0, 15);
        if (!digits.length) { return ''; }
        var scale = o.scale === undefined ? 2 : o.scale;
        var thousands = o.thousands === undefined ? ',' : o.thousands;
        var radix = o.radix === undefined ? '.' : o.radix;
        var intPart, frac = '';
        if (scale > 0) {
            digits = pad(digits, scale + 1);
            intPart = digits.slice(0, digits.length - scale);
            frac = digits.slice(digits.length - scale);
        } else {
            intPart = digits;
        }
        intPart = intPart.replace(/^0+(?=\d)/, '');
        if (o.max !== undefined) {
            var val = parseFloat(intPart + '.' + (frac || '0'));
            if (val > o.max) {
                var s = o.max.toFixed(scale).replace('.', '');
                return formatNumber(s, { scale: scale, thousands: thousands, radix: radix, prefix: o.prefix, suffix: o.suffix });
            }
        }
        if (thousands) {
            intPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, thousands);
        }
        return (o.prefix || '') + intPart + (scale > 0 ? radix + frac : '') + (o.suffix || '');
    }

    /* ------------------------------------------------------------------ *
     * IP formatter
     * ------------------------------------------------------------------ */

    function formatIp(value, inserting) {
        var s = value.replace(/[^0-9.]/g, '');
        var groups = [], cur = '', i, c, t;
        for (i = 0; i < s.length; i++) {
            c = s.charAt(i);
            if (groups.length >= 4) { break; }
            if (c === '.') {
                if (cur !== '') { groups.push(cur); cur = ''; }
                continue;
            }
            t = cur + c;
            if (cur !== '' && parseInt(t, 10) > 255) { groups.push(cur); cur = c; }
            else { cur = t; }
            if (cur.length === 3 && groups.length < 4) { groups.push(cur); cur = ''; }
        }
        var arr = groups.slice(0, 4);
        if (cur !== '' && arr.length < 4) { arr.push(cur); }
        var out = arr.join('.');
        if (inserting && cur === '' && arr.length > 0 && arr.length < 4) { out += '.'; }
        return out;
    }

    /* ------------------------------------------------------------------ *
     * Pure formatting entry point (also used by the test suite)
     * ------------------------------------------------------------------ */

    function normalize(mask) {
        if (mask === undefined || mask === null) { return { pattern: '' }; }
        if (typeof mask === 'string') {
            return PRESETS[mask] ? clone(PRESETS[mask]) : { pattern: mask };
        }
        if (isArray(mask)) { return { pattern: mask.slice() }; }
        var cfg = clone(mask);
        if (typeof cfg.mask === 'string' && PRESETS[cfg.mask]) {
            var base = clone(PRESETS[cfg.mask]);
            for (var k in cfg) { if (has(cfg, k) && k !== 'mask') { base[k] = cfg[k]; } }
            return base;
        }
        if (cfg.mask !== undefined && cfg.pattern === undefined) {
            cfg.pattern = cfg.mask;
        }
        return cfg;
    }

    /* True when every char of the capacity-slice of `raw` is accepted, in
       order, by the pattern. Distinguishes e.g. an alphanumeric CNPJ from a
       numeric CPF even when the length alone is ambiguous. */
    function consumesAll(raw, pattern) {
        var parsed = parsePattern(pattern);
        var slice = raw.slice(0, capacity(parsed));
        return build(slice, parsed, { lazy: true }).used.length === slice.length;
    }

    function pickPattern(patterns, raw) {
        var i, p;
        // 1st pass: shortest pattern that FITS the input and ACCEPTS every char
        for (i = 0; i < patterns.length; i++) {
            p = patterns[i];
            if (raw.length <= capacity(parsePattern(p)) && consumesAll(raw, p)) { return p; }
        }
        // 2nd pass (input overflows every pattern): first content-compatible one
        for (i = 0; i < patterns.length; i++) {
            if (consumesAll(raw, patterns[i])) { return patterns[i]; }
        }
        return patterns[patterns.length - 1];
    }

    /**
     * format(value, mask, options) -> { value: masked, raw: unmasked, complete: bool }
     */
    function format(value, mask, options) {
        var cfg = normalize(mask);
        var opts = merge({ lazy: true, placeholderChar: '_' }, cfg, options || {});
        value = value === null || value === undefined ? '' : String(value);

        if (cfg.type === 'number') {
            var digits = value.replace(/\D/g, '');
            if (opts.prefix) {
                // a numeric prefix like "R$ " has no digits, safe; guard anyway
                var pd = String(opts.prefix).replace(/\D/g, '');
                if (pd && value.indexOf(opts.prefix) === 0) { digits = digits.slice(pd.length); }
            }
            var nv = formatNumber(digits, opts);
            return { value: nv, raw: digits, complete: !!digits.length };
        }

        if (cfg.type === 'ip') {
            var iv = formatIp(value, opts.inserting !== false);
            return { value: iv, raw: iv, complete: /^(\d{1,3}\.){3}\d{1,3}$/.test(iv) };
        }

        var patterns = isArray(opts.pattern) ? opts.pattern : [opts.pattern];
        var sorted = patterns.slice().sort(function (a, b) {
            return capacity(parsePattern(a)) - capacity(parsePattern(b));
        });
        var probe = parsePattern(sorted[sorted.length - 1]);
        var raw = extract(value, probe, opts.placeholderChar, keepRegexUnion(sorted));
        var pattern = pickPattern(sorted, raw);
        var parsed = parsePattern(pattern);

        raw = raw.slice(0, capacity(parsed));
        if (opts.sanitize) {
            var fn = typeof opts.sanitize === 'function' ? opts.sanitize : SANITIZERS[opts.sanitize];
            if (fn) { raw = fn(raw); }
        }
        var built = build(raw, parsed, opts);
        var masked = built.out;
        if (opts.lazy !== false && opts.inserting === false) {
            masked = trimTrailing(masked, keepRegex(parsed));
        }
        return {
            value: masked,
            raw: built.used,
            complete: raw.length === capacity(parsed),
            pattern: pattern
        };
    }

    /* ------------------------------------------------------------------ *
     * Small helpers
     * ------------------------------------------------------------------ */

    function isArray(v) { return Object.prototype.toString.call(v) === '[object Array]'; }
    function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
    function clone(o) { var r = {}, k; for (k in o) { if (has(o, k)) { r[k] = o[k]; } } return r; }
    function merge() {
        var r = {}, i, k, s;
        for (i = 0; i < arguments.length; i++) {
            s = arguments[i]; if (!s) { continue; }
            for (k in s) { if (has(s, k)) { r[k] = s[k]; } }
        }
        return r;
    }
    function log() {
        if (!API.debug || typeof console === 'undefined') { return; }
        try { console.log.apply(console, ['[SNMask]'].concat([].slice.call(arguments))); } catch (e) {}
    }

    /* ------------------------------------------------------------------ *
     * DOM layer
     * ------------------------------------------------------------------ */

    function docs() {
        var list = [];
        function add(d) { if (d && list.indexOf(d) === -1) { list.push(d); } }
        try { add(root.document); } catch (e) {}
        try { add(root.top.document); } catch (e) {}
        try { add(root.parent.document); } catch (e) {}
        return list;
    }

    var ID_PATTERNS = [
        'sp_formfield_{n}',     // Service Portal / Employee Center catalog variable
        '{n}',                  // plain id
        'ni.{n}',               // classic platform form field
        'sys_original.{n}',
        'IO:{n}'                // catalog variable by sys_id in classic UI
    ];

    function findElement(name) {
        if (!name) { return null; }
        if (typeof name === 'object' && name.nodeType === 1) { return name; }
        if (typeof name === 'object' && name.length && name[0] && name[0].nodeType === 1) { return name[0]; }
        var ds = docs(), i, j, el, id;
        for (i = 0; i < ds.length; i++) {
            for (j = 0; j < ID_PATTERNS.length; j++) {
                id = ID_PATTERNS[j].replace('{n}', name);
                el = ds[i].getElementById(id);
                if (el && isMaskable(el)) { return el; }
            }
            try {
                el = ds[i].querySelector('[id$="' + cssEscape(name) + '"][data-type], input[name="' + cssEscape(name) + '"]');
                if (el && isMaskable(el)) { return el; }
            } catch (e) {}
        }
        return null;
    }

    function cssEscape(s) { return String(s).replace(/["\\]/g, '\\$&'); }

    function isMaskable(el) {
        if (!el || !el.tagName) { return false; }
        var tag = el.tagName.toLowerCase();
        if (tag === 'textarea') { return true; }
        if (tag !== 'input') {
            var inner = el.querySelector && el.querySelector('input');
            return !!inner;
        }
        var t = (el.type || 'text').toLowerCase();
        return t === 'text' || t === 'tel' || t === 'search' || t === 'url' || t === 'password' || t === 'number';
    }

    function realInput(el) {
        if (el && el.tagName && el.tagName.toLowerCase() !== 'input' && el.tagName.toLowerCase() !== 'textarea') {
            return el.querySelector('input') || el;
        }
        return el;
    }

    function fire(el, type) {
        var ev;
        try {
            ev = new Event(type, { bubbles: true, cancelable: false });
        } catch (e) {
            ev = el.ownerDocument.createEvent('HTMLEvents');
            ev.initEvent(type, true, false);
        }
        el.dispatchEvent(ev);
    }

    function caretSig(str, re, upto) {
        var n = 0;
        for (var i = 0; i < upto && i < str.length; i++) { if (re.test(str.charAt(i))) { n++; } }
        return n;
    }

    function caretFor(str, re, n) {
        if (n <= 0) {
            for (var k = 0; k < str.length; k++) { if (re.test(str.charAt(k))) { return k; } }
            return str.length;
        }
        var c = 0;
        for (var i = 0; i < str.length; i++) {
            if (re.test(str.charAt(i))) { c++; if (c === n) { return i + 1; } }
        }
        return str.length;
    }

    /* ------------------------------------------------------------------ *
     * Mask instance
     * ------------------------------------------------------------------ */

    function Mask(el, mask, options) {
        this.el = realInput(el);
        this.cfg = normalize(mask);
        this.opts = merge({ lazy: true, placeholderChar: '_' }, this.cfg, options || {});
        this.mask = mask;
        this._prev = this.el.value || '';
        this._busy = false;
        this.raw = '';
        this._bind();
        this.refresh(false);
    }

    Mask.prototype._sigRe = function () {
        if (this.cfg.type === 'number' || this.cfg.type === 'ip') { return /[0-9]/; }
        var pats = isArray(this.opts.pattern) ? this.opts.pattern : [this.opts.pattern];
        return keepRegexUnion(pats);
    };

    Mask.prototype._bind = function () {
        var self = this;
        this._onInput = function () { self._handle(true); };
        this._onBlur = function () { self._handle(false, true); };
        this._onKeyDown = function (e) { self._keydown(e); };
        this._onFocus = function () {
            if (self.opts.lazy === false && !self.el.value) {
                self._apply('', true);
            }
        };
        this.el.addEventListener('input', this._onInput, false);
        this.el.addEventListener('blur', this._onBlur, false);
        this.el.addEventListener('keydown', this._onKeyDown, false);
        this.el.addEventListener('focus', this._onFocus, false);
    };

    Mask.prototype._keydown = function (e) {
        if (this.opts.lazy === false) { return; }
        var key = e.key || (e.keyCode === 8 ? 'Backspace' : '');
        if (key !== 'Backspace') { return; }
        var el = this.el;
        if (el.selectionStart === null || el.selectionStart !== el.selectionEnd) { return; }
        var re = this._sigRe(), pos = el.selectionStart;
        var scan = pos;
        while (scan > 0 && !re.test(el.value.charAt(scan - 1))) { scan--; }
        if (scan === pos || scan === 0) { return; }
        e.preventDefault();
        var v = el.value.slice(0, scan - 1) + el.value.slice(pos);
        el.value = v;
        try { el.setSelectionRange(scan - 1, scan - 1); } catch (err) {}
        this._handle(false);
    };

    Mask.prototype._handle = function (fromInput, isBlur) {
        if (this._busy) { return; }
        var el = this.el;
        var value = el.value || '';
        var inserting = value.length > (this._prev || '').length;
        var caret = typeof el.selectionStart === 'number' ? el.selectionStart : value.length;
        var re = this._sigRe();
        var sig = caretSig(value, re, caret);

        var res = format(value, this.mask, merge(this.opts, { inserting: inserting }));
        if (isBlur && this.opts.lazy !== false) {
            res.value = trimTrailing(res.value, re);
        }
        this.raw = res.raw;
        this.complete = res.complete;

        if (res.value === value) {
            // Nothing to rewrite, but the value still changed for the caller.
            this._prev = value;
            this._notify(value);
            return;
        }

        var newCaret;
        if (caret >= value.length && this.cfg.type !== 'number') {
            // Typing at the end of the field - the overwhelmingly common case.
            // Keep the caret at the end so separators the mask just emitted
            // ("192.168." , "(555) ") never trap it.
            newCaret = res.value.length;
        } else if (this.cfg.type === 'number') {
            // Currency/number fields are typed cents-first: the caret always
            // belongs at the end of the number, just before any suffix.
            var suffixLen = this.opts.suffix ? String(this.opts.suffix).length : 0;
            newCaret = Math.max(0, res.value.length - suffixLen);
        } else {
            newCaret = caretFor(res.value, re, sig);
        }
        this._apply(res.value, false, newCaret);
    };

    Mask.prototype._apply = function (value, isPlaceholder, caret) {
        var el = this.el;
        this._busy = true;
        el.value = value;
        if (caret === undefined) { caret = value.length; }
        try { el.setSelectionRange(caret, caret); } catch (e) {}
        fire(el, 'input');
        fire(el, 'change');
        this._busy = false;
        this._prev = value;
        this._notify(value);
    };

    Mask.prototype._notify = function (value) {
        if (typeof this.opts.onAccept === 'function') {
            try { this.opts.onAccept(value, this.raw, this); } catch (e) { log('onAccept error', e); }
        }
        if (this.complete && typeof this.opts.onComplete === 'function') {
            try { this.opts.onComplete(value, this.raw, this); } catch (e) { log('onComplete error', e); }
        }
    };

    /** Re-format whatever is currently in the field (e.g. a prefilled value). */
    Mask.prototype.refresh = function (dispatch) {
        var el = this.el;
        if (!el.value) {
            if (this.opts.lazy === false && this.opts.showPlaceholderOnLoad) {
                this._apply(format('', this.mask, merge(this.opts, { lazy: false })).value);
            }
            return this;
        }
        var res = format(el.value, this.mask, merge(this.opts, { inserting: false }));
        this.raw = res.raw;
        this.complete = res.complete;
        if (res.value !== el.value) {
            if (dispatch === false) {
                this._busy = true; el.value = res.value; this._busy = false; this._prev = res.value;
            } else {
                this._apply(res.value);
            }
        } else {
            this._prev = el.value;
        }
        return this;
    };

    Mask.prototype.value = function () { return this.el.value; };
    Mask.prototype.unmasked = function () { return this.raw; };

    Mask.prototype.destroy = function () {
        this.el.removeEventListener('input', this._onInput, false);
        this.el.removeEventListener('blur', this._onBlur, false);
        this.el.removeEventListener('keydown', this._onKeyDown, false);
        this.el.removeEventListener('focus', this._onFocus, false);
        if (this.el.snmask === this) { try { delete this.el.snmask; } catch (e) { this.el.snmask = null; } }
        this._dead = true;
        return this;
    };

    /* ------------------------------------------------------------------ *
     * Public API
     * ------------------------------------------------------------------ */

    var registry = {};

    function waitFor(name, timeout, cb) {
        var el = findElement(name);
        if (el) { return cb(el); }
        var started = new Date().getTime();
        var t = setInterval(function () {
            var e2 = findElement(name);
            if (e2) { clearInterval(t); cb(e2); return; }
            if (new Date().getTime() - started > timeout) {
                clearInterval(t);
                log('element not found:', name);
                cb(null);
            }
        }, 40);
    }

    var API = {
        version: '1.1.0',
        debug: false,
        presets: PRESETS,
        tokens: TOKENS,

        /**
         * SNMask.apply('phone_number', 'phone')
         * SNMask.apply('serial', 'AAA-0000', { lazy: false })
         * SNMask.apply(g_form.getControl('u_phone'), 'phone')
         */
        apply: function (target, mask, options) {
            options = options || {};
            var key = typeof target === 'string' ? target : (target && target.id) || ('el_' + Math.random());
            var timeout = options.timeout === undefined ? 10000 : options.timeout;

            if (registry[key] && !registry[key]._dead) { registry[key].destroy(); }

            var handle = {
                _pending: true,
                key: key,
                mask: null,
                unmasked: function () { return this.mask ? this.mask.unmasked() : ''; },
                value: function () { return this.mask ? this.mask.value() : ''; },
                destroy: function () { this._dead = true; if (this.mask) { this.mask.destroy(); } if (this._watch) { clearInterval(this._watch); } }
            };
            registry[key] = handle;

            waitFor(target, timeout, function (el) {
                if (!el || handle._dead) { return; }
                handle.mask = new Mask(el, mask, options);
                handle._pending = false;
                el.snmask = handle.mask;
                log('applied', key, mask);

                // Service Portal can re-render a variable (e.g. UI Policy toggling
                // visibility). Re-attach when the element we masked leaves the DOM.
                if (options.watch !== false && typeof target === 'string') {
                    handle._watch = setInterval(function () {
                        if (handle._dead) { clearInterval(handle._watch); return; }
                        var d = handle.mask.el.ownerDocument;
                        if (!d.body.contains(handle.mask.el)) {
                            var again = findElement(target);
                            if (again) {
                                handle.mask.destroy();
                                handle.mask = new Mask(again, mask, options);
                                again.snmask = handle.mask;
                                log('re-attached', key);
                            }
                        }
                    }, 750);
                }
            });

            return handle;
        },

        /**
         * SNMask.applyAll({ phone_number: 'phone', ssn: 'ssn', amount: 'currency' })
         */
        applyAll: function (map, options) {
            var out = {}, k;
            for (k in map) { if (has(map, k)) { out[k] = API.apply(k, map[k], options); } }
            return out;
        },

        /** Unmasked (raw) value of a masked field. */
        raw: function (name) {
            var h = registry[name];
            if (h) { return h.unmasked(); }
            var el = findElement(name);
            return el ? String(el.value || '').replace(/[^A-Za-z0-9]/g, '') : '';
        },

        /** Current masked value. */
        value: function (name) {
            var h = registry[name];
            if (h) { return h.value(); }
            var el = findElement(name);
            return el ? el.value : '';
        },

        get: function (name) { return registry[name]; },

        destroy: function (name) {
            if (name === undefined) {
                for (var k in registry) { if (has(registry, k)) { registry[k].destroy(); } }
                registry = {};
                return;
            }
            if (registry[name]) { registry[name].destroy(); delete registry[name]; }
        },

        definePreset: function (name, def) { PRESETS[name] = def; return API; },

        /** Pure formatting helper - no DOM involved. Handy in onSubmit / tests. */
        format: function (value, mask, options) { return format(value, mask, options).value; },
        unmask: function (value, mask, options) { return format(value, mask, options).raw; },
        test: format,

        /** true when every slot of the mask is filled. */
        isComplete: function (name) {
            var h = registry[name];
            return !!(h && h.mask && h.mask.complete);
        },

        findElement: findElement
    };

    root.SNMask = API;
    try { if (root.top && root.top !== root && !root.top.SNMask) { root.top.SNMask = API; } } catch (e) {}
    if (typeof module === 'object' && module.exports) { module.exports = API; }

})(typeof window !== 'undefined' ? window : this);
