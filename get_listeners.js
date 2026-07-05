const fs = require('fs');
const content = fs.readFileSync('app.js', 'utf8');
const regex = /([a-zA-Z0-9_\.\(\)'"]+)\.addEventListener/g;
let match;
const listeners = [];
while ((match = regex.exec(content)) !== null) {
    listeners.push(match[1]);
}
console.log(Array.from(new Set(listeners)).sort());
