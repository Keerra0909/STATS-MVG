const fs = require('fs');
let content = fs.readFileSync('app.js', 'utf8');

content = content.replace(/AEliminar este reporte\?/g, '¿Eliminar este reporte?');

fs.writeFileSync('app.js', content, 'utf8');
console.log('Fixed typo in app.js');
