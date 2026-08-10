/* ============================================================================
 * ZERO-SCRIPT MODE
 *
 * Put this ONE script on a Variable Set called "Input Masks", then attach that
 * variable set to any catalog item. Every item that carries the set gets
 * masking with no further scripting - the mask is chosen from the variable
 * name itself.
 *
 * Catalog Client Script | Applies to: A Variable Set | Type: onLoad
 * ==========================================================================*/
function onLoad() {

    // name fragment -> preset.  Longest match wins.
    var RULES = [
        ['credit_card', 'credit_card'],
        ['creditcard',  'credit_card'],
        ['zip',         'zip4'],
        ['postal',      'zip4'],
        ['phone',       'phone'],
        ['mobile',      'phone'],
        ['cell',        'phone'],
        ['ssn',         'ssn'],
        ['social',      'ssn'],
        ['ein',         'ein'],
        ['tax_id',      'ein'],
        ['ip_addr',     'ip'],
        ['amount',      'currency'],
        ['cost',        'currency'],
        ['price',       'currency'],
        ['budget',      'currency'],
        ['date',        'date_us']
    ];

    snmask(function (SNMask) {
        var doc;
        try { doc = window.top.document; } catch (e) { doc = document; }
        var inputs = doc.querySelectorAll('input[id^="sp_formfield_"]');

        for (var i = 0; i < inputs.length; i++) {
            var name = inputs[i].id.replace('sp_formfield_', '').toLowerCase();
            if (inputs[i].snmask) { continue; }
            var best = null, bestLen = 0;
            for (var r = 0; r < RULES.length; r++) {
                if (name.indexOf(RULES[r][0]) > -1 && RULES[r][0].length > bestLen) {
                    best = RULES[r][1]; bestLen = RULES[r][0].length;
                }
            }
            if (best) { SNMask.apply(inputs[i], best); }
        }
    });

    function snmask(cb) {
        var w; try { w = window.top.document ? window.top : window; } catch (e) { w = window; }
        if (w.SNMask) { return cb(w.SNMask); }
        var d = w.document;
        if (!d.getElementById('snmask-lib')) {
            var s = d.createElement('script'); s.id = 'snmask-lib'; s.src = '/snmask.jsdbx';
            (d.head || d.body).appendChild(s);
        }
        var n = 0, t = setInterval(function () {
            if (w.SNMask) { clearInterval(t); cb(w.SNMask); } else if (++n > 200) { clearInterval(t); }
        }, 25);
    }
}
