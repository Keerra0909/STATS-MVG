const fs = require('fs');
const code = fs.readFileSync('components.js', 'utf8');
const match = code.match(/"userModal":\s*"([^"]+)"/);
if (match) {
    console.log(match[1]);
}
