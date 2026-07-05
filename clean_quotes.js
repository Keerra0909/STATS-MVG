const fs = require('fs');
let content = fs.readFileSync('peticiones_v3.js', 'utf8');
content = content.replace(/\\"/g, '"');
fs.writeFileSync('peticiones_v3.js', content);
console.log("Cleaned.");
