const fs = require('fs');
const content = fs.readFileSync('historico_v2.js', 'utf8');
const start = content.indexOf('filteredEstancias.forEach(req => {');
const domStart = content.indexOf('const card = document.createElement(', start);
if (domStart !== -1) {
    console.log(content.substring(domStart, domStart + 2000));
} else {
    const trStart = content.indexOf('const tr = document.createElement(', start);
    console.log(content.substring(trStart, trStart + 2000));
}
