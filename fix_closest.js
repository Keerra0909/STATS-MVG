const fs = require('fs');
let c = fs.readFileSync('app.js', 'utf8');
let matches = c.match(/closest[^('"]*\(/g);
console.log(matches ? [...new Set(matches)] : 'No matches');
c = c.replace(/closest[^('"]*\(/g, 'closest(');
fs.writeFileSync('app.js', c);
console.log('Fixed closest in app.js');
