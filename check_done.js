const fs = require('fs');
let content = fs.readFileSync('app.ts', 'utf8');
const start = content.indexOf('if (pwd === "DONE") {');
console.log(content.substring(start, start + 3000));
