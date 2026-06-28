import sys

with open('generator.js', 'r', encoding='utf-8') as f:
    code = f.read()

orig_block = '''function exportarHorarioImagen() {
    if (typeof html2canvas === 'undefined') {
        alert("html2canvas no estA cargado. AsegArate de incluirlo en la vista.");
        return;
    }
    
    const tableContainer = document.querySelector('.matrix-table');
    if (!tableContainer) return alert("No hay tabla para exportar.");
    
    const originalBorder = tableContainer.style.border;
    tableContainer.style.border = 'none';
    
    html2canvas(tableContainer, {
        backgroundColor: '#0f172a',
        scale: 1.5, // ResoluciA3n ajustada para que quepa mejor en una pAgina
        useCORS: true
    }).then(canvas => {
        tableContainer.style.border = originalBorder;
        
        let link = document.createElement('a');
        let weekId = document.getElementById('weekSelect') ? document.getElementById('weekSelect').value : 'Semana';
        link.download = \Horario_\.jpg\;
        link.href = canvas.toDataURL("image/jpeg", 0.95);
        link.click();
    });
}'''

new_block = '''function exportarHorarioImagen() {
    if (typeof html2canvas === 'undefined') {
        alert("html2canvas no está cargado. Asegúrate de incluirlo en la vista.");
        return;
    }
    
    const tableContainer = document.querySelector('.matrix-table');
    if (!tableContainer) return alert("No hay tabla para exportar.");
    
    const originalBorder = tableContainer.style.border;
    tableContainer.style.border = 'none';
    
    // Temporarily hide "Requested" vacation highlights
    const badges = document.querySelectorAll('.off-badge-name');
    let originalStyles = [];
    badges.forEach(b => {
        originalStyles.push({
            el: b,
            color: b.style.color,
            fontWeight: b.style.fontWeight,
            borderColor: b.style.borderColor,
            background: b.style.background
        });
        b.style.setProperty('color', '#94a3b8', 'important');
        b.style.setProperty('font-weight', 'normal', 'important');
        b.style.setProperty('border-color', 'rgba(148, 163, 184, 0.3)', 'important');
        b.style.setProperty('background', 'rgba(148, 163, 184, 0.1)', 'important');
    });
    
    html2canvas(tableContainer, {
        backgroundColor: '#0f172a',
        scale: 1.5,
        useCORS: true
    }).then(canvas => {
        tableContainer.style.border = originalBorder;
        
        // Restore highlights
        originalStyles.forEach(item => {
            item.el.style.setProperty('color', item.color, 'important');
            item.el.style.setProperty('font-weight', item.fontWeight, 'important');
            item.el.style.setProperty('border-color', item.borderColor, 'important');
            item.el.style.setProperty('background', item.background, 'important');
        });
        
        let link = document.createElement('a');
        let weekId = document.getElementById('weekSelect') ? document.getElementById('weekSelect').value : 'Semana';
        link.download = Horario_.jpg;
        link.href = canvas.toDataURL("image/jpeg", 0.95);
        link.click();
    });
}'''

if orig_block in code:
    code = code.replace(orig_block, new_block)
    with open('generator.js', 'w', encoding='utf-8') as f:
        f.write(code)
    print("Success")
else:
    print("Block not found!")
