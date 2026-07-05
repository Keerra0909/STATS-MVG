const fs = require('fs');
let js = fs.readFileSync('peticiones_v3.js', 'utf8');
js = js.replace(/<td>\$\{req\.comment \|\| '-'\}<\/td>/g, '<td>${req.reason || req.comment || \'\-\'}</td>');
fs.writeFileSync('peticiones_v3.js', js, 'utf8');
