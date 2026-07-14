const fs = require('fs');
let appJs = fs.readFileSync('app.js', 'utf8');

const regexHeader = /const headerTr = document\.createElement\('tr'\);\s*headerTr\.style\.cursor = 'pointer';\s*headerTr\.className = 'group-header-tr';\s*headerTr\.innerHTML = `<td colspan="4" style="background:var\(--bg-elevated, rgba\(255,255,255,0\.03\)\); color:var\(--text-main\); font-weight:bold; font-size:0\.8rem; letter-spacing:1px; padding:0\.6rem 0\.5rem; border-top:1px solid rgba\(255,255,255,0\.1\); border-bottom:1px solid rgba\(255,255,255,0\.05\); text-align: left; transition: background 0\.2s; user-select:none;">\s*<span class="toggle-icon" style="display:inline-block; margin-right:6px; transition:transform 0\.2s; font-size:0\.75rem; transform: rotate\(-90deg\);">&#9660;<\/span>\s*\${reason} <span style="color:var\(--text-muted\); font-weight:normal;">\(\${items\.length}\)<\/span>\s*<\/td>`;/;

const newHeader = `window.expandedReportCategories = window.expandedReportCategories || {};
            const isExpanded = !!window.expandedReportCategories[reason];
            
            // Group header
            const headerTr = document.createElement('tr');
            headerTr.style.cursor = 'pointer';
            headerTr.className = 'group-header-tr';
            headerTr.innerHTML = \`<td colspan="4" style="background:var(--bg-elevated, rgba(255,255,255,0.03)); color:var(--text-main); font-weight:bold; font-size:0.8rem; letter-spacing:1px; padding:0.6rem 0.5rem; border-top:1px solid rgba(255,255,255,0.1); border-bottom:1px solid rgba(255,255,255,0.05); text-align: left; transition: background 0.2s; user-select:none;">
                <span class="toggle-icon" style="display:inline-block; margin-right:6px; transition:transform 0.2s; font-size:0.75rem; transform: \${isExpanded ? 'rotate(0deg)' : 'rotate(-90deg)'};">&#9660;</span> 
                \${reason} <span style="color:var(--text-muted); font-weight:normal;">(\${items.length})</span>
            </td>\`;`;

if (appJs.match(regexHeader)) {
    appJs = appJs.replace(regexHeader, newHeader);
    console.log("Header logic replaced.");
} else {
    console.log("FAILED to match header logic.");
}

const regexRow = /tr\.style\.display = 'none'; \/\/ Collapsed by default/;
const newRow = `tr.style.display = isExpanded ? '' : 'none'; // Use global state`;

if (appJs.match(regexRow)) {
    appJs = appJs.replace(regexRow, newRow);
    console.log("Row display logic replaced.");
} else {
    console.log("FAILED to match row logic.");
}

const regexEvent = /icon\.style\.transform = isCollapsed \? 'rotate\(0deg\)' : 'rotate\(-90deg\)';\s*rowElements\.forEach\(row => {\s*row\.style\.display = isCollapsed \? '' : 'none';\s*}\);/;
const newEvent = `icon.style.transform = isCollapsed ? 'rotate(0deg)' : 'rotate(-90deg)';
                window.expandedReportCategories[reason] = isCollapsed;
                rowElements.forEach(row => {
                    row.style.display = isCollapsed ? '' : 'none';
                });`;

if (appJs.match(regexEvent)) {
    appJs = appJs.replace(regexEvent, newEvent);
    console.log("Event listener logic replaced.");
} else {
    console.log("FAILED to match event logic.");
}

fs.writeFileSync('app.js', appJs, 'utf8');
