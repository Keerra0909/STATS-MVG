const fs = require('fs');
let content = fs.readFileSync('historico.js', 'utf8');
content = content.replace('let estanciasData = {};', 'let estanciasData = {};\nlet currentEstanciaTab = \'Noches\';\nlet showArchivedEstancias = false;');
fs.writeFileSync('historico.js', content, 'utf8');
console.log('patched globals');
