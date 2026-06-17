import sys

with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

old = '''        const qs = new URLSearchParams(window.location.search);
        if (qs.has('date')) {
            const date = qs.get('date');
            const h = document.createElement('div');
            h.style.background = '#dc2626';'''

new = '''        const qs = new URLSearchParams(window.location.search);
        const isReadonly = qs.get('readonly') === 'true';
        if (qs.has('date') || isReadonly) {
            const date = qs.get('date') || new Date().toISOString().split('T')[0];
            const h = document.createElement('div');
            h.style.background = isReadonly ? '#f59e0b' : '#dc2626';'''

old2 = '''            h.innerHTML = \
                <div style="display:flex; align-items:center; gap: 10px;">
                    <span>⚠️ ESTAS EN MODO HISTORICO - EDITANDO FECHA: </span>
                    <input type="date" id="historicDatePicker" value="" style="padding: 0.3rem; border-radius: 5px; border: none; font-family: inherit; font-weight: bold; color: black;">
                    <button onclick="window.location.href='?date=' + document.getElementById('historicDatePicker').value" style="padding: 0.4rem 0.8rem; background: #b91c1c; color: white; border: 1px solid white; border-radius: 5px; cursor: pointer; font-weight: bold;">Cambiar Fecha</button>
                </div>
                <div style="display:flex; gap: 10px;">
                    <button onclick="window.location.href='historico.html'" style="padding: 0.5rem 1rem; background: transparent; color: white; border: 1px solid white; border-radius: 5px; cursor: pointer; font-weight: bold;">⬅️ Volver al Dashboard</button>
                    <button id="btnGuardarHistoricoTop" style="padding: 0.5rem 1rem; background: #10b981; color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: bold;">💾 Guardar Cambios del Histórico</button>
                </div>
            \;
            document.body.prepend(h);

            // Bind top save button to existing save logic, but add confirmation
            setTimeout(() => {
                document.getElementById('btnGuardarHistoricoTop').addEventListener('click', () => {
                    if(confirm('¿Estás seguro de que quieres GUARDAR y SOBRESCRIBIR los datos de esta fecha histórica?')) {
                        document.getElementById('btnGuardarProgreso').click();
                    }
                });
            }, 500);
        }
    </script>'''

new2 = '''            if (isReadonly) {
                h.innerHTML = \
                    <div style="display:flex; align-items:center; gap: 10px;">
                        <span>⚠️ MODO LECTURA: ESTÁS VISUALIZANDO LA HOJA DIARIA DEL DÍA: \</span>
                    </div>
                    <div style="display:flex; gap: 10px;">
                        <button onclick="window.location.href='vendedores.html'" style="padding: 0.5rem 1rem; background: transparent; color: white; border: 1px solid white; border-radius: 5px; cursor: pointer; font-weight: bold;">⬅️ Volver</button>
                    </div>
                \;
                document.body.prepend(h);
            } else {
                h.innerHTML = \
                    <div style="display:flex; align-items:center; gap: 10px;">
                        <span>⚠️ ESTAS EN MODO HISTORICO - EDITANDO FECHA: </span>
                        <input type="date" id="historicDatePicker" value="\" style="padding: 0.3rem; border-radius: 5px; border: none; font-family: inherit; font-weight: bold; color: black;">
                        <button onclick="window.location.href='?date=' + document.getElementById('historicDatePicker').value" style="padding: 0.4rem 0.8rem; background: #b91c1c; color: white; border: 1px solid white; border-radius: 5px; cursor: pointer; font-weight: bold;">Cambiar Fecha</button>
                    </div>
                    <div style="display:flex; gap: 10px;">
                        <button onclick="window.location.href='historico.html'" style="padding: 0.5rem 1rem; background: transparent; color: white; border: 1px solid white; border-radius: 5px; cursor: pointer; font-weight: bold;">⬅️ Volver al Dashboard</button>
                        <button id="btnGuardarHistoricoTop" style="padding: 0.5rem 1rem; background: #10b981; color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: bold;">💾 Guardar Cambios del Histórico</button>
                    </div>
                \;
                document.body.prepend(h);

                // Bind top save button to existing save logic, but add confirmation
                setTimeout(() => {
                    document.getElementById('btnGuardarHistoricoTop').addEventListener('click', () => {
                        if(confirm('¿Estás seguro de que quieres GUARDAR y SOBRESCRIBIR los datos de esta fecha histórica?')) {
                            document.getElementById('btnGuardarProgreso').click();
                        }
                    });
                }, 500);
            }
        }
    </script>'''

if old in content:
    content = content.replace(old, new)
if old2 in content:
    content = content.replace(old2, new2)
    with open('index.html', 'w', encoding='utf-8') as f:
        f.write(content)
    print('Replaced')
else:
    print('Not found')