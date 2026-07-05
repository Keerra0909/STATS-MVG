with open('app.ts', 'r', encoding='utf-8') as f:
    ts = f.read()

ts = ts.replace('background: #1e293b !important;', 'background: #0A0A0A !important;')

with open('app.ts', 'w', encoding='utf-8') as f:
    f.write(ts)
