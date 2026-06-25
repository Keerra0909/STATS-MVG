import re

with open('historico.js', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add Max Lobbies UI
lobby_ui = """
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                                <label style="color: var(--text-main); font-size: 0.9rem; flex: 1;">Turnos The Grand</label>
                                <div style="display: flex; gap: 0.5rem; align-items: center;">
                                    <span style="color: #64748b; font-size: 0.8rem;">Max</span>
                                    <input type="number" id="limitMaxGrand" value="3" min="1" max="7" style="width: 45px; background: #1e293b; border: 1px solid #374151; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">
                                </div>
                            </div>
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                                <label style="color: var(--text-main); font-size: 0.9rem; flex: 1;">Turnos Sunrise</label>
                                <div style="display: flex; gap: 0.5rem; align-items: center;">
                                    <span style="color: #64748b; font-size: 0.8rem;">Max</span>
                                    <input type="number" id="limitMaxSunrise" value="3" min="1" max="7" style="width: 45px; background: #1e293b; border: 1px solid #374151; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">
                                </div>
                            </div>
"""
content = re.sub(r'(<h4[^>]*>Límites por Vendedor</h4>)', r'\1\n' + lobby_ui, content)

# 2. Add Exceptions UI
exceptions_ui = """
                            <div style="margin-top: 1rem; border-top: 1px solid #1e293b; padding-top: 1rem;">
                                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                                    <h5 style="color: #cbd5e1; margin: 0; font-size: 0.9rem;">Excepciones Manuales</h5>
                                    <button onclick="window.addExcepcion()" style="background: #3b82f6; color: white; border: none; border-radius: 4px; padding: 4px 8px; font-size: 0.8rem; cursor: pointer;">+ Añadir</button>
                                </div>
                                <div id="excepcionesList" style="display: flex; flex-direction: column; gap: 0.5rem;">
                                    <!-- Rendered dynamically -->
                                </div>
                            </div>
"""
# Find the end of "Equilibrio por Antigüedad"
content = re.sub(r'(<p[^>]*>En caso de empate[^<]*<strong[^>]*>Antigüedad</strong>[^<]*</p>\s*</div>)', r'\1\n' + exceptions_ui, content)

# 3. Add global state and functions for Exceptions
js_logic = """
let excepcionesData = [];
window.addExcepcion = function() {
    excepcionesData.push({ name: '', force: 'VETERANO' });
    window.renderExcepciones();
};
window.removeExcepcion = function(index) {
    excepcionesData.splice(index, 1);
    window.renderExcepciones();
};
window.updateExcepcion = function(index, field, value) {
    excepcionesData[index][field] = value;
};
window.renderExcepciones = function() {
    const list = document.getElementById('excepcionesList');
    if (!list) return;
    list.innerHTML = '';
    
    // Build options
    let userOptions = '<option value="">-- Seleccionar --</option>';
    if (window.usersData) {
        let sortedUsers = Object.values(window.usersData).sort((a,b) => (a.name||'').localeCompare(b.name||''));
        sortedUsers.forEach(u => {
            if(u.role !== 'admin') {
                userOptions += `<option value="${u.name}">${u.name}</option>`;
            }
        });
    }

    excepcionesData.forEach((exc, index) => {
        let div = document.createElement('div');
        div.style.cssText = "display: flex; gap: 0.5rem; align-items: center; background: #1e293b; padding: 0.5rem; border-radius: 4px;";
        
        let selectUser = document.createElement('select');
        selectUser.innerHTML = userOptions;
        selectUser.value = exc.name;
        selectUser.style.cssText = "flex: 1; background: #0f172a; color: white; border: 1px solid #374151; padding: 4px; border-radius: 4px;";
        selectUser.onchange = (e) => window.updateExcepcion(index, 'name', e.target.value);
        
        let selectForce = document.createElement('select');
        selectForce.innerHTML = `<option value="VETERANO">Veterano</option><option value="NOVATO">Novato</option>`;
        selectForce.value = exc.force;
        selectForce.style.cssText = "flex: 1; background: #0f172a; color: white; border: 1px solid #374151; padding: 4px; border-radius: 4px;";
        selectForce.onchange = (e) => window.updateExcepcion(index, 'force', e.target.value);
        
        let btnDel = document.createElement('button');
        btnDel.innerHTML = '✕';
        btnDel.style.cssText = "background: #ef4444; color: white; border: none; border-radius: 4px; padding: 4px 8px; cursor: pointer;";
        btnDel.onclick = () => window.removeExcepcion(index);
        
        div.appendChild(selectUser);
        div.appendChild(selectForce);
        div.appendChild(btnDel);
        list.appendChild(div);
    });
};

// Render when data loaded
const originalRenderPanel = window.renderConfigPanel;
window.renderConfigPanel = function() {
    if (originalRenderPanel) originalRenderPanel();
    setTimeout(window.renderExcepciones, 100);
}
"""
content = re.sub(r'(const CONFIG_REF =[^;]+;)', r'\1\n' + js_logic, content)

# 4. Load from firebase
load_logic = """
            if (data.maxGrand !== undefined && document.getElementById('limitMaxGrand')) document.getElementById('limitMaxGrand').value = data.maxGrand;
            if (data.maxSunrise !== undefined && document.getElementById('limitMaxSunrise')) document.getElementById('limitMaxSunrise').value = data.maxSunrise;
            if (data.excepcionesAntiguedad) {
                excepcionesData = data.excepcionesAntiguedad;
                if(window.renderExcepciones) window.renderExcepciones();
            }
"""
content = re.sub(r'(if \(data\.max6am !== undefined)', load_logic + r'\1', content)

# 5. Save to firebase
save_logic = """
        maxGrand:        parseInt(getVal('limitMaxGrand', 3)) || 3,
        maxSunrise:      parseInt(getVal('limitMaxSunrise', 3)) || 3,
        excepcionesAntiguedad: excepcionesData,
"""
content = re.sub(r'(max6am:\s*parseInt[^,]+,)', save_logic + r'\1', content)

with open('historico.js', 'w', encoding='utf-8') as f:
    f.write(content)
