import io

files = [
    'historico_v2.html', 
    'live_historico.html', 
    'live_historico_check.html', 
    'old_historico.html', 
    'peticiones.html', 
    'vendedores.html', 
    'vendors_main.html'
]

for f in files:
    try:
        with io.open(f, 'r', encoding='utf-8') as file:
            content = file.read()
        
        if '<th style="padding: 1rem; width: 40px; text-align: center;">#</th>' not in content:
            new_content = content.replace('<th id="colNameHeader"', '<th style="padding: 1rem; width: 40px; text-align: center;">#</th>\n                                    <th id="colNameHeader"')
            
            with io.open(f, 'w', encoding='utf-8') as file:
                file.write(new_content)
            print(f"Updated {f}")
        else:
            print(f"Already updated {f}")
    except Exception as e:
        print(f"Failed {f}: {e}")
