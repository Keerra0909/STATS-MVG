const fs = require('fs');
const content = fs.readFileSync('historico_v2.js', 'utf8');
const start = content.indexOf('function renderEstancias() {');
console.log(content.substring(start, start + 3000));
