/* Builds docs/index.html: one self-contained file, no CDN for behaviour.
   The library is embedded twice — once as executable script, once as plain
   text so the "copy snmask.js" buttons never need a network request. */
var fs = require('fs');
var p = function (f) { return __dirname + '/' + f; };

var tpl = fs.readFileSync(p('site/index.template.html'), 'utf8');
var css = fs.readFileSync(p('site/site.css'), 'utf8');
var js = fs.readFileSync(p('site/site.js'), 'utf8');
var lib = fs.readFileSync(p('snmask.js'), 'utf8');

// A closing </script> anywhere inside embedded text would end the block early.
var libText = lib.replace(/<\/script>/gi, '<\\/script>');

function put(hay, marker, needle) {
  if (hay.indexOf(marker) === -1) { throw new Error('marker missing: ' + marker); }
  // Function replacement: a plain string would let `$&` / `$'` in the source
  // be read as replacement patterns and silently corrupt the output.
  return hay.replace(marker, function () { return needle; });
}

var out = tpl;
out = put(out, '/*__CSS__*/', css);
out = put(out, '/*__SNMASK_TEXT__*/', libText);
out = put(out, '/*__SNMASK__*/', lib);
out = put(out, '/*__SITEJS__*/', js);

if (out.indexOf(lib) === -1) {
  throw new Error('embedded library does not match snmask.js byte for byte');
}
if (out.indexOf('__SNMASK') !== -1 || out.indexOf('__CSS__') !== -1 || out.indexOf('__SITEJS__') !== -1) {
  throw new Error('a build marker leaked into the output');
}

fs.writeFileSync(p('docs/index.html'), out);
console.log('wrote docs/index.html (' + out.length + ' bytes, library ' + lib.length + ' bytes embedded verbatim)');
