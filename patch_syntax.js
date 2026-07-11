const fs = require('fs');
let appJs = fs.readFileSync('app.js', 'utf8');

const regexToRemove = /const reportOptionsHTML = `[\s\S]*?const noContablesOptionsHTML = `[\s\S]*?<\/option>\r?\n`;\r?\n\r?\n/m;

// Find the first instance and replace it with empty string
appJs = appJs.replace(regexToRemove, '');

fs.writeFileSync('app.js', appJs, 'utf8');
console.log('Duplicate declarations removed.');
