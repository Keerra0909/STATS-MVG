import re
import os

def fix_light_mode(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            html = f.read()
            
        # Fix bottom letters and borders
        html = html.replace('style="color: #f8fafc;', 'style="color: var(--text-main);')
        html = html.replace('border: 1px solid rgba(255,255,255,0.05);', 'border: 1px solid var(--border-color);')
        html = html.replace('color: #EFEFEF;', 'color: var(--text-main);')
        html = html.replace('color: #9CA3AF;', 'color: var(--text-muted);')
        html = html.replace('background: #0A0A0A;', 'background: var(--bg-main);')
        html = html.replace('background:#141418;', 'background: var(--bg-elevated);')
        html = html.replace('border:1px solid #1a1a24;', 'border: 1px solid var(--border-color);')
        html = html.replace('background:#1f2937;', 'background: var(--bg-elevated);')
        html = html.replace('background:#0D0D12;', 'background: var(--bg-elevated);')
        html = html.replace('background:#111827;', 'background: var(--bg-elevated);')
        
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(html)
        print(f"Fixed {filepath}")
    except Exception as e:
        pass

for file in ['historico.html', 'vendedores.html', 'live_historico.html', 'vendors_main.html']:
    if os.path.exists(file):
        fix_light_mode(file)

