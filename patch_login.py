import sys

with open('index.html', 'r', encoding='utf-8', errors='ignore') as f:
    lines = f.readlines()

start_idx = -1
end_idx = -1

for i, line in enumerate(lines):
    if 'id="authModal"' in line:
        start_idx = i
    if 'id="panelSelectionModal"' in line and start_idx != -1:
        # We need to find the comment or the end of the div before panelSelectionModal
        # The div for panelSelectionModal starts here, let's step back 1 line for the comment
        end_idx = i - 1
        break

if start_idx != -1 and end_idx != -1:
    new_auth_html = """    <!-- MODAL DE AUTENTICACION -->
    <div id="authModal" class="modal" style="display: flex; position: fixed; top: 0; left: 0; width: 100%; height: 100%; justify-content: center; align-items: center; background: rgba(7, 10, 18, 0.6); z-index: 10000; flex-direction: column;">
        
        <!-- Lighning Logo & Header -->
        <div style="text-align: center; margin-bottom: 2rem; z-index: 2;">
            <div style="width: 70px; height: 70px; background: rgba(34, 211, 238, 0.05); border: 1px solid rgba(34, 211, 238, 0.2); border-radius: 20px; display: inline-flex; justify-content: center; align-items: center; box-shadow: 0 0 20px rgba(34, 211, 238, 0.15); margin-bottom: 1rem;">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
                </svg>
            </div>
            <h1 class="text-neon" style="font-family: 'Sora', sans-serif; font-weight: 800; font-size: 2.2rem; margin: 0; letter-spacing: 1px;">POWERLINE MVG</h1>
            <p style="color: #9CA3AF; font-size: 1rem; margin-top: 0.5rem; font-family: 'Inter', sans-serif;">Moon Vacation Getaway</p>
        </div>

        <!-- Login Card Wrapper (relative for the glowing bg) -->
        <div style="position: relative; width: 100%; max-width: 450px;">
            <!-- Tilted Glow Background (STATIC) -->
            <div class="static-bg-glow"></div>

            <!-- The Glass Form Card -->
            <div class="modal-content glass-panel" style="position: relative; z-index: 2; width: 100%; border-radius: 16px; overflow: hidden; padding: 0;">
                <!-- Tabs -->
                <div style="display: flex; border-bottom: 1px solid rgba(255,255,255,0.05);">
                    <button id="tabLogin" style="flex: 1; padding: 1.2rem; background: transparent; border: none; color: #3B82F6; font-weight: 600; font-size: 1rem; cursor: pointer; border-bottom: 2px solid #3B82F6; transition: 0.3s; font-family: 'Inter', sans-serif;">Iniciar Sesión</button>
                    <button id="tabRegister" style="flex: 1; padding: 1.2rem; background: transparent; border: none; color: #9CA3AF; font-weight: 600; font-size: 1rem; cursor: pointer; border-bottom: 2px solid transparent; transition: 0.3s; font-family: 'Inter', sans-serif;">Registrarse</button>
                </div>
                
                <div style="padding: 2.5rem 2rem;">
                    
                    <!-- LOGIN FORM -->
                    <form id="formLogin" style="display: flex; flex-direction: column; gap: 1.5rem;">
                        <div>
                            <label style="color: #9CA3AF; font-size: 0.75rem; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; font-family: 'Inter', sans-serif;">Número de Empleado</label>
                            <input type="text" pattern="[0-9]*" inputmode="numeric" id="loginEmp" required class="premium-input">
                        </div>
                        <div>
                            <label style="color: #9CA3AF; font-size: 0.75rem; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; font-family: 'Inter', sans-serif;">Contraseña <span style="text-transform:none; font-weight:500;">(solo aplica para supervisor)</span></label>
                            <input type="password" id="loginPassword" class="premium-input">
                        </div>
                        <button type="submit" class="btn-primary" style="padding: 1rem; font-size: 1.1rem; font-weight: 600; border-radius: 8px; margin-top: 1rem; width: 100%; display: flex; justify-content: center; align-items: center; gap: 8px; cursor: pointer;">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
                            Entrar
                        </button>
                        <p id="loginError" style="color: #fb5d74; font-size: 0.9rem; text-align: center; margin-top: 0.5rem; display: none; font-family: 'Inter', sans-serif;">Número de empleado no registrado.</p>
                    </form>

                    <!-- REGISTER FORM -->
                    <form id="formRegister" style="display: none; flex-direction: column; gap: 1.5rem;">
                        <div>
                            <label style="color: #9CA3AF; font-size: 0.75rem; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; font-family: 'Inter', sans-serif;">Nombre Completo</label>
                            <input type="text" id="regFullName" required class="premium-input">
                        </div>
                        <div>
                            <label style="color: #9CA3AF; font-size: 0.75rem; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; font-family: 'Inter', sans-serif;">Usuario (Ej. ALEX, NANCY)</label>
                            <input type="text" id="regName" required class="premium-input">
                        </div>
                        <div>
                            <label style="color: #9CA3AF; font-size: 0.75rem; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; font-family: 'Inter', sans-serif;"># Empleado (Tu Identificador)</label>
                            <input type="text" pattern="[0-9]*" inputmode="numeric" id="regEmp" required class="premium-input">
                        </div>
                        <button type="submit" class="btn-primary" style="padding: 1rem; font-size: 1.1rem; font-weight: 600; border-radius: 8px; margin-top: 1rem; width: 100%; cursor: pointer;">Registrar Cuenta</button>
                        <p id="regError" style="color: #fb5d74; font-size: 0.9rem; text-align: center; margin-top: 0.5rem; display: none; font-family: 'Inter', sans-serif;">Este empleado ya está registrado.</p>
                    </form>
                </div>
            </div>
        </div>
    </div>\n"""
    
    # We slice out the old modal entirely
    final_lines = lines[:start_idx-1] + [new_auth_html] + lines[end_idx:]
    with open('index.html', 'w', encoding='utf-8') as f:
        f.writelines(final_lines)
    print("SUCCESS: index.html modified.")
else:
    print(f"FAILED: Could not find markers. start={start_idx}, end={end_idx}")

