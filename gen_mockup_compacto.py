import random

html_start = '''<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Diseño de Horario - Vista Compacta</title>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <style>
        :root {
            --bg-color: #0f172a;
            --surface-color: #1e293b;
            --surface-hover: #334155;
            --text-primary: #f8fafc;
            --text-secondary: #94a3b8;
            --border-color: #475569;
            
            --grand-bg: rgba(245, 158, 11, 0.1);
            --grand-border: #f59e0b;
            --sunrise-bg: rgba(236, 72, 153, 0.1);
            --sunrise-border: #ec4899;
            --nizuc-bg: rgba(59, 130, 246, 0.1);
            --nizuc-border: #3b82f6;
            --off-bg: rgba(148, 163, 184, 0.1);
            --off-border: #94a3b8;
        }

        body { font-family: 'Outfit', sans-serif; background-color: var(--bg-color); color: var(--text-primary); margin: 0; padding: 2rem; }
        .header { text-align: center; margin-bottom: 2rem; }
        h1 { margin: 0; font-size: 1.8rem; font-weight: 600; color: #f8fafc; }
        .subtitle { color: var(--text-secondary); font-size: 0.95rem; }

        .table-container { 
            background: var(--surface-color); 
            border-radius: 12px; 
            box-shadow: 0 10px 30px rgba(0,0,0,0.5); 
            overflow: auto; 
            border: 1px solid var(--border-color); 
        }

        table { 
            width: 100%; 
            border-collapse: collapse; 
            text-align: center; 
            min-width: 1200px; 
        }

        th { 
            background: #0f172a; 
            padding: 1rem; 
            font-weight: 600; 
            color: #f8fafc; 
            text-transform: uppercase; 
            font-size: 0.85rem; 
            letter-spacing: 1px; 
            border: 1px solid var(--border-color);
        }

        .th-lobby { width: 60px; writing-mode: vertical-rl; text-orientation: upright; letter-spacing: 4px; font-size: 1.2rem; font-weight: 700; }
        .th-shift { width: 80px; font-weight: 600; font-size: 0.85rem; color: var(--text-secondary); }
        td { 
            padding: 0; 
            border: 1px solid var(--border-color); 
            vertical-align: top;
        }

        /* Separación visual entre filas de horarios */
        tbody tr {
            border-bottom: 3px solid rgba(255, 255, 255, 0.15);
        }
        
        td:first-child { position: sticky; left: 0; z-index: 5; background: var(--surface-color); border-right: 1px solid var(--border-color); }
        .afectos-row { background: rgba(0,0,0,0.3); font-weight: bold; font-size: 0.85rem; color: #cbd5e1; }
        .afectos-cell { padding: 0.4rem; border-bottom: 2px solid var(--border-color); }

        .names-container { display: flex; flex-direction: column; height: 100%; }
        .name-badge { 
            padding: 0.4rem; 
            font-size: 0.85rem; 
            font-weight: 500; 
            border-bottom: 1px solid rgba(255,255,255,0.05); 
        }
        .name-badge:last-child { border-bottom: none; }
        .name-badge:hover { background: rgba(255,255,255,0.1); cursor: default; }

        /* Colores por lobby */
        .row-grand .th-lobby { background: var(--grand-bg); color: var(--grand-border); }
        .row-grand td { background: rgba(245, 158, 11, 0.02); }
        
        .row-sunrise .th-lobby { background: var(--sunrise-bg); color: var(--sunrise-border); }
        .row-sunrise td { background: rgba(236, 72, 153, 0.02); }

        .row-nizuc .th-lobby { background: var(--nizuc-bg); color: var(--nizuc-border); }
        .row-nizuc td { background: rgba(59, 130, 246, 0.02); }

        .row-off .th-lobby { background: var(--off-bg); color: var(--off-border); }
        .row-off td { background: rgba(148, 163, 184, 0.02); }

        /* Colores distintivos por turno */
        .shift-6am .name-badge { border-left: 3px solid #10b981; padding-left: 0.6rem; background: rgba(16, 185, 129, 0.05); }
        .shift-7am .name-badge { border-left: 3px solid #8b5cf6; padding-left: 0.6rem; background: rgba(139, 92, 246, 0.05); }
        .shift-8am .name-badge { border-left: 3px solid #0ea5e9; padding-left: 0.6rem; background: rgba(14, 165, 233, 0.05); }

    </style>
</head>
<body>
    <div class="header">
        <h1>Horario Operativo Semanal</h1>
        <div class="subtitle">Semana del 15 al 21 de Junio, 2026 | Formato Compacto V2 (UX Enhancements)</div>
    </div>
    <div class="table-container">
        <table>
            <thead>
                <tr>
                    <th colspan="2">15 AL 21 DE JUNIO 2026</th>
                    <th>Lunes 15</th>
                    <th class="today-col">Martes 16 (Hoy)</th>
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
    'GRAND': {'color': 'grand', 'afectos': 'AFECTOS ZMGR', 'forecasts': [137, 110, 87, 103, 100, 133, 112]},
    'SUNRISE': {'color': 'sunrise', 'afectos': 'AFECTOS ZMSU', 'forecasts': [99, 74, 69, 139, 93, 157, 196]},
    'NIZUC': {'color': 'nizuc', 'afectos': 'AFECTOS ZMNI', 'forecasts': [52, 45, 21, 31, 45, 64, 34]}
}

names_pool = ['Patty', 'Antonio', 'Andres A E', 'Gina', 'Rich E', 'Diego', 'Nono', 'JP', 'Sergio', 'Ana', 'Adrian', 'Mich', 'Chris', 'Mike', 'Gala', 'Josefina', 'Bonjo', 'Alex', 'Sebastian']
shifts = [('6:00 a.m.', '6am'), ('7:00 a.m.', '7am'), ('8:00 a.m.', '8am')]

html_rows = ""

for lobby_name, lobby_data in lobbies.items():
    l_class = lobby_data['color']
    
    html_rows += f'<tr class="row-{l_class}">\n'
    html_rows += f'  <th class="th-lobby" rowspan="4">{lobby_name}</th>\n'
    html_rows += f'  <td class="afectos-row th-shift">{lobby_data["afectos"]}</td>\n'
    for i, f in enumerate(lobby_data['forecasts']):
        td_class = ' class="today-col"' if i == 1 else ''
        html_rows += f'  <td class="afectos-row afectos-cell"{td_class}>{f}</td>\n'
    html_rows += f'</tr>\n'
    
    for shift_label, shift_class in shifts:
        html_rows += f'<tr class="row-{l_class} shift-{shift_class}">\n'
        html_rows += f'  <td class="th-shift" style="border-bottom: 1px solid #475569;">{shift_label}</td>\n'
        for day in range(7):
            td_class = ' class="today-col"' if day == 1 else ''
            num_people = random.randint(0, 4)
            people_names = random.sample(names_pool, num_people) if num_people > 0 else []
            
            html_rows += f'  <td{td_class}>\n'
            html_rows += '    <div class="names-container">\n'
            
            if num_people > 0:
                for p in people_names:
                    icons = ""
                    r = random.random()
                    if r > 0.8: icons += "⭐" 
                    elif r > 0.6: icons += "🌅" 
                    
                    if random.random() > 0.8: icons += "✅"
                    
                    html_rows += f'      <div class="name-badge"><span>{p}</span><span class="icons-span">{icons}</span></div>\n'
            else:
                html_rows += f'      <div style="color: #475569; font-size: 0.8rem; font-style: italic; padding: 1rem 0;">- - -</div>\n'
                
            html_rows += '    </div>\n'
            html_rows += '  </td>\n'
        html_rows += f'</tr>\n'

html_rows += f'<tr class="row-off">\n'
html_rows += f'  <th class="th-lobby" rowspan="2">OFF</th>\n'
html_rows += f'  <td class="afectos-row th-shift" colspan="8">DESCANSOS PROGRAMADOS</td>\n'
html_rows += f'</tr>\n'
html_rows += f'<tr class="row-off">\n'
html_rows += f'  <td class="th-shift">Día Libre</td>\n'
for day in range(7):
    td_class = ' class="today-col"' if day == 1 else ''
    num_people = random.randint(2, 5)
    people_names = random.sample(names_pool, num_people)
    
    html_rows += f'  <td{td_class}>\n'
    html_rows += '    <div class="names-container" style="padding-top: 1.5rem;">\n'
    html_rows += f'      <div class="headcount-badge">{num_people} off</div>\n'
    for p in people_names:
        html_rows += f'      <div class="name-badge" style="justify-content: center;">{p}</div>\n'
    html_rows += '    </div>\n  </td>\n'
html_rows += f'</tr>\n'

html_end = '''
            </tbody>
        </table>
    </div>
</body>
</html>
'''

with open('C:/Users/nzakh/.gemini/antigravity/scratch/powerline-app/mockup_compacto_v2.html', 'w', encoding='utf-8') as f:
    f.write(html_start + html_rows + html_end)
