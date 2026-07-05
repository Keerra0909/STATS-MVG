with open('style-crm.css', 'r', encoding='utf-8') as f:
    css = f.read()

# Add display: none to .static-bg-glow
css = css.replace('.static-bg-glow {', '.static-bg-glow {\n    display: none !important;')

with open('style-crm.css', 'w', encoding='utf-8') as f:
    f.write(css)

print("Removed static-bg-glow.")
