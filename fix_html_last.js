const fs = require('fs');

// Fix preview_express.html
let c = fs.readFileSync('preview_express.html', 'utf8');
c = c.replace(/As\uFFFD /g, 'Así ');
c = c.replace(/as\uFFFD,/g, 'así,');
c = c.replace(/as\uFFFD\./g, 'así.');
c = c.replace(/"S\uFFFD"/g, '"Sí"');
c = c.replace(/S\uFFFD es/g, 'Sí es');
fs.writeFileSync('preview_express.html', c, 'utf8');
console.log('preview_express.html remaining:', (c.match(/\uFFFD/g)||[]).length);

// Fix index.html
let d = fs.readFileSync('index.html', 'utf8');
d = d.replace(/Movido aqu\uFFFD/g, 'Movido aquí');
fs.writeFileSync('index.html', d, 'utf8');
console.log('index.html remaining:', (d.match(/\uFFFD/g)||[]).length);
