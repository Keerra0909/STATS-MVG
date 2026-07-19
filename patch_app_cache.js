const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');
let ts = Date.now();
html = html.replace(/app\.js\?v=\d+/, 'app.js?v=' + ts);
fs.writeFileSync('index.html', html);
console.log('Cache busted');
