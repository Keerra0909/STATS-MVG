const fs = require('fs');
const content = fs.readFileSync('historico_v2.js', 'utf8');
const start = content.indexOf('window.deleteEstancia = function(id) {');
const end = content.indexOf('window.updateEstanciaStatus', start);
console.log(content.substring(start, end));
