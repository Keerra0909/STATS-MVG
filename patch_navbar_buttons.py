import re

with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Replace Theme Toggle
html = html.replace(
    '<button id="themeToggleBtn" class="btn btn-secondary" title="Modo Oscuro/Claro" style="font-size: 1rem; padding: 0.2rem 0.5rem; border-radius: 50%;">&#x2600;&#xFE0F;</button>',
    '<button id="themeToggleBtn" class="btn btn-outline-yellow" title="Modo Oscuro/Claro" style="font-size: 1rem; padding: 0.3rem; border-radius: 50%; width: 35px; height: 35px; display:flex; align-items:center; justify-content:center;">&#x1F319;</button>'
)

# Replace Settings
html = html.replace(
    '<button id="btnSettings" class="btn btn-secondary" title="Configuraci&#xF3;n" style="font-size: 1rem; padding: 0.2rem 0.5rem; border-radius: 50%;">&#x2699;&#xFE0F;</button>',
    '<button id="btnSettings" class="btn btn-outline-purple" title="Configuraci&#xF3;n" style="font-size: 1rem; padding: 0.3rem; border-radius: 50%; width: 35px; height: 35px; display:flex; align-items:center; justify-content:center;">&#x2699;&#xFE0F;</button>'
)

# Replace Salir
html = html.replace(
    '<button id="btnLogout" class="btn btn-secondary" style="border-color: #ef4444; color: #ef4444; border-radius: 6px; font-size: 0.8rem; padding: 0.3rem 0.6rem;">&#x1F6AA; Salir</button>',
    '<button id="btnLogout" class="btn btn-outline-red" style="border-radius: 6px; font-size: 0.8rem; padding: 0.4rem 0.8rem; font-weight: bold;">&#x1F6AA; Salir</button>'
)

# Replace Paneles
html = html.replace(
    '<button id="btnAdminPanel" class="btn btn-secondary" style="border-radius: 6px; font-size: 0.8rem; padding: 0.3rem 0.6rem;">&#x1F4C2; Paneles</button>',
    '<button id="btnAdminPanel" class="btn btn-outline-yellow" style="border-radius: 6px; font-size: 0.8rem; padding: 0.4rem 0.8rem; font-weight: bold;">&#x1F4C2; Paneles</button>'
)

# Replace Supervisor Bell
# The bell spans multiple lines in the HTML. I'll use regex.
bell_regex = r'<button id="btnSupervisorBell" class="btn btn-secondary".*?&#x1F514;.*?</span>\s*</button>'
new_bell = """<button id="btnSupervisorBell" class="btn btn-outline-orange" title="Peticiones de Edici&#xF3;n" style="position: relative; border-radius: 50%; font-size: 1rem; width: 35px; height: 35px; display: flex; align-items: center; justify-content: center; padding: 0; display: none;">
                &#x1F514;
                <span id="supervisorBellBadge" style="position: absolute; top: -5px; right: -5px; background: #ef4444; color: white; border-radius: 50%; font-size: 0.8rem; width: 16px; height: 16px; display: flex; align-items: center; justify-content: center; font-weight: bold; display: none;">0</span>
            </button>"""
html = re.sub(bell_regex, new_bell, html, flags=re.DOTALL)


with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)
