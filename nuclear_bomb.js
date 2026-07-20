const fs = require('fs');
const glob = require('fs').readdirSync('.');

// 1. Update style-crm-v2.css
let css = fs.readFileSync('style-crm-v2.css', 'utf8');

// The original CSS has:
// .top-right-table-container, .lobby-table-container {
//     max-height: calc((100vh - 180px) / 2);
// }
// And inside media query:
//     .top-right-table-container, 
//     .lobby-table-container {
//         max-height: 45vh;

css = css.replace(
    /\.top-right-table-container,\s*\.lobby-table-container\s*\{\s*max-height:\s*calc\(\(100vh - 180px\) \/ 2\);\s*\}/,
    '.lobby-table-container {\n    max-height: calc((100vh - 180px) / 2);\n}\n\n.top-right-table-container {\n    max-height: 1200px;\n}'
);

css = css.replace(
    /\.top-right-table-container,\s*\n\s*\.lobby-table-container\s*\{\s*max-height:\s*45vh;/g,
    '.lobby-table-container {\n        max-height: 45vh;\n    }\n    .top-right-table-container {\n        max-height: 1200px;'
);

fs.writeFileSync('style-crm-v2.css', css, 'utf8');
console.log('CSS updated successfully');

// 2. Nuclear Bomb (Cache Buster update)
const newVersion = Date.now().toString();

// 1.5 Update auto-updater.js and version.txt
let updaterContent = fs.readFileSync('auto-updater.js', 'utf8');
updaterContent = updaterContent.replace(/const CURRENT_BUILD_VERSION = "[^"]+";/, `const CURRENT_BUILD_VERSION = "${newVersion}";`);
fs.writeFileSync('auto-updater.js', updaterContent, 'utf8');
fs.writeFileSync('version.txt', newVersion, 'utf8');

const htmlFiles = fs.readdirSync('.').filter(f => f.endsWith('.html'));

htmlFiles.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    
    // Inject auto-updater script if it doesn't exist
    if (!content.includes('auto-updater.js')) {
        content = content.replace(/<\/body>/i, `    <script src="auto-updater.js?v=${newVersion}"></script>\n</body>`);
    }

    // Replace all .js?v=... and .css?v=... with new timestamp
    // Be careful with specific files like firebase-app.js
    content = content.replace(/(src|href)="([^"]+\.(?:js|css))\?v=\d+"/g, `$1="$2?v=${newVersion}"`);
    
    fs.writeFileSync(file, content, 'utf8');
});

console.log('Nuclear bomb deployed. Version: ' + newVersion);
