const fs = require('fs');
['historico.html', 'index.html'].forEach(file => {
    if (fs.existsSync(file)) {
        let html = fs.readFileSync(file, 'utf8');
        let timestamp = Date.now();
        html = html.replace(/generator\.js\?v=\d+/g, 'generator.js?v=' + timestamp);
        fs.writeFileSync(file, html);
    }
});
