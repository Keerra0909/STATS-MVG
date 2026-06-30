import re

with open('generator.js', 'r', encoding='utf-8') as f:
    content = f.read()

# Replace the lobby rendering logic
old_logic = '''    Object.keys(lobbies).forEach(lobbyName => {
        let lData = lobbies[lobbyName];
        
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

        shifts.forEach(shiftObj => {
            html += `<tr class="row-${lData.class}">`;
            html += `<td class="th-shift">${shiftObj.display}</td>`;'''

new_logic = '''    Object.keys(lobbies).forEach(lobbyName => {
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

content = content.replace(old_logic, new_logic)

with open('generator.js', 'w', encoding='utf-8') as f:
    f.write(content)
