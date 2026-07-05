import re

with open("index.html", "r", encoding="utf-8") as f:
    content = f.read()

pattern = re.compile(r'<!-- MODAL DE DESCARGA DE IMAGEN PARA WHATSAPP -->.*?</div>\s*</div>\s*<script>', re.DOTALL)

replacement = """<!-- MODAL DE DESCARGA DE IMAGEN PARA WHATSAPP -->
    <div id="whatsappModal" class="modal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; justify-content: center; align-items: center; background: rgba(0, 0, 0, 0.95); z-index: 9999; backdrop-filter: blur(10px);">
        <div class="modal-content" style="width: 90%; max-width: 600px; text-align: center; padding: 2.5rem; background: #0f172a; border: 1px solid rgba(6, 182, 212, 0.3); border-radius: 16px; box-shadow: 0 0 40px rgba(6, 182, 212, 0.15);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 1rem;">
                <h2 style="font-size: 1.5rem; color: #fff; margin: 0; font-weight: 700;">Finalizar Día</h2>
                <button onclick="document.getElementById('btnCancelWhatsapp').click()" style="background:none; border:none; color: var(--text-muted); cursor: pointer; font-size: 1.5rem;">&times;</button>
            </div>
            
            <p style="color: var(--text-muted); margin-bottom: 1.5rem; font-size: 0.95rem; text-align: left;">
                ¡Tu hoja está lista! Revisa la vista previa generada. Puedes descargar la imagen para enviarla a tu grupo de WhatsApp y luego iniciar un nuevo día.
            </p>
            
            <!-- Vista Previa de la Imagen Generada -->
            <div style="background: rgba(0,0,0,0.5); border-radius: 12px; padding: 1rem; margin-bottom: 2rem; border: 1px solid rgba(255,255,255,0.05);">
                <img id="whatsappPreviewImg" src="" style="width: 100%; max-height: 450px; object-fit: contain; display: none;">
                <div id="loadingCapture" style="color: #06b6d4; font-size: 1.1rem; padding: 3rem 0; font-weight: bold; animation: pulse 1.5s infinite;">Generando fotografía... &#x1F4F8;</div>
            </div>
            
            <div style="display: flex; gap: 1rem; justify-content: flex-end; align-items: center;">
                <button id="btnCancelWhatsapp" class="btn btn-secondary" style="padding: 0.8rem 1.5rem; border-radius: 8px; font-weight: 600;">Cancelar</button>
                <button id="btnDownloadImage" style="padding: 0.8rem 1.5rem; background: #10b981; color: #fff; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; display: flex; align-items: center; gap: 0.5rem;"><i class="fa fa-download"></i> Descargar Foto</button>
                <button id="btnCloseWhatsapp" style="padding: 0.8rem 1.5rem; background: #3b82f6; color: #fff; border: none; border-radius: 8px; cursor: pointer; font-weight: 600;">Cerrar e Iniciar Nuevo Día</button>
            </div>
        </div>
    </div>

    <!-- CONTENEDOR OCULTO PARA REPORTE DE WHATSAPP -->
    <div style="position: absolute; top: 0; left: 0; z-index: -100; opacity: 0.01; pointer-events: none;">
        <div id="export-container" style="background: #0f172a; color: #f8fafc; width: 800px; padding: 2.5rem; box-sizing: border-box; font-family: 'Inter', sans-serif; border-radius: 20px; border: 1px solid rgba(59,130,246,0.3);">
            <div style="text-align: center; margin-bottom: 2rem;">
                <h1 id="export-lobby-title" style="color: #38bdf8; font-size: 2.5rem; font-weight: 900; margin: 0; letter-spacing: 2px;">LOBBY</h1>
                <h2 id="export-date" style="color: #94a3b8; margin: 0.5rem 0 0 0; font-size: 1.1rem; font-weight: 500;">FECHA</h2>
            </div>
            
            <div style="display: flex; gap: 1rem; justify-content: space-between; margin-bottom: 2.5rem;">
                <div style="background: #1e293b; border-radius: 12px; padding: 1.5rem 1rem; text-align: center; flex: 1; border: 1px solid rgba(255,255,255,0.05);">
                    <div style="color: #94a3b8; font-size: 0.75rem; font-weight: 700; margin-bottom: 0.5rem; letter-spacing: 1px;">AFECTAS</div>
                    <div id="export-afectas" style="color: #fbbf24; font-size: 1.8rem; font-weight: 900;">0</div>
                </div>
                <div style="background: #1e293b; border-radius: 12px; padding: 1.5rem 1rem; text-align: center; flex: 1; border: 1px solid rgba(255,255,255,0.05);">
                    <div style="color: #94a3b8; font-size: 0.75rem; font-weight: 700; margin-bottom: 0.5rem; letter-spacing: 1px;">CONTACT</div>
                    <div id="export-contactadas" style="color: #38bdf8; font-size: 1.8rem; font-weight: 900;">0</div>
                </div>
                <div style="background: #1e293b; border-radius: 12px; padding: 1.5rem 1rem; text-align: center; flex: 1; border: 1px solid rgba(255,255,255,0.05);">
                    <div style="color: #94a3b8; font-size: 0.75rem; font-weight: 700; margin-bottom: 0.5rem; letter-spacing: 1px;">NO CONT.</div>
                    <div id="export-nocontables" style="color: #f87171; font-size: 1.8rem; font-weight: 900;">0</div>
                </div>
                <div style="background: #1e293b; border-radius: 12px; padding: 1.5rem 1rem; text-align: center; flex: 1; border: 1px solid rgba(255,255,255,0.05);">
                    <div style="color: #94a3b8; font-size: 0.75rem; font-weight: 700; margin-bottom: 0.5rem; letter-spacing: 1px;">VENTAS</div>
                    <div id="export-ventas" style="color: #34d399; font-size: 1.8rem; font-weight: 900;">0</div>
                </div>
                <div style="background: #1e293b; border-radius: 12px; padding: 1.5rem 1rem; text-align: center; flex: 1; border: 1px solid rgba(255,255,255,0.05);">
                    <div style="color: #94a3b8; font-size: 0.75rem; font-weight: 700; margin-bottom: 0.5rem; letter-spacing: 1px;">CIERRE</div>
                    <div id="export-cierre" style="color: #c084fc; font-size: 1.8rem; font-weight: 900;">0.0%</div>
                </div>
            </div>

            <div id="export-lobby-stats" style="margin-bottom: 2.5rem;">
                <!-- Auto-populated from app.ts -->
            </div>

            <div id="export-reportadas">
                <!-- Auto-populated from app.ts -->
            </div>
        </div>
    </div>
    <script>"""

if pattern.search(content):
    content = pattern.sub(replacement, content)
    with open("index.html", "w", encoding="utf-8") as f:
        f.write(content)
    print("Replaced index.html")
else:
    print("Pattern not found in index.html")
