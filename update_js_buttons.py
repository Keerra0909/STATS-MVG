import os
import re

js_files = [f for f in os.listdir('.') if f.endswith('.js')]

def process_style(style_str):
    rules = {}
    for rule in style_str.split(';'):
        if ':' in rule:
            k, v = rule.split(':', 1)
            rules[k.strip().lower()] = v.strip()
    
    bg = rules.get('background', '')
    bg_color_prop = rules.get('background-color', '')
    
    bg_to_use = bg or bg_color_prop
    
    if bg_to_use and not bg_to_use.startswith('transparent') and not bg_to_use.startswith('linear-gradient') and bg_to_use != 'none':
        if 'var(--secondary)' in bg_to_use or '#374151' in bg_to_use:
            color = '#9ca3af'
        elif 'var(--primary)' in bg_to_use:
            color = 'var(--primary)'
        elif '#8b5cf6' in bg_to_use:
            color = '#8b5cf6'
        elif '#3b82f6' in bg_to_use:
            color = '#3b82f6'
        elif '#ec4899' in bg_to_use:
            color = '#ec4899'
        elif '#6366f1' in bg_to_use:
            color = '#6366f1'
        elif '#10b981' in bg_to_use:
            color = '#10b981'
        elif '#ef4444' in bg_to_use or '#fb5d74' in bg_to_use:
            color = '#ef4444'
        elif '#eab308' in bg_to_use or '#f59e0b' in bg_to_use:
            color = '#eab308'
        elif '#06b6d4' in bg_to_use or '#38bdf8' in bg_to_use:
            color = '#06b6d4'
        else:
            match = re.search(r'(#[0-9a-fA-F]{3,6}|var\(--[a-zA-Z0-9-]+\)|rgba?\([^)]+\))', bg_to_use)
            if match:
                color = match.group(1)
            else:
                color = 'var(--primary)'
                
        rules['background'] = 'transparent'
        rules['border'] = f'1px solid {color}'
        rules['color'] = color
        
        # Also remove box-shadow if we are making it transparent, as it looks weird
        if 'box-shadow' in rules:
            del rules['box-shadow']

        if 'background-color' in rules:
            del rules['background-color']
            
        new_style = '; '.join([f"{k}: {v}" for k, v in rules.items()])
        return new_style
    
    return style_str

def replace_buttons(content):
    def replacer(match):
        prefix = match.group(1)
        style_str = match.group(2)
        suffix = match.group(3)
        
        new_style = process_style(style_str)
        return f'{prefix}style="{new_style}"{suffix}'
        
    return re.sub(r'(<button[^>]*?)style="([^"]*)"([^>]*>)', replacer, content, flags=re.IGNORECASE)

for f in js_files:
    with open(f, 'r', encoding='utf-8') as file:
        content = file.read()
    
    new_content = replace_buttons(content)
    
    # Let's also fix the manual style.background assignments for btnGuardarBorrador
    new_content = new_content.replace(
        "btn.style.background = '#059669'", 
        "btn.style.background = 'transparent'; btn.style.borderColor = '#059669'; btn.style.color = '#059669'"
    )
    new_content = new_content.replace(
        "btn.style.background = '#10b981'", 
        "btn.style.background = 'transparent'; btn.style.borderColor = '#10b981'; btn.style.color = '#10b981'"
    )

    if new_content != content:
        with open(f, 'w', encoding='utf-8') as file:
            file.write(new_content)
        print(f"Updated styles in JS file: {f}")
