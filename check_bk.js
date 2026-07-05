const fs = require('fs');
let content = fs.readFileSync('app_backup.js', 'utf8');
const lines = content.split('\n');
for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('historico/')) {
        console.log(i + ": " + lines[i].trim());
    }
}
