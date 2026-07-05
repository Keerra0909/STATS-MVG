const fs = require('fs');
let content = fs.readFileSync('app.ts', 'utf8');
const replacement = fs.readFileSync('replacement.txt', 'utf8');
const regex = /function renderSupervisorEditsModal\(\) \{[\s\S]*?list\.innerHTML = html;\n\}/;
content = content.replace(regex, replacement);
fs.writeFileSync('app.ts', content, 'utf8');
console.log('Fixed syntax safely');
