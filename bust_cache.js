const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');
let timestamp = Date.now();
html = html.replace(/app\.js\?v=\d+/g, 'app.js?v=' + timestamp);
html = html.replace(/style-crm\.css\?v=\d+/g, 'style-crm.css?v=' + timestamp);
fs.writeFileSync('index.html', html);
