/* Catalog Client Script | onSubmit
 * ServiceNow saves whatever the input shows - i.e. the masked value.
 * If the backend wants raw digits, strip them right before submit.
 * Runs with no dependency on the library: SNMask.unmask() is pure logic,
 * but a plain regex works too if the library has not loaded. */
function onSubmit() {

    var w; try { w = window.top.SNMask ? window.top : window; } catch (e) { w = window; }
    var M = w.SNMask;

    // Fields whose stored value must be unformatted
    var strip = ['phone_number', 'ssn', 'credit_card', 'amount'];

    for (var i = 0; i < strip.length; i++) {
        var name = strip[i];
        var shown = g_form.getValue(name);
        if (!shown) { continue; }
        var raw = M ? M.raw(name) : shown.replace(/[^0-9A-Za-z]/g, '');
        if (raw && raw !== shown) { g_form.setValue(name, raw); }
    }

    // Optional: block submit when a mask is only partially filled
    if (M && g_form.getValue('ssn') && !M.isComplete('ssn')) {
        g_form.addErrorMessage('Please enter a complete SSN.');
        return false;
    }

    return true;
}
