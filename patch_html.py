import glob

def patch_htmls():
    for f in glob.glob('*.html'):
        with open(f, 'r', encoding='utf-8') as file:
            content = file.read()
        
        target = 'id="btnGenerarHorario"'
        if target in content and 'id="btnAutoFill"' not in content:
            lines = content.split('\n')
            new_lines = []
            for line in lines:
                new_lines.append(line)
                if target in line:
                    new_lines.append('                            <button id="btnAutoFill" onclick="window.autoFillRoles()" class="btn" style="background: transparent; border: 1px solid #3b82f6; color: #3b82f6; font-weight: bold; display: none; padding: 0.5rem 1rem; border-radius: 6px;">&#x26A1; Auto-Rellenar</button>')
            
            with open(f, 'w', encoding='utf-8') as file:
                file.write('\n'.join(new_lines))
            print(f'Patched {f}')

        target2 = 'id="btnDescargarHorario"'
        if target2 in content and 'id="btnAutoFill"' not in content:
            lines = content.split('\n')
            new_lines = []
            for line in lines:
                new_lines.append(line)
                if target2 in line:
                    new_lines.append('                            <button id="btnAutoFill" onclick="window.autoFillRoles()" class="btn" style="background: transparent; border: 1px solid #3b82f6; color: #3b82f6; font-weight: bold; display: none; padding: 0.5rem 1rem; border-radius: 6px;">&#x26A1; Auto-Rellenar</button>')
            
            with open(f, 'w', encoding='utf-8') as file:
                file.write('\n'.join(new_lines))
            print(f'Patched {f}')

patch_htmls()
