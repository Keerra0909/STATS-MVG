const fs = require('fs');
let content = fs.readFileSync('app.ts', 'utf8');
const lines = content.split('\n');
for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('saveRowToDB(') && !lines[i].includes('function saveRowToDB(')) {
        console.log(i + ": " + lines[i].trim());
    }
}
