const fs = require('fs');
let html = fs.readFileSync('vendedores.html', 'utf8');

const startIdx = html.indexOf('/* Pet Tabs Styling */');
if (startIdx !== -1) {
    const endIdx = html.indexOf('</style>', startIdx);
    if (endIdx !== -1) {
        html = html.substring(0, startIdx) + html.substring(endIdx);
        fs.writeFileSync('vendedores.html', html);
        console.log('Removed inline CSS');
    }
}
