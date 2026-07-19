const fs = require('fs');
let html = fs.readFileSync('historico.html', 'utf8');
html = html.replace(/peticiones_v2\.js\?v=\d+/g, 'peticiones_v2.js?v=' + Date.now());
html = html.replace(/historico\.js\?v=\d+/g, 'historico.js?v=' + Date.now());
fs.writeFileSync('historico.html', html, 'utf8');

let html2 = fs.readFileSync('vendedores.html', 'utf8');
html2 = html2.replace(/peticiones_v2\.js\?v=\d+/g, 'peticiones_v2.js?v=' + Date.now());
html2 = html2.replace(/historico\.js\?v=\d+/g, 'historico.js?v=' + Date.now());
fs.writeFileSync('vendedores.html', html2, 'utf8');

