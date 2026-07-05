import os

def replace_in_file(filepath, replacements):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
            
        for old, new in replacements:
            content = content.replace(old, new)
            
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Updated {filepath}")
    except Exception as e:
        print(f"Error in {filepath}: {e}")

# live_historico.js
lh_replacements = [
    (
        "if (confirm('¿Estás seguro de eliminar esta excepción?')) {\n        db.ref('horario_settings/excepciones/' + key).remove();\n    }",
        "Swal.fire({title: '¿Estás seguro de eliminar esta excepción?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((r) => { if(r.isConfirmed) { db.ref('horario_settings/excepciones/' + key).remove(); } });"
    ),
    (
        "if (confirm('¿Estás seguro de eliminar este usuario de la base de datos?')) {\n        db.ref('users/' + uid).remove();\n    }",
        "Swal.fire({title: '¿Estás seguro de eliminar este usuario de la base de datos?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((r) => { if(r.isConfirmed) { db.ref('users/' + uid).remove(); } });"
    ),
    (
        "if (confirm('¿Estás seguro de que deseas eliminar esta solicitud permanentemente?')) {\n        const loadingOverlay = document.getElementById('loadingOverlay');\n        if(loadingOverlay) loadingOverlay.style.display = 'flex';\n        db.ref('vacaciones/' + id).remove().then(() => {\n            if(loadingOverlay) loadingOverlay.style.display = 'none';\n        });\n    }",
        "Swal.fire({title: '¿Estás seguro de que deseas eliminar esta solicitud permanentemente?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((r) => { if(r.isConfirmed) { const loadingOverlay = document.getElementById('loadingOverlay'); if(loadingOverlay) loadingOverlay.style.display = 'flex'; db.ref('vacaciones/' + id).remove().then(() => { if(loadingOverlay) loadingOverlay.style.display = 'none'; }); } });"
    ),
    (
        "if (confirm(`¿Estás seguro de marcar esta solicitud como ${newStatus}?`)) {\n        const loadingOverlay = document.getElementById('loadingOverlay');\n        if(loadingOverlay) loadingOverlay.style.display = 'flex';\n        db.ref('vacaciones/' + id).update({ status: newStatus }).then(() => {\n            if(loadingOverlay) loadingOverlay.style.display = 'none';\n        });\n    }",
        "Swal.fire({title: `¿Estás seguro de marcar esta solicitud como ${newStatus}?`, icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((r) => { if(r.isConfirmed) { const loadingOverlay = document.getElementById('loadingOverlay'); if(loadingOverlay) loadingOverlay.style.display = 'flex'; db.ref('vacaciones/' + id).update({ status: newStatus }).then(() => { if(loadingOverlay) loadingOverlay.style.display = 'none'; }); } });"
    ),
    (
        "if(confirm('¿Seguro que deseas eliminar esta solicitud de estancia?')) {\n        const loadingOverlay = document.getElementById('loadingOverlay');\n        if(loadingOverlay) loadingOverlay.style.display = 'flex';\n        db.ref('estancias/' + id).remove().then(() => {\n            if(loadingOverlay) loadingOverlay.style.display = 'none';\n        });\n    }",
        "Swal.fire({title: '¿Seguro que deseas eliminar esta solicitud de estancia?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((r) => { if(r.isConfirmed) { const loadingOverlay = document.getElementById('loadingOverlay'); if(loadingOverlay) loadingOverlay.style.display = 'flex'; db.ref('estancias/' + id).remove().then(() => { if(loadingOverlay) loadingOverlay.style.display = 'none'; }); } });"
    ),
    (
        "if(confirm('¿Cambiar estado a ' + newStatus + '?')) {\n        const loadingOverlay = document.getElementById('loadingOverlay');\n        if(loadingOverlay) loadingOverlay.style.display = 'flex';\n        db.ref('estancias/' + id).update({ status: newStatus }).then(function() {\n            if(loadingOverlay) loadingOverlay.style.display = 'none';\n        });\n    }",
        "Swal.fire({title: '¿Cambiar estado a ' + newStatus + '?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#10b981', cancelButtonColor: '#6B7280'}).then((r) => { if(r.isConfirmed) { const loadingOverlay = document.getElementById('loadingOverlay'); if(loadingOverlay) loadingOverlay.style.display = 'flex'; db.ref('estancias/' + id).update({ status: newStatus }).then(function() { if(loadingOverlay) loadingOverlay.style.display = 'none'; }); } });"
    ),
    (
        "if(confirm('¿Archivar esta estancia? Ya no aparecerá en la lista activa.')) {\n        const loadingOverlay = document.getElementById('loadingOverlay');\n        if(loadingOverlay) loadingOverlay.style.display = 'flex';\n        db.ref('estancias/' + id).update({ archived: true }).then(function() {\n            if(loadingOverlay) loadingOverlay.style.display = 'none';\n        });\n    }",
        "Swal.fire({title: '¿Archivar esta estancia? Ya no aparecerá en la lista activa.', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#f59e0b', cancelButtonColor: '#6B7280'}).then((r) => { if(r.isConfirmed) { const loadingOverlay = document.getElementById('loadingOverlay'); if(loadingOverlay) loadingOverlay.style.display = 'flex'; db.ref('estancias/' + id).update({ archived: true }).then(function() { if(loadingOverlay) loadingOverlay.style.display = 'none'; }); } });"
    ),
    (
        "if(confirm('¿Desarchivar esta estancia? Volverá a aparecer en la lista activa.')) {\n        const loadingOverlay = document.getElementById('loadingOverlay');\n        if(loadingOverlay) loadingOverlay.style.display = 'flex';\n        db.ref('estancias/' + id).update({ archived: false }).then(function() {\n            if(loadingOverlay) loadingOverlay.style.display = 'none';\n        });\n    }",
        "Swal.fire({title: '¿Desarchivar esta estancia? Volverá a aparecer en la lista activa.', icon: 'question', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#10b981', cancelButtonColor: '#6B7280'}).then((r) => { if(r.isConfirmed) { const loadingOverlay = document.getElementById('loadingOverlay'); if(loadingOverlay) loadingOverlay.style.display = 'flex'; db.ref('estancias/' + id).update({ archived: false }).then(function() { if(loadingOverlay) loadingOverlay.style.display = 'none'; }); } });"
    ),
    (
        "if (confirm('¿Estás seguro de eliminar este Day Pass permanentemente?')) {\n        db.ref('users/' + uid + '/wallet/day_passes/' + pid).remove().then(() => {\n            // refresh modal automatically handled by .on('value')? No, we might need to manually call openEditWalletModal again\n            openEditWalletModal(uid);\n        });\n    }",
        "Swal.fire({title: '¿Estás seguro de eliminar este Day Pass permanentemente?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((r) => { if(r.isConfirmed) { db.ref('users/' + uid + '/wallet/day_passes/' + pid).remove().then(() => { openEditWalletModal(uid); }); } });"
    ),
    (
        "if (confirm(`¿Cambiar estado a ${newStatus.toUpperCase()}?`)) {\n        db.ref('users/' + uid + '/wallet/day_passes/' + pid).update({ status: newStatus }).then(() => {\n            openEditWalletModal(uid);\n        });\n    }",
        "Swal.fire({title: `¿Cambiar estado a ${newStatus.toUpperCase()}?`, icon: 'question', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#10b981', cancelButtonColor: '#6B7280'}).then((r) => { if(r.isConfirmed) { db.ref('users/' + uid + '/wallet/day_passes/' + pid).update({ status: newStatus }).then(() => { openEditWalletModal(uid); }); } });"
    )
]

# They might have encoding issues (like \u00bf instead of ¿), let's make a generalized string replace
import re

def regex_replace(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Replace confirm blocks
        def replacer(match):
            msg = match.group(1)
            code = match.group(2)
            
            # check if it's a negative confirm
            neg = match.group(0).startswith('if (!confirm')
            
            # indent appropriately
            if neg:
                # `if (!confirm("...")) return; code` is harder. We skip it if it's not matched
                pass
            
            return f"Swal.fire({{title: {msg}, icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}}).then((result) => {{ if (result.isConfirmed) {{ {code} }} }});"

        # Pattern for `if (confirm('...')) { ... }`
        pattern = re.compile(r"if\s*\(\s*confirm\s*\(\s*(['\"`].*?['\"`])\s*\)\s*\)\s*\{([\s\S]*?)\n\s*\}", re.MULTILINE)
        content = pattern.sub(replacer, content)
        
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Regex Updated {filepath}")
    except Exception as e:
        print(f"Error regex in {filepath}: {e}")

regex_replace('live_historico.js')
regex_replace('historico_v2.js')
regex_replace('peticiones.js')
regex_replace('peticiones_v3.js')

