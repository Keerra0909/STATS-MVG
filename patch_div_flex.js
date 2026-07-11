const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');

const oldDivStr = '<div style="display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap;">';
const newDivStr = '<div style="display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap; flex: 1;">';

// We want to replace only the SECOND instance of it, which corresponds to the buttons wrapper.
// Actually, let's just find the index.
const headerIdx = content.indexOf('<header class="app-header"');
const firstDiv = content.indexOf(oldDivStr, headerIdx);
if (firstDiv !== -1) {
    // wait, the first div is `<div style="display: flex; align-items: center; gap: 0.8rem; flex-wrap: wrap;">`
    // so `oldDivStr` is exactly the second one!
    content = content.replace(oldDivStr, newDivStr);
    fs.writeFileSync('index.html', content, 'utf8');
    console.log('Fixed div flex');
} else {
    console.log('Could not find div string');
}
