const fs = require('fs');

const files = ['combined_testá.js','generator.js','historico_testá_syntax.js','historico_testá_syntax2.js','historico_v2.js','live_historico.js','peticiones.js'];

for (const f of files) {
    let c = fs.readFileSync(f, 'utf8');
    const before = (c.match(/\uFFFD/g)||[]).length;
    
    // Fix day abbreviation in array context
    c = c.replace(/'Mi\uFFFD'/g, "'Mié'");
    // Fix replace('Acr', '?r') pattern
    c = c.replace(/replace\('Acr', '\uFFFDr'\)/g, "replace('Acr', 'ér')");
    // Fix standalone él
    c = c.replace(/\b\uFFFDl\b/g, 'él');
    // Fix qué
    c = c.replace(/\bqu\uFFFD\b/g, 'qué');
    c = c.replace(/\bQu\uFFFD\b/g, 'Qué');
    
    const after = (c.match(/\uFFFD/g)||[]).length;
    fs.writeFileSync(f, c, 'utf8');
    console.log(f, before, '->', after);
}
