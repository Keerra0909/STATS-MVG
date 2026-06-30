import re

with open('generator.js', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Revert SHOTS hiding
old_shots = '''        let totalShots = (parseInt(dVol.nizuc)||0) + (parseInt(dVol.sunrise)||0) + (parseInt(dVol.grand)||0);
        let shotsHtml = isReadonly ? '' : `<div style="color:#10b981; font-size:1rem; font-weight:800; margin-bottom:2px;">${totalShots} SHOTS</div>`;
        html += `<th>${shotsHtml}${daysName[dt.getDay()]}<br><span style="color:#9ca3af;font-size:0.75rem;">${d.split('-').reverse().slice(0,2).join('/')}</span></th>`;'''

new_shots = '''        let totalShots = (parseInt(dVol.nizuc)||0) + (parseInt(dVol.sunrise)||0) + (parseInt(dVol.grand)||0);
        let shotsHtml = `<div style="color:#10b981; font-size:1rem; font-weight:800; margin-bottom:2px;">${totalShots} SHOTS</div>`;
        html += `<th>${shotsHtml}${daysName[dt.getDay()]}<br><span style="color:#9ca3af;font-size:0.75rem;">${d.split('-').reverse().slice(0,2).join('/')}</span></th>`;'''
content = content.replace(old_shots, new_shots)

# 2. Revert AFECTOS ZM hiding, but keep VENDEDORES hidden.
# Currently, the lobby loop does:
#        if (!isReadonly) {
#           ... AFECTOS ZM ...
#           ... VENDEDORES ...
#        }
#        shifts.forEach((shiftObj, index) => {
#           if (isReadonly && index === 0) { ... rowspan="4" ... }

old_lobby = '''    Object.keys(lobbies).forEach(lobbyName => {
        let lData = lobbies[lobbyName];
        
        if (!isReadonly) {
            html += `<tr class="row-${lData.class}">`;
            html += `<th class="th-lobby" rowspan="6">${lData.display}</th>`;
            html += `<td class="afectos-row th-shift">AFECTOS ZM</td>`;
            weekDates.forEach(d => {
                let vol = 0;
                if (afectos[d]) vol = parseInt(afectos[d][lData.afectosKey]) || 0;
                html += `<td class="afectos-row afectos-cell">${vol}</td>`;
            });
            html += `</tr>`;
            
            html += `<tr class="row-${lData.class}">`;
            html += `<td class="afectos-row th-shift" style="background: rgba(0,0,0,0.4); color: #38bdf8; font-size: 0.7rem;">VENDEDORES</td>`;
            weekDates.forEach(d => {
                let totalWorkers = 0;
                shifts.forEach(shiftObj => {
                    totalWorkers += (matrix[lobbyName][shiftObj.key][d] || []).length;
                });
                html += `<td class="afectos-row afectos-cell" style="background: rgba(0,0,0,0.4); color: #38bdf8;">${totalWorkers}</td>`;
            });
            html += `</tr>`;
        }

        shifts.forEach((shiftObj, index) => {
            html += `<tr class="row-${lData.class}">`;
            if (isReadonly && index === 0) {
                html += `<th class="th-lobby" rowspan="4">${lData.display}</th>`;
            }
            html += `<td class="th-shift">${shiftObj.display}</td>`;'''

new_lobby = '''    Object.keys(lobbies).forEach(lobbyName => {
        let lData = lobbies[lobbyName];
        
        let rowspan = isReadonly ? 5 : 6;
        
        html += `<tr class="row-${lData.class}">`;
        html += `<th class="th-lobby" rowspan="${rowspan}">${lData.display}</th>`;
        html += `<td class="afectos-row th-shift">AFECTOS ZM</td>`;
        weekDates.forEach(d => {
            let vol = 0;
            if (afectos[d]) vol = parseInt(afectos[d][lData.afectosKey]) || 0;
            html += `<td class="afectos-row afectos-cell">${vol}</td>`;
        });
        html += `</tr>`;
        
        if (!isReadonly) {
            html += `<tr class="row-${lData.class}">`;
            html += `<td class="afectos-row th-shift" style="background: rgba(0,0,0,0.4); color: #38bdf8; font-size: 0.7rem;">VENDEDORES</td>`;
            weekDates.forEach(d => {
                let totalWorkers = 0;
                shifts.forEach(shiftObj => {
                    totalWorkers += (matrix[lobbyName][shiftObj.key][d] || []).length;
                });
                html += `<td class="afectos-row afectos-cell" style="background: rgba(0,0,0,0.4); color: #38bdf8;">${totalWorkers}</td>`;
            });
            html += `</tr>`;
        }

        shifts.forEach((shiftObj, index) => {
            html += `<tr class="row-${lData.class}">`;
            html += `<td class="th-shift">${shiftObj.display}</td>`;'''

content = content.replace(old_lobby, new_lobby)

with open('generator.js', 'w', encoding='utf-8') as f:
    f.write(content)
