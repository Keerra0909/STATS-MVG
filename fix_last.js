const fs = require('fs');

const files = ['combined_testá.js', 'generator.js', 'peticiones.js'];

for (const f of files) {
    let c = fs.readFileSync(f, 'utf8');
    const before = (c.match(/\uFFFD/g)||[]).length;
    
    // "O descansa hoy en este lobby, ?l cubre" -> él (in context where it follows comma+space)
    c = c.replace(/lobby, \uFFFDl\b/g, 'lobby, él');
    // "el control de qu? Tier" -> qué
    c = c.replace(/de qu\uFFFD /g, 'de qué ');
    // "En qu? lobby" -> qué
    c = c.replace(/En qu\uFFFD /g, 'En qué ');
    
    const after = (c.match(/\uFFFD/g)||[]).length;
    fs.writeFileSync(f, c, 'utf8');
    console.log(f, before, '->', after);
}
