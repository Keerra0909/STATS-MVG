import sys

with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

start_marker = '<div id="authModal"'
end_marker = '<!-- MODAL DE SELECCIÓN DE PANEL -->'
end_marker_alt = '<!-- MODAL DE SELECC'

start_idx = content.find(start_marker)
if start_idx == -1:
    print("Start marker not found.")
    sys.exit(1)

end_idx = content.find(end_marker, start_idx)
if end_idx == -1:
    end_idx = content.find(end_marker_alt, start_idx)
    if end_idx == -1:
        print("End marker not found.")
        sys.exit(1)

new_html = """
    <style>
        /* Neon Cyberpunk Login Styles */
        #authModal {
            --primary: #38bdf8;
        }
        .neon-bg {
            background-color: #03050a !important;
            background-image: 
                radial-gradient(circle at top center, rgba(14, 165, 233, 0.15) 0%, transparent 50%),
                linear-gradient(rgba(255, 255, 255, 0.02) 1px, transparent 1px),
                linear-gradient(90deg, rgba(255, 255, 255, 0.02) 1px, transparent 1px) !important;
            background-size: 100% 100%, 30px 30px, 30px 30px !important;
        }
        .glass-panel {
            background: rgba(16, 25, 43, 0.6) !important;
            backdrop-filter: blur(16px) !important;
            -webkit-backdrop-filter: blur(16px) !important;
            border: 1px solid rgba(56, 189, 248, 0.2) !important;
            box-shadow: 0 0 40px rgba(56, 189, 248, 0.05) !important;
            border-radius: 16px !important;
        }
        .neon-glow-text {
            color: #38bdf8 !important;
            text-shadow: 0 0 15px rgba(56, 189, 248, 0.6) !important;
            letter-spacing: 1px !important;
        }
        .neon-input {
            background: rgba(15, 23, 42, 0.6) !important;
            border: 1px solid #1e293b !important;
            color: #e2e8f0 !important;
            transition: all 0.3s ease !important;
        }
        .neon-input:focus {
            outline: none !important;
            border-color: #38bdf8 !important;
            box-shadow: 0 0 12px rgba(56, 189, 248, 0.4) !important;
        }
        .neon-btn {
            background: linear-gradient(90deg, #22d3ee, #3b82f6) !important;
            color: #0f172a !important;
            font-weight: 800 !important;
            border: none !important;
            box-shadow: 0 0 20px rgba(56, 189, 248, 0.4) !important;
            transition: all 0.3s ease !important;
            letter-spacing: 0.5px !important;
            cursor: pointer !important;
        }
        .neon-btn:hover {
            box-shadow: 0 0 30px rgba(56, 189, 248, 0.6) !important;
            transform: translateY(-1px) !important;
        }
    </style>

    <div id="authModal" class="modal neon-bg" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; justify-content: center; align-items: center; z-index: 10000;">
        
        <div style="display: flex; flex-direction: column; align-items: center; width: 100%; max-width: 420px; padding: 0 20px;">
            
            <!-- Logo & Title -->
            <div style="text-align: center; margin-bottom: 2rem;">
                <div style="width: 60px; height: 60px; background: rgba(15, 23, 42, 0.8); border: 1px solid rgba(56, 189, 248, 0.3); border-radius: 16px; display: flex; justify-content: center; align-items: center; margin: 0 auto 1rem auto; box-shadow: 0 0 20px rgba(56, 189, 248, 0.2);">
                    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="filter: drop-shadow(0 0 5px rgba(56,189,248,0.8));">
                        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
                    </svg>
                </div>
                <h1 class="neon-glow-text" style="font-size: 1.8rem; margin: 0; font-weight: 800;">POWERLINE MVG</h1>
                <p style="color: #64748b; font-size: 0.9rem; margin: 0.3rem 0 0 0; letter-spacing: 0.5px;">Moon Vacation Getaway</p>
            </div>

            <!-- Login Panel -->
            <div class="glass-panel" style="width: 100%; overflow: hidden;">
                <div style="display: flex; border-bottom: 1px solid rgba(255,255,255,0.05);">
                    <button id="tabLogin" style="flex: 1; padding: 1.2rem; background: transparent; border-top: none; border-left: none; border-right: none; font-weight: bold; font-size: 1rem; cursor: pointer; color: white; border-bottom: 3px solid #38bdf8; transition: all 0.3s ease;">Iniciar Sesión</button>
                    <button id="tabRegister" style="flex: 1; padding: 1.2rem; background: transparent; border-top: none; border-left: none; border-right: none; font-weight: bold; font-size: 1rem; cursor: pointer; color: #9ca3af; border-bottom: 3px solid transparent; transition: all 0.3s ease;">Registrarse</button>
                </div>
                
                <div style="padding: 2rem;">
                    
                    <!-- LOGIN FORM -->
                    <form id="formLogin" style="display: flex; flex-direction: column; gap: 1.2rem;">
                        <div>
                            <label style="color: #38bdf8; font-size: 0.75rem; font-weight: 700; letter-spacing: 1px; text-transform: uppercase;">Número de Empleado</label>
                            <input type="text" pattern="[0-9]*" inputmode="numeric" id="loginEmp" required class="neon-input" style="width: 100%; padding: 0.9rem; border-radius: 8px; margin-top: 0.4rem; box-sizing: border-box;">
                        </div>
                        <div>
                            <label style="color: #38bdf8; font-size: 0.75rem; font-weight: 700; letter-spacing: 1px; text-transform: uppercase;">Contraseña <span style="color: #64748b; font-weight: normal; text-transform: none;">(Solo supervisor)</span></label>
                            <input type="password" id="loginPassword" class="neon-input" style="width: 100%; padding: 0.9rem; border-radius: 8px; margin-top: 0.4rem; box-sizing: border-box;">
                        </div>
                        <button type="submit" class="neon-btn" style="padding: 1rem; font-size: 1.1rem; margin-top: 0.5rem; width: 100%; border-radius: 8px; display: flex; justify-content: center; align-items: center; gap: 8px;">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
                            Entrar
                        </button>
                        <p id="loginError" style="color: #f43f5e; font-size: 0.9rem; text-align: center; margin-top: 0.5rem; display: none;">Número de empleado no registrado.</p>
                    </form>

                    <!-- REGISTER FORM -->
                    <form id="formRegister" style="display: none; flex-direction: column; gap: 1.2rem;">
                        <div>
                            <label style="color: #38bdf8; font-size: 0.75rem; font-weight: 700; letter-spacing: 1px; text-transform: uppercase;">Nombre Completo</label>
                            <input type="text" id="regFullName" required class="neon-input" style="width: 100%; padding: 0.9rem; border-radius: 8px; margin-top: 0.4rem; box-sizing: border-box;">
                        </div>
                        <div>
                            <label style="color: #38bdf8; font-size: 0.75rem; font-weight: 700; letter-spacing: 1px; text-transform: uppercase;">Usuario <span style="color: #64748b; font-weight: normal; text-transform: none;">(Ej. ALEX)</span></label>
                            <input type="text" id="regName" required class="neon-input" style="width: 100%; padding: 0.9rem; border-radius: 8px; margin-top: 0.4rem; box-sizing: border-box;">
                        </div>
                        <div>
                            <label style="color: #38bdf8; font-size: 0.75rem; font-weight: 700; letter-spacing: 1px; text-transform: uppercase;"># Empleado</label>
                            <input type="text" pattern="[0-9]*" inputmode="numeric" id="regEmp" required class="neon-input" style="width: 100%; padding: 0.9rem; border-radius: 8px; margin-top: 0.4rem; box-sizing: border-box;">
                        </div>
                        <button type="submit" class="neon-btn" style="padding: 1rem; font-size: 1.1rem; margin-top: 0.5rem; width: 100%; border-radius: 8px;">Registrar Cuenta</button>
                        <p id="regError" style="color: #f43f5e; font-size: 0.9rem; text-align: center; margin-top: 0.5rem; display: none;">Este empleado ya está registrado.</p>
                    </form>
                </div>
            </div>
        </div>
    </div>
"""

new_content = content[:start_idx] + new_html + '\n    ' + content[end_idx:]

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(new_content)
print("Updated successfully.")
