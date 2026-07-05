const fs = require('fs');
let content = fs.readFileSync('peticiones_v3.js', 'utf8');

content = content.replace(/\} \}\);\r?\n    \}\r?\n\};/g, "} });\n};");

fs.writeFileSync('peticiones_v3.js', content, 'utf8');
console.log('Fixed extra } in peticiones_v3.js');
