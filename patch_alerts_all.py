import os

polyfill = """<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
<script>
window.alert = function(msg) {
    if (typeof Swal !== 'undefined') {
        Swal.fire({
            text: msg,
            icon: (msg && msg.toLowerCase().includes('error')) ? 'error' : ((msg && (msg.toLowerCase().includes('éxito') || msg.toLowerCase().includes('correctamente') || msg.toLowerCase().includes('listo'))) ? 'success' : 'info'),
            confirmButtonText: 'OK',
            background: 'var(--bg-elevated, #141418)',
            color: 'var(--text-main, #f8fafc)',
            confirmButtonColor: '#3b82f6'
        });
    } else {
        console.warn('SweetAlert not loaded, fallback to native alert');
    }
};
</script>
"""

files_to_patch = ['historico.html', 'vendedores.html', 'vendors_main.html']

for filename in files_to_patch:
    if not os.path.exists(filename):
        continue
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()
    
    if 'window.alert = function(msg)' in content:
        print(f"{filename} already patched.")
        continue

    # Insert it right before </head>
    if '</head>' in content:
        content = content.replace('</head>', polyfill + '</head>')
        with open(filename, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Patched {filename}")
    else:
        print(f"Could not find </head> in {filename}")
