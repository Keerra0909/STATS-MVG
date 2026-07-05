import re

with open('style-crm.css', 'r', encoding='utf-8') as f:
    content = f.read()

dark_mode_replacement = """[data-theme="dark"] {
    /* MODO OSCURO PREMIUM (High Contrast) */
    --bg-main: #070a12;
    --bg-card: #0c1120;
    --bg-elevated: #0f1626;
    --text-main: #e8eef9;
    --text-muted: #aab6cf;
    --border-color: #1b2740;
    --primary: #22d3ee;
    --primary-hover: #3b82f6;
    --secondary: #141d31;
    --secondary-text: #6b7a99;
    --highlight: #fbbf24;
    --accent: #34d399;
    --header-bg: rgba(12, 17, 32, 0.85);
    --header-text: #ffffff;
    --modal-bg: rgba(12, 17, 32, 0.85);
    --modal-input: #0f1626;
    --modal-input-border: #1b2740;
    --input-text: #e8eef9;
    --btn-cancel-bg: #46536e;
    --btn-secondary-bg: #141d31;
    --nav-sublink-color: var(--text-muted);
    --nav-sublink-hover: var(--primary);
    --nav-sublink-active: var(--primary);
    --stat-label-color: #aab6cf;
    --table-row-border: #1b2740;
    color-scheme: dark;
}"""

# Replace the data-theme="dark" block using regex
content = re.sub(r'\[data-theme="dark"\]\s*\{[^}]+\}', dark_mode_replacement, content, count=1)

premium_styles = """
/* ====================================================
   PREMIUM GLOBAL ADDITIONS
==================================================== */
body, input, button, select, textarea {
    font-family: 'Inter', sans-serif !important;
}
h1, h2, h3, h4, h5, h6, .brand-logo, th {
    font-family: 'Sora', sans-serif !important;
}
.emp-id, .stat-number, input[type="number"], .badge-emp, #currentDateDisplay {
    font-family: 'JetBrains Mono', monospace !important;
}

[data-theme="dark"] body {
    background-color: var(--bg-main) !important;
    background-image: linear-gradient(rgba(34, 211, 238, 0.04) 1px, transparent 1px),
                      linear-gradient(90deg, rgba(34, 211, 238, 0.04) 1px, transparent 1px);
    background-size: 44px 44px;
}

[data-theme="dark"] .modal-content,
[data-theme="dark"] .crm-header,
[data-theme="dark"] .swal2-popup {
    backdrop-filter: blur(12px) !important;
    -webkit-backdrop-filter: blur(12px) !important;
    background: var(--bg-elevated) !important;
    border: 1px solid var(--border-color) !important;
}

[data-theme="dark"] .crm-header {
    background: var(--header-bg) !important;
}

[data-theme="dark"] .btn-primary {
    box-shadow: 0 0 10px rgba(34, 211, 238, 0.2) !important;
    border: 1px solid rgba(34, 211, 238, 0.3) !important;
}

[data-theme="dark"] .btn-primary:hover {
    box-shadow: 0 0 18px rgba(34, 211, 238, 0.4) !important;
    border-color: rgba(34, 211, 238, 0.6) !important;
}

[data-theme="dark"] .swal2-confirm {
    box-shadow: 0 0 10px rgba(34, 211, 238, 0.2) !important;
    border: 1px solid rgba(34, 211, 238, 0.3) !important;
}

[data-theme="dark"] .glass-panel {
    background: rgba(12, 17, 32, 0.6) !important;
    backdrop-filter: blur(8px) !important;
    border: 1px solid var(--border-color) !important;
}
"""

if "PREMIUM GLOBAL ADDITIONS" not in content:
    content += premium_styles

with open('style-crm.css', 'w', encoding='utf-8') as f:
    f.write(content)

print("CSS patched successfully.")
