const fs = require('fs');

let appJs = fs.readFileSync('app.js', 'utf8');

// 1. Replace the header creation logic
const headerRegex = /\/\/ Group header\s*const headerTr = document\.createElement\('tr'\);\s*headerTr\.innerHTML = `<td colspan="4" style="background:transparent; color:var\(--text-muted\); font-weight:bold; font-size:0\.75rem; letter-spacing:1px; padding:0\.5rem; border-top:1px solid rgba\(255,255,255,0\.1\); border-bottom:1px solid rgba\(255,255,255,0\.05\);">\${reason} \(\${items\.length}\)<\/td>`;\s*tbody\.appendChild\(headerTr\);/;

const newHeader = `            // Group header
            const headerTr = document.createElement('tr');
            headerTr.style.cursor = 'pointer';
            headerTr.className = 'group-header-tr';
            headerTr.innerHTML = \`<td colspan="4" style="background:var(--bg-elevated, rgba(255,255,255,0.03)); color:var(--text-main); font-weight:bold; font-size:0.8rem; letter-spacing:1px; padding:0.6rem 0.5rem; border-top:1px solid rgba(255,255,255,0.1); border-bottom:1px solid rgba(255,255,255,0.05); text-align: left; transition: background 0.2s; user-select:none;">
                <span class="toggle-icon" style="display:inline-block; margin-right:6px; transition:transform 0.2s; font-size:0.75rem; transform: rotate(-90deg);">&#9660;</span> 
                \${reason} <span style="color:var(--text-muted); font-weight:normal;">(\${items.length})</span>
            </td>\`;
            tbody.appendChild(headerTr);
            
            const rowElements = [];`;

if (appJs.match(headerRegex)) {
    appJs = appJs.replace(headerRegex, newHeader);
    console.log('Header replaced successfully.');
} else {
    console.log('FAILED to match headerRegex');
}

// 2. Replace row creation to add display: none and rowElements.push
const rowRegex = /items\.forEach\(rep => {\s*const tr = document\.createElement\('tr'\);\s*const delBtn = `<button class="btn-remove-room"/;

const newRow = `items.forEach(rep => {
                const tr = document.createElement('tr');
                tr.style.display = 'none'; // Collapsed by default
                rowElements.push(tr);
                const delBtn = \`<button class="btn-remove-room"\``;

if (appJs.match(rowRegex)) {
    appJs = appJs.replace(rowRegex, newRow);
    console.log('Row replaced successfully.');
} else {
    console.log('FAILED to match rowRegex');
}

// 3. Add event listener after the items loop
const endLoopRegex = /tbody\.appendChild\(tr\);\s*}\);\s*}\);/;

const newEndLoop = `tbody.appendChild(tr);
            });
            
            headerTr.addEventListener('click', () => {
                const icon = headerTr.querySelector('.toggle-icon');
                const isCollapsed = icon.style.transform !== 'rotate(0deg)';
                icon.style.transform = isCollapsed ? 'rotate(0deg)' : 'rotate(-90deg)';
                rowElements.forEach(row => {
                    row.style.display = isCollapsed ? '' : 'none';
                });
            });
        });`;

if (appJs.match(endLoopRegex)) {
    appJs = appJs.replace(endLoopRegex, newEndLoop);
    console.log('End loop replaced successfully.');
} else {
    console.log('FAILED to match endLoopRegex');
}

fs.writeFileSync('app.js', appJs, 'utf8');
