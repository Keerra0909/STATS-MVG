import re

with open('style-crm.css', 'r', encoding='utf-8') as f:
    content = f.read()

# Original Classic Dark Mode Block
classic_dark_mode = """[data-theme="dark"] {
    /* MODO OSCURO CLASICO */
    --bg-main: #0A0A0A;
    --bg-card: #121212;
    --bg-elevated: #1E1E1E;
    --text-main: #EFEFEF;
    --text-muted: #9CA3AF;
    --border-color: #2D2D2D;
    --primary: #3B82F6;
    --primary-hover: #60A5FA;
    --secondary: #252525;
    --secondary-text: #E0E0E0;
    --highlight: #92400E;
    --accent: #10B981;
    --header-bg: #000000;
    --header-text: #F9FAFB;
    --modal-bg: #1A1A1A;
    --modal-input: #121212;
    --modal-input-border: #2D2D2D;
    --input-text: #F9FAFB;
    --btn-cancel-bg: #374151;
    color-scheme: dark;
}"""

# Replace the data-theme="dark" block
content = re.sub(r'\[data-theme="dark"\]\s*\{[^}]+\}', classic_dark_mode, content, count=1)

# Remove the cyan grid background
content = re.sub(r'\[data-theme="dark"\] body\s*\{[^}]+\}', '', content)

# Remove the glass-panel premium override
content = re.sub(r'\[data-theme="dark"\] \.glass-panel\s*\{[^}]+\}', '', content)

# Remove the backdrop filters for modal-content and header
content = re.sub(r'\[data-theme="dark"\] \.modal-content,\s*\[data-theme="dark"\] \.crm-header,\s*\[data-theme="dark"\] \.swal2-popup\s*\{[^}]+\}', '', content)

# Remove the header bg override
content = re.sub(r'\[data-theme="dark"\] \.crm-header\s*\{[^}]+\}', '', content)

# Remove btn-primary overrides
content = re.sub(r'\[data-theme="dark"\] \.btn-primary\s*\{[^}]+\}', '', content)
content = re.sub(r'\[data-theme="dark"\] \.btn-primary:hover\s*\{[^}]+\}', '', content)
content = re.sub(r'\[data-theme="dark"\] \.swal2-confirm\s*\{[^}]+\}', '', content)

# We also need to fix the login inputs if they were forced to be transparent/blue
content = content.replace('background: rgba(15, 22, 38, 0.8) !important;', 'background: var(--modal-input) !important;')
content = content.replace('border: 1px solid rgba(255, 255, 255, 0.05) !important;', 'border: 1px solid var(--modal-input-border) !important;')

with open('style-crm.css', 'w', encoding='utf-8') as f:
    f.write(content)

print("SUCCESS: Palette reverted to classic dark mode.")
