const fs = require('fs');
let vend = fs.readFileSync('vendedores.html', 'utf8');
vend = vend.replace(/style-crm\.css\?v=\d+/, 'style-crm.css?v=' + Date.now());
fs.writeFileSync('vendedores.html', vend, 'utf8');
console.log('CSS version updated');

