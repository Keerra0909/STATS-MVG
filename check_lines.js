const fs = require('fs');
let content = fs.readFileSync('historico.html', 'utf8');
const lines = content.split('\n');
for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('neon-title') || lines[i].includes('Peticiones')) {
        console.log(`Line ${i+1}: ${lines[i].trim()}`);
    }
}
