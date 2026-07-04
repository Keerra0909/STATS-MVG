import sys

# Try utf-8 first, fallback to latin-1
try:
    with open('index.html', 'r', encoding='utf-8') as f:
        content = f.read()
except UnicodeDecodeError:
    with open('index.html', 'r', encoding='latin-1') as f:
        content = f.read()

# 1. Replace authModal
start_auth = content.find('<div id="authModal"')
end_auth = content.find('<div id="panelSelectionModal"', start_auth)

if start_auth == -1 or end_auth == -1:
    print("authModal markers not found")
    sys.exit(1)

end_auth_actual = content.rfind('<!--', start_auth, end_auth)
if end_auth_actual == -1:
    end_auth_actual = end_auth

auth_html = """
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
            <div style="text-align: center; margin-bottom: 2rem;">
                <div style="width: 60px; height: 60px; background: rgba(15, 23, 42, 0.8); border: 1px solid rgba(56, 189, 248, 0.3); border-radius: 16px; display: flex; justify-content: center; align-items: center; margin: 0 auto 1rem auto; box-shadow: 0 0 20px rgba(56, 189, 248, 0.2);">
                    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="filter: drop-shadow(0 0 5px rgba(56,189,248,0.8));">
                        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
                    </svg>
                </div>
                <h1 class="neon-glow-text" style="font-size: 1.8rem; margin: 0; font-weight: 800;">POWERLINE MVG</h1>
                <p style="color: #64748b; font-size: 0.9rem; margin: 0.3rem 0 0 0; letter-spacing: 0.5px;">Moon Vacation Getaway</p>
            </div>
            <div class="glass-panel" style="width: 100%; overflow: hidden;">
                <div style="display: flex; border-bottom: 1px solid rgba(255,255,255,0.05);">
                    <button type="button" id="tabLogin" style="flex: 1; padding: 1.2rem; background: transparent; border-top: none; border-left: none; border-right: none; font-weight: bold; font-size: 1rem; cursor: pointer; color: white; border-bottom: 3px solid #38bdf8; transition: all 0.3s ease;">Iniciar Sesión</button>
                    <button type="button" id="tabRegister" style="flex: 1; padding: 1.2rem; background: transparent; border-top: none; border-left: none; border-right: none; font-weight: bold; font-size: 1rem; cursor: pointer; color: #9ca3af; border-bottom: 3px solid transparent; transition: all 0.3s ease;">Registrarse</button>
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
content = content[:start_auth] + auth_html + '\n    ' + content[end_auth_actual:]

# 2. Replace welcomeModal
start_lobby = content.find('<div id="welcomeModal"')
end_lobby = content.find('<header class="app-header"', start_lobby)

if start_lobby == -1 or end_lobby == -1:
    print("welcomeModal markers not found")
    sys.exit(1)

lobby_html = """
    <style>
        /* Lobby Picker Neon Styles */
        .lobby-picker-modal {
            background: rgba(3, 5, 10, 0.98) !important;
        }
        .lobby-picker-content {
            background: rgba(16, 25, 43, 0.4) !important;
            backdrop-filter: blur(20px) !important;
            -webkit-backdrop-filter: blur(20px) !important;
            border: 1px solid rgba(255, 255, 255, 0.05) !important;
            border-radius: 16px !important;
            padding: 0 !important;
            width: 100% !important;
            max-width: 700px !important;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.8) !important;
        }
        .lobby-picker-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 1.5rem 2rem;
            border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }
        .lobby-picker-title {
            color: #f8fafc;
            font-size: 1.1rem;
            font-weight: 700;
            margin: 0;
            letter-spacing: 0.5px;
        }
        .lobby-picker-close {
            background: transparent;
            border: none;
            color: #64748b;
            font-size: 1.5rem;
            cursor: pointer;
            transition: 0.2s;
        }
        .lobby-picker-close:hover {
            color: #f8fafc;
        }
        .lobby-cards-container {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 1.5rem;
            padding: 2.5rem 2rem;
        }
        .lobby-card {
            background: rgba(15, 23, 42, 0.3);
            border: 1px solid transparent;
            border-radius: 16px;
            padding: 2.5rem 1rem;
            display: flex;
            flex-direction: column;
            align-items: center;
            cursor: pointer;
            transition: all 0.3s ease;
        }
        .lobby-card-icon {
            width: 64px;
            height: 64px;
            border-radius: 50%;
            display: flex;
            justify-content: center;
            align-items: center;
            margin-bottom: 1.5rem;
            pointer-events: none;
        }
        .lobby-card-text {
            font-weight: 800;
            font-size: 1.1rem;
            letter-spacing: 0.5px;
            pointer-events: none;
        }
        /* Nizuc - Cyan */
        .lobby-card.nizuc {
            border-color: rgba(56, 189, 248, 0.3);
        }
        .lobby-card.nizuc:hover {
            box-shadow: 0 0 30px rgba(56, 189, 248, 0.1) inset;
            border-color: rgba(56, 189, 248, 0.6);
            transform: translateY(-2px);
            background: rgba(15, 23, 42, 0.6);
        }
        .lobby-card.nizuc .lobby-card-icon {
            background: rgba(56, 189, 248, 0.05);
            box-shadow: 0 0 20px rgba(56, 189, 248, 0.2);
        }
        .lobby-card.nizuc .lobby-card-text { color: #38bdf8; }

        /* Sunrise - Pink */
        .lobby-card.sunrise {
            border-color: rgba(244, 63, 94, 0.3);
        }
        .lobby-card.sunrise:hover {
            box-shadow: 0 0 30px rgba(244, 63, 94, 0.1) inset;
            border-color: rgba(244, 63, 94, 0.6);
            transform: translateY(-2px);
            background: rgba(15, 23, 42, 0.6);
        }
        .lobby-card.sunrise .lobby-card-icon {
            background: rgba(244, 63, 94, 0.05);
            box-shadow: 0 0 20px rgba(244, 63, 94, 0.2);
        }
        .lobby-card.sunrise .lobby-card-text { color: #fb7185; }

        /* The Grand - Yellow */
        .lobby-card.grand {
            border-color: rgba(250, 204, 21, 0.3);
        }
        .lobby-card.grand:hover {
            box-shadow: 0 0 30px rgba(250, 204, 21, 0.1) inset;
            border-color: rgba(250, 204, 21, 0.6);
            transform: translateY(-2px);
            background: rgba(15, 23, 42, 0.6);
        }
        .lobby-card.grand .lobby-card-icon {
            background: rgba(250, 204, 21, 0.05);
            box-shadow: 0 0 20px rgba(250, 204, 21, 0.2);
        }
        .lobby-card.grand .lobby-card-text { color: #fde047; }
        
        @media (max-width: 600px) {
            .lobby-cards-container {
                grid-template-columns: 1fr;
                gap: 1rem;
                padding: 1.5rem;
            }
            .lobby-card { padding: 1.5rem 1rem; flex-direction: row; justify-content: flex-start; gap: 1.5rem; }
            .lobby-card-icon { margin-bottom: 0; width: 48px; height: 48px; }
        }
    </style>

    <div id="welcomeModal" class="modal lobby-picker-modal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; justify-content: center; align-items: center; z-index: 9999;">
        <div class="modal-content lobby-picker-content">
            <div class="lobby-picker-header">
                <h2 class="lobby-picker-title">¿En qué lobby vas a operar hoy?</h2>
                <button type="button" id="btnCancelLobby" class="lobby-picker-close" style="display: none;">&times;</button>
            </div>
            
            <div class="lobby-cards-container">
                <!-- NIZUC -->
                <button type="button" class="lobby-card nizuc btn-lobby-select" data-lobby="NIZUC" style="appearance: none; outline: none;" onclick="forceLobby('NIZUC')">
                    <div class="lobby-card-icon">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="filter: drop-shadow(0 0 5px rgba(56,189,248,0.6));"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                    </div>
                    <span class="lobby-card-text">NIZUC</span>
                </button>

                <!-- SUNRISE -->
                <button type="button" class="lobby-card sunrise btn-lobby-select" data-lobby="SUNRISE" style="appearance: none; outline: none;" onclick="forceLobby('SUNRISE')">
                    <div class="lobby-card-icon">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fb7185" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="filter: drop-shadow(0 0 5px rgba(244,63,94,0.6));"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                    </div>
                    <span class="lobby-card-text">SUNRISE</span>
                </button>

                <!-- THE GRAND -->
                <button type="button" class="lobby-card grand btn-lobby-select" data-lobby="THE GRAND" style="appearance: none; outline: none;" onclick="forceLobby('THE GRAND')">
                    <div class="lobby-card-icon">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fde047" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="filter: drop-shadow(0 0 5px rgba(250,204,21,0.6));"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                    </div>
                    <span class="lobby-card-text">THE GRAND</span>
                </button>
            </div>

            <div style="padding: 0 2rem 2rem 2rem; display: flex; justify-content: center;">
                <button type="button" id="btnAdminPanelWelcome" class="btn btn-secondary" style="padding: 0.8rem 2rem; border-color: #334155; color: #94a2b8; background: transparent; transition: 0.2s; font-weight: 600; border-radius: 8px;">Ir a Paneles</button>
            </div>
        </div>
    </div>
"""
content = content[:start_lobby] + lobby_html + '\n    ' + content[end_lobby:]

# Inject forceLobby script to HEAD
force_script = """
    <script>
        function forceLobby(lobby) {
            localStorage.setItem('powerline_current_lobby', lobby);
            const modal = document.getElementById('welcomeModal');
            if(modal) modal.style.display = 'none';
            location.reload();
        }
        if (localStorage.getItem('powerline_current_lobby') === 'null') {
            localStorage.removeItem('powerline_current_lobby');
        }
    </script>
</head>
"""
content = content.replace('</head>', force_script)

# Make sure to write as utf-8 so JS/CSS encoding plays nice
with open('index.html', 'w', encoding='utf-8') as f:
    f.write(content)
print("Updated successfully.")
