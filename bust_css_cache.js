const fs = require('fs');
['vendedores.html', 'historico.html'].forEach(file => {
    let html = fs.readFileSync(file, 'utf8');
    let timestamp = Date.now();
    html = html.replace(/style-crm\.css\?v=\d+/g, 'style-crm.css?v=' + timestamp);
    fs.writeFileSync(file, html);
});
