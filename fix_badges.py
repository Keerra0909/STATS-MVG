import glob
import re
import time

for file in ['historico_v2.js', 'old_historico_v2.js']:
    try:
        with open(file, 'r', encoding='utf-8') as f:
            content = f.read()
        
        orig = content
        
        content = content.replace(
            "roleBadge = '<span style=\"background: #f59e0b; color: var(--text-main); padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; white-space: nowrap;\">Gerente</span>';",
            "roleBadge = '<span style=\"background: transparent; border: 1px solid #f59e0b; color: #f59e0b; padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; white-space: nowrap;\">Gerente</span>';"
        )
        content = content.replace(
            "roleBadge = '<span style=\"background: #f8fafc; color: var(--text-main); padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; white-space: nowrap;\">Supervisor</span>';",
            "roleBadge = '<span style=\"background: transparent; border: 1px solid var(--text-main); color: var(--text-main); padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; white-space: nowrap;\">Supervisor</span>';"
        )
        content = content.replace(
            "roleBadge = '<span style=\"background: #a855f7; color: var(--text-main); padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; white-space: nowrap;\">Administrador</span>';",
            "roleBadge = '<span style=\"background: transparent; border: 1px solid #a855f7; color: #a855f7; padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; white-space: nowrap;\">Administrador</span>';"
        )
        content = content.replace(
            "roleBadge = '<span style=\"background: #8b5cf6; color: var(--text-main); padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; white-space: nowrap;\">Mod. Ediciones</span>';",
            "roleBadge = '<span style=\"background: transparent; border: 1px solid #8b5cf6; color: #8b5cf6; padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; white-space: nowrap;\">Mod. Ediciones</span>';"
        )
        content = content.replace(
            "roleBadge = '<span style=\"background: #f8fafc; color: var(--text-main); padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; white-space: nowrap;\">Nuevo Ingreso</span>';",
            "roleBadge = '<span style=\"background: transparent; border: 1px solid var(--text-main); color: var(--text-main); padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; white-space: nowrap;\">Nuevo Ingreso</span>';"
        )
        content = content.replace(
            "roleBadge = '<span style=\"background: #10b981; color: var(--text-main); padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; white-space: nowrap;\">Vendedor</span>';",
            "roleBadge = '<span style=\"background: transparent; border: 1px solid #10b981; color: #10b981; padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; white-space: nowrap;\">Vendedor</span>';"
        )
        
        # Note: in old_historico_v2.js Nuevo Ingreso was cyan: #06b6d4. Let's do a regex to handle whatever it was.
        content = re.sub(
            r'roleBadge = \'<span style="background: ([#a-f0-9A-F]+); color: var\(--text-main\); padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; white-space: nowrap;">([^<]+)</span>\';',
            r'roleBadge = \'<span style="background: transparent; border: 1px solid \1; color: \1; padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; white-space: nowrap;">\2</span>\';',
            content
        )
        
        if orig != content:
            with open(file, 'w', encoding='utf-8') as f:
                f.write(content)
            print('Updated role badges in', file)
    except Exception as e:
        print(e)

for file in glob.glob('*.html'):
    try:
        with open(file, 'r', encoding='utf-8') as f:
            content = f.read()
        orig = content
        content = re.sub(r'(\.js\?v=)\d+', rf'\g<1>{int(time.time())}', content)
        content = re.sub(r'(\.css\?v=)\d+', rf'\g<1>{int(time.time())}', content)
        if orig != content:
            with open(file, 'w', encoding='utf-8') as f:
                f.write(content)
            print('Updated cache versions in', file)
    except:
        pass
