const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');
let ts = Date.now();
html = html.replace(/generator\.js\?v=\d+/, 'generator.js?v=' + ts);
html = html.replace(/historico_v2\.js\?v=\d+/, 'historico_v2.js?v=' + ts);
fs.writeFileSync('index.html', html);
console.log('Cache busted');
