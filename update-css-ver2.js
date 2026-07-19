const fs = require('fs');
let hist = fs.readFileSync('historico.html', 'utf8');
hist = hist.replace(/style-crm\.css\?v=\d+/, 'style-crm.css?v=' + Date.now());
fs.writeFileSync('historico.html', hist, 'utf8');
console.log('CSS version updated in historico.html');

