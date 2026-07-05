const fs = require('fs');
const content = fs.readFileSync('app.js', 'utf8');
const lines = content.split('\n');
let inInit = false;
let output = [];
for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('function initTables() {')) {
        inInit = true;
    }
    if (inInit) {
        output.push(`${i+1}: ${lines[i]}`);
        if (lines[i].trim() === '}' && output.length > 50) {
            // we probably reached the end, let's just get the first 80 lines of the function
            if (output.length > 80) break;
        }
        if (output.length > 90) break;
    }
}
console.log(output.join('\n'));
