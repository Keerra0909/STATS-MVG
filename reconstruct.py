import os

with open('vendedores.html', 'rb') as f:
    text = f.read().decode('utf-8', errors='replace')

# Find the start of peticionesVendedorView
start_idx = text.find('<div id="peticionesVendedorView" style="display: none;">')
# Find the start of History Panel
history_idx = text.find('<!-- History Panel Vendedor -->', start_idx)

# We want to replace everything between start_idx and history_idx with perfectly clean HTML.
perfect_html = '''<div id="peticionesVendedorView" style="display: none;">
                        <div style="max-width: 600px; margin: 0 auto 2rem auto;">
                            <div style="margin-bottom: 1.5rem; text-align: left;">
                                <h2 style="font-size: 1.8rem; margin: 0; display: flex; align-items: center; gap: 0.5rem;" id="peticionesTitle">&#x1F4CB; Mis Peticiones</h2>
                                <p style="color: #9ca3af; margin: 0.3rem 0 0 0;">Gestiona tus solicitudes de D\u00EDas Libres y Vacaciones de manera r\u00E1pida.</p>
                            </div>
                            
                            <!-- Request Form Panel -->
                            <div class="glass-panel">
                                <h2 class="panel-title"><i class="fa-solid fa-paper-plane"></i> Nueva Petici\u00F3n</h2>
                                
                                <div class="form-group" style="margin-bottom: 1.25rem;">
                                    <label style="display: block; margin-bottom: 0.5rem; font-size: 0.9rem; color: var(--text-muted);">Tipo de Petici\u00F3n</label>
                                    <select class="form-control" id="reqType" style="width: 100%; padding: 0.75rem; background: rgba(0,0,0,0.2); color: white; border: 1px solid rgba(255,255,255,0.1); border-radius: 8px;">
                                        <option value="dia_libre">D\u00EDa Libre</option>
                                        <option value="vacaciones">Vacaciones</option>
                                    </select>
                                </div>
                                
                                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.25rem;">
                                    <div class="form-group">
                                        <label style="display: block; margin-bottom: 0.5rem; font-size: 0.9rem; color: var(--text-muted);">Fecha Inicial</label>
                                        <input type="date" id="reqDateStart" style="width: 100%; padding: 0.75rem; background: rgba(0,0,0,0.2); color: white; border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; color-scheme: dark;">
                                    </div>
                                    <div class="form-group">
                                        <label style="display: block; margin-bottom: 0.5rem; font-size: 0.9rem; color: var(--text-muted);">Fecha Final (Opcional)</label>
                                        <input type="date" id="reqDateEnd" style="width: 100%; padding: 0.75rem; background: rgba(0,0,0,0.2); color: white; border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; color-scheme: dark;">
                                    </div>
                                </div>
                                
                                <div class="form-group" style="margin-bottom: 1.25rem;">
                                    <label style="display: block; margin-bottom: 0.5rem; font-size: 0.9rem; color: var(--text-muted);">Comentario (Opcional)</label>
                                    <textarea id="reqComment" rows="3" placeholder="A\u00F1ade alg\u00FAn detalle si es necesario..." style="width: 100%; padding: 0.75rem; background: rgba(0,0,0,0.2); color: white; border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; resize: vertical;"></textarea>
                                </div>
                                
                                <button class="btn btn-primary" onclick="submitReq()" style="width: 100%; justify-content: center; padding: 0.875rem;">
                                    <span>Enviar Petici\u00F3n</span> <i class="fa-solid fa-arrow-right" style="margin-left: 0.5rem;"></i>
                                </button>
                            </div>
                        </div>

                        '''

# replace chunk
new_text = text[:start_idx] + perfect_html + text[history_idx:]

with open('vendedores.html', 'wb') as f:
    f.write(new_text.encode('utf-8'))

print("Reconstructed properly")
