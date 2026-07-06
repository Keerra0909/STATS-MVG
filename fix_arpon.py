import glob

files = ['index.html', 'peticiones.js', 'app.js', 'peticiones_v3.js', 'historico_v2.html', 'historico.html', 'old_historico.html', 'live_historico.html', 'live_historico_check.html', 'vendedores.html', 'vendors_main.html']

for f in files:
    try:
        with open(f, 'r', encoding='utf-8') as file:
            content = file.read()
        
        new_content = content.replace('ARPA"N', 'ARPÓN').replace('<th>ARPON</th>', '<th>ARPÓN</th>').replace('ArpÃ³n âš“', 'Arpón ⚓').replace('Arpï¿½n ??', 'Arpón ⚓')
        if new_content != content:
            with open(f, 'w', encoding='utf-8') as file:
                file.write(new_content)
            print(f"Fixed {f}")
    except Exception as e:
        print(f"Error reading {f}: {e}")
