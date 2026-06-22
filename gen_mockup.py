import random

html_start = '''<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Diseño de Horario - Propuesta Completa</title>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <style>
        :root {
            --bg-color: #0f172a;
            --surface-color: #1e293b;
            --surface-hover: #334155;
            --text-primary: #f8fafc;
            --text-secondary: #94a3b8;
            --border-color: #334155;
            
            --grand-color: #f59e0b;
            --nizuc-color: #3b82f6;
            --sunrise-color: #ec4899;
            
            --shift-6am: #10b981;
            --shift-7am: #8b5cf6;
            --shift-8am: #0ea5e9;
            --shift-descanso: #475569;
        }

        body { font-family: 'Outfit', sans-serif; background-color: var(--bg-color); color: var(--text-primary); margin: 0; padding: 2rem; min-height: 100vh; }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
        .title-wrapper { display: flex; flex-direction: column; gap: 0.2rem; }
        h1 { margin: 0; font-size: 2rem; font-weight: 600; background: linear-gradient(135deg, #38bdf8, #818cf8); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .subtitle { color: var(--text-secondary); font-size: 0.95rem; }
        .table-container { background: var(--surface-color); border-radius: 16px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); overflow-x: auto; border: 1px solid var(--border-color); }
        table { width: 100%; border-collapse: collapse; text-align: left; min-width: 1000px; }
        th { background: rgba(15, 23, 42, 0.6); padding: 1.2rem 1rem; font-weight: 500; color: var(--text-secondary); text-transform: uppercase; font-size: 0.85rem; letter-spacing: 1px; border-bottom: 2px solid var(--border-color); }
        th:first-child { width: 250px; position: sticky; left: 0; z-index: 10; background: rgba(15, 23, 42, 0.9); border-right: 1px solid var(--border-color); }
        td { padding: 1rem; border-bottom: 1px solid var(--border-color); border-right: 1px solid rgba(255,255,255,0.02); }
        td:first-child { position: sticky; left: 0; z-index: 5; background: var(--surface-color); border-right: 1px solid var(--border-color); }
        tr:hover td { background: rgba(255,255,255,0.05); }
        tr:hover td:first-child { background: var(--surface-hover); }

        .lobby-group-grand td:first-child { border-left: 4px solid var(--grand-color); }
        .lobby-group-nizuc td:first-child { border-left: 4px solid var(--nizuc-color); }
        .lobby-group-sunrise td:first-child { border-left: 4px solid var(--sunrise-color); }

        .vendor-info { display: flex; align-items: center; gap: 1rem; }
        .vendor-avatar { width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 0.9rem; color: white; text-shadow: 0 2px 4px rgba(0,0,0,0.3); }
        .vendor-details { display: flex; flex-direction: column; }
        .vendor-name { font-weight: 600; font-size: 1rem; }
        .vendor-role { font-size: 0.75rem; color: var(--text-secondary); }

        .shift-pill { display: inline-flex; align-items: center; justify-content: center; padding: 0.4rem 0.8rem; border-radius: 20px; font-size: 0.85rem; font-weight: 600; width: 100%; box-sizing: border-box; transition: transform 0.2s; white-space: nowrap; }
        .shift-pill:hover { transform: scale(1.05); cursor: pointer; }
        .shift-6am { background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16,185,129,0.3); }
        .shift-7am { background: rgba(139, 92, 246, 0.15); color: #a78bfa; border: 1px solid rgba(139,92,246,0.3); }
        .shift-8am { background: rgba(14, 165, 233, 0.15); color: #38bdf8; border: 1px solid rgba(14,165,233,0.3); }
        .shift-descanso { background: rgba(71, 85, 105, 0.2); color: #94a3b8; border: 1px dashed rgba(148,163,184,0.3); }

        .lobby-header { background: rgba(15, 23, 42, 0.9) !important; font-weight: 600; font-size: 0.9rem; padding: 1rem 1rem !important; color: white; text-transform: uppercase; letter-spacing: 2px; border-bottom: 1px solid var(--border-color); }
        .lobby-header .indicator { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 8px; }
        .ind-grand { background: var(--grand-color); box-shadow: 0 0 10px var(--grand-color); }
        .ind-nizuc { background: var(--nizuc-color); box-shadow: 0 0 10px var(--nizuc-color); }
        .ind-sunrise { background: var(--sunrise-color); box-shadow: 0 0 10px var(--sunrise-color); }
        .today-col { background: rgba(255, 255, 255, 0.03); position: relative; }
        .today-col::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px; background: #38bdf8; }
    </style>
</head>
<body>
    <div class="header">
        <div class="title-wrapper">
            <h1>Horario Operativo Semanal</h1>
            <div class="subtitle">Semana del 08 al 14 de Junio, 2026 | Vista de Plantilla Completa</div>
        </div>
    </div>
    <div class="table-container">
        <table>
            <thead>
                <tr>
                    <th>Colaborador</th>
                    <th>Lunes 08</th>
                    <th class="today-col">Martes 09</th>
                    <th>Miércoles 10</th>
                    <th>Jueves 11</th>
                    <th>Viernes 12</th>
                    <th>Sábado 13</th>
                    <th>Domingo 14</th>
                </tr>
            </thead>
            <tbody>
'''

lobbies = {
    'GRAND': [('MIKE', 'MI'), ('ALEJANDRO', 'AL'), ('VICTORIA', 'VI'), ('CARLOS', 'CA'), ('MARIA', 'MA'), ('FERNANDO', 'FE'), ('DIANA', 'DI'), ('ROBERTO', 'RO')],
    'NIZUC': [('NANCY', 'NA'), ('LAURA', 'LA'), ('PABLO', 'PA'), ('LUIS', 'LU'), ('ANA', 'AN'), ('JUAN', 'JU'), ('CARMEN', 'CR'), ('PEDRO', 'PE')],
    'SUNRISE': [('JOSEFINA', 'JO'), ('MIGUEL', 'MG'), ('ROSA', 'RS'), ('JAVIER', 'JA'), ('LUCIA', 'LC'), ('JORGE', 'JR'), ('SARA', 'SA'), ('DIEGO', 'DG')]
}

colors = {
    'GRAND': 'linear-gradient(135deg, #f59e0b, #d97706)',
    'NIZUC': 'linear-gradient(135deg, #3b82f6, #2563eb)',
    'SUNRISE': 'linear-gradient(135deg, #ec4899, #db2777)'
}

shifts = [
    ('<div class="shift-pill shift-6am">6:00 AM</div>', '6am'),
    ('<div class="shift-pill shift-7am">7:00 AM</div>', '7am'),
    ('<div class="shift-pill shift-8am">8:00 AM</div>', '8am'),
]
descanso = '<div class="shift-pill shift-descanso">Descanso</div>'

html_rows = ""

for lobby, vendors in lobbies.items():
    html_rows += f'<tr><td colspan="8" class="lobby-header"><span class="indicator ind-{lobby.lower()}"></span> THE {lobby}</td></tr>\n'
    for v_name, v_init in vendors:
        num_descansos = random.choice([1, 1, 1, 2, 2]) # Mix of 1 or 2 days off
        days_off = random.sample(range(7), num_descansos)
        
        row_cells = []
        for i in range(7):
            if i in days_off:
                row_cells.append(descanso)
            else:
                row_cells.append(random.choice(shifts)[0])
        
        html_rows += f'<tr class="lobby-group-{lobby.lower()}">\n'
        html_rows += f'    <td>\n'
        html_rows += f'        <div class="vendor-info">\n'
        html_rows += f'            <div class="vendor-avatar" style="background: {colors[lobby]};">{v_init}</div>\n'
        html_rows += f'            <div class="vendor-details">\n'
        html_rows += f'                <span class="vendor-name">{v_name}</span>\n'
        html_rows += f'                <span class="vendor-role">Vendedor</span>\n'
        html_rows += f'            </div>\n'
        html_rows += f'        </div>\n'
        html_rows += f'    </td>\n'
        for i, cell in enumerate(row_cells):
            td_class = ' class="today-col"' if i == 1 else ''
            html_rows += f'    <td{td_class}>{cell}</td>\n'
        html_rows += f'</tr>\n'

html_end = '''
            </tbody>
        </table>
    </div>
</body>
</html>
'''

with open('C:/Users/nzakh/.gemini/antigravity/scratch/powerline-app/mockup_horario_completo.html', 'w', encoding='utf-8') as f:
    f.write(html_start + html_rows + html_end)
