const fs = require('fs');
let content = fs.readFileSync('peticiones_v2.js', 'utf8');
content = content.replace(/\\\$\\{req\\.dates\\.join\\(\\'\\, \\'\\)\\}/g, '\\');
fs.writeFileSync('peticiones_v2.js', content, 'utf8');

