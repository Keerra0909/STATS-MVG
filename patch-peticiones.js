const fs = require('fs');
let content = fs.readFileSync('peticiones_v2.js', 'utf8');
content = content.replace(/let currentDate = new Date\(\);/g, 'let petCurrentDate = new Date();');
content = content.replace(/currentDate/g, 'petCurrentDate');
fs.writeFileSync('peticiones_v2.js', content, 'utf8');
console.log('patched peticiones_v2.js');
