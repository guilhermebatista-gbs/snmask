/* Catalog Client Script | onLoad | Isolate script: CHECKED
 * One field, one mask. Compare with the ~10 lines the iMask approach needs
 * per field, plus a Service Portal theme change. */
function onLoad() {
    snmask(function (SNMask) {
        SNMask.apply('phone_number', 'phone');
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
