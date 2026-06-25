from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer

def create_pdf():
    doc = SimpleDocTemplate("Reglas_del_Algoritmo.pdf", pagesize=letter,
                            rightMargin=40, leftMargin=40,
                            topMargin=40, bottomMargin=40)

    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = styles['Heading1']
    title_style.alignment = 1 # Center
    
    heading_style = styles['Heading2']
    heading_style.spaceBefore = 15
    heading_style.spaceAfter = 5
    
    body_style = styles['BodyText']
    body_style.spaceAfter = 8

    bullet_style = ParagraphStyle(
        name='Bullet',
        parent=styles['BodyText'],
        leftIndent=20,
        bulletIndent=10,
        spaceAfter=5
    )

    story = []

    # Title
    story.append(Paragraph("Radiografía del Algoritmo: Reglas y Lógicas", title_style))
    story.append(Spacer(1, 12))

    # Intro
    intro_text = "Estas son absolutamente todas las reglas, topes y lógicas matemáticas que tiene el cerebro del sistema en este momento, ordenadas fase por fase tal como las piensa cuando genera el horario:"
    story.append(Paragraph(intro_text, body_style))

    # Phase 1
    story.append(Paragraph("FASE 1: Reglas Absolutas (Inquebrantables)", heading_style))
    rules1 = [
        "<b>Vacaciones e Incapacidades:</b> Si alguien está marcado por RRHH, es borrado matemáticamente de esos días.",
        "<b>Separar (No Juntar):</b> Si marcas que Persona A no puede estar con Persona B, el sistema actuará como un imán repelente. Si los pone en el mismo lobby, inmediatamente pateará a uno de los dos hacia NIZUC o Sunrise.",
        "<b>Bloqueos de Turno:</b> Si configuraste 'NO_6AM_LV', el sistema ni siquiera los considerará para abrir de Lunes a Viernes.",
        "<b>Cantidad de Descansos:</b> Fuerza a que el vendedor tenga 'X' días libres, rompiendo la lógica estándar si es necesario.",
        "<b>Rango Forzado:</b> Cambia internamente la edad en la empresa del vendedor a '9999 meses' para engañar al sistema y que lo lea como Veterano absoluto, o a '0 meses' para que lo lea como Novato."
    ]
    for r in rules1:
        story.append(Paragraph(f"• {r}", bullet_style))

    # Phase 2
    story.append(Paragraph("FASE 2: La Lógica de los Descansos (Day Offs)", heading_style))
    rules2 = [
        "<b>La Operación Manda:</b> El sistema suma el volumen del hotel día a día. NUNCA dará descanso a todos los vendedores en los días 'Pico' (Viernes/Sábado). Agrupará la mayor cantidad de descansos en los días 'Valle'.",
        "<b>Límites por Nivel de Ventas:</b> Regulares y Top Sellers reciben sus descansos base (usualmente 2). Los 'Bottom' (Bajo Rendimiento) reciben el castigo de descansos adicionales.",
        "<b>Política Anti-Fatiga (6 consecutivos):</b> El sistema rastrea el histórico. Si alguien lleva 6 días trabajando seguidos sin descansar, el 7mo día se convierte obligatoriamente en Day Off."
    ]
    for r in rules2:
        story.append(Paragraph(f"• {r}", bullet_style))

    # Phase 3
    story.append(Paragraph("FASE 3: Los Consentidos (Top Sellers)", heading_style))
    rules3 = [
        "<b>Privilegio de Elección:</b> Los Top Sellers escapan de la pelea general. El sistema los asigna a ellos PRIMERO.",
        "<b>Mejores Días:</b> Se aseguran de caer en los lobbies de mayor demanda y en los días más fuertes de la semana.",
        "<b>Topes Propios:</b> Se rigen por sus propios topes de The Grand, Sunrise y Nizuc, ignorando al resto del equipo."
    ]
    for r in rules3:
        story.append(Paragraph(f"• {r}", bullet_style))

    # Phase 4
    story.append(Paragraph("FASE 4: El Relleno Equitativo (Regulares y Bottom)", heading_style))
    rules4 = [
        "<b>El Tope Máximo:</b> Nadie puede rebasar el límite global de Max The Grand (ej. 3) y Max Sunrise. El sistema prefiere dar muchas vueltas intentando empatar a todos en 2 o 3, antes que dejar que alguien llegue a 4.",
        "<b>Nizuc (Máximo 1 Día):</b> Nadie de los regulares puede ir más de 1 día a Nizuc en la misma semana. Una vez que tocas Nizuc, el sistema te bloquea y solo te manda a The Grand o Sunrise.",
        "<b>El Seguro Anti-Novatos:</b> The Grand y Sunrise exigen al menos 1 veterano (vendedor con > 6 meses reales o forzados) por día. Si The Grand se llena de puros novatos, el sistema abortará y rescatará a un Veterano de Nizuc.",
        "<b>Desempate por Antigüedad Exacta:</b> Si hay solo 1 lugar disponible en The Grand, y dos personas están empatadas en turnos, el algoritmo calcula hasta el milisegundo quién entró a trabajar antes a la empresa, y el más viejo se queda con The Grand."
    ]
    for r in rules4:
        story.append(Paragraph(f"• {r}", bullet_style))

    # Phase 5
    story.append(Paragraph("FASE 5: Turnos de 6am, 7am y Cierres", heading_style))
    rules5 = [
        "<b>Cierres:</b> Se reparten equitativamente entre el equipo respetando el límite Mínimo y Máximo.",
        "<b>Exclusión de la Realeza:</b> Si configuraste 'Excluir al Top N de 6am', esos mejores vendedores se vuelven intocables y JAMÁS tendrán una apertura a las 6am.",
        "<b>Repartición de Aperturas:</b> Se reparten a los que tienen '0', luego a los de '1', respetando el Max 6am.",
        "<b>Candado de Oro de Lobbies:</b> Si el sistema necesita cambiar a alguien de lobby para darle su turno de 6am, NUNCA lo hará si eso provoca que el vendedor rompa su límite de días en The Grand o Sunrise. Buscará otro día."
    ]
    for r in rules5:
        story.append(Paragraph(f"• {r}", bullet_style))

    doc.build(story)

if __name__ == "__main__":
    create_pdf()
