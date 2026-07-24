import re

def patch4():
    with open('generator.js', 'r', encoding='utf-8') as f:
        code = f.read()

    old_func_pattern = r'window\.autoFillRoles = async function\(\) \{.*?\};'
    
    new_func = """window.autoFillRoles = async function() {
    if (typeof generatedSchedule === "undefined" || !generatedSchedule || Object.keys(generatedSchedule).length === 0) {
        if (typeof Swal !== 'undefined') {
            return Swal.fire({
                title: 'Atenci\u00f3n',
                text: 'Primero debes generar o cargar un horario.',
                icon: 'info',
                background: 'var(--modal-bg)',
                color: 'var(--text-main)',
                confirmButtonColor: '#3b82f6'
            });
        } else {
            return alert('Primero debes generar o cargar un horario.');
        }
    }
    
    if (typeof Swal !== 'undefined') {
        Swal.fire({
            title: '\u00bfDeseas continuar?',
            text: 'Esto borrar\u00e1 todos los encargados, earlys y cierres actuales y los volver\u00e1 a repartir equitativamente basados en los descansos y lobbys que tienes configurados.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'S\u00ed, rellenar',
            cancelButtonText: 'Cancelar',
            background: 'var(--modal-bg)',
            color: 'var(--text-main)',
            confirmButtonColor: '#3b82f6',
            cancelButtonColor: '#6B7280'
        }).then((result) => {
            if (result.isConfirmed) {
                executeAutoFill();
            }
        });
    } else {
        if (!confirm('Esto borrar\u00e1 todos los encargados, earlys y cierres actuales y los volver\u00e1 a repartir equitativamente basados en los descansos y lobbys que tienes configurados.\\n\\n\u00bfDeseas continuar?')) return;
        executeAutoFill();
    }
    
    function executeAutoFill() {
        const _ov2 = document.getElementById('loadingOverlay');
        if (_ov2) _ov2.style.display = 'flex';
        
        setTimeout(async () => {
            await window.generateHorarioSemanal(true);
        }, 100);
    }
};"""

    # Because re.DOTALL is needed for .*? to match newlines
    new_code = re.sub(old_func_pattern, new_func, code, count=1, flags=re.DOTALL)
    
    with open('generator.js', 'w', encoding='utf-8') as f:
        f.write(new_code)
    print("Patched window.autoFillRoles to use Swal (Nativo)")

patch4()
