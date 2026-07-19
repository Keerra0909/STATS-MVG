const fs = require('fs');
let content = fs.readFileSync('app.ts', 'utf8');
const replacement = fs.readFileSync('replacement.txt', 'utf8');

const startStr = "const r = currentUserData.role;";
const endStr = "list.innerHTML = html;";

const startIdx = content.indexOf(startStr);
const endIdx = content.indexOf(endStr, startIdx);

if (startIdx !== -1 && endIdx !== -1) {
    const toReplace = content.substring(startIdx, endIdx + endStr.length);
    content = content.replace(toReplace, replacement);
    fs.writeFileSync('app.ts', content, 'utf8');
    console.log('Replaced by exact index');
} else {
    console.log('Could not find start or end index');
}
