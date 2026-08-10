/* ============================================================================
 * SNMask bootstrap - the ONLY boilerplate you ever paste.
 * Catalog Client Script | Type: onLoad | Isolate script: CHECKED
 * ==========================================================================*/
function onLoad() {

    snmask(function (SNMask) {

        // ---- your masks go here ------------------------------------------
        SNMask.applyAll({
            phone_number: 'phone',
            ssn:          'ssn',
            zip_code:     'zip4',
            amount:       'currency'
        });
        // -------------------------------------------------------------------

    });

    /* --- loader (copy as-is) --------------------------------------------- */
    function snmask(cb) {
        var w; try { w = window.top.document ? window.top : window; } catch (e) { w = window; }
        if (w.SNMask) { return cb(w.SNMask); }
        var d = w.document;
        if (!d.getElementById('snmask-lib')) {
            var s = d.createElement('script');
            s.id = 'snmask-lib';
            s.src = '/snmask.jsdbx';            // served by the UI Script on YOUR instance
            (d.head || d.body).appendChild(s);
        }
        var n = 0, t = setInterval(function () {
            if (w.SNMask) { clearInterval(t); cb(w.SNMask); }
            else if (++n > 200) { clearInterval(t); }   // give up after ~5s
        }, 25);
    }
}
