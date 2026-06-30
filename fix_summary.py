import re

with open('generator.js', 'r', encoding='utf-8') as f:
    content = f.read()

# Replace the bottom summary logic
old_summary = '''    // Lista debug de todos los vendedores incluidos para confirmacin visual
    let sellerNamesList = sellers.map(s => s.name.replace(/VACACIONES/i, '').trim()).sort((a, b) => a.localeCompare(b)).join(', ');
    html += `<div style="margin-top: 1rem; padding: 1rem; background: rgba(255,255,255,0.02); border-radius: 8px; border: 1px dashed rgba(255,255,255,0.1); color: #9ca3af; font-size: 0.8rem; line-height: 1.4;">
        <strong>Total Vendedores Procesados (${sellers.length}):</strong> ${sellerNamesList}
    </div>`;

    // TABLA DE RESUMEN DE EQUIDAD
    html += `<div style="margin-top: 2rem; background: #0f172a; border-radius: 8px; border: 1px solid #374151; overflow-x: auto;">
        <h4 style="color: var(--text-main); padding: 1rem; margin: 0; border-bottom: 1px solid #374151;">&#x1F4CA; Resumen de Equidad Semanal</h4>
        <table class="matrix-table" style="min-width: 800px; font-size: 0.85rem;">
            <thead>
                <tr>
                    <th style="text-align: left; padding: 0.8rem;">Vendedor</th>
                    <th style="padding: 0.8rem;">THE GRAND</th>
                    <th style="padding: 0.8rem;">SUNRISE</th>
                    <th style="padding: 0.8rem;">NIZUC</th>
                    <th style="padding: 0.8rem;">6:00 a.m.</th>
                    <th style="padding: 0.8rem;">7:00 a.m.</th>
                    <th style="padding: 0.8rem;">Cierre</th>
                    <th style="padding: 0.8rem;">Descansos</th>
                </tr>
            </thead>
            <tbody>`;
            
    // Ordenar vendedores alfabticamente para el resumen
    let sortedSellers = [...sellers].sort((a, b) => a.name.localeCompare(b.name));
    
    sortedSellers.forEach(s => {
        let counts = { grand:0, sunrise:0, nizuc:0, r6:0, r7:0, rC:0, off:0 };
        weekDates.forEach(d => {
            let cell = generatedSchedule[s.name][d];
            if (cell) {
                if (cell.isOff) counts.off++;
                if (cell.lobby === 'THE GRAND') counts.grand++;
                if (cell.lobby === 'SUNRISE') counts.sunrise++;
                if (cell.lobby === 'NIZUC') counts.nizuc++;
                if (cell.role === '6am') counts.r6++;
                if (cell.role === '7am' || cell.role === 'EA') counts.r7++;
                if (cell.role === 'Cierre' || cell.role === 'EA_Cierre') counts.rC++;
            }
        });
        
        let colorGrand = counts.grand >= 2 ? '#10b981' : (counts.grand === 1 ? '#eab308' : '#ef4444');
        let colorSunrise = counts.sunrise >= 2 ? '#10b981' : (counts.sunrise === 1 ? '#eab308' : '#ef4444');
        let colorNizuc = counts.nizuc >= 2 ? '#10b981' : (counts.nizuc === 1 ? '#eab308' : '#ef4444');
        
        html += `<tr>
            <td style="text-align: left; padding: 0.8rem; font-weight: bold; border-right: 1px solid #374151;">${s.name}</td>
            <td style="padding: 0.8rem; color: ${colorGrand}; font-weight: bold;">${counts.grand}</td>
            <td style="padding: 0.8rem; color: ${colorSunrise}; font-weight: bold;">${counts.sunrise}</td>
            <td style="padding: 0.8rem; color: ${colorNizuc}; font-weight: bold;">${counts.nizuc}</td>
            <td style="padding: 0.8rem; color: #94a3b8;">${counts.r6}</td>
            <td style="padding: 0.8rem; color: #94a3b8;">${counts.r7}</td>
            <td style="padding: 0.8rem; color: #94a3b8;">${counts.rC}</td>
            <td style="padding: 0.8rem; color: #f87171;">${counts.off}</td>
        </tr>`;
    });
    
    html += `</tbody></table></div>`;'''

new_summary = '''    if (!isReadonly) {
        // Lista debug de todos los vendedores incluidos para confirmacin visual
        let sellerNamesList = sellers.map(s => s.name.replace(/VACACIONES/i, '').trim()).sort((a, b) => a.localeCompare(b)).join(', ');
        html += `<div style="margin-top: 1rem; padding: 1rem; background: rgba(255,255,255,0.02); border-radius: 8px; border: 1px dashed rgba(255,255,255,0.1); color: #9ca3af; font-size: 0.8rem; line-height: 1.4;">
            <strong>Total Vendedores Procesados (${sellers.length}):</strong> ${sellerNamesList}
        </div>`;

        // TABLA DE RESUMEN DE EQUIDAD
        html += `<div style="margin-top: 2rem; background: #0f172a; border-radius: 8px; border: 1px solid #374151; overflow-x: auto;">
            <h4 style="color: var(--text-main); padding: 1rem; margin: 0; border-bottom: 1px solid #374151;">&#x1F4CA; Resumen de Equidad Semanal</h4>
            <table class="matrix-table" style="min-width: 800px; font-size: 0.85rem;">
                <thead>
                    <tr>
                        <th style="text-align: left; padding: 0.8rem;">Vendedor</th>
                        <th style="padding: 0.8rem;">THE GRAND</th>
                        <th style="padding: 0.8rem;">SUNRISE</th>
                        <th style="padding: 0.8rem;">NIZUC</th>
                        <th style="padding: 0.8rem;">6:00 a.m.</th>
                        <th style="padding: 0.8rem;">7:00 a.m.</th>
                        <th style="padding: 0.8rem;">Cierre</th>
                        <th style="padding: 0.8rem;">Descansos</th>
                    </tr>
                </thead>
                <tbody>`;
                
        // Ordenar vendedores alfabticamente para el resumen
        let sortedSellers = [...sellers].sort((a, b) => a.name.localeCompare(b.name));
        
        sortedSellers.forEach(s => {
            let counts = { grand:0, sunrise:0, nizuc:0, r6:0, r7:0, rC:0, off:0 };
            weekDates.forEach(d => {
                let cell = generatedSchedule[s.name][d];
                if (cell) {
                    if (cell.isOff) counts.off++;
                    if (cell.lobby === 'THE GRAND') counts.grand++;
                    if (cell.lobby === 'SUNRISE') counts.sunrise++;
                    if (cell.lobby === 'NIZUC') counts.nizuc++;
                    if (cell.role === '6am') counts.r6++;
                    if (cell.role === '7am' || cell.role === 'EA') counts.r7++;
                    if (cell.role === 'Cierre' || cell.role === 'EA_Cierre') counts.rC++;
                }
            });
            
            let colorGrand = counts.grand >= 2 ? '#10b981' : (counts.grand === 1 ? '#eab308' : '#ef4444');
            let colorSunrise = counts.sunrise >= 2 ? '#10b981' : (counts.sunrise === 1 ? '#eab308' : '#ef4444');
            let colorNizuc = counts.nizuc >= 2 ? '#10b981' : (counts.nizuc === 1 ? '#eab308' : '#ef4444');
            
            html += `<tr>
                <td style="text-align: left; padding: 0.8rem; font-weight: bold; border-right: 1px solid #374151;">${s.name}</td>
                <td style="padding: 0.8rem; color: ${colorGrand}; font-weight: bold;">${counts.grand}</td>
                <td style="padding: 0.8rem; color: ${colorSunrise}; font-weight: bold;">${counts.sunrise}</td>
                <td style="padding: 0.8rem; color: ${colorNizuc}; font-weight: bold;">${counts.nizuc}</td>
                <td style="padding: 0.8rem; color: #94a3b8;">${counts.r6}</td>
                <td style="padding: 0.8rem; color: #94a3b8;">${counts.r7}</td>
                <td style="padding: 0.8rem; color: #94a3b8;">${counts.rC}</td>
                <td style="padding: 0.8rem; color: #f87171;">${counts.off}</td>
            </tr>`;
        });
        
        html += `</tbody></table></div>`;
    }'''

content = content.replace(old_summary, new_summary)

with open('generator.js', 'w', encoding='utf-8') as f:
    f.write(content)
