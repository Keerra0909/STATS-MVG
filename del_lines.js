const fs = require('fs');
let lines = fs.readFileSync('app.js', 'utf8').split('\n');
lines.splice(2240, 5); // Delete lines 2241 to 2245 (index 2240 to 2244)
fs.writeFileSync('app.js', lines.join('\n'), 'utf8');
