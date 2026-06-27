const fs = require('fs');
let html = fs.readFileSync('historico.html', 'utf8');
html = html.replace('Crear Peticin', 'Crear Petición');
html = html.replace('Peticin manual', 'Petición manual');
fs.writeFileSync('historico.html', html);
