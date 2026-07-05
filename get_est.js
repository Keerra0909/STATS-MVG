const fs = require('fs');
const content = fs.readFileSync('historico_v2.js', 'utf8');
const start = content.indexOf('function renderEstancias() {');
const end = content.indexOf('window.showAddEstanciaModal', start);
console.log(content.substring(start, end));
