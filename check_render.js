const fs = require('fs');
let content = fs.readFileSync('app.ts', 'utf8');
const start = content.indexOf('function renderReports() {');
console.log(content.substring(start, start + 3000));
