const fs = require('fs');
let content = fs.readFileSync('app.js', 'utf8');
content = content.replace(/[\uFEFF\u200B]/g, '');
content = content.replace(/Ã¯Â»¿|ï»¿|ÃƒÂ¯Ã‚Â»Ã‚¿/g, '');
fs.writeFileSync('app.js', content, 'utf8');
