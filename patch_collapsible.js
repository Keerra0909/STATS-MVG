const fs = require('fs');

let appJs = fs.readFileSync('app.js', 'utf8');

// Replace header creation
const oldHeader = `            // Group header
            const headerTr = document.createElement('tr');
            headerTr.innerHTML = \`<td colspan="4" style="background:transparent; color:var(--text-muted); font-weight:bold; font-size:0.75rem; letter-spacing:1px; padding:0.5rem; border-top:1px solid rgba(255,255,255,0.1); border-bottom:1px solid rgba(255,255,255,0.05);">\${reason} (\${items.length})</td>\`;
            tbody.appendChild(headerTr);`;

const newHeader = `            // Group header
            const headerTr = document.createElement('tr');
            headerTr.style.cursor = 'pointer';
            headerTr.innerHTML = \`<td colspan="4" style="background:var(--bg-elevated); color:var(--text-main); font-weight:bold; font-size:0.8rem; letter-spacing:1px; padding:0.6rem; border-top:1px solid rgba(255,255,255,0.1); border-bottom:1px solid rgba(255,255,255,0.05); text-align:center; user-select:none;">
                <span class="toggle-icon" style="display:inline-block; margin-right:8px; transition:transform 0.2s; font-size:0.8rem; transform: rotate(-90deg);">&#9660;</span> 
                \${reason} <span style="color:var(--text-muted); font-weight:normal;">(\${items.length})</span>
            </td>\`;
            tbody.appendChild(headerTr);
            
            const rowElements = [];`;

appJs = appJs.replace(oldHeader, newHeader);

// Replace row creation
const oldRow = `            items.forEach(rep => {
                const tr = document.createElement('tr');
                const delBtn`;

const newRow = `            items.forEach(rep => {
                const tr = document.createElement('tr');
                tr.style.display = 'none'; // Collapsed by default
                rowElements.push(tr);
                const delBtn`;

appJs = appJs.replace(oldRow, newRow);

// Add event listener at the end of items.forEach
const oldEndForEach = `                tr.innerHTML = \`
                    <td class="row-index">\${rowNum++}</td>
                    <td style="text-align:center;">\${displayStr}</td>
                    <td>\${rep.reason}</td>
                    <td>\${actionCell}</td>
                \`;
                tbody.appendChild(tr);
            });`;

const newEndForEach = `                tr.innerHTML = \`
                    <td class="row-index">\${rowNum++}</td>
                    <td style="text-align:center;">\${displayStr}</td>
                    <td>\${rep.reason}</td>
                    <td>\${actionCell}</td>
                \`;
                tbody.appendChild(tr);
            });
            
            headerTr.addEventListener('click', () => {
                const icon = headerTr.querySelector('.toggle-icon');
                const isCollapsed = icon.style.transform !== 'rotate(0deg)';
                icon.style.transform = isCollapsed ? 'rotate(0deg)' : 'rotate(-90deg)';
                rowElements.forEach(row => {
                    row.style.display = isCollapsed ? '' : 'none';
                });
            });`;

appJs = appJs.replace(oldEndForEach, newEndForEach);

fs.writeFileSync('app.js', appJs, 'utf8');
console.log('Fixed app.js for collapsible rows.');
