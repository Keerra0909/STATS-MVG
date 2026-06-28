import sys
import re

with open('generator.js', 'r', encoding='utf-8') as f:
    code = f.read()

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

# Replace from 'function exportarHorarioImagen() {' up to the closing brace of its click() Promise.
pattern = r'function exportarHorarioImagen\(\) \{[\s\S]*?link\.click\(\);\n\s*\}\);\n\}'

if re.search(pattern, code):
    code = re.sub(pattern, new_block, code)
    with open('generator.js', 'w', encoding='utf-8') as f:
        f.write(code)
    print("Success")
else:
    print("Block not found!")
