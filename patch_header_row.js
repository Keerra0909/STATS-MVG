const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');

const oldStr = '<div style="display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap; flex: 1;">';
const newStr = '<div style="display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap; width: 100%;">';

if (content.includes(oldStr)) {
    content = content.replace(oldStr, newStr);
    fs.writeFileSync('index.html', content, 'utf8');
    console.log('Fixed header layout row wrap');
} else {
    console.log('Could not find old string');
}
