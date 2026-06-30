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
    
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write(content)

dark_blue_vars = """:root {
            --bg-color: #1e293b; 
            --surface-color: #334155;
            --surface-hover: #475569;
            --text-primary: #f8fafc;
            --text-secondary: #cbd5e1;
            --border-color: #64748b;
            
            --grand-bg: rgba(245, 158, 11, 0.15);
            --grand-border: #fbbf24;
            --sunrise-bg: rgba(236, 72, 153, 0.15);
            --sunrise-border: #f472b6;
            --nizuc-bg: rgba(59, 130, 246, 0.15);
            --nizuc-border: #60a5fa;
            --off-bg: rgba(148, 163, 184, 0.15);
            --off-border: #94a3b8;
        }"""

dark_gray_vars = """:root {
            --bg-color: #27272a;
            --surface-color: #3f3f46;
            --surface-hover: #52525b;
            --text-primary: #fafafa;
            --text-secondary: #d4d4d8;
            --border-color: #71717a;
            
            --grand-bg: rgba(245, 158, 11, 0.15);
            --grand-border: #fbbf24;
            --sunrise-bg: rgba(236, 72, 153, 0.15);
            --sunrise-border: #f472b6;
            --nizuc-bg: rgba(59, 130, 246, 0.15);
            --nizuc-border: #60a5fa;
            --off-bg: rgba(148, 163, 184, 0.15);
            --off-border: #a1a1aa;
        }"""

dark_soft_vars = """:root {
            --bg-color: #262626;
            --surface-color: #404040;
            --surface-hover: #525252;
            --text-primary: #f5f5f5;
            --text-secondary: #d4d4d4;
            --border-color: #737373;
            
            --grand-bg: rgba(245, 158, 11, 0.15);
            --grand-border: #fbbf24;
            --sunrise-bg: rgba(236, 72, 153, 0.15);
            --sunrise-border: #f472b6;
            --nizuc-bg: rgba(59, 130, 246, 0.15);
            --nizuc-border: #60a5fa;
            --off-bg: rgba(148, 163, 184, 0.15);
            --off-border: #a3a3a3;
        }"""

input_f = 'mockup_compacto_v3.html'
generate_option(input_f, 'v3_dark_blue.html', dark_blue_vars)
generate_option(input_f, 'v3_dark_gray.html', dark_gray_vars)
generate_option(input_f, 'v3_dark_soft.html', dark_soft_vars)
