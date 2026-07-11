const fs = require('fs');
let content = fs.readFileSync('app.js', 'utf8');
content = content.replace(/[\uFEFF\u200B]/g, '');
content = content.replace(/Ã¯Â»Â¿|ï»¿|ÃƒÂ¯Ã‚Â»Ã‚Â¿/g, '');
fs.writeFileSync('app.js', content, 'utf8');
