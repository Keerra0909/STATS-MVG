const fs = require('fs');
['historico.html', 'historico_v2.html', 'live_historico.html', 'vendedores.html'].forEach(file => {
    let html = fs.readFileSync(file, 'utf8');
    let timestamp = Date.now();
    html = html.replace(/peticiones_v3\.js\?v=\d+/g, 'peticiones_v3.js?v=' + timestamp);
    html = html.replace(/historico_v2\.js\?v=\d+/g, 'historico_v2.js?v=' + timestamp);
    fs.writeFileSync(file, html);
});
