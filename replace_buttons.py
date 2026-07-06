import os
import re

files = [f for f in os.listdir('.') if f.endswith('.html')]

def replace_button(content):
    content = re.sub(
        r'<button[^>]*id="btnDescargarHorario"[^>]*>.*?</button>',
        r'<button id="btnDescargarHorario" onclick="exportarHorarioImagen()" class="btn" style="background: transparent; border: 1px solid #06b6d4; color: #06b6d4; font-weight: bold; display: none; padding: 0.5rem 1rem; border-radius: 6px;">&#x1F4F8; Exportar a WhatsApp</button>',
        content,
        flags=re.IGNORECASE | re.DOTALL
    )

    content = re.sub(
        r'<button[^>]*id="btnGenerarHorario"[^>]*>.*?</button>',
        r'<button id="btnGenerarHorario" class="btn" style="background: transparent; border: 1px solid #eab308; color: #eab308; font-weight: bold; display: none; padding: 0.5rem 1rem; border-radius: 6px;">&#x26A1; Generar Horario</button>',
        content,
        flags=re.IGNORECASE | re.DOTALL
    )

    content = re.sub(
        r'<button[^>]*id="btnPublicarHorario"[^>]*>.*?</button>',
        r'<button id="btnPublicarHorario" onclick="saveAndPublishHorario()" class="btn" style="background: transparent; border: 1px solid #3b82f6; color: #3b82f6; font-weight: bold; display: none; padding: 0.5rem 1rem; border-radius: 6px;">&#x1F4E2; Publicar Horario</button>',
        content,
        flags=re.IGNORECASE | re.DOTALL
    )

    content = re.sub(
        r'<button[^>]*onclick="submitReq\(\)"[^>]*>.*?<span>Enviar Petic.*?</span>.*?</button>',
        r'<button class="btn" onclick="submitReq()" style="background: transparent; border: 1px solid #10b981; color: #10b981; font-weight: bold; width: 100%; justify-content: center; padding: 0.875rem; border-radius: 6px;">\n                                    <span>Enviar Petición</span> <i class="fa-solid fa-arrow-right" style="margin-left: 0.5rem;"></i>\n                                </button>',
        content,
        flags=re.IGNORECASE | re.DOTALL
    )

    return content

for f in files:
    with open(f, 'r', encoding='utf-8') as file:
        content = file.read()
    
    new_content = replace_button(content)
    
    if new_content != content:
        with open(f, 'w', encoding='utf-8') as file:
            file.write(new_content)
        print(f"Updated {f}")
