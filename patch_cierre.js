const fs = require('fs');
let file1 = fs.readFileSync('historico_v2.js', 'utf8');
file1 = file1.replace(/d\.ventas \+ d\.arpon/g, 'd.ventas');
file1 = file1.replace(/r\.ventas \+ r\.arpon/g, 'r.ventas');
file1 = file1.replace(/tVentas \+ tArpon/g, 'tVentas');
file1 = file1.replace(/tVentas\+tArpon/g, 'tVentas');
file1 = file1.replace(/data\.ventas \+ data\.arpon/g, 'data.ventas');
fs.writeFileSync('historico_v2.js', file1);

let file2 = fs.readFileSync('app.js', 'utf8');
file2 = file2.replace(/d\.ventas \+ d\.arpon/g, 'd.ventas');
fs.writeFileSync('app.js', file2);
