const fs = require('fs');
let js = fs.readFileSync('peticiones_v3.js', 'utf8');

js = js.replace(/Día Libre/g, 'Da Libre');
js = js.replace(/Petición/g, 'Peticin');

fs.writeFileSync('peticiones_v3.js', js);
console.log('Fixed peticiones_v3.js');
