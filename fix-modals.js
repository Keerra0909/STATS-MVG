const fs = require('fs');
let html = fs.readFileSync('historico.html', 'utf8');
html = html.replace(/M\?\?todo de Pago/g, 'M\u00e9todo de Pago');
html = html.replace(/N\?\?mero de pax/g, 'N\u00famero de pax');
html = html.replace(/Ocupaci\?\?n %/g, 'Ocupaci\u00f3n %');
html = html.replace(/\?x \? Descuentos \/ Comentarios/g, '\u274c Descuentos / Comentarios');
fs.writeFileSync('historico.html', html, 'utf8');

