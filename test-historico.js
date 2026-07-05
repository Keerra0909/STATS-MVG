const fs = require('fs');
const code = fs.readFileSync('historico.js', 'utf8');
try {
    new Function(code);
    console.log('historico.js Syntax OK');
} catch (e) {
    console.log('historico.js Syntax Error:', e.message);
}
