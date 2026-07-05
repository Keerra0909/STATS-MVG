import re

with open('app.ts', 'r', encoding='utf-8') as f:
    content = f.read()

pattern = re.compile(r'    const r = currentUserData\.role;.*?list\.innerHTML = html;\n', re.DOTALL)

replacement = '''    const r = currentUserData.role;
    const canSeePeticiones = (r === 'admin' || r === 'gerente' || r === 'supervisor');

    if (canSeePeticiones) {
        // Listeners for new Peticiones and Estancias
        if (!_bellLobbyListeners['estancias']) {
            const estanciasRef = db.ref('estancias');
            estanciasRef.on('value', (snap) => {
                const data = snap.val();
                window._pendingEstancias = [];
                if (data) {
                    Object.keys(data).forEach(key => {
                        const req = data[key];
                        if (req && req.status === 'PENDIENTE') {
                            req.id = key;
                            window._pendingEstancias.push(req);
                        }
                    });
                }
                updateSupervisorBell();
                const modal = document.getElementById('supervisorEditsModal');
                if (modal && modal.style.display === 'flex') {
                    renderSupervisorEditsModal();
                }
            });
            _bellLobbyListeners['estancias'] = estanciasRef;
        }

        if (!_bellLobbyListeners['peticiones']) {
            const peticionesRef = db.ref('peticiones');
            peticionesRef.on('value', (snap) => {
                const data = snap.val();
                window._pendingPeticionesList = [];
                if (data) {
                    Object.keys(data).forEach(key => {
                        const req = data[key];
                        if (req && req.status === 'PENDIENTE') {
                            req.id = key;
                            window._pendingPeticionesList.push(req);
                        }
                    });
                }
                updateSupervisorBell();
                const modal = document.getElementById('supervisorEditsModal');
                if (modal && modal.style.display === 'flex') {
                    renderSupervisorEditsModal();
                }
            });
            _bellLobbyListeners['peticiones'] = peticionesRef;
        }
    }
}

function getCombinedPendingPeticiones() {
    const arr1 = window._pendingEstancias || [];
    const arr2 = window._pendingPeticionesList || [];
    return arr1.concat(arr2);
}

function updateSupervisorBell() {
    if (!_isPrivilegedUser()) return;

    const combined = getCombinedPendingPeticiones();
    const count = allPendingEdits.length + combined.length;
    const badge = document.getElementById('supervisorBellBadge');
    const bellBtn = document.getElementById('btnSupervisorBell');
    if (badge && bellBtn) {
        if (count > 0) {
            badge.textContent = count;
            badge.style.display = 'flex';
            bellBtn.style.animation = 'pulseRed 2s infinite';
            bellBtn.style.color = '#ef4444';
        } else {
            badge.style.display = 'none';
            bellBtn.style.animation = 'none';
            bellBtn.style.color = 'inherit';
        }
    }
}

const LOBBY_COLORS = {
    'THE GRAND': '#ec4899',
    'SUNRISE':   '#3b82f6',
    'NIZUC':     '#8b5cf6'
};

function renderSupervisorEditsModal() {
    const list = document.getElementById('supervisorEditsList');
    if (!list) return;

    let html = '';

    // --- SECCIÓN 1: SOLICITUDES DE EDICIÓN ---
    html += 
        <div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.8rem;">
                <h3 style="color: #fff; font-size: 1rem; font-weight: 700; margin: 0;">Solicitudes de Edición</h3>
                <span style="background: rgba(255,255,255,0.05); color: #fff; padding: 2px 10px; border-radius: 12px; font-size: 0.75rem; border: 1px solid rgba(255,255,255,0.1);"></span>
            </div>
    ;
    
    if (allPendingEdits.length === 0) {
        html += 
            <div style="background: rgba(15, 23, 42, 0.4); border: 1px solid rgba(255,255,255,0.05); border-radius: 8px; padding: 2rem 1rem; text-align: center; color: var(--text-muted); font-size: 0.85rem;">
                No hay solicitudes pendientes.
            </div>
        ;
    } else {
        html += '<div style="display: flex; flex-direction: column; gap: 0.5rem;">';
        allPendingEdits.forEach((entry, i) => {
            const { lobby, rowIdx, rowData } = entry;
            const numHab = (rowData.rooms && rowData.rooms.length) ? Object.values(rowData.rooms).join(', ') : '-';
            const agencia = rowData.agency || '-';
            const rRep = rowData.name || 'Sin Asignar';
            const lobbyColor = LOBBY_COLORS[lobby] || '#6b7280';

            html += 
                <div style="background: var(--bg-elevated); padding: 1rem; border-radius: 8px; border-left: 4px solid ; border-top: 1px solid var(--border-color); border-right: 1px solid var(--border-color); border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                    <div>
                        <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.3rem;">
                            <span style="background: ; color: #ffffff; font-size: 0.85rem; font-weight: bold; padding: 2px 8px; border-radius: 12px;"> LOBBY </span>
                            <span style="font-size: 0.75rem; color: var(--text-muted);">Fila #</span>
                        </div>
                        <div style="font-weight: bold; color: var(--text-main);">Vendedor: </div>
                        <div style="font-size: 0.85rem; color: var(--text-muted);">Agencia:  | Hab: </div>
                    </div>
                    <div style="display: flex; gap: 0.5rem; flex-shrink: 0;">
                        <button class="btn btn-success" onclick="approveEditRequest('', )" style="font-size:0.8rem;">✅ Aprobar</button>
                        <button class="btn btn-danger" onclick="rejectEditRequest('', )" style="font-size:0.8rem;">❌ Rechazar</button>
                    </div>
                </div>
            ;
        });
        html += '</div>';
    }
    
    html += '</div>'; // close seccion 1

    const r_user = currentUserData?.role || '';
    const canSeePet = (r_user === 'admin' || r_user === 'gerente' || r_user === 'supervisor');

    if (canSeePet) {
        // --- SECCIÓN 2: PETICIONES PENDIENTES ---
        const combinedPeticiones = getCombinedPendingPeticiones();
        
        html += 
            <div style="border: 1px solid var(--border-color); border-radius: 8px; padding: 1rem; display: flex; justify-content: space-between; align-items: center; background: rgba(255,255,255,0.02);">
                <div>
                    <h3 style="color: #fff; font-size: 1rem; font-weight: 700; margin: 0 0 0.2rem 0;">Peticiones pendientes</h3>
                    <div style="color: var(--text-muted); font-size: 0.8rem;"> sin resolver</div>
                </div>
                <button class="btn btn-outline-cyan" onclick="document.getElementById('btnAdminPanel').click(); document.getElementById('btnCloseSupervisorEdits').click();" style="display: flex; align-items: center; gap: 0.4rem; padding: 0.5rem 1rem; font-size: 0.85rem; border-radius: 6px; border-color: #06b6d4; color: #06b6d4; background: rgba(6, 182, 212, 0.1); font-weight: 600;">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                    Ir a Peticiones
                </button>
            </div>
        ;
    }

    list.innerHTML = html;
'''

if pattern.search(content):
    content = pattern.sub(replacement, content)
    with open('app.ts', 'w', encoding='utf-8') as f:
        f.write(content)
    print("Replaced successfully.")
else:
    print("Pattern not found.")
