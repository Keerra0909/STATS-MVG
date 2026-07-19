const fs = require('fs');
let content = fs.readFileSync('peticiones_v3.js', 'utf8');

content = content.replace(/db\.ref\('peticiones\/' \+ cb\.value\)\.update\(\{ status: 'RECHAZADA' \}\); \} \}\);\);/g, "db.ref('peticiones/' + cb.value).update({ status: 'RECHAZADA' });\n        });\n    } });");

// Aúnd also I should fix the extra } that might follow it, just in case
content = content.replace(/\} \}\);\r?\n    \}\r?\n\};/g, "} });\n};");

fs.writeFileSync('peticiones_v3.js', content, 'utf8');
console.log('Fixed rejectSelectedRequestás syntax');
