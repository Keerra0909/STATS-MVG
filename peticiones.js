<!DOCTYPE html>

<html lang="es">

<head>

    <meta charset="UTF-8">

    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Powerline MVG | Prototipo Interactivo</title>

    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">

    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">

    <link href="https://fonts.googleapis.com/css2?family=Courier+Prime:ital,wght@0,400;0,700;1,400;1,700&display=swap" rel="stylesheet">

    <link rel="stylesheet" href="style-crm.css?v=1782854566892">

    <!-- Firebase JS SDK (v8) para máxima compatibilidad web -->

    <script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js"></script>

    <script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-database.js"></script>

    <script src="html2canvas.min.js"></script>

</head>

<body>

    <!-- MODAL DE AUTENTICACIÓN -->

    <div id="authModal" class="modal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; justify-content: center; align-items: center; background: rgba(0, 0, 0, 0.98); z-index: 10000;">

        <div class="modal-content" style="max-width: 450px; width: 100%; background: var(--bg-elevated); border: 1px solid var(--border-color); border-radius: 12px; overflow: hidden; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);">

            <div style="display: flex; border-bottom: 1px solid #2D2D2D;">

                <button id="tabLogin" style="flex: 1; padding: 1rem; background: transparent; border: none; color: var(--text-main); font-weight: bold; font-size: 1.1rem; cursor: pointer; border-bottom: 3px solid var(--primary); transition: 0.3s;">Iniciar Sesión</button>

                <button id="tabRegister" style="flex: 1; padding: 1rem; background: transparent; border: none; color: var(--text-muted); font-weight: bold; font-size: 1.1rem; cursor: pointer; border-bottom: 3px solid transparent; transition: 0.3s;">Registrarse</button>

            </div>

            

            <div style="padding: 2rem;">

                <h2 style="font-size: 1.8rem; color: var(--text-main); margin-bottom: 0.5rem; text-align: center;">Bienvenido a MVG</h2>

                

                <!-- LOGIN FORM -->

                <form id="formLogin" style="display: flex; flex-direction: column; gap: 1rem;">

                    <div>

                        <label style="color: var(--text-muted); font-size: 0.9rem;">Número de Empleado</label>

                        <input type="text" pattern="[0-9]*" inputmode="numeric" id="loginEmp" required style="width: 100%; padding: 0.8rem; background: #2D2D2D; border: 1px solid #4b5563; border-radius: 8px; color: var(--text-main); margin-top: 0.2rem;">

                    </div>

                    <div>

                        <label style="color: var(--text-muted); font-size: 0.9rem;">Contraseña (Solo aplica para supervisor)</label>

                        <input type="password" id="loginPassword" style="width: 100%; padding: 0.8rem; background: #2D2D2D; border: 1px solid #4b5563; border-radius: 8px; color: var(--text-main); margin-top: 0.2rem;">

                    </div>

                    <button type="submit" class="btn btn-primary" style="padding: 1rem; font-size: 1.1rem; margin-top: 1rem; width: 100%;">Entrar</button>

                    <p id="loginError" style="color: #ef4444; font-size: 0.9rem; text-align: center; margin-top: 0.5rem; display: none;">Número de empleado no registrado.</p>

                </form>



                <!-- REGISTER FORM -->

                <form id="formRegister" style="display: none; flex-direction: column; gap: 1rem;">

                    <div>

                        <label style="color: var(--text-muted); font-size: 0.9rem;">Nombre Completo</label>

                        <input type="text" id="regFullName" required style="width: 100%; padding: 0.8rem; background: #2D2D2D; border: 1px solid #4b5563; border-radius: 8px; color: var(--text-main); margin-top: 0.2rem;">

                    </div>

                    <div>

                        <label style="color: var(--text-muted); font-size: 0.9rem;">Usuario (Ej. ALEX, NANCY)</label>

                        <input type="text" id="regName" required style="width: 100%; padding: 0.8rem; background: #2D2D2D; border: 1px solid #4b5563; border-radius: 8px; color: var(--text-main); margin-top: 0.2rem;">

                    </div>

                    <div>

                        <label style="color: var(--text-muted); font-size: 0.9rem;"># Empleado (Tu Identificador)</label>

                        <input type="text" pattern="[0-9]*" inputmode="numeric" id="regEmp" required style="width: 100%; padding: 0.8rem; background: #2D2D2D; border: 1px solid #4b5563; border-radius: 8px; color: var(--text-main); margin-top: 0.2rem;">

                    </div>

                    <button type="submit" class="btn btn-primary" style="padding: 1rem; font-size: 1.1rem; margin-top: 1rem; width: 100%;">Registrar Cuenta</button>

                    <p id="regError" style="color: #ef4444; font-size: 0.9rem; text-align: center; margin-top: 0.5rem; display: none;">Este empleado ya está registrado.</p>

                </form>

            </div>

        </div>

    </div>

    <!-- MODAL DE SELECCIÓN DE PANEL -->

    <div id="panelSelectionModal" class="modal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; justify-content: center; align-items: center; background: rgba(0, 0, 0, 0.95); z-index: 10000;">

        <div class="modal-content" style="max-width: 450px; width: 100%; background: var(--bg-elevated); border: 1px solid var(--border-color); border-radius: 12px; overflow: hidden; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5); padding: 2rem; text-align: center;">

            <h2 style="font-size: 1.8rem; color: var(--text-main); margin-bottom: 0.5rem; margin-top: 0;">&#128194; Selecciona un Panel</h2>

            <p style="color: var(--text-muted); margin-bottom: 2rem; font-size: 1.1rem;">Elige la sección a la que deseas ingresar.</p>

            

            <div style="display: flex; flex-direction: column; gap: 1rem;">

                <button id="btnSelectSupervisores" class="btn btn-primary" style="display: none; padding: 1.2rem; font-size: 1.1rem; background: linear-gradient(135deg, #f8fafc, #2563eb); border: none;">&#128202; Panel de Supervisores</button>

                <button id="btnSelectVendedores" class="btn btn-secondary" style="padding: 1.2rem; font-size: 1.1rem; border-color: #10b981; color: rgba(16, 185, 129, 0.05); background: transparent; border: 1px solid rgba(16, 185, 129, 0.05)">&#129489;&#8205;&#128188; Panel de Vendedores</button>

            </div>

            

            <div style="margin-top: 2rem;">

                <button id="btnClosePanelModal" class="btn-modal btn-cancel" style="width: auto; padding: 0.5rem 2rem;">Cerrar</button>

            </div>

        </div>

    </div>



    <!-- MODAL DE BIENVENIDA OBLIGATORIO -->

    <div id="welcomeModal" class="modal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; justify-content: center; align-items: center; background: rgba(0, 0, 0, 0.95); z-index: 9999;">

        <div class="modal-content" style="max-width: 500px; max-height: 90vh; overflow-y: auto; text-align: center; padding: 2rem; background: var(--bg-elevated); border: 1px solid var(--border-color); border-radius: 12px;">

            <h2 style="font-size: 2rem; color: var(--text-main); margin-bottom: 0.5rem;"> En qué lobby vas a operar hoy?</h2>

            <p style="color: var(--text-muted); margin-bottom: 2rem; font-size: 1.1rem;">Selecciona tu locación para desbloquear el sistema.</p>

            

            <div style="display: flex; flex-direction: column; gap: 0.5rem;">

                                <button class="btn btn-lobby-select" data-lobby="THE GRAND" style="background: transparent; font-size: 1.2rem; padding: 1rem; color: #ec4899; border: 1px solid #ec4899; border-radius: 12px; cursor: pointer; font-weight: bold; transition: 0.2s">&#x1F4CD; LOBBY THE GRAND</button>

                <button class="btn btn-lobby-select" data-lobby="SUNRISE" style="background: transparent; font-size: 1.2rem; padding: 1rem; color: var(--primary); border: 1px solid var(--primary); border-radius: 12px; cursor: pointer; font-weight: bold; transition: 0.2s">&#x1F4CD; LOBBY SUNRISE</button>

                <button class="btn btn-lobby-select" data-lobby="NIZUC" style="background: transparent; font-size: 1.2rem; padding: 1rem; color: #8b5cf6; border: 1px solid #8b5cf6; border-radius: 12px; cursor: pointer; font-weight: bold; transition: 0.2s">&#x1F4CD; LOBBY NIZUC</button>

            </div>

            

            <div style="margin-top: 2rem; display: flex; flex-direction: column; gap: 1rem;">

                <button id="btnCancelLobby" class="btn btn-secondary" style="display: none; padding: 1rem; border-color: #4b5563; color: var(--text-main);">Cancelar</button>

                <button id="btnAdminPanelWelcome" class="btn btn-secondary" style="padding: 1rem; border-color: #4b5563; color: var(--text-main);"> Ir a Paneles</button>

            </div>

        </div>

    </div>



    <header class="app-header" style="flex-wrap: wrap; gap: 0.5rem; padding: 0.6rem 1rem;">

        <div style="display: flex; align-items: center; gap: 0.8rem; flex-wrap: wrap;">

            <h1 style="font-size: 1rem; margin: 0; white-space: nowrap;">MOON VACATION GETAWAY</h1>

            <div style="display: flex; align-items: center; gap: 0.4rem;">

                <button id="lobbyBadge" class="btn" style="display: none; font-size: 0.8rem; padding: 0.3rem 0.6rem; border: 1px solid rgba(255,255,255,0.2); color: var(--text-main); align-items: center; gap: 0.3rem; transition: 0.2s;" onmouseover="this.style.borderColor='white'" onmouseout="this.style.borderColor='rgba(255,255,255,0.2)'">

                    <span>&#x1F4CD; LOBBY</span>

                    <span style="font-size: 0.85rem; background: rgba(0,0,0,0.3); padding: 1px 4px; border-radius: 4px;">Cambiar</span>

                </button>

                <div id="connectionStatus" class="status-indicator offline" title="Estado de conexi&#xF3;n" style="display: none; align-items: center; gap: 0.4rem; padding: 0.3rem 0.5rem; border-radius: 6px; font-size: 0.75rem; color: #fff;">

                    <span class="status-dot" style="width: 8px; height: 8px; border-radius: 50%; background: #ef4444;"></span>

                    <span class="status-text">Offline</span>

                </div>

            </div>

            <span id="currentDateDisplay" style="color: var(--text-muted); font-size: 0.85rem; font-weight: 500; border-left: 1px solid #2D2D2D; padding-left: 0.8rem;"></span>

            <span id="currentUserDisplay" title="Haz clic para cambiar de vendedor" style="color: #60a5fa; font-size: 0.85rem; font-weight: 700; border-left: 1px solid #2D2D2D; padding-left: 0.8rem; cursor: pointer; display: flex; align-items: center; gap: 4px;">&#x1F464; <span id="currentUserName">Vendedor</span></span>

        </div>

        <div style="display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap;">

            <button id="themeToggleBtn" class="btn btn-secondary" title="Modo Oscuro/Claro" style="font-size: 1rem; padding: 0.2rem 0.5rem; border-radius: 50%;">&#x2600;&#xFE0F;</button>

            <button id="btnSettings" class="btn btn-secondary" title="Configuraci&#xF3;n" style="font-size: 1rem; padding: 0.2rem 0.5rem; border-radius: 50%;">&#x2699;&#xFE0F;</button>

            <button id="btnLogout" class="btn btn-secondary" style="border-color: #ef4444; color: #ef4444; border-radius: 6px; font-size: 0.8rem; padding: 0.3rem 0.6rem;">&#x1F6AA; Salir</button>

            <button id="btnSupervisorBell" class="btn btn-secondary" title="Peticiones de Edición" style="position: relative; border-radius: 6px; font-size: 1rem; padding: 0.2rem 0.5rem; display: none;">

                &#x1F514;

                <span id="supervisorBellBadge" style="position: absolute; top: -5px; right: -5px; background: #ef4444; color: var(--text-main); border-radius: 50%; font-size: 0.8rem; width: 16px; height: 16px; display: flex; align-items: center; justify-content: center; font-weight: bold; display: none;">0</span>

            </button>

            <button id="btnAdminPanel" class="btn btn-secondary" style="border-radius: 6px; font-size: 0.8rem; padding: 0.3rem 0.6rem;">&#x1F4C2; Paneles</button>

            <button id="btnGuardarProgreso" class="btn btn-primary" style="border-radius: 6px; font-size: 0.8rem; padding: 0.3rem 0.7rem;">Guardar</button>

            <input type="text" id="inputConfirmDone" placeholder="Escribe DONE..." style="display: none; padding: 0.4rem; border-radius: 6px; border: 1px solid var(--border-color); text-align: center; width: 100px; font-weight: bold; font-size: 0.8rem;">

            <button id="btnNewDay" class="btn btn-danger" style="border-radius: 6px; font-size: 0.8rem; padding: 0.3rem 0.7rem;">Finalizar D&#xED;a</button>

        </div>

    </header>

    <main class="dashboard">

        

        <!-- BARRA DE ACCIÓN SUPERIOR -->

        <div class="action-bar" style="grid-column: 1 / -1; display:flex; align-items:center; justify-content: flex-end; gap: 1rem; flex-wrap: wrap;">

            

            <!-- Botones de accion a la derecha -->

            <div class="action-buttons" style="flex-shrink: 0; display:flex; gap:0.5rem; flex-wrap:wrap; justify-content:flex-end;">

                <button id="btnOpenLinkModal" class="btn-action btn-link">&#x1F517; Agregar Venta Link</button>

                <button id="btnOpenReportModal" class="btn-action btn-report">&#x1F6A9; Reportar Habitaci&#xF3;n</button>

                <button id="btnOpenDiamanteModal" class="btn-action" style="color: #9333ea; border: 1px solid #9333ea; background: transparent">&#x1F48E; Diamantes</button>

            </div>

        </div>

        <!-- QUOTE OF THE DAY (OPCION 3) -->

        <div style="grid-column: 1 / -1; text-align: center; margin-bottom: 1rem; padding: 1rem; background: rgba(0,0,0,0.2); border-radius: 12px; border: 1px dashed rgba(251, 191, 36, 0.3);">

            <div style="color:#fcd34d; font-size: 0.9rem; font-weight:bold; letter-spacing:2px; margin-bottom:0.5rem; display:flex; justify-content:center; align-items:center; gap:0.5rem;">

                <span>&#x1F4A1;</span> QUOTE OF THE DAY <span>&#x1F4A1;</span>

            </div>

            <div style="position: relative; display: inline-block; width: 80%; max-width: 800px;">

                <span style="position: absolute; left: -30px; top: -10px; font-size: 3rem; color: rgba(251, 191, 36, 0.2); font-family: serif;">"</span>

                <input type="text" id="inputQuote" placeholder="ESCRIBE AQUI LA FRASE DEL DIA..." style="background:transparent; border:none; color:#fbbf24; font-size:1.8rem; font-weight:bold; font-style:italic; text-align:center; width:100%; outline:none; text-shadow: 0 0 10px rgba(251, 191, 36, 0.4);">

                <span style="position: absolute; right: -30px; bottom: -20px; font-size: 3rem; color: rgba(251, 191, 36, 0.2); font-family: serif;">"</span>

            </div>

            <div id="quoteAuthorDisplay" style="color: var(--text-muted); font-size: 0.8rem; font-weight: normal; margin-top: 0.5rem; font-style: italic;"></div>

        </div>

        

        <!-- POWERLINE MVG como título de sección -->

        <div style="grid-column: 1 / -1; text-align: center; padding: 0.3rem 0 0.5rem;">

            <h2 style="color: var(--text-main); font-size: 1.6rem; font-weight: 800; margin: 0; letter-spacing: 2px; text-transform: uppercase; text-shadow: 0 0 20px rgba(59,130,246,0.5);">POWERLINE MVG</h2>

        </div>



        <!-- STATS BOARD -->

        <section class="left-col">

            <!-- Tabla Principal -->

            <div class="main-table-container">

                <table class="data-table" id="mainTable">

                    <thead>

                        <tr>

                            <th>EXP.C</th>

                            <th>BB</th>

                            <th>#</th>

                            <th>NOMBRE</th>

                            <th>ROOM</th>

                            <th>AGENCY</th>

                            <th>VTS</th>

                            <th>ARPÓN</th>

                            <th>&#128274;</th>

                        </tr>

                    </thead>

                    <tbody id="mainTableBody">

                        <!-- Filas generadas por JS -->

                    </tbody>

                </table>

                <div style="text-align: center; margin-top: 1rem; margin-bottom: 1rem;">

                    <button id="btnAddMainRow" class="btn btn-secondary" style="font-size: 1.2rem; padding: 0.5rem 2rem; border-radius: 8px;">&#10133; Agregar Fila Manual</button>

                </div>

            </div>



            <!-- ESTADISTICAS (Movido aquí) -->

            <div class="stats-card horizontal-stats">

                <div class="stat-item">

                    <span class="stat-label">PAREJAS AFECTAS</span>

                    <input type="number" id="inputAfectas" class="stat-input" value="0" min="0">

                </div>

                <div class="stat-item">

                    <span class="stat-label">CONTACTADAS</span>

                    <span id="statContactadas" class="stat-value">0</span>

                </div>

                <div class="stat-item">

                    <span class="stat-label">NO CONTABLES</span>

                    <span id="statNoContables" class="stat-value">0</span>

                </div>

                <div class="stat-item">

                    <span class="stat-label">VENTAS</span>

                    <span id="statVentas" class="stat-value">0</span>

                </div>

                <div class="stat-item highlight">

                    <span class="stat-label">% CIERRE</span>

                    <span id="statCierre" class="stat-value">0.00%</span>

                </div>

            </div>

        </section>



                  <!-- LADO DERECHO -->

          <section class="side-tables-container" style="display:flex; flex-direction:column;">

              

              <!-- TABLA SUPERIOR DERECHA (Más larga) -->

            <div class="card-wrapper">

                <h3 class="section-title text-center" style="margin-top: 0;">VENTAS DETALLE</h3>

                <div class="top-right-table-container">

                    <table class="data-table small-table" id="topRightTable">

                        <thead>

                            <tr>

                                <th>#</th>

                                <th>NOMBRE</th>

                                <th>ADS</th>

                                <th>LINK</th>

                                <th>EXP.C</th>

                                <th>ARP.</th>

                            </tr>

                        </thead>

                        <tbody id="topRightTableBody">

                            <!-- Filas auto-generadas -->

                        </tbody>

                    </table>

                </div>

            </div>



            <!-- TABLA LOBBY (BOTTOM RIGHT) -->

            <div class="card-wrapper lobby-card">

                <h3 class="section-title text-center" style="margin-top: 0;">VENTAS / STATS</h3>

                <div class="lobby-table-container">

                    <table class="data-table small-table" id="lobbyTable">

                        <thead>

                            <tr>

                                <th>#</th>

                                <th>NOMBRE</th>

                                <th>SHOTS</th>

                                <th>VENTAS</th>

                                <th>ADS</th>

                                <th>ARPÓN</th>

                                <th style="border-left: 2px double var(--border-color); color: #a78bfa;">EXP.C</th>

                            </tr>

                        </thead>

                        <tbody id="lobbyTableBody">

                            <!-- Filas auto-generadas -->

                        </tbody>

                    </table>

                </div>

            </div>

        </section>



        <!-- TABLA INFERIOR DE REPORTES -->

        <div class="reports-section" style="display: flex; gap: 1rem; justify-content: center; width: 100%; max-width: 1400px; margin: 0 auto; margin-top: 2rem; flex-wrap: wrap;">

            <!-- NO CONTABLES -->

            <div style="flex: 1; min-width: 280px;">

                <h3 style="color: var(--primary); text-align: center; margin-bottom: 1rem;">&#128203; NO CONTABLES</h3>

                <table class="data-table" style="width: 100%; margin: 0 auto;">

                    <thead>

                        <tr>

                            <th>#</th>

                            <th>HAB / ID</th>

                            <th>MOTIVO</th>

                            <th>ACCIÓN</th>

                        </tr>

                    </thead>

                    <tbody id="reportsTableLeft">

                        <!-- Llenado por JS -->

                    </tbody>

                </table>

            </div>

            <!-- REPORTADAS -->

            <div style="flex: 1; min-width: 280px;">

                <h3 style="color: var(--primary); text-align: center; margin-bottom: 1rem;">&#128221; REPORTADAS</h3>

                <table class="data-table" style="width: 100%; margin: 0 auto;">

                    <thead>

                        <tr>

                            <th>#</th>

                            <th>HAB / ID</th>

                            <th>MOTIVO</th>

                            <th>ACCIÓN</th>

                        </tr>

                    </thead>

                    <tbody id="reportsTableRight">

                        <!-- Llenado por JS -->

                    </tbody>

                </table>

            </div>

            <!-- DIAMANTES -->

            <div style="flex: 1; min-width: 280px;">

                <h3 style="color: #9333ea; text-align: center; margin-bottom: 1rem;">&#128142; DIAMANTES</h3>

                <table class="data-table" style="width: 100%; margin: 0 auto;">

                    <thead>

                        <tr>

                            <th>#</th>

                            <th>ROOM</th>

                            <th>SALIDA</th>

                            <th>ACCIÓN</th>

                        </tr>

                    </thead>

                    <tbody id="diamantesTable">

                        <!-- Llenado por JS -->

                    </tbody>

                </table>

            </div>

        </div>



    </main>



    <!-- MODALES -->

    <div id="linkModal" class="modal-overlay hidden">

        <div class="modal-content">

            <h3 style="color:var(--primary); margin-top:0;"> Agregar Venta Link</h3>

            <div class="modal-body">

                <select id="inputLinkName" class="stat-input" style="width:100%; margin-bottom:1rem; font-size:1rem; font-weight:600; cursor:pointer;">

                    <option value="">-- Selecciona vendedor --</option>

                </select>

                <div style="display:flex; align-items:center; justify-content: flex-end; margin-top:0.5rem;">

                    <span style="color: var(--text-main); font-size: 0.9rem;">Cantidad de Links:</span>

                    <select id="valLinkQty" class="stat-input" style="width:100px; font-size:1.1rem; font-weight:bold; text-align:center; cursor:pointer;">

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

                        <option value="11">11</option>

                        <option value="12">12</option>

                        <option value="13">13</option>

                        <option value="14">14</option>

                        <option value="15">15</option>

                        <option value="16">16</option>

                        <option value="17">17</option>

                        <option value="18">18</option>

                        <option value="19">19</option>

                        <option value="20">20</option>

                    </select>

                </div>

            </div>

            

            <div id="linkListContainer" style="margin-top: 1rem; border-top: 1px solid #2D2D2D; padding-top: 1rem; display: none;">

                <h4 style="color: var(--text-muted); margin-top:0; margin-bottom: 0.5rem; font-size: 0.85rem;">LINKS AGREGADOS</h4>

                <div id="linkList" style="display:flex; flex-direction:column; gap:0.5rem; max-height:150px; overflow-y:auto;"></div>

            </div>



            <div class="modal-footer" style="margin-top:1.5rem;">

                <button id="btnCancelLink" class="btn-modal btn-cancel">Cerrar</button>

                <button id="btnSaveLink" class="btn-modal btn-primary">Guardar / Agregar</button>

            </div>

        </div>

    </div>



    <div id="reportModal" class="modal-overlay hidden">

        <div class="modal-content">

            <h3 style="color:#ef4444; margin-top:0;">&#x1F6A9; Reportar Habitación</h3>

            <div class="modal-body">

                <input type="number" inputmode="numeric" pattern="[0-9]*" id="inputReportRoom" class="stat-input" placeholder="# de Habitación..." style="width:100%; margin-bottom:1rem;">

                <select id="selectReportReason" class="stat-input" style="width:100%;">



                    <option value="">Selecciona el motivo...</option>

                    <option value="COLGADOS">COLGADOS</option>

                    <option value="EARLIES DE MAÑANA">EARLIES DE MAÑANA</option>

                    <option value="CHECKED OUT">CHECKED OUT</option>

                    <option value="LATE CHECKOUT">LATE CHECKOUT</option>

                    <option disabled>----------</option>

                    <optgroup label="NO CONTABLES">

                        <option value="BENEFICIARIO">BENEFICIARIO</option>

                        <option value="EXTENSIONS">EXTENSIONS</option>

                        <option value="NEW MEMBER">NEW MEMBER</option>

                            <option value="NO SHOW">NO SHOW</option>

                        <option value="REPETIDA">REPETIDA</option>

                        <option value="SOCIO">SOCIO</option>

                    </optgroup>

                </select>

            </div>

            <div class="modal-footer">

                <button id="btnCancelReport" class="btn-modal btn-cancel">Cancelar</button>

                <button id="btnSaveReport" class="btn-modal btn-save">Guardar</button>

            </div>

        </div>

    </div>



        <!-- MODAL DIAMANTES -->

    <div id="diamanteModal" class="modal-overlay hidden">

        <div class="modal-content" style="max-width: 400px;">

            <h3 style="color: #a855f7; margin-top: 0; margin-bottom: 1.5rem; display: flex; align-items: center; gap: 0.5rem; font-size: 1.3rem;"> Agregar Diamante

            </h3>

            <div class="modal-body">

                <div style="margin-bottom: 1rem;">

                    <label style="color: var(--text-muted); font-size: 0.8rem; font-weight: bold; letter-spacing: 1px; display: block; margin-bottom: 0.5rem;">NO. HABITACIÓN</label>

                    <input type="number" inputmode="numeric" pattern="[0-9]*" id="diamanteRoom" class="stat-input"

                        placeholder="Ej. 1204..." style="width: 100%;">

                </div>

                <div>

                    <label style="color: var(--text-muted); font-size: 0.8rem; font-weight: bold; letter-spacing: 1px; display: block; margin-bottom: 0.5rem;">HORARIO DE SALIDA</label>

                    <select id="diamanteTime" class="stat-input" style="width: 100%; cursor: pointer;">

                        <option value="">Selecciona el horario...</option>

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

            <div class="modal-footer" style="margin-top: 1.5rem;">

                <button id="btnCancelDiamante" class="btn-modal btn-cancel">Cancelar</button>

                <button id="btnSaveDiamante" class="btn-modal btn-save" style="background: transparent; border: 1px solid #9333ea; color: #9333ea">Guardar 💾</button>

            </div>

        </div>

    </div>



    <!-- MODAL SELECTOR DE USUARIO (Otro...) -->

    <div id="userPickerModal" class="modal-overlay hidden" style="z-index:9999;">

        <div class="modal-content" style="max-width:300px;">

            <h3 style="color:var(--primary);margin-top:0;margin-bottom:1rem;"> Seleccionar Vendedor</h3>

            <p id="userPickerLoading" style="color: var(--text-muted);text-align:center;display:none;">Cargando... ⏳</p>

            <div id="userPickerList" style="display:flex;flex-direction:column;gap:0.4rem;max-height:300px;overflow-y:auto;"></div>

            <div class="modal-footer" style="margin-top:1rem;">

                <button class="btn-modal btn-cancel" onclick="document.getElementById('userPickerModal').classList.add('hidden')">Cancelar</button>

            </div>

        </div>

    </div>



    <!-- MODAL DE ADMINISTRACIÓN DE NOMBRES -->

    <div id="manageNamesModal" class="modal-overlay hidden" style="z-index: 9998;">

        <div class="modal-content" style="max-width: 400px; padding: 2rem;">

            <h3 style="color:var(--primary); margin-top:0;"> Administrar Nombres</h3>

            <div class="modal-body" style="display: flex; flex-direction: column; gap: 1rem;">

                <!-- Editar mi nombre -->

                <div style="background: var(--bg-elevated); padding: 1rem; border-radius: 8px;">

                    <label style="color: var(--text-muted); font-size: 0.9rem; display: block; margin-bottom: 0.5rem;">Mi Nombre (Tú)</label>

                    <div style="display: flex; gap: 0.5rem;">

                        <input type="text" id="manageMyName" class="stat-input" style="width: 100%;">

                        <button id="btnSaveMyName" class="btn btn-primary" style="padding: 0.5rem 1rem;">Guardar</button>

                    </div>

                </div>

            </div>

            <div class="modal-footer" style="margin-top: 1.5rem;">

                <button id="btnCloseManageNames" class="btn-modal btn-cancel">Cerrar</button>

            </div>

        </div>

    </div>



    <!-- MODAL DE DESCARGA DE IMAGEN PARA WHATSAPP -->

    <div id="whatsappModal" class="modal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; justify-content: center; align-items: center; background: rgba(0, 0, 0, 0.95); z-index: 9999;">

        <div class="modal-content" style="max-width: 600px; text-align: center; padding: 2rem; background: var(--bg-elevated); border: 1px solid var(--border-color);">

            <h2 style="font-size: 1.8rem; color: #10b981; margin-bottom: 0.5rem;">&#x1F4F8; &iexcl;Tu Hoja está Lista!</h2>

            <p style="color: var(--text-muted); margin-bottom: 1.5rem;">Hemos rellenado mágicamente el formato Moon Vacation Getaway. Descárgalo y envíalo por tu grupo de WhatsApp.</p>

            

            <!-- Vista Previa de la Imagen Generada -->

            <img id="whatsappPreviewImg" src="" style="width: 100%; max-height: 400px; object-fit: contain; border: 2px solid white; margin-bottom: 1.5rem; display: none;">

            <div id="loadingCapture" style="color: var(--text-main); font-size: 1.2rem; margin-bottom: 1.5rem;">Generando fotografía... &#x1F4F8;</div>

            

            <div style="display: flex; gap: 1rem; justify-content: center;">

                <button id="btnDownloadImage" style="padding: 1rem 2rem; font-size: 1.2rem; background: transparent; color: #25d366; border: 1px solid #25d366; border-radius: 8px; cursor: pointer; font-weight: bold; display: flex; align-items: center; gap: 0.5rem"><span style="font-size: 1.5rem;">&#x1F4E5;</span> Descargar Foto (PNG)</button>

                <button id="btnCloseWhatsapp" class="btn btn-secondary" style="padding: 1rem 2rem;">Cerrar e Iniciar Nuevo Día</button>

                <button id="btnCancelWhatsapp" style="padding: 1rem 2rem; background: transparent; color: #4b5563; border: 1px solid #4b5563; border-radius: 8px; cursor: pointer; font-weight: bold">Cancelar</button>

            </div>

        </div>

    </div>



    <!-- CONTENEDOR OCULTO PARA REPORTE DE WHATSAPP -->

    <div style="position: absolute; top: 0; left: 0; z-index: -100; opacity: 0.01; pointer-events: none;">

        <div id="export-container" style="background: var(--bg-main); color: var(--text-main); width: 800px; padding: 2rem; box-sizing: border-box; font-family: 'Inter', sans-serif;">

            <div style="text-align: center; margin-bottom: 2rem; border-bottom: 2px solid #2D2D2D; padding-bottom: 1rem;">

                <h1 id="export-lobby-title" style="color: #fbbf24; font-size: 2.5rem; margin: 0; text-transform: uppercase; justify-content: center;">LOBBY</h1>

                <h2 style="color: var(--text-muted); margin: 0.5rem 0 0 0; font-size: 1.2rem;" id="export-date">FECHA</h2>

                

            </div>

            

                          <div style="display: flex; flex-direction: column; gap: 2rem;">

                  <!-- RESUMEN ESTADISTICAS -->

                  <div style="background: var(--bg-elevated); border-radius: 12px; padding: 1.5rem; border: 1px solid var(--border-color); display: flex; justify-content: space-around; text-align: center;">

                      <div>

                          <div style="color: var(--text-muted); font-size: 0.8rem; font-weight: bold; margin-bottom: 0.5rem;">PAREJAS AFECTAS</div>

                          <div id="export-afectas" style="color: var(--text-main); font-size: 1.5rem; font-weight: bold;">0</div>

                      </div>

                      <div>

                          <div style="color: var(--text-muted); font-size: 0.8rem; font-weight: bold; margin-bottom: 0.5rem;">CONTACTADAS</div>

                          <div id="export-contactadas" style="color: #f8fafc; font-size: 1.5rem; font-weight: bold;">0</div>

                      </div>

                      <div>

                          <div style="color: var(--text-muted); font-size: 0.8rem; font-weight: bold; margin-bottom: 0.5rem;">NO CONTABLES</div>

                          <div id="export-nocontables" style="color: #f8fafc; font-size: 1.5rem; font-weight: bold;">0</div>

                      </div>

                      <div>

                          <div style="color: var(--text-muted); font-size: 0.8rem; font-weight: bold; margin-bottom: 0.5rem;">VENTAS</div>

                          <div id="export-ventas" style="color: #f8fafc; font-size: 1.5rem; font-weight: bold;">0</div>

                      </div>

                      <div>

                          <div style="color: var(--text-muted); font-size: 0.8rem; font-weight: bold; margin-bottom: 0.5rem;">% CIERRE</div>

                          <div id="export-cierre" style="color: #10b981; font-size: 1.5rem; font-weight: bold;">0.00%</div>

                      </div>

                  </div>



                  



                <!-- LOBBY STATS -->

                <div style="background: var(--bg-elevated); border-radius: 12px; padding: 1.5rem; border: 1px solid var(--border-color);">

                    <h3 style="color: var(--text-main); margin-top: 0; text-align: center; font-size: 1.3rem;">VENTAS / STATS</h3>

                    <div id="export-lobby-stats"></div>

                </div>



                <!-- REPORTADAS -->

                <div style="background: var(--bg-elevated); border-radius: 12px; padding: 1.5rem; border: 1px solid var(--border-color);">

                    <h3 style="color: var(--primary); text-align: center; margin-bottom: 1rem;">&#128221; REPORTADAS</h3>

                    <div id="export-reportadas"></div>

                </div>

            </div>

            



            <div style="text-align: center; margin-top: 2rem; color: var(--text-muted); font-size: 0.9rem;">

                Generado automáticamente por Powerline MVG

            </div>

        </div>

    </div>



    <script>

        const qs = new URLSearchParams(window.location.search);

        const isReadonly = qs.get('readonly') === 'true';

        if (qs.has('date') || isReadonly) {

            const date = qs.get('date') || new Date().toISOString().split('T')[0];

            const h = document.createElement('div');

            h.style.background = isReadonly ? '#f59e0b' : '#dc2626';

            h.style.color = 'white';

            h.style.textAlign = 'center';

            h.style.padding = '10px 20px';

            h.style.fontWeight = 'bold';

            h.style.fontSize = '1.1rem';

            h.style.display = 'flex';

            h.style.justifyContent = 'space-between';

            h.style.alignItems = 'center';

            h.style.flexWrap = 'wrap';

            h.style.gap = '10px';

            h.style.position = 'sticky';

            h.style.top = '0';

            h.style.zIndex = '99999';

            

            if (isReadonly) {

                h.innerHTML = `

                    <div style="display:flex; align-items:center; gap: 10px;">

                        <span> MODO LECTURA: ESTÁS VISUALIZANDO LA HOJA DIARIA DEL DÍA: ${date}</span>

                    </div>

                    <div style="display:flex; gap: 10px;">

                        <button onclick="window.close(); window.location.href='vendedores.html';" style="padding: 0.5rem 1rem; background: transparent; color: var(--text-main); border: 1px solid white; border-radius: 5px; cursor: pointer; font-weight: bold;"> Volver</button>

                    </div>

                `;

                document.body.prepend(h);

            } else {

                h.innerHTML = `

                    <div style="display:flex; align-items:center; gap: 10px;">

                        <span> ESTAS EN MODO HISTORICO - EDITANDO FECHA: </span>

                        <input type="date" id="historicDatePicker" value="${date}" style="padding: 0.3rem; border-radius: 5px; border: none; font-family: inherit; font-weight: bold; color: black;">

                        <button onclick="window.location.href='?date=' + document.getElementById('historicDatePicker').value" style="padding: 0.4rem 0.8rem; background: transparent; color: #b91c1c; border: 1px solid #b91c1c; border-radius: 5px; cursor: pointer; font-weight: bold">Cambiar Fecha</button>

                    </div>

                    <div style="display:flex; gap: 10px;">

                        <button onclick="window.location.href='historico_v2.html'" style="padding: 0.5rem 1rem; background: transparent; color: var(--text-main); border: 1px solid white; border-radius: 5px; cursor: pointer; font-weight: bold;"> Volver al Dashboard</button>

                        <button id="btnGuardarHistóricoTop" style="padding: 0.5rem 1rem; background: transparent; color: #10b981; border: 1px solid #10b981; border-radius: 5px; cursor: pointer; font-weight: bold">&#128190; Guardar Cambios del Histórico</button>

                    </div>

                `;

                document.body.prepend(h);



                // Bind top save button to existing save logic, but add confirmation

                setTimeout(() => {

                    document.getElementById('btnGuardarHistóricoTop').addEventListener('click', () => {

                        Swal.fire({title: 'Á‚¿Estás seguro de que quieres GUARDAR y SOBRESCRIBIR los datos de esta fecha histórica?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 

                            document.getElementById('btnGuardarProgreso').click(); } });

                    });

                }, 500);

            }

        }

    </script>

    <!-- Modal Supervisor Edits (global, outside any hidden container) -->

    <div id="supervisorEditsModal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); z-index: 99999; align-items: flex-start; justify-content: center; padding-top: 5rem; box-sizing: border-box;">

        <div style="background: var(--bg-elevated); border: 1px solid var(--border-color); border-radius: 12px; max-width: 500px; width: 95%; padding: 1.5rem; box-shadow: 0 20px 60px rgba(0,0,0,0.5);">

            <div style="display: flex; justify-content: flex-end; align-items: center; margin-bottom: 1rem;">

                <h2 style="font-size: 1.2rem; margin: 0; color: var(--text-main);">&#x1F514; Peticiones de Edición</h2>

                <button id="btnCloseSupervisorEdits" style="background: none; border: none; color: var(--text-muted); font-size: 1.5rem; cursor: pointer; line-height: 1;">&times;</button>

            </div>

            <div id="supervisorEditsList" style="display: flex; flex-direction: column; gap: 0.8rem; max-height: 400px; overflow-y: auto;">

                <!-- JS injected list here -->

            </div>

        </div>

    </div>



    <script src="auth.js?v=1782854566892"></script>

    <script src="app.js?v=1782854566892"></script>

</body>

</html>















