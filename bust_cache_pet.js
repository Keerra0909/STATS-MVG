const fs = require('fs');
['vendedores.html'].forEach(file => {
    let html = fs.readFileSync(file, 'utf8');
    let timestamp = Date.now();
    html = html.replace(/peticiones_v3\.js\?v=\d+/g, 'peticiones_v3.js?v=' + timestamp);
    fs.writeFileSync(file, html);
});
