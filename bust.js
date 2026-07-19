const fs = require('fs');
let html = fs.readFileSync('vendedores.html', 'utf8');
let timestamp = Date.now();
html = html.replace(/style-crm\.css\?v=\d+/g, 'style-crm.css?v=' + timestamp);
fs.writeFileSync('vendedores.html', html);
