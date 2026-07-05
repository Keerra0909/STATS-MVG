import re

with open("app.ts", "r", encoding="utf-8") as f:
    content = f.read()

pattern1 = re.compile(r'if \(btnNewDay\) \{.*?btnNewDay\.addEventListener\(\'click\', \(\) => \{.*?\n        \}\);\n\}', re.DOTALL)

replacement1 = """if (btnNewDay) {
    btnNewDay.addEventListener('click', () => {
        if (isHistoricMode) {
            alert("❌ No puedes finalizar un día estando en Modo Histórico.");
            return;
        }

        const todayStr = new Date().toISOString().split('T')[0];
        const currentLobby = GLOBAL_LOBBY;
        
        const wModal = document.getElementById('whatsappModal');
        if(wModal) {
            wModal.style.display = 'flex';
            document.getElementById('loadingCapture').style.display = 'block';
            document.getElementById('whatsappPreviewImg').style.display = 'none';
            const btnDownload = document.getElementById('btnDownloadImage');
            if (btnDownload) btnDownload.style.display = 'none';

            setTimeout(() => {
                // Populate the export container
                document.getElementById('export-lobby-title').textContent = GLOBAL_LOBBY;
                document.getElementById('export-date').textContent = new Date().toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
                                    
                if (document.getElementById('export-afectas')) document.getElementById('export-afectas').textContent = document.getElementById('inputAfectas') ? document.getElementById('inputAfectas').value : '0';
                if (document.getElementById('export-contactadas')) document.getElementById('export-contactadas').textContent = document.getElementById('statContactadas') ? document.getElementById('statContactadas').textContent : '0';
                if (document.getElementById('export-nocontables')) document.getElementById('export-nocontables').textContent = document.getElementById('statNoContables') ? document.getElementById('statNoContables').textContent : '0';
                if (document.getElementById('export-ventas')) document.getElementById('export-ventas').textContent = document.getElementById('statVentas') ? document.getElementById('statVentas').textContent : '0';
                if (document.getElementById('export-cierre')) document.getElementById('export-cierre').textContent = document.getElementById('statCierre') ? document.getElementById('statCierre').textContent : '0.00%';
                
                // Build Lobby Stats
                const tbodyStats = document.getElementById('lobbyTableBody');
                if (tbodyStats) {
                    let htmlStats = `
                    <table style="width: 100%; border-collapse: collapse; text-align: center; font-size: 0.9rem;">
                        <thead>
                            <tr style="border-bottom: 1px solid rgba(255,255,255,0.1); color: #94a3b8; font-size: 0.75rem;">
                                <th style="padding: 0.8rem; text-align: left;">#</th>
                                <th style="padding: 0.8rem; text-align: left;">NOMBRE</th>
                                <th style="padding: 0.8rem;">SHOTS</th>
                                <th style="padding: 0.8rem;">VENTAS</th>
                                <th style="padding: 0.8rem;">ADS</th>
                                <th style="padding: 0.8rem;">%</th>
                            </tr>
                        </thead>
                        <tbody>
                    `;
                    const rows = tbodyStats.querySelectorAll('tr');
                    rows.forEach(tr => {
                        const cells = tr.querySelectorAll('td');
                        if (cells.length >= 7) {
                            htmlStats += `
                            <tr style="border-bottom: 1px solid rgba(255,255,255,0.05);">
                                <td style="padding: 0.8rem; text-align: left; color: #94a3b8;">${cells[0].textContent}</td>
                                <td style="padding: 0.8rem; text-align: left; font-weight: bold; color: #f8fafc;">${cells[1].textContent}</td>
                                <td style="padding: 0.8rem; color: #f8fafc;">${cells[2].textContent}</td>
                                <td style="padding: 0.8rem; color: #34d399; font-weight: bold;">${cells[3].textContent}</td>
                                <td style="padding: 0.8rem; color: #38bdf8; font-weight: bold;">${cells[4].textContent}</td>
                                <td style="padding: 0.8rem; color: #c084fc;">${cells[6].textContent}</td>
                            </tr>
                            `;
                        }
                    });
                    htmlStats += `</tbody></table>`;
                    document.getElementById('export-lobby-stats').innerHTML = htmlStats;
                }

                // Build No Contables
                let htmlNC = `
                <div style="margin-top: 1.5rem; background: rgba(59,130,246,0.05); border-radius: 12px; padding: 1.5rem; border: 1px solid rgba(59,130,246,0.2);">
                    <h3 style="color: #38bdf8; font-size: 1rem; margin: 0 0 1rem 0; text-align: left;">HABITACIONES NO CONTABLES</h3>
                    <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.85rem;">
                        <thead>
                            <tr style="color: #94a3b8; border-bottom: 1px solid rgba(59,130,246,0.2);">
                                <th style="padding: 0.5rem;">Hab.</th>
                                <th style="padding: 0.5rem;">Motivo</th>
                                <th style="padding: 0.5rem;">Comentario</th>
                            </tr>
                        </thead>
                        <tbody>
                `;
                const ncReasons = ['BENEFICIARIO', 'EXTENSIONS', 'NEW MEMBER', 'REPETIDA', 'SOCIO'];
                let foundNC = false;
                if (typeof reportsData !== 'undefined') {
                    const ncItems = reportsData.filter(r => ncReasons.includes(r.reason));
                    if (ncItems.length > 0) {
                        foundNC = true;
                        ncItems.forEach(rep => {
                            htmlNC += `
                            <tr style="border-bottom: 1px solid rgba(255,255,255,0.05);">
                                <td style="padding: 0.5rem; color: #f8fafc; font-weight: bold;">${rep.room || '-'}</td>
                                <td style="padding: 0.5rem; color: #fbbf24;">${rep.reason || '-'}</td>
                                <td style="padding: 0.5rem; color: #94a3b8;">${rep.comment || '-'}</td>
                            </tr>
                            `;
                        });
                    }
                }
                if (!foundNC) {
                    htmlNC += `<tr><td colspan="3" style="padding: 1rem; text-align: center; color: #94a3b8;">No hay habitaciones no contables registradas</td></tr>`;
                }
                htmlNC += `</tbody></table></div>`;
                const expRep = document.getElementById('export-reportadas');
                if(expRep) expRep.innerHTML = htmlNC;

                html2canvas(document.querySelector("#export-container"), {
                    scale: 2,
                    backgroundColor: "#0f172a"
                }).then(canvas => {
                    document.getElementById('loadingCapture').style.display = 'none';
                    const img = document.getElementById('whatsappPreviewImg');
                    img.src = canvas.toDataURL("image/png");
                    img.style.display = 'block';
                    if (btnDownload) btnDownload.style.display = 'flex';
                });
            }, 500); // Give DOM time to update if needed
        }
    });
}"""

if pattern1.search(content):
    content = pattern1.sub(replacement1, content)
    print("Replaced btnNewDay logic")
else:
    print("Could not find btnNewDay logic pattern")

# Remove the document.addEventListener for inputConfirmDone hiding
pattern2 = re.compile(r'// Hide inputConfirmDone if clicking outside of it and btnNewDay\s+document\.addEventListener\(\'click\', \(e\) => \{.*?btnNewDay\.textContent = \'Finalizar DIA\';\s+\}\s+\}\s+\}\);', re.DOTALL)

if pattern2.search(content):
    content = pattern2.sub('', content)
    print("Removed inputConfirmDone logic")
else:
    print("Could not find inputConfirmDone hide logic")

with open("app.ts", "w", encoding="utf-8") as f:
    f.write(content)
