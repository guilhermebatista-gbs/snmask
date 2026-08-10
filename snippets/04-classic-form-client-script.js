/* Regular Client Script on a table form (Incident, Case, custom table).
 * In the classic platform UI, g_form.getControl() hands you the DOM element
 * directly - no id guessing, no setTimeout. */
function onLoad() {
    snmask(function (SNMask) {
        SNMask.apply(g_form.getControl('u_phone'), 'phone');
        SNMask.apply(g_form.getControl('u_tax_id'), 'ein');

        // In Service Portal / Employee Center getControl() returns nothing,
        // so fall back to the variable name - apply() accepts both.
        SNMask.apply('u_zip', 'zip4');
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
