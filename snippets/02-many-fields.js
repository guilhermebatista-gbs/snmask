/* Catalog Client Script | onLoad | Isolate script: CHECKED
 * Every mask on the form in a single declaration. */
function onLoad() {
    snmask(function (SNMask) {

        SNMask.applyAll({
            phone_number: 'phone',          // (555) 123-4567
            mobile:       'phone_intl',     // (555) 123-4567  or  +1 (555) 123-4567
            ssn:          'ssn',            // 123-45-6789
            ein:          'ein',            // 12-3456789
            zip_code:     'zip4',           // 90210  or  90210-1234
            credit_card:  'credit_card',    // 4532 1234 5678 9012
            start_date:   'date_us',        // 12/25/2025  (auto-fixes 13 -> 12)
            amount:       'currency',       // $ 1,234.56
            ip_address:   'ip',             // 192.168.1.1
            serial:       'AAA-0000'        // ABC-1234  (custom pattern)
        });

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
