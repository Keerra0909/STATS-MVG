import os
import re

def upgrade_ui(filepath):
    with open(filepath, 'r', encoding='utf8', errors='ignore') as f:
        content = f.read()

    orig = content
    
    # 1. Upgrade panels
    content = content.replace('class="glass-panel"', 'class="premium-glass-card"')
    
    # 2. Upgrade summary cards
    content = content.replace('class="summary-cards"', 'class="premium-summary-grid"')
    content = content.replace('class="vacation-stats"', 'class="premium-summary-grid"')
    content = content.replace('class="summary-card"', 'class="premium-glass-card"')
    content = content.replace('class="stat-card"', 'class="premium-glass-card"')
    
    # 3. Upgrade table
    content = content.replace('class="data-table"', 'class="premium-table"')
    content = content.replace('<div class="premium-glass-card" style="max-height: 85vh; display: flex; flex-direction: column;">', '<div class="premium-table-wrapper" style="max-height: 85vh; display: flex; flex-direction: column; padding: 0;">')
    
    # 4. Tildes that got replaced by literal ?
    content = content.replace('D?as', 'Días')
    content = content.replace('r?pida', 'rápida')
    content = content.replace('Petici?n', 'Petición')
    content = content.replace('petici?n', 'petición')
    content = content.replace('Gesti?n', 'Gestión')
    content = content.replace('GestiÃ³n', 'Gestión')
    
    if content != orig:
        with open(filepath, 'w', encoding='utf8') as f:
            f.write(content)
        print("Upgraded UI in:", filepath)

upgrade_ui("historico.html")
upgrade_ui("vendedores.html")
