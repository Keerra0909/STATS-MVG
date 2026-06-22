html_start = '''<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Diseño de Horario - Vista Exacta</title>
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

        body { 
            font-family: 'Outfit', sans-serif; 
            background: #0f172a; 
            color: #f8fafc; 
            margin: 0; 
            padding: 2rem; 
        }

        /* Ocultar botón al imprimir y forzar colores de fondo */
        @media print {
            body { padding: 0; margin: 0; background: #0f172a !important; color: #f8fafc !important; }
            button { display: none !important; }
            table { border-collapse: collapse !important; }
            * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }

        h1 { color: #f8fafc; font-size: 1.5rem; margin-top: 0; }
        .subtitle { color: var(--text-secondary); font-size: 0.95rem; margin-bottom: 1rem; }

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

        .th-lobby { width: 40px; writing-mode: vertical-rl; text-orientation: upright; letter-spacing: 4px; font-size: 1.2rem; font-weight: 700; position: sticky; left: 0; z-index: 10; background: rgba(15, 23, 42, 0.9); border-right: 1px solid var(--border-color); }
        .th-shift { width: 90px; font-weight: 600; font-size: 0.8rem; color: var(--text-secondary); position: sticky; left: 40px; z-index: 9; background: var(--surface-color); border-right: 1px solid var(--border-color); }

        td { 
            padding: 0; 
            border: 1px solid var(--border-color); 
            vertical-align: top;
        }

        tbody tr { border-bottom: 3px solid rgba(255, 255, 255, 0.15); }

        .afectos-row { background: rgba(0,0,0,0.3); font-weight: bold; font-size: 0.85rem; color: #cbd5e1; }
        .afectos-cell { padding: 0.4rem; border-bottom: 2px solid var(--border-color); }

        .today-col { background: rgba(56, 189, 248, 0.08) !important; position: relative; }
        .today-col::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px; background: #38bdf8; z-index: 20; }
        
        .names-container { display: flex; flex-direction: column; height: 100%; position: relative; padding-top: 1.5rem; }
        
        .headcount-badge {
            position: absolute;
            top: 4px;
            right: 4px;
            background: rgba(255,255,255,0.1);
            color: #94a3b8;
            font-size: 0.7rem;
            font-weight: 700;
            padding: 2px 6px;
            border-radius: 12px;
            letter-spacing: 0.5px;
        }

        .name-badge { 
            padding: 0.4rem; 
            font-size: 0.85rem; 
            font-weight: 500; 
            border-bottom: 1px solid rgba(255,255,255,0.05); 
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .name-badge:last-child { border-bottom: none; }
        .name-badge:hover { background: rgba(255,255,255,0.1); cursor: default; }
        
        .icons-span { font-size: 0.85rem; display: flex; gap: 0.2rem; }

        /* Colores distintivos por turno */
        .shift-6am .name-badge { border-left: 3px solid #10b981; padding-left: 0.6rem; background: rgba(16, 185, 129, 0.05); }
        .shift-7am .name-badge { border-left: 3px solid #8b5cf6; padding-left: 0.6rem; background: rgba(139, 92, 246, 0.05); }
        .shift-8am .name-badge { border-left: 3px solid #0ea5e9; padding-left: 0.6rem; background: rgba(14, 165, 233, 0.05); }

        .row-grand .th-lobby { background: var(--grand-bg); color: var(--grand-border); }
        .row-grand td { background: rgba(245, 158, 11, 0.02); }
        .row-sunrise .th-lobby { background: var(--sunrise-bg); color: var(--sunrise-border); }
        .row-sunrise td { background: rgba(236, 72, 153, 0.02); }
        .row-nizuc .th-lobby { background: var(--nizuc-bg); color: var(--nizuc-border); }
        .row-nizuc td { background: rgba(59, 130, 246, 0.02); }
        .row-off .th-lobby { background: var(--off-bg); color: var(--off-border); }
        .row-off td { background: rgba(148, 163, 184, 0.02); }

    </style>
</head>
<body>
    <div class="header" style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2rem;">
        <div>
            <h1>Horario Operativo Semanal</h1>
            <div class="subtitle">Semana del 15 al 21 de Junio, 2026 | Vista de Prueba Real</div>
        </div>
        <button onclick="window.print()" style="padding: 0.8rem 1.5rem; background: #38bdf8; color: #0f172a; font-weight: bold; font-family: inherit; font-size: 1rem; border: none; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0,0,0,0.3);">🖨️ Descargar como PDF</button>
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

data = {
    'GRAND': {
        'color': 'grand', 'afectos': [137, 110, 87, 103, 100, 133, 112],
        '6am': [
            ['Patty', 'Antonio', 'Andres A E'], ['Gina', 'Rich E'], ['Diego E', 'Nono'],
            ['JP', 'Sergio E'], ['Ana', 'Adrian E'], ['Nancy E', 'JP', 'Antonio'], ['Mich E', 'Chris']
        ],
        '7am': [
            ['Adrián', 'Mike EA', 'Alex'], ['Antonio', 'Ricky EA', 'Ana'], ['Isa', 'Erick', 'JJ EA'],
            ['Gonzalo EA', 'Tony', 'Andres A'], ['Gonzalo', 'Gina EA', 'JP'], ['Andres G', 'Gala', 'Rich EA'], ['Josefina EA', 'Anderson', 'Nono']
        ],
        '8am': [
            ['Josefina', 'Ana*', 'Gala*', 'Andres G', 'Erick'], ['Bonjo*', 'Mich', 'Nancy', 'Alex'], ['Mike', 'Adrian*'],
            ['JJ', 'Sebastian', 'Chris*'], ['Josefina', 'Paolo', 'Sergio*'], ['Diego*', 'Anderson*', 'Patty', 'Paolo', 'Isa'], ['Tony', 'Bonjo', 'Ricky', 'Gonzalo*']
        ]
    },
    'SUNRISE': {
        'color': 'sunrise', 'afectos': [99, 74, 69, 139, 93, 157, 196],
        '6am': [
            ['Sebastian E', 'Anderson'], ['Gala E'], ['Tony E'],
            ['Gina', 'Andres G', 'Patty'], ['Anderson E', 'Diego'], ['Nono', 'Andres A', 'Gina E'], ['Sebastian', 'Rich', 'Patty E']
        ],
        '7am': [
            ['Bonjo', 'JJ EA'], ['Sebastian EA', 'Sergio'], ['Ricky', 'Bonjo EA'],
            ['Isa', 'Paolo', 'Erick EA'], ['Alex EA', 'Tony'], ['Ana', 'Chris EA', 'Mike'], ['Nancy EA', 'Adrian', 'Antonio', 'Diego']
        ],
        '8am': [
            ['Gonzalo', 'Nancy', 'Chris', 'Mich*', 'Sergio'], ['JJ', 'Paolo*', 'Andres G'], ['Josefina', 'Sebastian*', 'Andres A'],
            ['Alex', 'Josefina', 'Mich', 'Ricky*', 'Rich', 'Nono*'], ['Mich', 'Isa*', 'Nancy'], ['Gonzalo', 'Bonjo', 'Ricky', 'Sergio', 'Erick*', 'Alex', 'JJ*'], ['Andres G*', 'Andres A', 'Gala', 'Paolo', 'Isa', 'Mike*', 'Ana', 'JP']
        ]
    },
    'NIZUC': {
        'color': 'nizuc', 'afectos': [52, 45, 21, 31, 45, 64, 34],
        '6am': [
            ['Ricky E'], ['Erick E'], ['Gonzalo E'],
            ['Bonjo E EA'], ['Chris E'], ['Josefina E'], ['JJ E EA']
        ],
        '7am': [
            ['Paolo EA'], ['Isa EA'], ['Alex EA'],
            ['Gala*'], ['Andres G EA'], ['Mich EA'], ['Sergio*']
        ],
        '8am': [
            ['Rich*'], ['Mike*'], ['Nancy*'],
            [], ['Andres A*'], ['Adrian', 'Tony*'], []
        ]
    }
}

off_data = [
    ['Isa', 'Tony', 'Gina', 'Diego', 'Nono', 'JP'],
    ['Josefina', 'Gonzalo', 'Adrian', 'Patty', 'Andres A', 'Diego', 'Nono', 'Chris', 'Anderson', 'JP', 'Tony'],
    ['Paolo', 'Mich', 'Andres G', 'Sergio', 'Gala', 'JP', 'Rich', 'Gina', 'Chris', 'Anderson', 'Antonio'],
    ['Nancy', 'Adrian', 'Mike', 'Diego', 'Anderson', 'Antonio', 'Ana'],
    ['JJ', 'Bonjo', 'Ricky', 'Mike', 'Gala', 'Rich', 'Sebastian', 'Nono', 'Antonio', 'Patty', 'Erick'],
    ['Sebastian'],
    ['Alex', 'Gina', 'Erick']
]

html_rows = ""

def parse_name(raw_name):
    icons = ""
    name = raw_name
    if " EA" in name:
        icons += "🌅"
        name = name.replace(" EA", "")
    if " E" in name:
        icons += "⭐"
        name = name.replace(" E", "")
    if "*" in name:
        icons += "✅"
        name = name.replace("*", "")
    return name.strip(), icons

for lobby_name, lobby_data in data.items():
    l_class = lobby_data['color']
    
    html_rows += f'<tr class="row-{l_class}">\n'
    html_rows += f'  <th class="th-lobby" rowspan="4">{lobby_name}</th>\n'
    html_rows += f'  <td class="afectos-row th-shift">AFECTOS ZM...</td>\n'
    for f in lobby_data['afectos']:
        html_rows += f'  <td class="afectos-row afectos-cell">{f}</td>\n'
    html_rows += f'</tr>\n'
    
    for shift_key, shift_class in [('6am', '6am'), ('7am', '7am'), ('8am', '8am')]:
        shift_label = f"{shift_key[0]}:00 a.m."
        html_rows += f'<tr class="row-{l_class} shift-{shift_class}">\n'
        html_rows += f'  <td class="th-shift" style="border-bottom: 1px solid #475569;">{shift_label}</td>\n'
        for day in range(7):
            people_names = lobby_data[shift_key][day]
            html_rows += f'  <td>\n'
            html_rows += '    <div class="names-container">\n'
            if len(people_names) > 0:
                for p in people_names:
                    clean_name, icons = parse_name(p)
                    html_rows += f'      <div class="name-badge"><span>{clean_name}</span><span class="icons-span">{icons}</span></div>\n'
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
    people_names = off_data[day]
    html_rows += f'  <td>\n'
    html_rows += '    <div class="names-container" style="padding-top: 1.5rem;">\n'
    if len(people_names) > 0:
        html_rows += f'      <div class="headcount-badge">{len(people_names)} off</div>\n'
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

with open('C:/Users/nzakh/.gemini/antigravity/scratch/powerline-app/mockup_compacto_v3.html', 'w', encoding='utf-8') as f:
    f.write(html_start + html_rows + html_end)
