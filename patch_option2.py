import re

# 1. Update style-crm.css
with open('style-crm.css', 'r', encoding='utf-8') as f:
    css = f.read()

css = css.replace('overflow: hidden;\n    width: 90% !important;', '/* overflow: hidden; */\n    width: 90% !important;')

with open('style-crm.css', 'w', encoding='utf-8') as f:
    f.write(css)

# 2. Update index.html
with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Change input type for Reportar
html = html.replace('<input type="number" inputmode="numeric" pattern="[0-9]*" id="inputReportRoom" class="premium-input" placeholder="Ej. 1204">',
                    '<input type="text" id="inputReportRoom" class="premium-input" placeholder="Ej. 1204, 1205, 1206">')

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)

# 3. Update app.ts
with open('app.ts', 'r', encoding='utf-8') as f:
    ts = f.read()

old_ts = """document.getElementById('btnSaveReport').addEventListener('click', () => {
    let room = inputReportRoom.value.trim().toUpperCase();
    let repId = inputReportId ? inputReportId.value.trim() : '';
    let reason = selectReportReason.value;
    
    if ((room || repId) && reason) {
        reportsData.push({ room: room, id: repId, reason: reason });
        saveReportsToFirebase();
        reportModal.classList.add('hidden');
        renderReports();
        calculateAll(); // update NO CONTABLES immediately
    }
});"""

new_ts = """document.getElementById('btnSaveReport').addEventListener('click', () => {
    let roomStr = inputReportRoom.value.trim().toUpperCase();
    let repId = inputReportId ? inputReportId.value.trim() : '';
    let reason = selectReportReason.value;
    
    if ((roomStr || repId) && reason) {
        let rooms = roomStr.split(',').map(r => r.trim()).filter(r => r !== '');
        
        if (rooms.length === 0 && repId) {
            reportsData.push({ room: '', id: repId, reason: reason });
        } else {
            rooms.forEach(room => {
                reportsData.push({ room: room, id: repId, reason: reason });
            });
        }
        
        saveReportsToFirebase();
        reportModal.classList.add('hidden');
        renderReports();
        calculateAll(); // update NO CONTABLES immediately
    }
});"""

ts = ts.replace(old_ts, new_ts)

with open('app.ts', 'w', encoding='utf-8') as f:
    f.write(ts)
