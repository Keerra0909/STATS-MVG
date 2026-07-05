import re

with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Replace the badge sync script block
regex = r'// PREMIUM UI: Badge Sync\s*setInterval\(\(\) => \{.*?// MAIN BADGES UPDATE.*?\}\s*\},\s*1000\);'

replacement = """// PREMIUM UI: Badge Sync
        const countValidRows = (tbody) => {
            if (!tbody) return 0;
            let count = 0;
            for (let i = 0; i < tbody.children.length; i++) {
                const tr = tbody.children[i];
                if (!tr.querySelector('td[colspan]')) {
                    count++;
                }
            }
            return count;
        };

        setInterval(() => {
            // Stats
            const statsTable = document.querySelector('#export-lobby-stats table');
            const elStats = document.getElementById('badge-stats');
            if (elStats && statsTable) {
                const rows = statsTable.querySelectorAll('tr');
                elStats.textContent = rows.length > 1 ? (rows.length - 1) : 0;
            }
            
            // Reportadas (Export Modal)
            const reportadas = document.getElementById('reportsTable');
            const elReportadas = document.getElementById('badge-reportadas');
            if (elReportadas) elReportadas.textContent = countValidRows(reportadas);
            
            // Ventas
            const ventas = document.getElementById('linksTable');
            const elVentas = document.getElementById('badge-ventas');
            if (elVentas) elVentas.textContent = countValidRows(ventas);
            
            // No contables (Export Modal)
            const nocontables = document.getElementById('nocontablesTable');
            const elNoContables = document.getElementById('badge-nocontables');
            if (elNoContables) elNoContables.textContent = countValidRows(nocontables);
            
            // Diamantes (Export Modal)
            const diamantes = document.getElementById('diamantesTable');
            const elDiamantes = document.getElementById('badge-diamantes');
            if (elDiamantes) elDiamantes.textContent = countValidRows(diamantes);
            
            // MAIN BADGES UPDATE (UI Cards)
            const rTableLeft = document.getElementById('reportsTableLeft');
            const bNoContablesMain = document.getElementById('badge-nocontables-main');
            if(bNoContablesMain) bNoContablesMain.textContent = countValidRows(rTableLeft);
            
            const rTableRight = document.getElementById('reportsTableRight');
            const bReportadasMain = document.getElementById('badge-reportadas-main');
            if(bReportadasMain) bReportadasMain.textContent = countValidRows(rTableRight);
            
            const bDiamantesMain = document.getElementById('badge-diamantes-main');
            if(bDiamantesMain) bDiamantesMain.textContent = countValidRows(diamantes);
            
        }, 1000);"""

html = re.sub(regex, replacement, html, flags=re.DOTALL)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)
