const fs = require('fs');
['app.js', 'index.html'].forEach(file => {
    if (fs.existsSync(file)) {
        let html = fs.readFileSync(file, 'utf8');
        let timestamp = Date.now();
        html = html.replace(/app\.js\?v=\d+/g, 'app.js?v=' + timestamp);
        fs.writeFileSync(file, html);
    }
});
