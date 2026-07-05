import re

# 1. Update CSS
css_addition = """
/* ---------------------------------
   Premium Modals Design
--------------------------------- */
.premium-modal {
    background: #0D0D12 !important;
    border: 1px solid rgba(255, 255, 255, 0.08) !important;
    border-radius: 20px !important;
    padding: 0 !important;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.7) !important;
    overflow: hidden;
    width: 90% !important;
    max-width: 420px !important;
}

.premium-modal-header {
    padding: 1.5rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.premium-modal-title {
    margin: 0;
    font-size: 1.25rem;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.premium-modal-close {
    background: transparent;
    border: none;
    color: #6b7280;
    font-size: 1.5rem;
    cursor: pointer;
    transition: color 0.2s;
    line-height: 1;
    padding: 0;
}
.premium-modal-close:hover { color: #f3f4f6; }

.premium-modal-body {
    padding: 1.5rem;
}

.premium-form-group {
    margin-bottom: 1.25rem;
}

.premium-label {
    display: block;
    font-size: 0.75rem;
    font-weight: 600;
    color: #9ca3af;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    margin-bottom: 0.5rem;
}

.premium-input {
    width: 100%;
    background: #141418 !important;
    border: 1px solid #1f2937 !important;
    color: #f3f4f6 !important;
    border-radius: 12px !important;
    padding: 0.75rem 1rem !important;
    font-size: 1rem !important;
    transition: all 0.2s;
    outline: none;
    box-sizing: border-box;
}
.premium-input:focus {
    border-color: #4b5563 !important;
    box-shadow: 0 0 0 2px rgba(255,255,255,0.05) !important;
}

/* Fix select dropdown arrow appearance */
select.premium-input {
    appearance: none;
    background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
    background-repeat: no-repeat;
    background-position: right 1rem center;
    background-size: 1em;
}

.premium-modal-footer {
    padding: 1rem 1.5rem 1.5rem 1.5rem;
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 1rem;
}

.btn-premium-cancel {
    background: transparent !important;
    border: none !important;
    color: #9ca3af !important;
    font-weight: 600 !important;
    cursor: pointer;
    padding: 0.5rem 1rem;
    transition: color 0.2s;
    font-size: 0.95rem;
}
.btn-premium-cancel:hover { color: #f3f4f6 !important; }

.btn-premium-action {
    border: none !important;
    color: white !important;
    font-weight: 600 !important;
    padding: 0.65rem 1.5rem !important;
    border-radius: 10px !important;
    cursor: pointer;
    transition: all 0.2s;
    font-size: 0.95rem;
}

.btn-emerald-glow {
    background: linear-gradient(135deg, #10b981, #059669) !important;
    box-shadow: 0 4px 15px rgba(16, 185, 129, 0.3) !important;
}
.btn-emerald-glow:hover { box-shadow: 0 6px 20px rgba(16, 185, 129, 0.5) !important; transform: translateY(-1px); }

.btn-amber-glow {
    background: linear-gradient(135deg, #f59e0b, #d97706) !important;
    box-shadow: 0 4px 15px rgba(245, 158, 11, 0.3) !important;
    color: #fff !important;
}
.btn-amber-glow:hover { box-shadow: 0 6px 20px rgba(245, 158, 11, 0.5) !important; transform: translateY(-1px); }

.btn-purple-glow {
    background: linear-gradient(135deg, #a855f7, #7e22ce) !important;
    box-shadow: 0 4px 15px rgba(168, 85, 247, 0.3) !important;
}
.btn-purple-glow:hover { box-shadow: 0 6px 20px rgba(168, 85, 247, 0.5) !important; transform: translateY(-1px); }

.btn-cyan-glow {
    background: linear-gradient(135deg, #22d3ee, #0284c7) !important;
    box-shadow: 0 4px 15px rgba(34, 211, 238, 0.3) !important;
}
.btn-cyan-glow:hover { box-shadow: 0 6px 20px rgba(34, 211, 238, 0.5) !important; transform: translateY(-1px); }
"""

with open('style-crm.css', 'r', encoding='utf-8') as f:
    css = f.read()
if "Premium Modals Design" not in css:
    with open('style-crm.css', 'w', encoding='utf-8') as f:
        f.write(css + "\n" + css_addition)

# 2. Update HTML
with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Replace Venta Link Modal
old_link = re.search(r'<div id="linkModal".*?<div id="reportModal"', html, re.DOTALL)
if old_link:
    new_link = """<div id="linkModal" class="modal-overlay hidden">
        <div class="modal-content premium-modal">
            <div class="premium-modal-header">
                <h3 class="premium-modal-title" style="color:#f8fafc;">
                    <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"></path></svg>
                    Agregar Venta Link
                </h3>
                <button class="premium-modal-close" onclick="document.getElementById('linkModal').classList.add('hidden')">&times;</button>
            </div>
            <div class="premium-modal-body">
                <div class="premium-form-group">
                    <label class="premium-label">Vendedor</label>
                    <select id="inputLinkName" class="premium-input" style="cursor:pointer;">
                        <option value="">-- Selecciona vendedor --</option>
                    </select>
                </div>
                <div class="premium-form-group" style="margin-bottom:0;">
                    <label class="premium-label">Cantidad de Ventas</label>
                    <select id="valLinkQty" class="premium-input" style="cursor:pointer;">
                        <option value="1">1</option>
                        <option value="2">2</option>
                        <option value="3">3</option>
                        <option value="4">4</option>
                        <option value="5">5</option>
                        <option value="6">6</option>
                        <option value="7">7</option>
                        <option value="8">8</option>
                        <option value="9">9</option>
                        <option value="10">10</option>
                    </select>
                </div>
                
                <div id="linkListContainer" style="margin-top: 1.5rem; display: none;">
                    <label class="premium-label">Links Agregados</label>
                    <div id="linkList" style="display:flex; flex-direction:column; gap:0.5rem; max-height:150px; overflow-y:auto; background:#141418; border-radius:12px; padding:1rem; border:1px solid #1f2937;"></div>
                </div>
            </div>

            <div class="premium-modal-footer">
                <button id="btnCancelLink" class="btn-premium-cancel">Cancelar</button>
                <button id="btnSaveLink" class="btn-premium-action btn-emerald-glow">Agregar</button>
            </div>
        </div>
    </div>

    <div id="reportModal" """
    html = html.replace(old_link.group(0), new_link)


# Replace Report Modal
old_report = re.search(r'<div id="reportModal".*?<!-- MODAL DIAMANTES -->', html, re.DOTALL)
if old_report:
    new_report = """<div id="reportModal" class="modal-overlay hidden">
        <div class="modal-content premium-modal">
            <div class="premium-modal-header">
                <h3 class="premium-modal-title" style="color:#f8fafc;">
                    <span style="color:#ef4444; margin-right:4px;">&#x1F6A9;</span> Reportar Habitación
                </h3>
                <button class="premium-modal-close" onclick="document.getElementById('reportModal').classList.add('hidden')">&times;</button>
            </div>
            <div class="premium-modal-body">
                <div class="premium-form-group">
                    <label class="premium-label">Habitación</label>
                    <input type="number" inputmode="numeric" pattern="[0-9]*" id="inputReportRoom" class="premium-input" placeholder="Ej. 1204">
                </div>
                <div class="premium-form-group" style="margin-bottom:0;">
                    <label class="premium-label">Motivo</label>
                    <select id="selectReportReason" class="premium-input" style="cursor:pointer;">
                        <option value="">Selecciona un motivo...</option>
                        <option value="COLGADOS">COLGADOS</option>
                        <option value="EARLIES DE MAÑANA">EARLIES DE MAÑANA</option>
                        <option value="CHECKED OUT">CHECKED OUT</option>
                        <option value="LATE CHECKOUT">LATE CHECKOUT</option>
                        <option disabled>----------</option>
                        <optgroup label="NO CONTABLES" style="background:#0D0D12;">
                            <option value="BENEFICIARIO">BENEFICIARIO</option>
                            <option value="EXTENSIONS">EXTENSIONS</option>
                            <option value="NEW MEMBER">NEW MEMBER</option>
                            <option value="REPETIDA">REPETIDA</option>
                            <option value="SOCIO">SOCIO</option>
                        </optgroup>
                    </select>
                </div>
            </div>
            <div class="premium-modal-footer">
                <button id="btnCancelReport" class="btn-premium-cancel">Cancelar</button>
                <button id="btnSaveReport" class="btn-premium-action btn-amber-glow">Reportar</button>
            </div>
        </div>
    </div>

        <!-- MODAL DIAMANTES -->"""
    html = html.replace(old_report.group(0), new_report)


# Replace Diamante Modal
old_diamante = re.search(r'<div id="diamanteModal".*?<!-- MODAL SELECTOR DE USUARIO \(Otro\.\.\.\) -->', html, re.DOTALL)
if old_diamante:
    new_diamante = """<div id="diamanteModal" class="modal-overlay hidden">
        <div class="modal-content premium-modal">
            <div class="premium-modal-header">
                <h3 class="premium-modal-title" style="color:#f8fafc;">
                    <span style="color:#22d3ee; margin-right:4px;">&#x1F48E;</span> Agregar Diamante
                </h3>
                <button class="premium-modal-close" onclick="document.getElementById('diamanteModal').classList.add('hidden')">&times;</button>
            </div>
            <div class="premium-modal-body">
                <div class="premium-form-group">
                    <label class="premium-label">Habitación</label>
                    <input type="number" inputmode="numeric" pattern="[0-9]*" id="diamanteRoom" class="premium-input" placeholder="Ej. 0812">
                </div>
                <div class="premium-form-group" style="margin-bottom:0;">
                    <label class="premium-label">Hora de Salida</label>
                    <select id="diamanteTime" class="premium-input" style="cursor:pointer;">
                        <option value="">--:-- --</option>
                        <option value="07:00">07:00 AM</option>
                        <option value="07:15">07:15 AM</option>
                        <option value="07:30">07:30 AM</option>
                        <option value="07:45">07:45 AM</option>
                        <option value="08:00">08:00 AM</option>
                        <option value="08:15">08:15 AM</option>
                        <option value="08:30">08:30 AM</option>
                        <option value="08:45">08:45 AM</option>
                        <option value="09:00">09:00 AM</option>
                        <option value="09:15">09:15 AM</option>
                        <option value="09:30">09:30 AM</option>
                        <option value="09:45">09:45 AM</option>
                        <option value="10:00">10:00 AM</option>
                        <option value="10:15">10:15 AM</option>
                        <option value="10:30">10:30 AM</option>
                        <option value="10:45">10:45 AM</option>
                        <option value="11:00">11:00 AM</option>
                        <option value="11:15">11:15 AM</option>
                        <option value="11:30">11:30 AM</option>
                        <option value="11:45">11:45 AM</option>
                        <option value="12:00">12:00 PM</option>
                        <option value="12:15">12:15 PM</option>
                        <option value="12:30">12:30 PM</option>
                        <option value="12:45">12:45 PM</option>
                        <option value="13:00">01:00 PM</option>
                        <option value="13:15">01:15 PM</option>
                        <option value="13:30">01:30 PM</option>
                        <option value="13:45">01:45 PM</option>
                        <option value="14:00">02:00 PM</option>
                        <option value="14:15">02:15 PM</option>
                        <option value="14:30">02:30 PM</option>
                        <option value="14:45">02:45 PM</option>
                        <option value="15:00">03:00 PM</option>
                        <option value="15:15">03:15 PM</option>
                        <option value="15:30">03:30 PM</option>
                        <option value="15:45">03:45 PM</option>
                        <option value="16:00">04:00 PM</option>
                        <option value="16:15">04:15 PM</option>
                        <option value="16:30">04:30 PM</option>
                        <option value="16:45">04:45 PM</option>
                        <option value="17:00">05:00 PM</option>
                    </select>
                </div>
            </div>
            <div class="premium-modal-footer">
                <button id="btnCancelDiamante" class="btn-premium-cancel">Cancelar</button>
                <button id="btnSaveDiamante" class="btn-premium-action btn-cyan-glow">Agregar</button>
            </div>
        </div>
    </div>

    <!-- MODAL SELECTOR DE USUARIO (Otro...) -->"""
    html = html.replace(old_diamante.group(0), new_diamante)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)
