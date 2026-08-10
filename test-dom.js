/* DOM behaviour test for SNMask using jsdom.
   Verifies: element lookup, live typing, caret position, backspace over
   literals, and that an 'input' event is re-dispatched so Angular / ServiceNow
   pick up the masked value. */

var JSDOM = require('jsdom').JSDOM;

var dom = new JSDOM('<!doctype html><html><body>' +
    '<input id="sp_formfield_phone_number" type="text">' +
    '<input id="sp_formfield_amount" type="text">' +
    '<input id="ni.u_ssn" type="text">' +
    '</body></html>', { pretendToBeVisual: true });

global.window = dom.window;
global.document = dom.window.document;
global.Event = dom.window.Event;

var SNMask = require('./snmask.js');
// the library binds itself to the global `window` it was loaded with
var API = dom.window.SNMask || SNMask;

var pass = 0, fail = 0;
function eq(actual, expected, label) {
    if (actual === expected) { pass++; return; }
    fail++;
    console.log('  FAIL  ' + label + '\n        expected: ' + JSON.stringify(expected) + '\n        actual:   ' + JSON.stringify(actual));
}

function type(el, text) {
    for (var i = 0; i < text.length; i++) {
        var pos = el.selectionStart;
        el.value = el.value.slice(0, pos) + text.charAt(i) + el.value.slice(el.selectionEnd);
        el.setSelectionRange(pos + 1, pos + 1);
        el.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    }
}

function backspace(el) {
    var ev = new dom.window.KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true });
    var defaultPrevented = !el.dispatchEvent(ev);
    if (!defaultPrevented) {
        var pos = el.selectionStart;
        if (pos > 0) {
            el.value = el.value.slice(0, pos - 1) + el.value.slice(el.selectionEnd);
            el.setSelectionRange(pos - 1, pos - 1);
            el.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
        }
    }
}

var phone = document.getElementById('sp_formfield_phone_number');
var amount = document.getElementById('sp_formfield_amount');
var ssn = document.getElementById('ni.u_ssn');

// Count how many input events an external listener (e.g. Angular ngModel) sees
var seen = [];
phone.addEventListener('input', function () { seen.push(phone.value); });

console.log('--- element resolution ---');
eq(!!API.findElement('phone_number'), true, 'finds sp_formfield_<name>');
eq(!!API.findElement('u_ssn'), true, 'finds ni.<field> (classic UI)');
eq(API.findElement('does_not_exist'), null, 'unknown field returns null');

console.log('--- live typing ---');
API.apply('phone_number', 'phone', { watch: false });
API.apply('amount', 'currency', { watch: false });
API.apply('u_ssn', 'ssn', { watch: false });

type(phone, '5551234567');
eq(phone.value, '(555) 123-4567', 'phone masked while typing');
eq(phone.selectionStart, 14, 'caret at end after typing');
eq(API.raw('phone_number'), '5551234567', 'unmasked value available');
eq(seen[seen.length - 1], '(555) 123-4567', 'external input listener got the masked value');

type(amount, '123456');
eq(amount.value, '$ 1,234.56', 'currency masked while typing');
eq(API.raw('amount'), '123456', 'currency raw digits');

type(ssn, '123456789');
eq(ssn.value, '123-45-6789', 'ssn on a classic-UI element id');

console.log('--- backspace over literals ---');
backspace(phone);                       // removes the 7
eq(phone.value, '(555) 123-456', 'backspace removes last digit');
backspace(phone); backspace(phone); backspace(phone);
eq(phone.value, '(555) 123', 'backspace down to the dash boundary');
backspace(phone);                       // must jump the "-" and eat the 3
eq(phone.value, '(555) 12', 'backspace skips the literal separator');

console.log('--- caret in the middle ---');
phone.value = ''; phone.setSelectionRange(0, 0);
API.get('phone_number').mask.refresh(false);
type(phone, '5551234567');
phone.setSelectionRange(2, 2);          // caret after "(5"
type(phone, '9');                       // insert a digit in the middle
eq(phone.value, '(595) 512-3456', 'digit inserted in the middle reflows the mask');
eq(phone.selectionStart, 3, 'caret stays after the inserted digit');

console.log('--- prefilled value formatting ---');
var pre = document.createElement('input');
pre.id = 'sp_formfield_legacy'; pre.value = '5551234567';
document.body.appendChild(pre);
API.apply('legacy', 'phone', { watch: false });
eq(pre.value, '(555) 123-4567', 'prefilled value gets masked on attach');

console.log('--- destroy ---');
API.destroy('phone_number');
phone.value = ''; phone.setSelectionRange(0, 0);
type(phone, '5551234567');
eq(phone.value, '5551234567', 'no masking after destroy');

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
