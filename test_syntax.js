const fs = require('fs');
const files = ['auth.js', 'app.js', 'peticiones_v3.js', 'historico_v2.js', 'generator.js'];
let combined = '';
for (const file of files) {
    if (fs.existsSync(file)) {
        combined += fs.readFileSync(file, 'utf8') + '\n';
    }
}
fs.writeFileSync('combined_testá.js', combined, 'utf8');
