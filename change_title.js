const fs = require('fs');

['historico.html', 'historico_v2.html'].forEach(file => {
    let html = fs.readFileSync(file, 'utf8');
    html = html.replace(/&#x1F4DD; Crear Petici\?n Manual/g, '&#x1F4DD; Crear Petici\u00F3n Manual');
    fs.writeFileSync(file, html);
});
