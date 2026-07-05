const fs = require('fs');

['historico.html', 'historico_v2.html'].forEach(file => {
    let c = fs.readFileSync(file, 'utf8');
    c = c.replace(/\x00/g, '');
    fs.writeFileSync(file, c);
});
