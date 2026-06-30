import os
import re

def generate_option(input_file, output_file, variables_text):
    with open(input_file, 'r', encoding='utf-8') as f:
        content = f.read()

    # Replace :root { ... }
    content = re.sub(r':root\s*\{[^}]*\}', variables_text, content)
    
    # Replace hardcoded body background
    content = re.sub(r'background:\s*#0f172a;', 'background: var(--bg-color);', content)
    content = re.sub(r'color:\s*#f8fafc;', 'color: var(--text-primary);', content)
    
    # In @media print block, fix hardcoded colors too if needed (optional since it's just a mockup)
    
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write(content)

clasico_vars = """:root {
            --bg-color: #f3f4f6;
            --surface-color: #ffffff;
            --surface-hover: #e5e7eb;
            --text-primary: #111827;
            --text-secondary: #4b5563;
            --border-color: #d1d5db;
            
            --grand-bg: rgba(217, 119, 6, 0.15);
            --grand-border: #d97706;
            --sunrise-bg: rgba(219, 39, 119, 0.15);
            --sunrise-border: #db2777;
            --nizuc-bg: rgba(37, 99, 235, 0.15);
            --nizuc-border: #2563eb;
            --off-bg: rgba(100, 116, 139, 0.15);
            --off-border: #64748b;
        }"""

glass_vars = """:root {
            --bg-color: #e0f2fe;
            --surface-color: rgba(255, 255, 255, 0.7);
            --surface-hover: rgba(255, 255, 255, 0.9);
            --text-primary: #0f172a;
            --text-secondary: #334155;
            --border-color: rgba(255, 255, 255, 0.6);
            
            --grand-bg: rgba(194, 65, 12, 0.1);
            --grand-border: #c2410c;
            --sunrise-bg: rgba(190, 24, 93, 0.1);
            --sunrise-border: #be185d;
            --nizuc-bg: rgba(29, 78, 216, 0.1);
            --nizuc-border: #1d4ed8;
            --off-bg: rgba(71, 85, 105, 0.1);
            --off-border: #475569;
        }"""

dim_vars = """:root {
            --bg-color: #cbd5e1;
            --surface-color: #e2e8f0;
            --surface-hover: #f1f5f9;
            --text-primary: #1e293b;
            --text-secondary: #475569;
            --border-color: #94a3b8;
            
            --grand-bg: rgba(180, 83, 9, 0.1);
            --grand-border: #b45309;
            --sunrise-bg: rgba(190, 24, 93, 0.1);
            --sunrise-border: #be185d;
            --nizuc-bg: rgba(29, 78, 216, 0.1);
            --nizuc-border: #1d4ed8;
            --off-bg: rgba(71, 85, 105, 0.1);
            --off-border: #475569;
        }"""

input_f = 'mockup_compacto_v3.html'
generate_option(input_f, 'v3_light_clasico.html', clasico_vars)
generate_option(input_f, 'v3_light_glass.html', glass_vars)
generate_option(input_f, 'v3_light_dim.html', dim_vars)
