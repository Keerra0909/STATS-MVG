const fs = require('fs');
let content = fs.readFileSync('app.ts', 'utf8');

const startStr = "function _isPrivilegedUser() {";
const endStr = "list.innerHTML = html;";

const startIdx = content.indexOf(startStr);
const endIdx = content.indexOf(endStr, startIdx);

console.log("Start:", startIdx, "End:", endIdx);
