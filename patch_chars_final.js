const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');

// Replace U+FFFD characters
content = content.replace(/Sesi\uFFFDn/g, 'Sesión');
content = content.replace(/N\uFFFDmero/g, 'Número');
content = content.replace(/N\uFFFDMERO/g, 'NÚMERO');
content = content.replace(/Contrase\uFFFDía/g, 'Contraseña');
content = content.replace(/está\uFFFD registrado/g, 'está registrado');
content = content.replace(/SELECCI\uFFFDN/g, 'SELECCIÓN');
content = content.replace(/ACCI\uFFFDN/g, 'ACCIÓN');

fs.writeFileSync('index.html', content, 'utf8');
console.log('Fixed U+FFFD replacements');
