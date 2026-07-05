import os

polyfill = """<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
    <script>
    window.alert = function(msg) {
        Swal.fire({
            text: msg,
            icon: (msg && msg.toLowerCase().includes('error')) ? 'error' : ((msg && (msg.toLowerCase().includes('éxito') || msg.toLowerCase().includes('correctamente') || msg.toLowerCase().includes('listo'))) ? 'success' : 'info'),
            confirmButtonText: 'OK',
            background: 'var(--bg-elevated, #141418)',
            color: 'var(--text-main, #f8fafc)',
            confirmButtonColor: '#3b82f6'
        });
    };
    </script>"""

files_to_patch = ['index.html', 'historico.html', 'vendedores.html', 'vendors_main.html']

for filename in files_to_patch:
    if not os.path.exists(filename):
        continue
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()
    
    if 'window.alert = function(msg)' in content:
        print(f"{filename} already patched.")
        continue

    # Find the sweetalert script and replace it with the sweetalert script + polyfill
    if '<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>' in content:
        content = content.replace(
            '<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>',
            polyfill
        )
        with open(filename, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Patched {filename}")
    else:
        print(f"Could not find SweetAlert tag in {filename}")
