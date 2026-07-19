const fs = require('fs');
let html = fs.readFileSync('vendedores.html', 'utf8');
html = html.replace(/peticiones_v2\.js\?v=\d+/g, 'peticiones_v2.js?v=' + Date.now());
html = html.replace(/style-crm\.css\?v=\d+/g, 'style-crm.css?v=' + Date.now());
fs.writeFileSync('vendedores.html', html, 'utf8');
console.log('Versions updated in vendedores.html');

