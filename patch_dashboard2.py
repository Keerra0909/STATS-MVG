import re

# Append dynamic badge updater to index.html
badge_updater_script = """
    <script>
        // PREMIUM UI: Badge Sync
        setInterval(() => {
            // Stats
            const statsTable = document.querySelector('#export-lobby-stats table');
            const elStats = document.getElementById('badge-stats');
            if (elStats && statsTable) {
                const rows = statsTable.querySelectorAll('tr');
                elStats.textContent = rows.length > 1 ? (rows.length - 1) : 0;
            }
            
            // Reportadas
            const reportadas = document.getElementById('reportsTable');
            const elReportadas = document.getElementById('badge-reportadas');
            if (elReportadas) elReportadas.textContent = reportadas ? reportadas.children.length : 0;
            
            // Ventas
            const ventas = document.getElementById('linksTable');
            const elVentas = document.getElementById('badge-ventas');
            if (elVentas) elVentas.textContent = ventas ? ventas.children.length : 0;
            
            // No contables
            const nocontables = document.getElementById('nocontablesTable');
            const elNoContables = document.getElementById('badge-nocontables');
            if (elNoContables) elNoContables.textContent = nocontables ? nocontables.children.length : 0;
            
            // Diamantes
            const diamantes = document.getElementById('diamantesTable');
            const elDiamantes = document.getElementById('badge-diamantes');
            if (elDiamantes) elDiamantes.textContent = diamantes ? diamantes.children.length : 0;
            
        }, 1000);
    </script>
</body>
"""

with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

if "PREMIUM UI: Badge Sync" not in html:
    html = html.replace('</body>', badge_updater_script)

    with open('index.html', 'w', encoding='utf-8') as f:
        f.write(html)

print("SUCCESS: Appended badge updater to index.html")
