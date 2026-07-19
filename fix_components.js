const fs = require('fs');
let content = fs.readFileSync('components.js', 'utf8');

// We have 3 values: loadingOverlay, sidebar, userModal
// We want to replace the exact opening and closing quotes for these values with backticks.

content = content.replace(/"loadingOverlay": "/, '"loadingOverlay": `');
content = content.replace(/<\/div>",/, '</div>`,');

content = content.replace(/"sidebar": "/, '"sidebar": `');
content = content.replace(/<\/aside>",/, '</aside>`,');

content = content.replace(/"userModal": "/, '"userModal": `');
content = content.replace(/<\/div>"/, '</div>`');

fs.writeFileSync('components.js', content, 'utf8');
console.log('Fixed components.js properly');
