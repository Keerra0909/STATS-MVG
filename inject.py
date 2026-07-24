import sys

def append_injector():
    with open('generator.js', 'r', encoding='utf-8') as f:
        code = f.read()

    injector_code = """
// Inject Auto-Rellenar if it doesn't exist
setTimeout(() => {
    if (!document.getElementById('btnAutoFill')) {
        const btnGen = document.getElementById('btnGenerarHorario');
        if (btnGen) {
            const btnAutoFill = document.createElement('button');
            btnAutoFill.id = 'btnAutoFill';
            btnAutoFill.innerHTML = '&#x26A1; Auto-Rellenar';
            btnAutoFill.className = btnGen.className;
            btnAutoFill.style.cssText = 'background: transparent; border: 1px solid #3b82f6; color: #3b82f6; font-weight: bold; display: none; padding: 0.5rem 1rem; border-radius: 6px; margin-left: 0.5rem;';
            btnAutoFill.onclick = window.autoFillRoles;
            btnGen.parentNode.insertBefore(btnAutoFill, btnGen.nextSibling);
        }
    }
}, 500);
"""
    if '// Inject Auto-Rellenar' not in code:
        with open('generator.js', 'a', encoding='utf-8') as f:
            f.write(injector_code)
        print("Injected script")

append_injector()
