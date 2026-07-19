const fs = require('fs');
['index.html', 'historico.html', 'supervisor.html', 'vendedores.html'].forEach(file => {
    if (fs.existsSync(file)) {
        let html = fs.readFileSync(file, 'utf8');
        let timestamp = Date.now();
        html = html.replace(/app\.js\?v=\d+/g, 'app.js?v=' + timestamp);
        html = html.replace(/style-crm\.css\?v=\d+/g, 'style-crm.css?v=' + timestamp);
        fs.writeFileSync(file, html);
    }
});
