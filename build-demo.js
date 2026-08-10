var fs = require('fs');

var template = fs.readFileSync(__dirname + '/demo.template.html', 'utf8');
var lib = fs.readFileSync(__dirname + '/snmask.js', 'utf8');

// The replacement MUST be a function. As a plain string, `$&` inside the
// library source (String.replace(/["\\]/g, '\\$&') in cssEscape) would be
// interpreted as a replacement pattern and expand to the matched marker,
// silently corrupting the embedded library.
var out = template.replace('/*__SNMASK__*/', function () { return lib; });

if (out.indexOf(lib) === -1) {
  throw new Error('embedded library does not match snmask.js byte for byte');
}

fs.writeFileSync(__dirname + '/SNMask-playground.html', out);
console.log('wrote SNMask-playground.html (library embedded verbatim, ' + lib.length + ' bytes)');
