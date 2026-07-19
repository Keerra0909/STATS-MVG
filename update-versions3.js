const fs = require('fs');
let html = fs.readFileSync('historico.html', 'utf8');
html = html.replace(/peticiones_v2\.js\?v=\d+/g, 'peticiones_v2.js?v=' + Date.now());
html = html.replace(/historico\.js\?v=\d+/g, 'historico.js?v=' + Date.now());
html = html.replace(/generator\.js\?v=\d+/g, 'generator.js?v=' + Date.now());
fs.writeFileSync('historico.html', html, 'utf8');

let vend = fs.readFileSync('vendedores.html', 'utf8');
vend = vend.replace(/peticiones_v2\.js\?v=\d+/g, 'peticiones_v2.js?v=' + Date.now());
vend = vend.replace(/historico\.js\?v=\d+/g, 'historico.js?v=' + Date.now());
vend = vend.replace(/generator\.js\?v=\d+/g, 'generator.js?v=' + Date.now());
fs.writeFileSync('vendedores.html', vend, 'utf8');
console.log('Versions updated');

