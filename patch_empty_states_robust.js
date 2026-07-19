const fs = require('fs');

let content = fs.readFileSync('app.js', 'utf8');

// 1. Remove the early return
content = content.replace(/if\s*\(reportsData\.length\s*===\s*0\)\s*return;/g, '// if (reportsData.length === 0) return;');

// 2. Add the empty state checks at the end of renderReports
const replacementCode = `renderTable(LEFT_ORDER, tbodyLeft);
    if (tbodyLeft.children.length === 0) {
        tbodyLeft.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:1rem;">Sin no contables registrados</td></tr>';
    }

    renderTable(RIGHT_ORDER, tbodyRight);
    if (tbodyRight.children.length === 0) {
        tbodyRight.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:1rem;">Sin reportadas registradas</td></tr>';
    }`;

// Replace using regex that ignores whitespace differences
content = content.replace(/renderTable\(LEFT_ORDER,\s*tbodyLeft\);[\s\S]*?renderTable\(RIGHT_ORDER,\s*tbodyRight\);/, replacementCode);

fs.writeFileSync('app.js', content, 'utf8');
console.log('Fixed renderReports empty states correctly');
