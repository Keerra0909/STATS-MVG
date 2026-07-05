import os
import re

new_polyfill = """<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
<style>
.swal2-container { z-index: 99999 !important; }
</style>
<script>
window.alert = function(msg) {
    if (typeof Swal !== 'undefined') {
        const textMsg = String(msg || '');
        const lowerMsg = textMsg.toLowerCase();
        let iconType = 'info';
        if (lowerMsg.includes('error')) iconType = 'error';
        else if (lowerMsg.includes('éxito') || lowerMsg.includes('correctamente') || lowerMsg.includes('listo')) iconType = 'success';
        
        Swal.fire({
            text: textMsg,
            icon: iconType,
            confirmButtonText: 'OK',
            background: 'var(--bg-elevated, #141418)',
            color: 'var(--text-main, #f8fafc)',
            confirmButtonColor: '#3b82f6'
        });
    } else {
        console.warn('SweetAlert not loaded, fallback to native alert');
    }
};
</script>"""

files_to_patch = ['index.html', 'historico.html', 'vendedores.html', 'vendors_main.html']

for filename in files_to_patch:
    if not os.path.exists(filename):
        continue
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Replace the old polyfill block
    pattern = re.compile(r'<script src="https://cdn\.jsdelivr\.net/npm/sweetalert2@11"></script>\s*<script>\s*window\.alert = function\(msg\) \{[\s\S]*?</script>', re.MULTILINE)
    
    if pattern.search(content):
        content = pattern.sub(new_polyfill, content)
        with open(filename, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Patched {filename}")
    else:
        print(f"Could not find polyfill in {filename}")
