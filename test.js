/* Pure-logic test suite for SNMask (no DOM required). */
var SNMask = require('./snmask.js');

var pass = 0, fail = 0;

function eq(actual, expected, label) {
    if (actual === expected) { pass++; return; }
    fail++;
    console.log('  FAIL  ' + label + '\n        expected: ' + JSON.stringify(expected) + '\n        actual:   ' + JSON.stringify(actual));
}

function fmt(v, mask, opts) { return SNMask.format(v, mask, opts); }

console.log('--- presets: US ---');
eq(fmt('5551234567', 'phone'), '(555) 123-4567', 'phone full');
eq(fmt('555', 'phone'), '(555) ', 'phone partial');
eq(fmt('5', 'phone'), '(5', 'phone one digit');
eq(fmt('', 'phone'), '', 'phone empty');
eq(fmt('(555) 123-4567 ext 9', 'phone'), '(555) 123-4567', 'phone overflow trimmed');
eq(fmt('123456789', 'ssn'), '123-45-6789', 'ssn');
eq(fmt('123456789', 'ein'), '12-3456789', 'ein');
eq(fmt('90210', 'zip'), '90210', 'zip');
eq(fmt('902101234', 'zip4'), '90210-1234', 'zip4 long form');
eq(fmt('90210', 'zip4'), '90210', 'zip4 short form');
eq(fmt('4532123456789012', 'credit_card'), '4532 1234 5678 9012', 'credit card');
eq(fmt('12252025', 'date_us'), '12/25/2025', 'date mm/dd/yyyy');
eq(fmt('1325', 'date_us'), '12/25/', 'date autofixes month 13 -> 12');
eq(fmt('9', 'date_us'), '09/', 'date autofix single digit month');

// Sequential typing simulation - this is how the field actually behaves.
function typeSeq(chars, mask, opts) {
    var v = '';
    for (var i = 0; i < chars.length; i++) {
        v = fmt(v + chars.charAt(i), mask, merge({ inserting: true }, opts));
    }
    return v;
}
function merge(a, b) { var r = {}, k; for (k in a) { r[k] = a[k]; } for (k in (b || {})) { r[k] = b[k]; } return r; }

eq(typeSeq('329', 'date_us'), '03/29/', 'typing 3-2-9 -> 03/29/');
eq(typeSeq('12252025', 'date_us'), '12/25/2025', 'typing full date');
eq(typeSeq('5551234567', 'phone'), '(555) 123-4567', 'typing phone');
eq(typeSeq('123456789', 'ssn'), '123-45-6789', 'typing ssn');
eq(typeSeq('123456', 'currency'), '$ 1,234.56', 'typing currency');
eq(typeSeq('12345678901', 'cpf'), '123.456.789-01', 'typing cpf');
eq(typeSeq('19216801001', 'ip'), '192.168.010.01', 'typing ip digits only');
eq(typeSeq('192.168.1.1', 'ip'), '192.168.1.1', 'typing ip with dots');
eq(typeSeq('abc1234', 'license_plate'), 'ABC-1234', 'typing plate');
eq(typeSeq('5551234567', 'phone', { lazy: false }), '(555) 123-4567', 'typing phone in placeholder mode');
eq(fmt('2359', 'time'), '23:59', 'time');
eq(fmt('9999', 'time'), '23:59', 'time clamps');
eq(fmt('ABC1234', 'license_plate'), 'ABC-1234', 'license plate');
eq(fmt('abc1234', 'license_plate'), 'ABC-1234', 'license plate uppercases');

console.log('--- currency / numbers ---');
eq(fmt('123456', 'currency'), '$ 1,234.56', 'usd currency');
eq(fmt('1', 'currency'), '$ 0.01', 'usd one cent');
eq(fmt('', 'currency'), '', 'currency empty');
eq(fmt('123456789', 'currency'), '$ 1,234,567.89', 'usd millions');
eq(fmt('123456', 'currency_brl'), 'R$ 1.234,56', 'brl currency');
eq(fmt('1234', 'integer'), '1,234', 'integer');
eq(fmt('12345', 'percent'), '100.00 %', 'percent clamps to max');
eq(fmt('5000', 'percent'), '50.00 %', 'percent');

console.log('--- ip ---');
eq(fmt('19216811', 'ip'), '192.168.11', 'ip greedy 3-digit grouping');
eq(fmt('192.168.1.1', 'ip'), '192.168.1.1', 'ip full with dots');
eq(fmt('255255255255', 'ip'), '255.255.255.255', 'ip max');
eq(fmt('1921681', 'ip'), '192.168.1', 'ip partial');
eq(fmt('999', 'ip'), '99.9', 'ip splits when > 255');
eq(fmt('10.0.0.1', 'ip'), '10.0.0.1', 'ip with explicit dots');

console.log('--- brazil ---');
eq(fmt('12345678901', 'cpf'), '123.456.789-01', 'cpf');
eq(fmt('12345678000199', 'cnpj'), '12.345.678/0001-99', 'cnpj');
eq(fmt('12345678901', 'cpf_cnpj'), '123.456.789-01', 'cpf_cnpj -> cpf');
eq(fmt('12345678000199', 'cpf_cnpj'), '12.345.678/0001-99', 'cpf_cnpj -> cnpj');
eq(fmt('01310100', 'cep'), '01310-100', 'cep');
eq(fmt('11987654321', 'phone_br'), '(11) 98765-4321', 'phone_br mobile');
eq(fmt('1132654321', 'phone_br'), '(11) 3265-4321', 'phone_br landline');

console.log('--- custom patterns ---');
eq(fmt('ab12', 'aa-00'), 'ab-12', 'custom aa-00');
eq(fmt('AB12', 'AA/00'), 'AB/12', 'custom AA/00');
eq(fmt('a1b2', '*0*0'), 'a1b2', 'alphanumeric token');
eq(fmt('12345', ['000', '000-00']), '123-45', 'dynamic array picks longer');
eq(fmt('12', ['000', '000-00']), '12', 'dynamic array picks shorter');

console.log('--- placeholder (lazy: false) ---');
eq(fmt('555', 'phone', { lazy: false }), '(555) ___-____', 'phone placeholder');
eq(fmt('', 'phone', { lazy: false }), '(___) ___-____', 'phone empty placeholder');
eq(fmt('555', 'phone', { lazy: false, placeholderChar: '#' }), '(555) ###-####', 'custom placeholder char');

console.log('--- deletion trims dangling literals ---');
eq(fmt('123-', 'ssn', { inserting: false }), '123', 'ssn backspace over dash');
eq(fmt('123', 'ssn', { inserting: true }), '123-', 'ssn typing adds dash');
eq(fmt('192.', 'ip', { inserting: false }), '192', 'ip backspace over dot');

console.log('--- unmask ---');
eq(SNMask.unmask('(555) 123-4567', 'phone'), '5551234567', 'unmask phone');
eq(SNMask.unmask('$ 1,234.56', 'currency'), '123456', 'unmask currency');
eq(SNMask.unmask('123.456.789-01', 'cpf'), '12345678901', 'unmask cpf');
eq(SNMask.unmask('abc-1234', 'license_plate'), 'ABC1234', 'unmask applies token transform');
eq(SNMask.test('12345678901', 'cpf').raw, '12345678901', 'raw exposed on full cpf');
eq(SNMask.test('5551234567', 'phone').raw, '5551234567', 'raw exposed on full phone');

console.log('--- completeness ---');
eq(SNMask.test('5551234567', 'phone').complete, true, 'complete true');
eq(SNMask.test('555123', 'phone').complete, false, 'complete false');

console.log('--- CNPJ alfanumerico (jul/2026, Receita Federal) ---');
eq(fmt('12345678000199', 'cnpj'), '12.345.678/0001-99', 'cnpj antigo 100% numerico na MESMA mascara');
eq(fmt('12ABC34501DE35', 'cnpj'), '12.ABC.345/01DE-35', 'cnpj novo alfanumerico');
eq(fmt('12abc34501de35', 'cnpj'), '12.ABC.345/01DE-35', 'cnpj alfanumerico uppercased');
eq(typeSeq('12ABC34501DE35', 'cnpj'), '12.ABC.345/01DE-35', 'cnpj alfanumerico digitado char a char');
eq(typeSeq('12345678000199', 'cnpj'), '12.345.678/0001-99', 'cnpj numerico digitado char a char');
eq(SNMask.unmask('12.ABC.345/01DE-35', 'cnpj'), '12ABC34501DE35', 'unmask cnpj alfanumerico');
eq(SNMask.test('12ABC34501DE35', 'cnpj').complete, true, 'cnpj alfanumerico completo');
// DV permanece numerico: letras nas 2 ultimas posicoes sao rejeitadas
eq(fmt('12ABC34501DEXX', 'cnpj'), '12.ABC.345/01DE-', 'cnpj rejeita letra no DV');

console.log('--- cpf_cnpj dinamico por conteudo ---');
eq(fmt('12345678901', 'cpf_cnpj'), '123.456.789-01', '11 digitos -> cpf');
eq(fmt('12345678000199', 'cpf_cnpj'), '12.345.678/0001-99', '14 digitos -> cnpj');
eq(fmt('12ABC345', 'cpf_cnpj'), '12.ABC.345/', 'letra presente -> cnpj mesmo com <= 11 chars');
eq(fmt('12ABC345', 'cpf_cnpj', { inserting: false }), '12.ABC.345', 'idem, apos backspace sem literal pendurado');
eq(typeSeq('12ABC34501DE35', 'cpf_cnpj'), '12.ABC.345/01DE-35', 'cpf_cnpj digitando cnpj alfanumerico');

console.log('--- placa: Mercosul vs antiga por conteudo ---');
eq(fmt('ABC1234', 'placa'), 'ABC-1234', '7 chars formato antigo');
eq(fmt('ABC1D23', 'placa'), 'ABC1D23', 'letra na 5a posicao -> Mercosul sem hifen');
eq(typeSeq('bra2e19', 'placa'), 'BRA2E19', 'Mercosul digitada minuscula');

console.log('--- EU: IBAN ---');
eq(fmt('DE89370400440532013000', 'iban_de'), 'DE89 3704 0044 0532 0130 00', 'iban DE 22');
eq(fmt('89370400440532013000', 'iban_de'), 'DE89 3704 0044 0532 0130 00', 'iban DE sem prefixo digitado');
eq(fmt('NL91ABNA0417164300', 'iban_nl'), 'NL91 ABNA 0417 1643 00', 'iban NL banco em letras');
eq(fmt('nl91abna0417164300', 'iban_nl'), 'NL91 ABNA 0417 1643 00', 'iban NL uppercased');
eq(fmt('IT60X0542811101000000123456', 'iban_it'), 'IT60 X054 2811 1010 0000 0123 456', 'iban IT com CIN');
eq(fmt('ES9121000418450200051332', 'iban_es'), 'ES91 2100 0418 4502 0005 1332', 'iban ES 24');
eq(fmt('FR1420041010050500013M02606', 'iban_fr'), 'FR14 2004 1010 0505 0001 3M02 606', 'iban FR conta alfanumerica');
eq(fmt('PT50000201231234567890154', 'iban_pt'), 'PT50 0002 0123 1234 5678 9015 4', 'iban PT 25');
eq(SNMask.unmask('NL91 ABNA 0417 1643 00', 'iban_nl'), '91ABNA0417164300', 'unmask iban (sem prefixo literal)');

console.log('--- EU: VAT ---');
eq(fmt('123456789', 'vat_de'), 'DE123456789', 'vat DE');
eq(fmt('DE123456789', 'vat_de'), 'DE123456789', 'vat DE colado com prefixo');
eq(fmt('123456789B01', 'vat_nl'), 'NL123456789B01', 'vat NL com B literal');
eq(fmt('NL123456789B01', 'vat_nl'), 'NL123456789B01', 'vat NL idempotente');
eq(fmt('X1234567X', 'vat_es'), 'ESX1234567X', 'vat ES alfanumerico nas pontas');
eq(fmt('XX123456789', 'vat_fr'), 'FRXX123456789', 'vat FR 2 alfanum + 9 dig');
eq(fmt('1234567890', 'vat_pl'), 'PL1234567890', 'vat PL 10 digitos');

console.log('--- EU: postais, telefone, data, moeda ---');
eq(fmt('1234AB', 'postal_nl'), '1234 AB', 'postal NL');
eq(fmt('1000205', 'postal_pt'), '1000-205', 'postal PT');
eq(fmt('00950', 'postal_pl'), '00-950', 'postal PL');
eq(fmt('d02af30', 'eircode'), 'D02 AF30', 'eircode uppercased');
eq(fmt('D6WXY00', 'eircode'), 'D6W XY00', 'eircode routing key com digito');
eq(fmt('0142685300', 'phone_fr'), '01 42 68 53 00', 'phone FR pares');
eq(fmt('612345678', 'phone_es'), '612 345 678', 'phone ES 9 digitos');
eq(fmt('4915123456789', 'phone_e164'), '+4915123456789', 'e164 fallback');
eq(fmt('25122025', 'date_eu'), '25/12/2025', 'date EU dd/mm/yyyy');
eq(fmt('25122025', 'date_de'), '25.12.2025', 'date DE dd.mm.yyyy');
eq(typeSeq('3212', 'date_eu'), '31/12/', 'date EU clampa dia 32 -> 31');
eq(fmt('123456', 'currency_eur'), '1.234,56 €', 'EUR simbolo depois');
eq(SNMask.unmask('1.234,56 €', 'currency_eur'), '123456', 'unmask EUR');

console.log('--- LATAM: Mexico ---');
eq(fmt('GODE561231GR8', 'rfc'), 'GODE561231GR8', 'rfc pessoa fisica 13');
eq(fmt('ABC680524P76', 'rfc'), 'ABC680524P76', 'rfc pessoa moral 12');
eq(typeSeq('gode561231gr8', 'rfc'), 'GODE561231GR8', 'rfc digitado minusculo');
eq(fmt('GOMC900514HDFRRL09', 'curp'), 'GOMC900514HDFRRL09', 'curp 18');
eq(fmt('5512345678', 'phone_mx'), '55 1234 5678', 'phone MX 10 digitos');
eq(fmt('123456', 'currency_mxn'), '$ 1,234.56', 'MXN');

console.log('--- LATAM: Argentina ---');
eq(fmt('20123456786', 'cuit'), '20-12345678-6', 'cuit');
eq(typeSeq('20123456786', 'cuit'), '20-12345678-6', 'cuit digitado');
eq(fmt('1234567', 'dni_ar'), '1.234.567', 'dni AR 7 digitos');
eq(fmt('12345678', 'dni_ar'), '12.345.678', 'dni AR 8 digitos');
eq(fmt('123456', 'currency_ars'), '$ 1.234,56', 'ARS milhar ponto decimal virgula');

console.log('--- LATAM: Chile (token K) ---');
eq(fmt('123456785', 'rut'), '12.345.678-5', 'rut 8 digitos DV numerico');
eq(fmt('9876543K', 'rut'), '9.876.543-K', 'rut 7 digitos DV = K');
eq(fmt('9876543k', 'rut'), '9.876.543-K', 'rut k minusculo vira K');
eq(typeSeq('12345678K', 'rut'), '12.345.678-K', 'rut digitado com K no final');
eq(SNMask.unmask('12.345.678-K', 'rut'), '12345678K', 'unmask rut');

console.log('--- LATAM: Colombia / Peru ---');
eq(fmt('9001234567', 'nit_co'), '900.123.456-7', 'nit CO com DV');
eq(fmt('20123456789', 'ruc_pe'), '20123456789', 'ruc PE 11 digitos');
eq(fmt('201234567890', 'ruc_pe'), '20123456789', 'ruc PE trunca em 11');
eq(fmt('12345678', 'dni_pe'), '12345678', 'dni PE 8 digitos');

console.log('--- region metadata ---');
eq(SNMask.presets.cnpj.region, 'latam', 'cnpj em latam');
eq(SNMask.presets.iban_de.region, 'eu', 'iban_de em eu');
eq(SNMask.presets.phone.region, 'us', 'phone em us');

console.log('--- idempotency (re-formatting a masked value) ---');
['phone', 'ssn', 'cpf', 'cnpj', 'credit_card', 'currency', 'currency_brl', 'ip', 'zip4', 'phone_br',
 'iban_de', 'iban_nl', 'vat_nl', 'vat_de', 'rut', 'cuit', 'curp', 'eircode', 'postal_nl', 'currency_eur'].forEach(function (p) {
    var once = fmt('12345678901234', p);
    var twice = fmt(once, p);
    eq(twice, once, 'idempotent: ' + p);
});
eq(fmt(fmt('12ABC34501DE35', 'cnpj'), 'cnpj'), '12.ABC.345/01DE-35', 'idempotent: cnpj alfanumerico');
eq(fmt(fmt('NL91ABNA0417164300', 'iban_nl'), 'iban_nl'), 'NL91 ABNA 0417 1643 00', 'idempotent: iban NL');

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
