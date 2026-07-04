import sys

with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

start_marker = '<div id="welcomeModal"'
end_marker = '<!-- MODAL DE SELECCIÓN DE REPORTE'
end_marker_alt = '<!-- MODAL DE '

start_idx = content.find(start_marker)
if start_idx == -1:
    print("Start marker not found.")
    sys.exit(1)

# Find the exact closing div of welcomeModal
# It's right before the next modal comment
end_idx = content.find(end_marker, start_idx)
if end_idx == -1:
    end_idx = content.find('<!-- MODAL', start_idx + 100)
    if end_idx == -1:
        print("End marker not found.")
        sys.exit(1)

new_html = """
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
        }
        .lobby-card-text {
            font-weight: 800;
            font-size: 1.1rem;
            letter-spacing: 0.5px;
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
                <button id="btnCancelLobby" class="lobby-picker-close" style="display: none;">&times;</button>
            </div>
            
            <div class="lobby-cards-container">
                <!-- NIZUC -->
                <button class="lobby-card nizuc btn-lobby-select" data-lobby="NIZUC" style="appearance: none; outline: none;">
                    <div class="lobby-card-icon">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="filter: drop-shadow(0 0 5px rgba(56,189,248,0.6));"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                    </div>
                    <span class="lobby-card-text">NIZUC</span>
                </button>

                <!-- SUNRISE -->
                <button class="lobby-card sunrise btn-lobby-select" data-lobby="SUNRISE" style="appearance: none; outline: none;">
                    <div class="lobby-card-icon">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fb7185" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="filter: drop-shadow(0 0 5px rgba(244,63,94,0.6));"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                    </div>
                    <span class="lobby-card-text">SUNRISE</span>
                </button>

                <!-- THE GRAND -->
                <button class="lobby-card grand btn-lobby-select" data-lobby="THE GRAND" style="appearance: none; outline: none;">
                    <div class="lobby-card-icon">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fde047" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="filter: drop-shadow(0 0 5px rgba(250,204,21,0.6));"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                    </div>
                    <span class="lobby-card-text">THE GRAND</span>
                </button>
            </div>

            <div style="padding: 0 2rem 2rem 2rem; display: flex; justify-content: center;">
                <button id="btnAdminPanelWelcome" class="btn btn-secondary" style="padding: 0.8rem 2rem; border-color: #334155; color: #94a2b8; background: transparent; transition: 0.2s; font-weight: 600; border-radius: 8px;">Ir a Paneles</button>
            </div>
        </div>
    </div>
"""

new_content = content[:start_idx] + new_html + '\n    ' + content[end_idx:]

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(new_content)
print("Updated successfully.")
