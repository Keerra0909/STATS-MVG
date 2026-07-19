const fs = require('fs');
const files = ['historico.html', 'vendedores.html', 'live_historico.html'];

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    const newTs = Date.now();
    content = content.replace(/historico_v2\.js\?v=\d+/g, `historico_v2.js?v=${newTs}`);
    content = content.replace(/peticiones_v3\.js\?v=\d+/g, `peticiones_v3.js?v=${newTs}`);
    content = content.replace(/style-crm\.css\?v=\d+/g, `style-crm.css?v=${newTs}`);
    fs.writeFileSync(file, content, 'utf8');
});

console.log("Updated JS/CSS version timestamps to force cache reload");
