const fs = require('fs');
const code = fs.readFileSync('peticiones_v2.js', 'utf8');
try {
    new Function(code);
    console.log('peticiones_v2.js Syntax OK');
} catch (e) {
    console.log('peticiones_v2.js Syntax Error:', e.message);
}
