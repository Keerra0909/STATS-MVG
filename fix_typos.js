const fs = require('fs');
let html = fs.readFileSync('historico.html', 'utf8');
html = html.replace('Crear Peticin', 'Crear Petici�n');
html = html.replace('Peticin manual', 'Petici�n manual');
fs.writeFileSync('historico.html', html);
