import os
import re

html_files = [f for f in os.listdir('.') if f.endswith('.html')]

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
        
        # Determine the color to use for border and text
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
            # Fallback, just try to extract the first color-like string
            match = re.search(r'(#[0-9a-fA-F]{3,6}|var\(--[a-zA-Z0-9-]+\)|rgba?\([^)]+\))', bg_to_use)
            if match:
                color = match.group(1)
            else:
                color = 'var(--primary)'
                
        rules['background'] = 'transparent'
        rules['border'] = f'1px solid {color}'
        rules['color'] = color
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

for f in html_files:
    with open(f, 'r', encoding='utf-8') as file:
        content = file.read()
    
    new_content = replace_buttons(content)
    
    if new_content != content:
        with open(f, 'w', encoding='utf-8') as file:
            file.write(new_content)
        print(f"Updated styles in {f}")

# Now update style-crm.css for the CSS classes
with open('style-crm.css', 'r', encoding='utf-8') as f:
    css_content = f.read()

# Replace .btn-primary { background: var(--primary); color: white; }
css_content = re.sub(
    r'\.btn-primary\s*\{\s*background:\s*var\(--primary\);\s*color:\s*white;\s*\}',
    r'.btn-primary { background: transparent; color: var(--primary); border: 1px solid var(--primary); }',
    css_content
)

# Replace .btn-danger { background: #ef4444; color: white; }
css_content = re.sub(
    r'\.btn-danger\s*\{\s*background:\s*#ef4444;\s*color:\s*white;\s*\}',
    r'.btn-danger { background: transparent; color: #ef4444; border: 1px solid #ef4444; }',
    css_content
)

# Replace .btn-secondary { background: var(--btn-secondary-bg); color: white; border: 1px solid var(--border-color); }
css_content = re.sub(
    r'\.btn-secondary\s*\{\s*background:\s*var\(--btn-secondary-bg\);\s*color:\s*white;\s*border:\s*1px solid var\(--border-color\);\s*\}',
    r'.btn-secondary { background: transparent; color: #9ca3af; border: 1px solid #9ca3af; }',
    css_content
)

# Also check for .filter-btn active state overrides
# #viewFilters .filter-btn { background: var(--secondary) !important; color: var(--text-main) !important; }
css_content = re.sub(
    r'#viewFilters\s*\.filter-btn\s*\{\s*color:\s*var\(--text-main\)\s*!important;\s*background:\s*var\(--secondary\)\s*!important;\s*\}',
    r'#viewFilters .filter-btn { color: #9ca3af !important; background: transparent !important; border: 1px solid #9ca3af; }',
    css_content, flags=re.DOTALL
)

# .filter-btn { color: white !important; } => we need to remove this so it inherits the inline color, or make it not important
css_content = re.sub(
    r'\.filter-btn\s*\{\s*color:\s*white\s*!important;\s*\}',
    r'/* .filter-btn color removed so inline color works */',
    css_content, flags=re.DOTALL
)

with open('style-crm.css', 'w', encoding='utf-8') as f:
    f.write(css_content)

print("Updated style-crm.css")
