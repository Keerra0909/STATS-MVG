import re

def fix_cards(filepath):
    with open(filepath, 'r', encoding='utf8') as f:
        content = f.read()

    orig = content
    
    # Fix the card inner HTML in historico.html and vendedores.html
    # It currently looks like:
    # <div class="premium-glass-card">
    #    <div class="summary-card-icon warning"><i class="..."></i></div>
    #    <div class="summary-card-info">
    #        <h3 id="statSupPendientes">0</h3>
    #        <p>Nuevas Pendientes</p>
    #    </div>
    # </div>
    
    pattern = re.compile(r'<div class="premium-glass-card">\s*<div class="summary-card-icon (.*?)">.*?</div>\s*<div class="summary-card-info">\s*<h3 id="(.*?)">0</h3>\s*<p>(.*?)</p>\s*</div>\s*</div>', re.DOTALL)
    
    def replacer(match):
        color = match.group(1)
        id_str = match.group(2)
        title = match.group(3)
        
        neon_color = "neon-orange"
        if "blue" in color or "info" in color: neon_color = "neon-cyan"
        if "success" in color: neon_color = "neon-purple"
        
        return f'<div class="premium-glass-card">\n    <h4>{title}</h4>\n    <div class="neon-number {neon_color}" id="{id_str}">0</div>\n</div>'
        
    content = pattern.sub(replacer, content)
    
    # Also for vacation-stats which I replaced with premium-summary-grid, the inner was stat-card which I replaced to premium-glass-card
    # <div class="premium-glass-card">
    #    <h4>Solicitudes Totales</h4>
    #    <p class="stat-value" id="statTotalEstancias">0</p>
    # </div>
    pattern2 = re.compile(r'<div class="premium-glass-card">\s*<h4>(.*?)</h4>\s*<p class="stat-value" id="(.*?)"(?:.*?)>0</p>\s*</div>', re.DOTALL)
    
    def replacer2(match):
        title = match.group(1)
        id_str = match.group(2)
        neon_color = "neon-cyan" if "Total" in title else "neon-orange"
        
        return f'<div class="premium-glass-card">\n    <h4>{title}</h4>\n    <div class="neon-number {neon_color}" id="{id_str}">0</div>\n</div>'
        
    content = pattern2.sub(replacer2, content)

    # Title neon class
    content = re.sub(r'<h1>(.*?)</h1>', r'<h1 class="neon-title">\1</h1>', content)
    content = re.sub(r'<h1 class="neon-title" class="neon-title">', r'<h1 class="neon-title">', content)
    
    # GestiA3n
    content = content.replace('GestiA3n', 'Gestión')
    content = content.replace('GestiÃ³n', 'Gestión')

    if content != orig:
        with open(filepath, 'w', encoding='utf8') as f:
            f.write(content)
        print("Fixed inner cards in:", filepath)

fix_cards("historico.html")
fix_cards("vendedores.html")
