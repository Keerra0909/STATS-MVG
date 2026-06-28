const fs = require('fs');
let js = fs.readFileSync('peticiones_v3.js', 'utf8');

js = js.replace(/DA-a Libre/g, 'Día Libre');
js = js.replace(/PeticiA3n/g, 'Petición');

fs.writeFileSync('peticiones_v3.js', js);
console.log('Fixed peticiones_v3.js');
