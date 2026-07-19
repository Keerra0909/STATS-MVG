const fs = require('fs');
['historico_v2.js', 'historico.html'].forEach(file => {
    if (fs.existsSync(file)) {
        let html = fs.readFileSync(file, 'utf8');
        let timestamp = Date.now();
        html = html.replace(/historico_v2\.js\?v=\d+/g, 'historico_v2.js?v=' + timestamp);
        fs.writeFileSync(file, html);
    }
});
