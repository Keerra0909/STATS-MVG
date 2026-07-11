const fs = require('fs');
let content = fs.readFileSync('index.html', 'utf8');

content = content.replace(
    '<input type="text" id="inputReportRoom" class="premium-input" placeholder="Ej. 1204, 1205, 1206">',
    '<input type="text" pattern="[0-9]*" inputmode="numeric" id="inputReportRoom" class="premium-input" placeholder="Ej. 1204">'
);

fs.writeFileSync('index.html', content, 'utf8');
console.log('Patched inputReportRoom');
