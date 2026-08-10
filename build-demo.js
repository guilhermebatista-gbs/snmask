var fs = require('fs');
fs.writeFileSync(__dirname + '/SNMask-playground.html',
  fs.readFileSync(__dirname + '/demo.template.html', 'utf8')
    .replace('/*__SNMASK__*/', fs.readFileSync(__dirname + '/snmask.js', 'utf8')));
console.log('wrote SNMask-playground.html');
