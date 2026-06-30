import os
import re
import codecs

def fix_file(filename):
    if not os.path.exists(filename):
        return
        
    with codecs.open(filename, 'r', encoding='latin-1') as f:
        html = f.read()

    # Replace the hidden div for Estancias
    html = re.sub(
        r'<div id="viewEstancias"\s*class="hidden">\s*<div style="display:none;">',
        '<div id="viewEstancias" class="hidden">\n                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">',
        html
    )

    # Replace the hidden div for Horario if it exists
    html = re.sub(
        r'<div id="viewHorario"\s*class="hidden">\s*<div style="display:none;">',
        '<div id="viewHorario" class="hidden">\n                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">',
        html
    )
    
    # Replace the hidden div for Premios if it exists
    html = re.sub(
        r'<div id="viewPremios"\s*class="hidden">\s*<div style="display:none;">',
        '<div id="viewPremios" class="hidden">\n                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">',
        html
    )

    with codecs.open(filename, 'w', encoding='latin-1') as f:
        f.write(html)
    print(f'Fixed {filename}')

fix_file('vendedores.html')
fix_file('vendors_main.html')
