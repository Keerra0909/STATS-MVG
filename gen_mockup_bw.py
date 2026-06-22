import random

html_start = '''<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Diseño de Horario - Blanco y Negro</title>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <style>
        :root {
            --bg-color: #ffffff;
            --surface-color: #ffffff;
            --surface-hover: #f1f5f9;
            --text-primary: #0f172a;
            --text-secondary: #475569;
            --border-color: #0f172a; /* Bordes negros sólidos */
        }

        body { font-family: 'Outfit', sans-serif; background-color: var(--bg-color); color: var(--text-primary); margin: 0; padding: 2rem; }
        .header { text-align: center; margin-bottom: 2rem; }
        h1 { margin: 0; font-size: 1.8rem; font-weight: 700; color: #000; text-transform: uppercase; }
        .subtitle { color: var(--text-secondary); font-size: 0.95rem; }

        .table-container { 
            background: var(--surface-color); 
            border-radius: 0; 
            overflow: auto; 
            border: 2px solid var(--border-color); 
        }

        table { 
            width: 100%; 
            border-collapse: collapse; 
            text-align: center; 
            min-width: 1200px; 
        }

        th { 
            background: #e2e8f0; 
            padding: 1rem; 
            font-weight: 700; 
            color: #000; 
            text-transform: uppercase; 
            font-size: 0.85rem; 
            letter-spacing: 1px; 
            border: 1px solid var(--border-color);
        }

        .th-lobby { width: 60px; writing-mode: vertical-rl; text-orientation: upright; letter-spacing: 4px; font-size: 1.2rem; font-weight: 800; background: #e2e8f0; color: #000; border: 2px solid var(--border-color); }
        th:first-child { width: 250px; position: sticky; left: 0; z-index: 10; border-right: 2px solid var(--border-color); }
        .th-shift { width: 80px; font-weight: 700; font-size: 0.85rem; color: #000; background: #f8fafc; }

        td { 
            padding: 0; 
            border: 1px solid var(--border-color); 
            vertical-align: top;
        }

        /* Separación visual gruesa entre filas de horarios */
        tbody tr {
            border-bottom: 2px solid var(--border-color);
        }
        
        td:first-child { position: sticky; left: 0; z-index: 5; background: var(--surface-color); border-right: 2px solid var(--border-color); }

        .afectos-row { background: #cbd5e1; font-weight: 800; font-size: 0.85rem; color: #000; }
        .afectos-cell { padding: 0.4rem; border-bottom: 2px solid var(--border-color); }

        .names-container { display: flex; flex-direction: column; height: 100%; }
        .name-badge { 
            padding: 0.4rem; 
            font-size: 0.85rem; 
            font-weight: 600; 
            border-bottom: 1px dashed #94a3b8; 
            color: #000;
        }
        .name-badge:last-child { border-bottom: none; }
        .name-badge:hover { background: #e2e8f0; cursor: default; }

        /* Estilos diferenciadores en B/N (Texturas o marcadores) */
        .shift-6am .name-badge { font-weight: 700; }
        .shift-6am .th-shift { background: #e2e8f0; } /* 6am más oscuro */

        .shift-7am .name-badge { font-weight: 500; font-style: italic; }
        .shift-7am .th-shift { background: #f1f5f9; } /* 7am medio */

        .shift-8am .name-badge { font-weight: 400; text-decoration: underline; }
        .shift-8am .th-shift { background: #ffffff; } /* 8am claro */

        .row-off .th-lobby { background: #94a3b8; color: #fff; }
        .row-off td { background: #f8fafc; }

    </style>
</head>
<body>
    <div class="header">
        <h1>Horario Operativo Semanal (B&W)</h1>
        <div class="subtitle">Semana del 15 al 21 de Junio, 2026 | Formato Impresión / Alto Contraste</div>
    </div>
    <div class="table-container">
        <table>
            <thead>
                <tr>
                    <th colspan="2">15 AL 21 DE JUNIO 2026</th>
                    <th>Lunes 15</th>
                    <th>Martes 16</th>
                    <th>Miércoles 17</th>
                    <th>Jueves 18</th>
                    <th>Viernes 19</th>
                    <th>Sábado 20</th>
                    <th>Domingo 21</th>
                </tr>
            </thead>
            <tbody>
'''

lobbies = {
    'GRAND': {'afectos': 'AFECTOS ZMGR', 'forecasts': [137, 110, 87, 103, 100, 133, 112]},
    'SUNRISE': {'afectos': 'AFECTOS ZMSU', 'forecasts': [99, 74, 69, 139, 93, 157, 196]},
    'NIZUC': {'afectos': 'AFECTOS ZMNI', 'forecasts': [52, 45, 21, 31, 45, 64, 34]}
}

# Nombres ficticios
names_pool = ['Patty', 'Antonio', 'Andres A E', 'Gina', 'Rich E', 'Diego E', 'Nono', 'JP', 'Sergio E', 'Ana', 'Adrian E', 'Mich E', 'Chris', 'Mike EA', 'Gala', 'Josefina', 'Bonjo', 'Alex', 'Sebastian']
shifts = [('6:00 a.m.', '6am'), ('7:00 a.m.', '7am'), ('8:00 a.m.', '8am')]

html_rows = ""

for lobby_name, lobby_data in lobbies.items():
    
    # Render AFECTOS row
    html_rows += f'<tr class="row-lobby">\n'
    html_rows += f'  <th class="th-lobby" rowspan="4">{lobby_name}</th>\n'
    html_rows += f'  <td class="afectos-row th-shift">{lobby_data["afectos"]}</td>\n'
    for f in lobby_data['forecasts']:
        html_rows += f'  <td class="afectos-row afectos-cell">{f}</td>\n'
    html_rows += f'</tr>\n'
    
    # Render Shifts
    for shift_label, shift_class in shifts:
        html_rows += f'<tr class="row-lobby shift-{shift_class}">\n'
        html_rows += f'  <td class="th-shift">{shift_label}</td>\n'
        for day in range(7):
            num_people = random.randint(2, 4)
            people_names = random.sample(names_pool, num_people)
            
            html_rows += '  <td><div class="names-container">\n'
            for p in people_names:
                suffix = random.choice(['', ' EA', ' E', '*']) if random.random() > 0.6 else ''
                html_rows += f'    <div class="name-badge">{p}{suffix}</div>\n'
            html_rows += '  </div></td>\n'
        html_rows += f'</tr>\n'

# Render OFF
html_rows += f'<tr class="row-off">\n'
html_rows += f'  <th class="th-lobby" rowspan="2">OFF</th>\n'
html_rows += f'  <td class="afectos-row th-shift" colspan="8">DESCANSOS PROGRAMADOS</td>\n'
html_rows += f'</tr>\n'
html_rows += f'<tr class="row-off">\n'
html_rows += f'  <td class="th-shift">Día Libre</td>\n'
for day in range(7):
    num_people = random.randint(3, 6)
    people_names = random.sample(names_pool, num_people)
    
    html_rows += '  <td><div class="names-container">\n'
    for p in people_names:
        html_rows += f'    <div class="name-badge">{p}</div>\n'
    html_rows += '  </div></td>\n'
html_rows += f'</tr>\n'

html_end = '''
            </tbody>
        </table>
    </div>
</body>
</html>
'''

with open('C:/Users/nzakh/.gemini/antigravity/scratch/powerline-app/mockup_bw.html', 'w', encoding='utf-8') as f:
    f.write(html_start + html_rows + html_end)
