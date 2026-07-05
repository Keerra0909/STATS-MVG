const fs = require('fs');
const content = fs.readFileSync('historico_backup.js', 'utf8');
const start = content.indexOf('window.deleteEstancia = function(id) {');
const end = content.indexOf('window.updateEstanciaStatus', start);
console.log(content.substring(start, end));
