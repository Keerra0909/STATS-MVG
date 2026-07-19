const fs = require('fs');
let html = fs.readFileSync('historico.html', 'utf8');
html = html.replace('Crear Petición', 'Crear Petición');
html = html.replace('Petición manual', 'Petición manual');
fs.writeFileSync('historico.html', html);
