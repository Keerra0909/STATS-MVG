// Identificar si estamos en Vendedores o Supervisores



var isVendedoresPage = window.location.pathname.toLowerCase().includes('vendedores');







// Theme Logic



var btnToggleTheme = (document.getElementById('themeToggleBtn') || document.getElementById('btnToggleTheme'));



var themeText = document.getElementById('themeText');



var currentTheme = localStorage.getItem('powerline_theme') || 'dark';







function applyTheme(theme) {



    if (theme === 'dark') {



        document.documentElement.setAttribute('data-theme', 'dark');



        document.body.classList.add('dark-mode');



        if(themeText) themeText.textContent = 'Modo Claro';



        if (btnToggleTheme) { let s = btnToggleTheme.querySelector('span'); if (s) s.textContent = '☀️'; else btnToggleTheme.textContent = '☀️'; }



    } else {



        document.documentElement.removeAttribute('data-theme');



        document.body.classList.remove('dark-mode');



        if(themeText) themeText.textContent = 'Modo Oscuro';



        if (btnToggleTheme) { let s = btnToggleTheme.querySelector('span'); if (s) s.textContent = '🌙'; else btnToggleTheme.textContent = '🌙'; }



    }



}







function initTheme() {



    btnToggleTheme = (document.getElementById('themeToggleBtn') || document.getElementById('btnToggleTheme'));



    themeText = document.getElementById('themeText');



    



    applyTheme(currentTheme);



    



    if (btnToggleTheme) {



        // Prevent duplicate listeners



        let newBtn = btnToggleTheme.cloneNode(true);



        btnToggleTheme.parentNode.replaceChild(newBtn, btnToggleTheme);



        btnToggleTheme = newBtn;



        



        btnToggleTheme.addEventListener('click', () => {



            currentTheme = currentTheme === 'light' ? 'dark' : 'light';



            localStorage.setItem('powerline_theme', currentTheme);



            applyTheme(currentTheme);



        });



    }



}







initTheme();



document.addEventListener('DOMContentLoaded', () => {



    setTimeout(initTheme, 100);



});







// Sidebar Navigation Logic



var currentDashboardView = 'resultados';







function showView(viewId) {



    const _rStr = (typeof isVendedoresPage !== 'undefined' && isVendedoresPage) ? 'vend' : 'admin';



    localStorage.setItem('powerline_last_view_' + _rStr, viewId);



    if (document.getElementById('viewPodio')) document.getElementById('viewPodio').classList.add('hidden');



    if (document.getElementById('viewResultados')) document.getElementById('viewResultados').classList.add('hidden');



    if (document.getElementById('viewVacaciones')) document.getElementById('viewVacaciones').classList.add('hidden');



    if (document.getElementById('viewPeticiones')) document.getElementById('viewPeticiones').classList.add('hidden');



    if (document.getElementById('viewEstancias')) document.getElementById('viewEstancias').classList.add('hidden');



    if (document.getElementById('viewHorario')) document.getElementById('viewHorario').classList.add('hidden');



    if (document.getElementById('viewUsuarios')) document.getElementById('viewUsuarios').classList.add('hidden');



    if (document.getElementById('viewPremios')) document.getElementById('viewPremios').classList.add('hidden');



    if (document.getElementById('commonFilters')) document.getElementById('commonFilters').classList.add('hidden');



    // Deactivate all main nav links



    if (document.getElementById('navPodio')) document.getElementById('navPodio').classList.remove('active');



    if (document.getElementById('navResultados')) document.getElementById('navResultados').classList.remove('active');



    if (document.getElementById('navVacacionesMain')) document.getElementById('navVacacionesMain').classList.remove('active');



    



    if (viewId === 'podio') {



        currentDashboardView = 'podio';



        if (document.getElementById('viewPodio')) document.getElementById('viewPodio').classList.remove('hidden');



        if (document.getElementById('commonFilters')) document.getElementById('commonFilters').classList.remove('hidden');



        if (document.getElementById('navPodio')) document.getElementById('navPodio').classList.add('active');



    } else if (viewId === 'resultados') {



        currentDashboardView = 'resultados';



        if (document.getElementById('viewResultados')) document.getElementById('viewResultados').classList.remove('hidden');



        if (document.getElementById('commonFilters')) document.getElementById('commonFilters').classList.remove('hidden');



        if (document.getElementById('navResultados')) document.getElementById('navResultados').classList.add('active');



    } else if (viewId === 'vacaciones') {



        if (document.getElementById('viewVacaciones')) document.getElementById('viewVacaciones').classList.remove('hidden');



        if (document.getElementById('navVacacionesGroup')) document.getElementById('navVacacionesGroup').classList.add('active');



        // Clear sublinks for dashboard



        document.querySelectorAll('#podioSubMenu .crm-nav-sublink, #resultadosSubMenu .crm-nav-sublink').forEach(el => el.classList.remove('active'));



    } else if (viewId === 'peticiones') {



        if (document.getElementById('viewPeticiones')) document.getElementById('viewPeticiones').classList.remove('hidden');



        if (document.getElementById('navPeticionesMain')) document.getElementById('navPeticionesMain').classList.add('active');



        document.querySelectorAll('#podioSubMenu .crm-nav-sublink, #resultadosSubMenu .crm-nav-sublink').forEach(el => el.classList.remove('active'));



        



        // Ensure the correct sub-view is visible



        if (typeof isVendedoresPage !== 'undefined' && isVendedoresPage) {



            if (document.getElementById('peticionesVendedorView')) document.getElementById('peticionesVendedorView').style.display = 'block';



        } else {



            if (document.getElementById('peticionesSupervisorView')) document.getElementById('peticionesSupervisorView').style.display = 'block';



        }



    } else if (viewId === 'estancias') {



        if (document.getElementById('viewEstancias')) document.getElementById('viewEstancias').classList.remove('hidden');



        if (document.getElementById('navEstanciaGroup')) document.getElementById('navEstanciaGroup').classList.add('active');



        document.querySelectorAll('#podioSubMenu .crm-nav-sublink, #resultadosSubMenu .crm-nav-sublink').forEach(el => el.classList.remove('active'));



    } else if (viewId === 'horario') {



        if (document.getElementById('viewHorario')) document.getElementById('viewHorario').classList.remove('hidden');



        if (document.getElementById('navHorarioGroup')) document.getElementById('navHorarioGroup').classList.add('active');



        document.querySelectorAll('#podioSubMenu .crm-nav-sublink, #resultadosSubMenu .crm-nav-sublink').forEach(el => el.classList.remove('active'));



    } else if (viewId === 'usuarios') {



        if (document.getElementById('viewUsuarios')) document.getElementById('viewUsuarios').classList.remove('hidden');



        if (document.getElementById('navUsuariosMain')) document.getElementById('navUsuariosMain').classList.add('active');



        document.querySelectorAll('#podioSubMenu .crm-nav-sublink, #resultadosSubMenu .crm-nav-sublink').forEach(el => el.classList.remove('active'));



    } else if (viewId === 'premios') {



        if (document.getElementById('viewPremios')) document.getElementById('viewPremios').classList.remove('hidden');



        document.querySelectorAll('#podioSubMenu .crm-nav-sublink, #resultadosSubMenu .crm-nav-sublink').forEach(el => el.classList.remove('active'));



    }



}







window.togglePodioMenu = function() {



    const menu = document.getElementById('podioSubMenu');



    const arrow = document.getElementById('podioArrow');



    if(menu) {



        if(menu.style.display === 'none') {



            menu.style.display = 'flex';



            if(arrow) arrow.style.transform = 'rotate(180deg)';



        } else {



            menu.style.display = 'none';



            if(arrow) arrow.style.transform = 'rotate(0deg)';



        }



    }



};







window.toggleHorarioMenu = function() {



    const menu = document.getElementById('horarioSubMenu');



    const arrow = document.getElementById('horarioArrow');



    if(menu) {



        if(menu.style.display === 'none') {



            menu.style.display = 'flex';



            if(arrow) arrow.style.transform = 'rotate(180deg)';



        } else {



            menu.style.display = 'none';



            if(arrow) arrow.style.transform = 'rotate(0deg)';



        }



    }



};







window.showHorario = function(type, element) {



    showView('horario');



    const _rStr2 = (typeof isVendedoresPage !== 'undefined' && isVendedoresPage) ? 'vend' : 'admin';



    localStorage.setItem('powerline_last_view_' + _rStr2, 'horario');



    localStorage.setItem('powerline_last_hor_tab_' + _rStr2, type);



    



    // Highlight active sublink



    document.querySelectorAll('#horarioSubMenu .crm-nav-sublink').forEach(el => el.classList.remove('active'));



    if (element) {



        element.classList.add('active');



    }







    const titleEl = document.getElementById('horarioTitle');



    const subEl = document.getElementById('horarioSubtitle');



    const contentEl = document.getElementById('horarioContent');



    const btnGen = document.getElementById('btnGenerarHorario');



    const btnPub = document.getElementById('btnPublicarHorario');



    const btnDesc = document.getElementById('btnDescargarHorario');







    if (type === 'Generador') {



        if(titleEl) titleEl.innerHTML = '<span onclick="if(window.triggerNinjaMode) window.triggerNinjaMode(this)" style="cursor: pointer; user-select: none; display: inline-block;">&#x1F4C5;</span> Generador Semanal';



        if(subEl) subEl.innerHTML = 'Crea y publica el horario de la pr\u00f3xima semana.';



        if(btnGen) btnGen.style.display = 'block';



        if(btnPub) btnPub.style.display = 'block';



        if(btnDesc) btnDesc.style.display = 'block';



        if(contentEl) {



            contentEl.innerHTML = `



                <div style="background: var(--bg-main); padding: 1.5rem; border-radius: 12px; border: 1px solid #2D2D2D; margin-bottom: 2rem;">



                    <h3 style="color: var(--text-main); margin-top: 0; margin-bottom: 1rem;">&#x1F4C5; Selecciona la Semana a Generar</h3>



                    <input type="week" id="horarioWeekPicker" class="stat-input" style="width: 100%; max-width: 300px; padding: 0.8rem; border-radius: 8px; background: var(--bg-elevated); color: var(--text-main); border: 1px solid #4b5563;">



                </div>



                <div id="horarioContentArea">



                    <h3 style="color: #9ca3af; text-align: center; margin-top: 3rem;">Grilla del Horario (Próximamente)</h3>



                </div>



            `;



        }



    } else if (type === 'Variables') {



        if(titleEl) titleEl.innerHTML = '&#x2699;&#xFE0F; Reglas y Variables';



        if(subEl) subEl.innerHTML = 'Ingresa las proyecciones de Afectos (Salidas) para la pr\u00f3xima semana.';



        if(btnGen) btnGen.style.display = 'none';



        if(btnPub) btnPub.style.display = 'none';



        if(btnDesc) btnDesc.style.display = 'none';



        if(contentEl) {



            contentEl.innerHTML = `



                <div style="background: var(--bg-main); padding: 1.5rem; border-radius: 12px; border: 1px solid #2D2D2D;">



                    <h3 style="color: var(--text-main); margin-top: 0; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">



                        &#x1F4CA; Proyecci\u00f3n de Afectos (Salidas)



                    </h3>



                    <p style="color: #9ca3af; font-size: 0.9rem; margin-bottom: 1.5rem;">Ingresa la cantidad de afectos proyectados por día para cada lobby. Esto dictará cuántos vendedores se asignarán a cada hotel.</p>



                    



                    <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1.2rem; padding: 0.8rem 1rem; background: var(--bg-elevated); border-radius: 8px; border: 1px solid #f8fafc; flex-wrap: wrap;">



                        <label style="color: #60a5fa; font-weight: bold; font-size: 0.9rem; white-space: nowrap;">&#x1F4C5; Semana a configurar:</label>



                        <input type="week" id="horarioVariablesWeek" style="background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 0.5rem 0.8rem; border-radius: 6px; flex: 1; min-width: 160px;" onchange="onVariablesWeekChange()">



                        <span id="horarioVariablesDateRange" style="color: #10b981; font-weight: bold; font-size: 0.95rem;"></span>



                        <span style="color: #64748b; font-size: 0.8rem; margin-left: auto;">Los afectos y los días de descanso se guardan por semana</span>



                    </div>







                    <div style="display: flex; justify-content: flex-end; align-items: center; margin-bottom: 1rem; gap: 1rem; flex-wrap: wrap;">



                        <span style="color: var(--text-muted); font-size: 0.85rem; font-weight: bold;">Buffer (Cantidad a Restar):</span>



                        <div style="display: flex; align-items: center; gap: 0.5rem;">



                            <label style="color: #9ca3af; font-size: 0.8rem;">Nizuc:</label>



                            <input type="number" id="bufferNizuc" value="15" min="0" style="width: 50px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                        </div>



                        <div style="display: flex; align-items: center; gap: 0.5rem;">



                            <label style="color: #9ca3af; font-size: 0.8rem;">Sunrise:</label>



                            <input type="number" id="bufferSunrise" value="15" min="0" style="width: 50px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                        </div>



                        <div style="display: flex; align-items: center; gap: 0.5rem;">



                            <label style="color: #9ca3af; font-size: 0.8rem;">The Grand:</label>



                            <input type="number" id="bufferGrand" value="15" min="0" style="width: 50px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                        </div>



                    </div>



                    



                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem;" id="afectosFormsContainer">



                        <!-- Generado por JS -->



                    </div>







                    <div style="margin-top: 2rem; display: flex; justify-content: flex-end;">



                        <button onclick="saveAll()" class="btn btn-primary" style="background: transparent; padding: 0.8rem 2rem; font-size: 1.1rem; border-radius: 8px; border: 1px solid #f8fafc; color: #f8fafc">



                            &#x1F4BE; Guardar Proyecciones y Reglas



                        </button>



                    </div>



                </div>







                <div style="background: var(--bg-main); padding: 1.5rem; border-radius: 12px; border: 1px solid #2D2D2D; margin-top: 2rem;">



                    <h3 style="color: var(--text-main); margin-top: 0; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">



                        &#x2699;&#xFE0F; Reglas del Algoritmo



                    </h3>



                    



                    <div id="reglasAlgoritmoGrid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem;">



                        <div style="background: var(--bg-elevated); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color); position: relative;">



                            <h4 style="color: var(--text-muted); margin-top: 0; margin-bottom: 1rem;">Jerarquía de Lobbies</h4>



                            <p style="color: #64748b; font-size: 0.8rem; margin-bottom: 0.5rem;">De mayor a menor prioridad para asignación.</p>



                            <ol style="color: var(--text-main); padding-left: 1.2rem; font-size: 0.95rem; margin: 0; margin-bottom: 1rem;">



                                <li>The Grand / Sunrise (Equivalentes)</li>



                                <li>Nizuc</li>



                            </ol>



                            <div style="border-top: 1px solid #2D2D2D; padding-top: 0.8rem; margin-top: 0.5rem;">



                                <label style="color: var(--text-muted); font-size: 0.85rem; display: block; margin-bottom: 0.3rem;">Umbral para Invertir Prioridad</label>



                                <div style="display: flex; align-items: center; gap: 0.5rem;">



                                    <input type="number" id="limitUmbralSalidas" value="40" min="0" style="width: 60px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">diferencia de salidas</span>



                                </div>



                            </div>



                        </div>



                        



                        <div style="background: var(--bg-elevated); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color);">



                            <div style="background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.2); padding: 0.8rem; border-radius: 6px; margin-bottom: 0.5rem;">



                                <p style="color: #10b981; font-size: 0.85rem; font-weight: bold; margin-bottom: 0.3rem;">✅ Top Sellers Desactivado</p>



                                <p style="color: #94a3b8; font-size: 0.8rem; margin: 0;">La asignación prioritaria de lobbies por volumen de ventas está deshabilitada temporalmente porque no hay estadísticas. Todos los vendedores compiten equitativamente por los lobbies bajo las reglas de máximo de días.</p>



                            </div>



                        </div>







                        <div style="background: var(--bg-elevated); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color);">



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">



                                <h4 style="color: var(--text-muted); margin: 0;">Política de Días de Descanso</h4>



                                <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer;">



                                    <input type="checkbox" id="policyDaysOffEnabled" checked style="accent-color: #10b981; width: 16px; height: 16px;">



                                    <span style="color: #9ca3af; font-size: 0.85rem;">Habilitar</span>



                                </label>



                            </div>



                            <div style="background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.2); padding: 0.8rem; border-radius: 6px; margin-bottom: 0.5rem;">



                                <p style="color: #10b981; font-size: 0.85rem; font-weight: bold; margin-bottom: 0.3rem;">✅ Sistema por Descanso dinámico</p>



                                <p style="color: #94a3b8; font-size: 0.8rem; margin: 0;">Los descansos se asignan dinámicamente con base en las necesidades de la operación:<br><br>



                                • <b>Base Obligatoria:</b> Todos tienen mínimo 1 descanso garantizado.<br>



                                • <b>Descansos Adicionales (2do y 3ero):</b> Se otorgan extra si el volumen de la operación es bajo (plantilla sobrante).<br>



                                • <b>Prioridad:</b> En la asignacin de descansos extra, la preferencia se basa en el <b>Tier</b> del usuario.</p>



                            </div>



                        </div>







                        







                        <div style="background: var(--bg-elevated); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color);">



                            <h4 style="color: var(--text-muted); margin-top: 0; margin-bottom: 1rem;">L\u00edmites por Vendedor</h4>



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">



                                <label style="color: var(--text-main); font-size: 0.9rem; flex: 1;">Turnos The Grand</label>



                                <div style="display: flex; gap: 0.5rem; align-items: center;">



                                    <span style="color: #64748b; font-size: 0.8rem;">Max</span>



                                    <input type="number" id="limitMaxGrand" value="3" min="1" max="7" style="width: 45px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                </div>



                            </div>



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">



                                <label style="color: var(--text-main); font-size: 0.9rem; flex: 1;">Turnos Sunrise</label>



                                <div style="display: flex; gap: 0.5rem; align-items: center;">



                                    <span style="color: #64748b; font-size: 0.8rem;">Max</span>



                                    <input type="number" id="limitMaxSunrise" value="3" min="1" max="7" style="width: 45px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                </div>



                            </div>



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">



                                <label style="color: var(--text-main); font-size: 0.9rem; flex: 1;">Turnos 6:00 a.m.</label>



                                <div style="display: flex; gap: 0.5rem; align-items: center;">



                                    <span style="color: #64748b; font-size: 0.8rem;">Min</span>



                                    <input type="number" id="limit6amMin" value="0" min="0" max="7" style="width: 45px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #64748b; font-size: 0.8rem;">Max</span>



                                    <input type="number" id="limit6am" value="2" min="0" max="7" style="width: 45px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                </div>



                            </div>



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">



                                <span style="color: #64748b; font-size: 0.8rem; padding-left: 1rem;">↳ Excluir al Top N:</span>



                                <input type="number" id="limit6amExcluirTop" value="0" min="0" max="10" style="width: 45px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                            </div>



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">



                                <label style="color: var(--text-main); font-size: 0.9rem; flex: 1;">Roles Cierre (*)</label>



                                <div style="display: flex; gap: 0.5rem; align-items: center;">



                                    <span style="color: #64748b; font-size: 0.8rem;">Min</span>



                                    <input type="number" id="limitCierreMin" value="0" min="0" max="7" style="width: 45px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #64748b; font-size: 0.8rem;">Max</span>



                                    <input type="number" id="limitCierre" value="2" min="0" max="7" style="width: 45px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                </div>



                            </div>



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">



                                <label style="color: var(--text-main); font-size: 0.9rem; flex: 1;">Roles Encargado (E)</label>



                                <div style="display: flex; gap: 0.5rem; align-items: center;">



                                    <span style="color: #64748b; font-size: 0.8rem;">Min</span>



                                    <input type="number" id="limitEMin" value="0" min="0" max="7" style="width: 45px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #64748b; font-size: 0.8rem;">Max</span>



                                    <input type="number" id="limitE" value="2" min="0" max="7" style="width: 45px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                </div>



                            </div>



                            <div style="display: flex; justify-content: space-between; align-items: center;">



                                <label style="color: var(--text-main); font-size: 0.9rem; flex: 1;">Roles Earlys (EA)</label>



                                <div style="display: flex; gap: 0.5rem; align-items: center;">



                                    <span style="color: #64748b; font-size: 0.8rem;">Min</span>



                                    <input type="number" id="limitEAMin" value="0" min="0" max="7" style="width: 45px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #64748b; font-size: 0.8rem;">Max</span>



                                    <input type="number" id="limitEA" value="2" min="0" max="7" style="width: 45px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                </div>



                            </div>



                        </div>







                        <div style="background: var(--bg-elevated); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color); margin-top: 1.5rem;">



                            <h4 style="color: var(--text-muted); margin-top: 0; margin-bottom: 1rem;">Regla: Turnos 6:00 a.m. por Volumen</h4>



                            <p style="color: #64748b; font-size: 0.8rem; margin-bottom: 1rem;">¿Cuántos turnos de 6:00 a.m. se necesitan según las salidas que tenga el hotel?</p>



                            



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">



                                <label style="color: var(--text-muted); font-size: 0.85rem;">Si las salidas superan los:</label>



                                <div style="display: flex; align-items: center; gap: 0.5rem;">



                                    <input type="number" id="limitVol6am_1" value="15" style="width: 50px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">&rarr;</span>



                                    <input type="number" id="limitVol6am_1_reps" value="1" style="width: 40px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">reps a las 6am</span>



                                </div>



                            </div>



                            



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">



                                <label style="color: var(--text-muted); font-size: 0.85rem;">Si las salidas superan los:</label>



                                <div style="display: flex; align-items: center; gap: 0.5rem;">



                                    <input type="number" id="limitVol6am_2" value="30" style="width: 50px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">&rarr;</span>



                                    <input type="number" id="limitVol6am_2_reps" value="2" style="width: 40px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">reps a las 6am</span>



                                </div>



                            </div>







                            <div style="display: flex; justify-content: space-between; align-items: center;">



                                <label style="color: var(--text-muted); font-size: 0.85rem;">Si las salidas superan los:</label>



                                <div style="display: flex; align-items: center; gap: 0.5rem;">



                                    <input type="number" id="limitVol6am_3" value="50" style="width: 50px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">&rarr;</span>



                                    <input type="number" id="limitVol6am_3_reps" value="3" style="width: 40px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">reps a las 6am</span>



                                </div>



                            </div>



                        </div>







                        <div style="background: var(--bg-elevated); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color); margin-top: 1.5rem;">



                            <h4 style="color: var(--text-muted); margin-top: 0; margin-bottom: 1rem;">Regla: Turnos 7:00 a.m. por Volumen</h4>



                            <p style="color: #64748b; font-size: 0.8rem; margin-bottom: 1rem;">¿Cuántos turnos de 7:00 a.m. se necesitan según las salidas que tenga el hotel?</p>



                            



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">



                                <label style="color: var(--text-muted); font-size: 0.85rem;">Si las salidas superan los:</label>



                                <div style="display: flex; align-items: center; gap: 0.5rem;">



                                    <input type="number" id="limitVol7am_1" value="15" style="width: 50px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">&rarr;</span>



                                    <input type="number" id="limitVol7am_1_reps" value="1" style="width: 40px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">reps a las 7am</span>



                                </div>



                            </div>



                            



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">



                                <label style="color: var(--text-muted); font-size: 0.85rem;">Si las salidas superan los:</label>



                                <div style="display: flex; align-items: center; gap: 0.5rem;">



                                    <input type="number" id="limitVol7am_2" value="30" style="width: 50px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">&rarr;</span>



                                    <input type="number" id="limitVol7am_2_reps" value="2" style="width: 40px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">reps a las 7am</span>



                                </div>



                            </div>







                            <div style="display: flex; justify-content: space-between; align-items: center;">



                                <label style="color: var(--text-muted); font-size: 0.85rem;">Si las salidas superan los:</label>



                                <div style="display: flex; align-items: center; gap: 0.5rem;">



                                    <input type="number" id="limitVol7am_3" value="50" style="width: 50px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">&rarr;</span>



                                    <input type="number" id="limitVol7am_3_reps" value="3" style="width: 40px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">reps a las 7am</span>



                                </div>



                            </div>



                        </div>







                        <div style="background: var(--bg-elevated); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color); margin-top: 1.5rem;">



                            <h4 style="color: var(--text-muted); margin-top: 0; margin-bottom: 1rem;">Regla: Turnos de Cierre (*) por Volumen</h4>



                            <p style="color: #64748b; font-size: 0.8rem; margin-bottom: 1rem;">¿Cuántos turnos de cierre se necesitan según las salidas que tenga el hotel?</p>



                            



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">



                                <label style="color: var(--text-muted); font-size: 0.85rem;">Si las salidas superan los:</label>



                                <div style="display: flex; align-items: center; gap: 0.5rem;">



                                    <input type="number" id="limitVolCierre_1" value="50" style="width: 50px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">&rarr;</span>



                                    <input type="number" id="limitVolCierre_1_reps" value="1" style="width: 40px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">reps de cierre</span>



                                </div>



                            </div>



                            



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">



                                <label style="color: var(--text-muted); font-size: 0.85rem;">Si las salidas superan los:</label>



                                <div style="display: flex; align-items: center; gap: 0.5rem;">



                                    <input type="number" id="limitVolCierre_2" value="120" style="width: 50px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">&rarr;</span>



                                    <input type="number" id="limitVolCierre_2_reps" value="2" style="width: 40px; background: var(--border-color); border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">reps de cierre</span>



                                </div>



                            </div>



                            



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">



                                <label style="color: var(--text-muted); font-size: 0.85rem;">Si las salidas superan los:</label>



                                <div style="display: flex; align-items: center; gap: 0.5rem;">



                                    <input type="number" id="limitVolCierre_3" value="135" class="js-input" style="width: 50px; text-align: center;">



                                    <span class="js-label-muted">&rarr;</span>



                                    <input type="number" id="limitVolCierre_3_reps" value="3" class="js-input" style="width: 40px; text-align: center;">



                                    <span class="js-label-muted">reps de cierre</span>



                                </div>



                            </div>



                        </div>







                        <div class="js-rules-card-alt">



                            <h4 class="js-label" style="margin-top: 0; margin-bottom: 1rem;">Regla: Ratio de Vendedores por Volumen</h4>



                            <p style="color: #64748b; font-size: 0.8rem; margin-bottom: 1rem;">ACuél es la proporción deseada de vendedores regulares por cantidad de salidas?</p>



                            



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; flex-wrap: wrap; gap: 0.5rem;">



                                <label class="js-label" style="font-size: 0.85rem;">Por cada:</label>



                                <div style="display: flex; align-items: center; gap: 0.3rem; flex-wrap: wrap;">



                                    <input type="number" id="limitRatioSalidasMin" value="13" step="0.1" class="js-input" style="width: 48px; text-align: center;">



                                    <span class="js-label-muted">a</span>



                                    <input type="number" id="limitRatioSalidasMax" value="15" step="0.1" class="js-input" style="width: 48px; text-align: center;">



                                    <span class="js-label-muted">salidas &rarr;</span>



                                    <input type="number" id="limitRatioVendedores" value="1" class="js-input" style="width: 40px; text-align: center;">



                                </div>



                            </div>



                            



                            <hr style="border-color: #2D2D2D; margin: 1.5rem 0;">



                            



                            <div style="display: flex; flex-direction: column; gap: 0.5rem;">



                                <label style="display: flex; align-items: center; gap: 0.5rem; color: var(--text-muted); font-weight: bold; cursor: pointer;">



                                    <input type="checkbox" id="limitElasticEnabled" style="accent-color: #f8fafc; width: 16px; height: 16px;">



                                    Activar Algoritmo Elástico para Descansos Extras



                                </label>



                                <p style="color: #94a3b8; font-size: 0.75rem; margin-top: 0; line-height: 1.4;">



                                    Si está activo, el sistema dará más descansos extras en días lentos y menos descansos en días pesados. 



                                    Usa el ratio <strong>Máximo</strong> (holgado) cuando las salidas totales del día sean menores al umbral, 



                                    y el ratio <strong>Mínimo</strong> (estáricto) cuando superen el umbral.



                                </p>



                                <div style="display: flex; align-items: center; gap: 0.5rem; margin-top: 0.5rem;">



                                    <label class="js-label" style="font-size: 0.85rem;">Umbral Global de Alta Ocupación:</label>



                                    <input type="number" id="limitElasticThreshold" value="250" class="js-input" style="width: 60px; text-align: center;">



                                    <span class="js-label-muted">salidas en total</span>



                                </div>



                            </div>



                        </div>



                    </div>



                    



                    <div class="js-rules-card" style="border: 1px solid var(--primary);">



                        <h4 style="color: #60a5fa; margin-top: 0; margin-bottom: 0.3rem; display: flex; align-items: center; gap: 0.5rem;">



                            &#x1F46E; D\u00edas de Descanso de Supervisores



                        </h4>



                        <p style="color: #64748b; font-size: 0.8rem; margin-bottom: 1rem;">El día que descanse el supervisor, el algoritmo asignar\u00e1 +1 vendedor a ese lobby. El supervisor <strong style="color: var(--text-muted);">nunca aparece</strong> en el horario pero s\u00ed cuenta como cuerpo en piso los días que trabaja.</p>



                        



                        <div id="supDescansoContainer" style="display: flex; flex-direction: column; gap: 0.7rem;">



                            <div style="color: #64748b; font-size: 0.85rem; text-align: center;">Cargando...</div>



                        </div>



                    </div>



                    



                    <div style="margin-top: 1.5rem; display: flex; justify-content: flex-end;">



                        <button onclick="saveAll()" class="btn btn-primary" style="background: transparent; color: #10b981; padding: 0.8rem 2rem; font-size: 1rem; border-radius: 8px; font-weight: bold; display: flex; align-items: center; gap: 0.5rem; cursor: pointer; border: 1px solid #10b981">



                            &#x1F4BE; Aplicar Cambios al Algoritmo



                        </button>



                    </div>







                    <div class="js-rules-card">



                        <h4 style="color: var(--text-muted); margin-top: 0; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">



                            &#x1F6A7; Excepciones (Casos Especiales)



                        </h4>



                        



                        <div style="display: flex; gap: 1rem; align-items: center; margin-bottom: 1rem; flex-wrap: wrap;">



                            <select id="excVendor" class="js-select-wide" style="flex: 1; min-width: 200px;">



                                <option value="">Selecciona un vendedor...</option>



                            </select>



                            <select id="excRuleType" onchange="window.onExcRuleChange()" class="js-select-wide" style="flex: 1; min-width: 180px;">



                                <option value="BLOQUEAR_TURNO">Bloquear un Turno (Por Días)</option>



                                  <option value="FORZAR_TRABAJO">Forzar Día de Trabajo</option>



                                <option value="SEPARAR">No juntar con...</option>



                                <option value="CANTIDAD_DESCANSOS">Fijar Cantidad de Descansos</option>



                                </select>



                            <select id="excTargetVendor" class="js-select-wide" style="display: none; flex: 1; min-width: 180px;">



                                <option value="">Seleccionar persona...</option>



                            </select>



                            <select id="excDaysAmount" class="js-select-wide" style="display: none; flex: 1; min-width: 180px;">



                                <option value="1">1 Día de Descanso</option>



                                <option value="2">2 Días de Descanso</option>



                            </select>



                            <select id="excRankType" class="js-select-wide" style="display: none; flex: 1; min-width: 180px;">



                                <option value="VETERANO">Fuerte / Veterano</option>



                                <option value="NOVATO">Novato / Menos Fuerte</option>



                            </select>



                            



                            <div id="excShiftOptions" class="js-shift-container" style="display: flex; gap: 0.8rem; align-items: center; flex-wrap: wrap; flex: 2; min-width: 350px;">



                                <select id="excShift" class="js-select" style="border-color: var(--primary);">



                                    <option value="6am">6am</option>



                                    <option value="7am">7am</option>



                                </select>



                                <div style="display: flex; gap: 0.4rem; flex-wrap: wrap; font-size: 0.8rem; color: var(--text-main);">



                                    <label style="cursor:pointer; display: flex; align-items: center; gap: 0.2rem;"><input type="checkbox" class="excDayChk" value="Lunes" checked style="accent-color: var(--primary); width: 16px; height: 16px;"> Lu</label>



                                    <label style="cursor:pointer; display: flex; align-items: center; gap: 0.2rem;"><input type="checkbox" class="excDayChk" value="Martes" checked style="accent-color: var(--primary); width: 16px; height: 16px;"> Ma</label>



                                    <label style="cursor:pointer; display: flex; align-items: center; gap: 0.2rem;"><input type="checkbox" class="excDayChk" value="Miércoles" checked style="accent-color: var(--primary); width: 16px; height: 16px;"> Mi</label>



                                    <label style="cursor:pointer; display: flex; align-items: center; gap: 0.2rem;"><input type="checkbox" class="excDayChk" value="Jueves" checked style="accent-color: var(--primary); width: 16px; height: 16px;"> Ju</label>



                                    <label style="cursor:pointer; display: flex; align-items: center; gap: 0.2rem;"><input type="checkbox" class="excDayChk" value="Viernes" checked style="accent-color: var(--primary); width: 16px; height: 16px;"> Vi</label>



                                    <label style="cursor:pointer; display: flex; align-items: center; gap: 0.2rem;"><input type="checkbox" class="excDayChk" value="Sábado" style="accent-color: var(--primary); width: 16px; height: 16px;"> Sa</label>



                                    <label style="cursor:pointer; display: flex; align-items: center; gap: 0.2rem;"><input type="checkbox" class="excDayChk" value="Domingo" style="accent-color: var(--primary); width: 16px; height: 16px;"> Do</label>



                                </div>



                            </div>



                            <button onclick="addExcepcion()" class="btn btn-primary" style="background: transparent; padding: 0.6rem 1.5rem; border-radius: 6px; border: 1px solid #10b981; color: #10b981">&#x2795; Agregar</button>



                        </div>



                        



                        <div id="excepcionesList" style="display: flex; flex-direction: column; gap: 0.5rem;">



                            <div style="color: #64748b; font-size: 0.9rem;">Cargando excepciones...</div>



                        </div>



                        </div>



                    </div>



                </div>



            `;



            



            // Auto-select week: If Sunday, jump to next week



            const weekInput = document.getElementById('horarioVariablesWeek');



            if (weekInput) {



                let d = new Date();



                if (d.getDay() === 0) d.setDate(d.getDate() + 1); // jump to Monday



                d.setHours(0, 0, 0, 0);



                d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7);



                const week1 = new Date(d.getFullYear(), 0, 4);



                const weekNum = 1 + Math.round(((d.getTime() - week1.getTime()) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);



                weekInput.value = `${d.getFullYear()}-W${weekNum.toString().padStart(2, '0')}`;



                



                const rangeSpan = document.getElementById('horarioVariablesDateRange');



                if (rangeSpan) rangeSpan.innerText = window.getWeekDateRangeStr(weekInput.value);



            }







            renderAfectosForm();



            loadLimites();



            setTimeout(window.initLocks, 100);



            loadExcepciones();



            renderSupDescanso();



        }



    } else if (type === 'Semanal') {



        if(titleEl) titleEl.innerHTML = '&#x1F4C5; Horario Semanal';



        if(subEl) subEl.innerHTML = 'Consulta el horario grupal publicado.';



        if(btnGen) btnGen.style.display = 'none';



        if(btnPub) btnPub.style.display = 'none';



        if(btnDesc) btnDesc.style.display = 'block';



        if (typeof window.loadPublishedHorario === 'function') {



            window.loadPublishedHorario();



        } else {



            if(contentEl) contentEl.innerHTML = '<h3 style="color: #9ca3af; text-align: center; margin-top: 3rem;">Aún no hay un horario publicado para esta semana.</h3>';



        }



    }



};







window.toggleResultadosMenu = function() {



    const menu = document.getElementById('resultadosSubMenu');



    const arrow = document.getElementById('resultadosArrow');



    if(menu) {



        if(menu.style.display === 'none') {



            menu.style.display = 'flex';



            if(arrow) arrow.style.transform = 'rotate(180deg)';



        } else {



            menu.style.display = 'none';



            if(arrow) arrow.style.transform = 'rotate(0deg)';



        }



    }



};







// Variables para Horario



var diasSemana = ['Lunes', 'Martes', 'Mi\u00e9rcoles', 'Jueves', 'Viernes', 'S\u00e1bado', 'Domingo'];



var lobbiesConfig = [



    { id: 'grand', name: 'The Grand', color: '#10b981', sup: 'Pancho' },



    { id: 'sunrise', name: 'Sunrise', color: '#8b5cf6', sup: 'Jos' },



    { id: 'nizuc', name: 'Nizuc', color: '#f59e0b', sup: 'Montse' }



];







window.getWeekDateRangeStr = function(weekInput) {



    if (!weekInput) return '';



    const year = parseInt(weekInput.substring(0, 4));



    const week = parseInt(weekInput.substring(6));



    var simple = new Date(year, 0, 1 + (week - 1) * 7);



    var dow = simple.getDay();



    var ISOweekStart = simple;



    if (dow <= 4)



        ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);



    else



        ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());



    



    const monday = ISOweekStart;



    const sunday = new Date(monday);



    sunday.setDate(sunday.getDate() + 6);



    



    return `(Lunes ${monday.toLocaleDateString('es-ES', {day: '2-digit', month:'short'})} - Domingo ${sunday.toLocaleDateString('es-ES', {day:'2-digit', month:'short', year:'numeric'})})`;



};







// Cuando cambia la semana, recargar afectos y supervisores



window.onVariablesWeekChange = function() {



    const wInput = document.getElementById('horarioVariablesWeek');



    const rangeSpan = document.getElementById('horarioVariablesDateRange');



    if (wInput && rangeSpan) rangeSpan.innerText = getWeekDateRangeStr(wInput.value);



    



    renderAfectosForm();



    renderSupDescanso();



    loadLimites();



};







window.renderSupDescanso = function() {



    const container = document.getElementById('supDescansoContainer');



    if (!container) return;







    const weekInput = document.getElementById('horarioVariablesWeek') ? document.getElementById('horarioVariablesWeek').value : '';



    const weekId = weekInput ? `sem_${weekInput.substring(6)}_${weekInput.substring(0,4)}` : 'global';







    // Cargar supervisores desde Firebase y datos guardados en paralelo



    Promise.all([



        db.ref('users').once('value'),



        db.ref(`horario_settings/sup_descanso/${weekId}`).once('value')



    ]).then(([snapUsers, snapSaved]) => {



        const usersData = snapUsers.val() || {};



        const savedData = snapSaved.val() || {};







        // Filtrar solo supervisores



        const sups = [];



        Object.keys(usersData).forEach(uid => {



            const u = usersData[uid];



            if (u.role === 'supervisor' && u.isActive !== false) {



                const name = (u.firstName || u.name || u.fullName || '').toUpperCase();



                if (name) sups.push({ uid, name });



            }



        });



        sups.sort((a,b) => a.name.localeCompare(b.name));







        let html = '';



        lobbiesConfig.forEach(lobby => {



            const savedLobby = savedData[lobby.id] || {};



            const savedSupUid = savedLobby.sup || '';



            const savedDays = savedLobby.days || [];







            // Dropdown de supervisores



            let supOptions = `<option value="">Sin supervisor</option>`;



            sups.forEach(s => {



                supOptions += `<option value="${s.uid}" ${savedSupUid === s.uid ? 'selected' : ''}>${s.name}</option>`;



            });







            // Checkboxes de días



            let dayCheckboxes = '';



            diasSemana.forEach(dia => {



                const checked = savedDays.includes(dia) ? 'checked' : '';



                dayCheckboxes += `



                    <label style="display: flex; align-items: center; gap: 0.3rem; color: var(--text-muted); font-size: 0.8rem; cursor: pointer; white-space: nowrap;">



                        <input type="checkbox" class="supDayChk_${lobby.id}" value="${dia}" ${checked} style="accent-color: ${lobby.color};">



                        ${dia.substring(0,3)}



                    </label>`;



            });







            html += `



                <div class="js-horario-lobby-card" style="border-left: 3px solid ${lobby.color};">



                    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">



                        <span style="color: ${lobby.color}; font-weight: bold; font-size: 0.9rem;">${lobby.name}</span>



                        <select id="supDescansoSup_${lobby.id}" class="js-select" style="flex: 1; min-width: 150px; max-width: 220px;">



                            ${supOptions}



                        </select>



                    </div>



                    <div>



                        <span class="js-label-muted">Días de descanso esta semana:</span>



                        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem 0.8rem;">



                            ${dayCheckboxes}



                        </div>



                    </div>



                </div>



            `;



        });







        container.innerHTML = html || '<div style="color: #64748b; font-size: 0.85rem;">No hay supervisores en la base de datos aún.</div>';



    }).catch(err => {



        console.error(err);



        container.innerHTML = '<div style="color: #ef4444; font-size: 0.85rem;">Error al cargar supervisores.</div>';



    });



};







window.saveSupDescanso = function() {



    const weekInput = document.getElementById('horarioVariablesWeek') ? document.getElementById('horarioVariablesWeek').value : '';



    if (!weekInput) return; // silently skip if no week selected



    const weekId = `sem_${weekInput.substring(6)}_${weekInput.substring(0,4)}`;







    const payload = {};



    lobbiesConfig.forEach(lobby => {



        const supSel = document.getElementById(`supDescansoSup_${lobby.id}`);



        const dayChks = document.querySelectorAll(`.supDayChk_${lobby.id}:checked`);



        const days = Array.from(dayChks).map(c => c.value);



        payload[lobby.id] = {



            sup: supSel ? (supSel.value || null) : null,



            days: days



        };



    });







    return db.ref(`horario_settings/sup_descanso/${weekId}`).set(payload)



        .then(() => console.log('Días de descanso de supervisores guardados.'))



        .catch(err => console.error(err));



};







window.renderAfectosForm = function() {



    const container = document.getElementById('afectosFormsContainer');



    if (!container) return;



    



    let html = '';



    lobbiesConfig.forEach(lobby => {



        html += `



            <div class="js-vars-card" style="border-left: 4px solid ${lobby.color};">



                <h4 style="color: ${lobby.color}; margin-top: 0; margin-bottom: 1rem; font-size: 1.1rem;">${lobby.name}</h4>



                <div style="display: flex; flex-direction: column; gap: 0.5rem;">



        `;



        



        diasSemana.forEach(dia => {



            const inputId = `afecto_${lobby.id}_${dia}`;



            html += `



                <div style="display: flex; justify-content: space-between; align-items: center;">



                    <label class="js-label" style="font-size: 0.9rem;">${dia}</label>



                    <input type="number" id="${inputId}" placeholder="0" min="0" class="js-input" style="width: 80px; text-align: center;">



                </div>



            `;



        });



        



        html += `</div></div>`;



    });



    



    container.innerHTML = html;







    // Load existing data if any - using weekId so it matches what the generator reads



    const weekInputLoad = document.getElementById('horarioVariablesWeek') ? document.getElementById('horarioVariablesWeek').value : '';



    const weekIdLoad = weekInputLoad ? `sem_${weekInputLoad.substring(6)}_${weekInputLoad.substring(0,4)}` : null;



    const refPath = weekIdLoad ? `horario_settings/afectos_semana/${weekIdLoad}` : 'horario_settings/afectos_semana';







    if (loadingOverlay) loadingOverlay.style.display = 'flex';



    db.ref(refPath).once('value').then(snap => {



        if (loadingOverlay) loadingOverlay.style.display = 'none';



        if (snap.exists()) {



            const data = snap.val();



            lobbiesConfig.forEach(lobby => {



                diasSemana.forEach(dia => {



                    const val = data[lobby.id] && data[lobby.id][dia];



                    if (val !== undefined) {



                        const input = document.getElementById(`afecto_${lobby.id}_${dia}`);



                        if (input) input.value = val;



                    }



                });



            });



        }



    }).catch(err => {



        if (loadingOverlay) loadingOverlay.style.display = 'none';



        console.error(err);



    });



};







window.saveAfectos = function() {



    const weekInputSave = document.getElementById('horarioVariablesWeek') ? document.getElementById('horarioVariablesWeek').value : '';



    if (!weekInputSave) return Promise.resolve(); // skip silently



    const weekIdSave = `sem_${weekInputSave.substring(6)}_${weekInputSave.substring(0,4)}`;







    const payload = {};



    lobbiesConfig.forEach(lobby => {



        payload[lobby.id] = {};



        diasSemana.forEach(dia => {



            const input = document.getElementById(`afecto_${lobby.id}_${dia}`);



            payload[lobby.id][dia] = input && input.value ? parseInt(input.value) : 0;



        });



    });







    return db.ref(`horario_settings/afectos_semana/${weekIdSave}`).set(payload);



};







window.loadLimites = function() {



    db.ref('horario_settings/limites').once('value').then(snap => {



        if (snap.exists()) {



            const data = snap.val();



            



            if (data.maxGrand !== undefined && document.getElementById('limitMaxGrand')) document.getElementById('limitMaxGrand').value = data.maxGrand;



            if (data.maxSunrise !== undefined && document.getElementById('limitMaxSunrise')) document.getElementById('limitMaxSunrise').value = data.maxSunrise;







if (data.max6am !== undefined && document.getElementById('limit6am')) document.getElementById('limit6am').value = data.max6am;



            if (data.min6am !== undefined && document.getElementById('limit6amMin')) document.getElementById('limit6amMin').value = data.min6am;



            if (data.maxCierre !== undefined && document.getElementById('limitCierre')) document.getElementById('limitCierre').value = data.maxCierre;



            if (data.minCierre !== undefined && document.getElementById('limitCierreMin')) document.getElementById('limitCierreMin').value = data.minCierre;



            if (data.maxE !== undefined && document.getElementById('limitE')) document.getElementById('limitE').value = data.maxE;



            if (data.minE !== undefined && document.getElementById('limitEMin')) document.getElementById('limitEMin').value = data.minE;



            if (data.maxEA !== undefined && document.getElementById('limitEA')) document.getElementById('limitEA').value = data.maxEA;



            if (data.minEA !== undefined && document.getElementById('limitEAMin')) document.getElementById('limitEAMin').value = data.minEAMin;



            if (data.vol6am_1 !== undefined && document.getElementById('limitVol6am_1')) document.getElementById('limitVol6am_1').value = data.vol6am_1;



            if (data.vol6am_1_reps !== undefined && document.getElementById('limitVol6am_1_reps')) document.getElementById('limitVol6am_1_reps').value = data.vol6am_1_reps;



            if (data.vol6am_2 !== undefined && document.getElementById('limitVol6am_2')) document.getElementById('limitVol6am_2').value = data.vol6am_2;



            if (data.vol6am_2_reps !== undefined && document.getElementById('limitVol6am_2_reps')) document.getElementById('limitVol6am_2_reps').value = data.vol6am_2_reps;



            if (data.vol6am_3 !== undefined && document.getElementById('limitVol6am_3')) document.getElementById('limitVol6am_3').value = data.vol6am_3;



            if (data.vol6am_3_reps !== undefined && document.getElementById('limitVol6am_3_reps')) document.getElementById('limitVol6am_3_reps').value = data.vol6am_3_reps;



            



            if (data.vol7am_1 !== undefined && document.getElementById('limitVol7am_1')) document.getElementById('limitVol7am_1').value = data.vol7am_1;



            if (data.vol7am_1_reps !== undefined && document.getElementById('limitVol7am_1_reps')) document.getElementById('limitVol7am_1_reps').value = data.vol7am_1_reps;



            if (data.vol7am_2 !== undefined && document.getElementById('limitVol7am_2')) document.getElementById('limitVol7am_2').value = data.vol7am_2;



            if (data.vol7am_2_reps !== undefined && document.getElementById('limitVol7am_2_reps')) document.getElementById('limitVol7am_2_reps').value = data.vol7am_2_reps;



            if (data.vol7am_3 !== undefined && document.getElementById('limitVol7am_3')) document.getElementById('limitVol7am_3').value = data.vol7am_3;



            if (data.vol7am_3_reps !== undefined && document.getElementById('limitVol7am_3_reps')) document.getElementById('limitVol7am_3_reps').value = data.vol7am_3_reps;



            



            if (data.volCierre_1 !== undefined && document.getElementById('limitVolCierre_1')) document.getElementById('limitVolCierre_1').value = data.volCierre_1;



            if (data.volCierre_1_reps !== undefined && document.getElementById('limitVolCierre_1_reps')) document.getElementById('limitVolCierre_1_reps').value = data.volCierre_1_reps;



            if (data.volCierre_2 !== undefined && document.getElementById('limitVolCierre_2')) document.getElementById('limitVolCierre_2').value = data.volCierre_2;



            if (data.volCierre_2_reps !== undefined && document.getElementById('limitVolCierre_2_reps')) document.getElementById('limitVolCierre_2_reps').value = data.volCierre_2_reps;



            if (data.volCierre_3 !== undefined && document.getElementById('limitVolCierre_3')) document.getElementById('limitVolCierre_3').value = data.volCierre_3;



            if (data.volCierre_3_reps !== undefined && document.getElementById('limitVolCierre_3_reps')) document.getElementById('limitVolCierre_3_reps').value = data.volCierre_3_reps;



            



            if (data.ratioSalidasMin !== undefined && document.getElementById('limitRatioSalidasMin')) document.getElementById('limitRatioSalidasMin').value = data.ratioSalidasMin;



            if (data.ratioSalidasMax !== undefined && document.getElementById('limitRatioSalidasMax')) document.getElementById('limitRatioSalidasMax').value = data.ratioSalidasMax;



            if (data.ratioVendedores !== undefined && document.getElementById('limitRatioVendedores')) document.getElementById('limitRatioVendedores').value = data.ratioVendedores;







            if (data.elasticEnabled !== undefined && document.getElementById('limitElasticEnabled')) document.getElementById('limitElasticEnabled').checked = (data.elasticEnabled === true || data.elasticEnabled === 'true');



            if (data.elasticThreshold !== undefined && document.getElementById('limitElasticThreshold')) document.getElementById('limitElasticThreshold').value = data.elasticThreshold;







            if (data.topN !== undefined && document.getElementById('limitTopN')) document.getElementById('limitTopN').value = data.topN;



            if (data.topGrand !== undefined && document.getElementById('limitTopGrand')) document.getElementById('limitTopGrand').value = data.topGrand;



            if (data.topSunrise !== undefined && document.getElementById('limitTopSunrise')) document.getElementById('limitTopSunrise').value = data.topSunrise;



            if (data.topNizuc !== undefined && document.getElementById('limitTopNizuc')) document.getElementById('limitTopNizuc').value = data.topNizuc;



            if (data.umbralSalidas !== undefined && document.getElementById('limitUmbralSalidas')) document.getElementById('limitUmbralSalidas').value = data.umbralSalidas;







            if (data.offTop !== undefined && document.getElementById('limitOffTop')) document.getElementById('limitOffTop').value = data.offTop;



            if (data.offRegular !== undefined && document.getElementById('limitOffRegular')) document.getElementById('limitOffRegular').value = data.offRegular;



            if (data.bottomN !== undefined && document.getElementById('limitBottomN')) document.getElementById('limitBottomN').value = data.bottomN;



            if (data.offBottom !== undefined && document.getElementById('limitOffBottom')) document.getElementById('limitOffBottom').value = data.offBottom;



            



            if (data.bufferNizuc !== undefined && document.getElementById('bufferNizuc')) document.getElementById('bufferNizuc').value = data.bufferNizuc;



            if (data.bufferSunrise !== undefined && document.getElementById('bufferSunrise')) document.getElementById('bufferSunrise').value = data.bufferSunrise;



            if (data.bufferGrand !== undefined && document.getElementById('bufferGrand')) document.getElementById('bufferGrand').value = data.bufferGrand;



            if (data.policyDaysOffEnabled !== undefined && document.getElementById('policyDaysOffEnabled')) document.getElementById('policyDaysOffEnabled').checked = data.policyDaysOffEnabled;



            if (data.bottomWeeks !== undefined && document.getElementById('limitBottomWeeks')) document.getElementById('limitBottomWeeks').value = data.bottomWeeks;



            if (data.excluirTop6am !== undefined && document.getElementById('limit6amExcluirTop')) document.getElementById('limit6amExcluirTop').value = data.excluirTop6am;



        }



    });



};







window.initLocks = function() {



    const grid = document.getElementById('reglasAlgoritmoGrid');



    if (!grid) return;



    const cards = grid.querySelectorAll(':scope > div');



    cards.forEach((card) => {



        const h4 = card.querySelector('h4');



        if (!h4) return;



        



        if (h4.querySelector('.lock-btn')) return; // Already initialized







        const inputs = card.querySelectorAll('input, select');



        inputs.forEach(inp => inp.disabled = true);



        



        const lockBtn = document.createElement('button');



        lockBtn.className = 'lock-btn';



        lockBtn.innerHTML = '&#x1F512;'; 



        lockBtn.style = "background: none; border: none; cursor: pointer; margin-left: auto; font-size: 1.2rem; filter: grayscale(1); transition: 0.2s;";



        lockBtn.title = "Click para editar esta secci\u00f3n";



        



        lockBtn.onclick = function(e) {



            e.preventDefault();



            const isLocked = lockBtn.innerHTML.includes('1F512') || lockBtn.innerHTML.includes('🔒');



            if (isLocked) {



                lockBtn.innerHTML = '&#x1F513;'; 



                lockBtn.style.filter = "none";



                inputs.forEach(inp => inp.disabled = false);



            } else {



                lockBtn.innerHTML = '&#x1F512;';



                lockBtn.style.filter = "grayscale(1)";



                inputs.forEach(inp => inp.disabled = true);



            }



        };



        



        h4.style.display = 'flex';



        h4.style.justifyContent = 'space-between';



        h4.style.alignItems = 'center';



        h4.appendChild(lockBtn);



    });



};







window.saveLimites = function() {



    const getVal = (id, def) => {



        const el = document.getElementById(id);



        return el ? el.value : def;



    };







    const payload = {



        



        maxGrand:        parseInt(getVal('limitMaxGrand', 3)) || 3,



        maxSunrise:      parseInt(getVal('limitMaxSunrise', 3)) || 3,







max6am:          parseInt(getVal('limit6am', 0))     || 0,



        min6am:          parseInt(getVal('limit6amMin', 0))  || 0,



        maxCierre:       parseInt(getVal('limitCierre', 0))  || 0,



        minCierre:       parseInt(getVal('limitCierreMin', 0)) || 0,



        maxE:            parseInt(getVal('limitE', 0))        || 0,



        minE:            parseInt(getVal('limitEMin', 0))     || 0,



        maxEA:           parseInt(getVal('limitEA', 0))       || 0,



        minEA:           parseInt(getVal('limitEAMin', 0))    || 0,



        vol6am_1:        parseInt(getVal('limitVol6am_1', 15))  || 15,



        vol6am_1_reps:   parseInt(getVal('limitVol6am_1_reps', 1)) || 1,



        vol6am_2:        parseInt(getVal('limitVol6am_2', 30))  || 30,



        vol6am_2_reps:   parseInt(getVal('limitVol6am_2_reps', 2)) || 2,



        vol6am_3:        parseInt(getVal('limitVol6am_3', 50))  || 50,



        vol6am_3_reps:   parseInt(getVal('limitVol6am_3_reps', 3)) || 3,



        vol7am_1:        parseInt(getVal('limitVol7am_1', 15))  || 15,



        vol7am_1_reps:   parseInt(getVal('limitVol7am_1_reps', 1)) || 1,



        vol7am_2:        parseInt(getVal('limitVol7am_2', 30))  || 30,



        vol7am_2_reps:   parseInt(getVal('limitVol7am_2_reps', 2)) || 2,



        vol7am_3:        parseInt(getVal('limitVol7am_3', 50))  || 50,



        vol7am_3_reps:   parseInt(getVal('limitVol7am_3_reps', 3)) || 3,



        volCierre_1:     parseInt(getVal('limitVolCierre_1', 50))  || 50,



        volCierre_1_reps:parseInt(getVal('limitVolCierre_1_reps', 1)) || 1,



        volCierre_2:     parseInt(getVal('limitVolCierre_2', 120)) || 120,



        volCierre_2_reps:parseInt(getVal('limitVolCierre_2_reps', 2)) || 2,



        volCierre_3:     parseInt(getVal('limitVolCierre_3', 135)) || 135,



        volCierre_3_reps:parseInt(getVal('limitVolCierre_3_reps', 3)) || 3,



        ratioSalidasMin: parseFloat(getVal('limitRatioSalidasMin', 13)) || 13,



        ratioSalidasMax: parseFloat(getVal('limitRatioSalidasMax', 15)) || 15,



        ratioVendedores: parseInt(getVal('limitRatioVendedores', 1)) || 1,



        elasticEnabled:  document.getElementById('limitElasticEnabled') ? document.getElementById('limitElasticEnabled').checked : false,



        elasticThreshold:parseInt(getVal('limitElasticThreshold', 250)) || 250,



        topN:            parseInt(getVal('limitTopN', 5))      || 5,



        topGrand:        parseInt(getVal('limitTopGrand', 0))  || 0,



        topSunrise:      parseInt(getVal('limitTopSunrise', 0))|| 0,



        topNizuc:        parseInt(getVal('limitTopNizuc', 0))  || 0,



        umbralSalidas:   parseInt(getVal('limitUmbralSalidas', 40)) || 40,



        offTop:          parseInt(getVal('limitOffTop', 1))    || 0,



        offRegular:      parseInt(getVal('limitOffRegular', 2))|| 0,



        bottomN:         parseInt(getVal('limitBottomN', 5))   || 0,



        offBottom:       parseInt(getVal('limitOffBottom', 3)) || 0,



        bufferNizuc:     parseInt(getVal('bufferNizuc', 0))    || 0,



        bufferSunrise:   parseInt(getVal('bufferSunrise', 0))  || 0,



        bufferGrand:     parseInt(getVal('bufferGrand', 0))    || 0,



        policyDaysOffEnabled: document.getElementById('policyDaysOffEnabled') ? document.getElementById('policyDaysOffEnabled').checked : true,



        bottomWeeks:     parseInt(getVal('limitBottomWeeks', 4))|| 4,



        excluirTop6am:   getVal('limit6amExcluirTop', '0') !== '' ? parseInt(getVal('limit6amExcluirTop', '0')) : 0



    };







    return db.ref('horario_settings/limites').set(payload);



};







// Función maestára: guarda TODO de una sola vez con un solo mensaje



window.saveAll = function() {



    if (loadingOverlay) loadingOverlay.style.display = 'flex';







    const weekInput = document.getElementById('horarioVariablesWeek') ? document.getElementById('horarioVariablesWeek').value : '';



    if (!weekInput) {



        if (loadingOverlay) loadingOverlay.style.display = 'none';



        alert('⚠️ Selecciona una semana en el panel superior antes de guardar.');



        return;



    }







    Promise.all([



        saveAfectos(),



        saveLimites(),



        saveSupDescanso()



    ]).then(() => {



        if (loadingOverlay) loadingOverlay.style.display = 'none';



        // Toast en lugar de alert bloqueante



        const toast = document.createElement('div');



        toast.textContent = '✅ Todo guardado correctamente';



        toast.style.cssText = 'position:fixed;bottom:2rem;right:2rem;background:#10b981;color: var(--text-main);padding:1rem 1.5rem;border-radius:8px;font-weight:bold;font-size:1rem;z-index:9999;box-shadow:0 4px 20px rgba(16,185,129,0.4);transition:opacity 0.5s;';



        document.body.appendChild(toast);



        setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 500); }, 3000);



    }).catch(err => {



        if (loadingOverlay) loadingOverlay.style.display = 'none';



        console.error('Error al guardar:', err);



        alert('❌ Error al guardar: ' + err.message);



    });



};







// Excepciones



window.loadExcepciones = function() {



    // Fill select with users



    const select = document.getElementById('excVendor');



    const targetSelect = document.getElementById('excTargetVendor');



    if (select && targetSelect) {



        select.innerHTML = '<option value="">Selecciona un vendedor...</option>';



        targetSelect.innerHTML = '<option value="">Selecciona persona...</option>';



        db.ref('users').once('value').then(snap => {



            if (snap.exists()) {



                const users = snap.val();



                const names = [];



                Object.values(users).forEach(u => {



                    if (u.firstName && u.firstName.trim() !== '') {



                        names.push(u.firstName.trim().toUpperCase());



                    }



                });



                names.sort().forEach(name => {



                    const opt1 = document.createElement('option');



                    opt1.value = name;



                    opt1.textContent = name;



                    select.appendChild(opt1);



                    



                    const opt2 = document.createElement('option');



                    opt2.value = name;



                    opt2.textContent = name;



                    targetSelect.appendChild(opt2);



                });



            }



        });



    }







    db.ref('horario_settings/excepciones').on('value', snap => {



        const container = document.getElementById('excepcionesList');



        if (!container) return;



        if (!snap.exists()) {



            container.innerHTML = '<div style="color: #64748b; font-size: 0.9rem;">No hay excepciones registradas.</div>';



            return;



        }







        const data = snap.val();



        



        const groups = {



            'BLOQUEAR_TURNO': { title: '&#x1F6AB; Bloquear un Turno (Por Días)', items: [] },



            'FORZAR_TRABAJO': { title: '&#x1F4C5; Forzar Día de Trabajo', items: [] },



            'SEPARAR': { title: '&#x1F465; No juntar en el mismo lobby', items: [] },



            'CANTIDAD_DESCANSOS': { title: '&#x1F6CC; Fijar Cantidad de Descansos', items: [] },



            'NO_6AM_LV': { title: '&#x23F0; Bloqueos (Legacy)', items: [] },



            'OTHER': { title: '&#x2753; Otras Excepciones', items: [] }



        };







        Object.keys(data).forEach(key => {



            const exc = data[key];







            // Ocultar excepciones automáticas de vacaciones/dia libre del panel visual



            if (exc && exc.type && exc.type.startsWith('Aprobado:')) return;



            



            // Format legacy and new rules



            let lbl = exc.type || 'Sin descripci\u00f3n'; // legacy free-text fallback



            let groupKey = 'OTHER';



            



            if (exc.rule === 'NO_6AM_LV') {



                lbl = `Bloquear apertura 6am (Lunes - Viernes)`;



                groupKey = 'NO_6AM_LV';



            } else if (exc.rule === 'BLOQUEAR_TURNO') {



                const dias = exc.days ? exc.days.map(d => d.substring(0,2)).join(', ') : '';



                lbl = `No puede entrar a las <strong style="color: var(--text-main);">${exc.shift}</strong> los días: <span style="color: #9ca3af;">${dias}</span>`;



                groupKey = 'BLOQUEAR_TURNO';



            } else if (exc.rule === 'SEPARAR') {



                lbl = `No juntar en el mismo lobby con: <strong style="color: var(--text-main);">${exc.targetVendor}</strong>`;



                groupKey = 'SEPARAR';



            } else if (exc.rule === 'CANTIDAD_DESCANSOS') {



                lbl = `Fijado a <strong style="color: var(--text-main);">${exc.daysAmount || 1} días</strong> de descanso`;



                groupKey = 'CANTIDAD_DESCANSOS';



            } else if (exc.rule === 'FORZAR_TRABAJO') {



                const dias = exc.days ? exc.days.map(d => d.substring(0,2)).join(', ') : '';



                lbl = `Forzar asistencia los días: <strong style="color: #10b981;">${dias}</strong>`;



                groupKey = 'FORZAR_TRABAJO';



            } else if (exc.rule === 'FORZAR_RANGO') {



                lbl = `Rango Forzado a: <strong style="color: var(--text-main);">${exc.rankType === 'VETERANO' ? 'Fuerte / Veterano' : 'Novato'}</strong>`;



                groupKey = 'FORZAR_RANGO';



            } else if (exc.rule) {



                groupKey = 'OTHER';



            }



            



            const isActive = exc.isActive !== false;



            



            const activeBadge = isActive 



                ? '<span style="background: #10b981; color: var(--text-main); padding: 2px 6px; border-radius: 4px; font-size: 0.7rem; margin-left: 0.5rem;">Activo</span>'



                : '<span style="background: #ef4444; color: var(--text-main); padding: 2px 6px; border-radius: 4px; font-size: 0.7rem; margin-left: 0.5rem;">Inactivo</span>';







            const toggleBtnText = isActive ? 'Desactivar' : 'Activar';



            const toggleBtnStyle = isActive ? 'background: var(--btn-cancel-bg); color: var(--text-main);' : 'background: #10b981; color: var(--text-main);';



            const rowOpacity = isActive ? '' : 'opacity: 0.5;';



            const borderLeft = isActive ? 'border-left: 3px solid #f59e0b;' : 'border-left: 3px solid #64748b;';



            



            const rowHtml = `



                <div class="js-horario-lobby-card" style="${borderLeft} flex-direction: row; justify-content: space-between; align-items: center; ${rowOpacity}">



                    <div>



                        <div style="color: var(--text-main); font-weight: bold; font-size: 0.95rem;">${exc.vendorName} ${activeBadge}</div>



                        <div style="color: #9ca3af; font-size: 0.85rem; margin-top: 0.2rem;">${lbl}</div>



                    </div>



                    <div style="display: flex; gap: 0.5rem;">



                        <button onclick="toggleExcepcion('${key}', ${isActive})" class="btn" style="${toggleBtnStyle} padding: 0.3rem 0.6rem; border-radius: 4px; font-size: 0.8rem; border: none; cursor: pointer;">${toggleBtnText}</button>



                        <button onclick="deleteExcepcion('${key}')" class="btn btn-danger" style="padding: 0.3rem 0.6rem; border-radius: 4px; font-size: 0.8rem;">Eliminar</button>



                    </div>



                </div>



            `;



            groups[groupKey].items.push({ name: (exc.vendorName || '').toUpperCase(), html: rowHtml });



        });







        let finalHtml = '';



        Object.keys(groups).forEach(gk => {



            if (groups[gk].items.length > 0) {



                // Ordenar los items alfabeticamente



                groups[gk].items.sort((a, b) => a.name.localeCompare(b.name));



                



                let groupHtmlStr = '';



                groups[gk].items.forEach(item => {



                    groupHtmlStr += item.html;



                });







                finalHtml += `



                    <div style="margin-top: 1rem;">



                        <h4 style="color: var(--primary); font-size: 0.95rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.3rem; margin-bottom: 0.8rem;">${groups[gk].title}</h4>



                        <div style="display: flex; flex-direction: column; gap: 0.5rem;">



                            ${groupHtmlStr}



                        </div>



                    </div>



                `;



            }



        });



        



        container.innerHTML = finalHtml || '<div style="color: #64748b; font-size: 0.9rem;">No hay excepciones activas para visualizar.</div>';



    });



};







window.toggleExcepcion = function(key, currentStatus) {



    db.ref('horario_settings/excepciones/' + key).update({



        isActive: !currentStatus



    });



};







window.onExcRuleChange = function() {



    const rule = document.getElementById('excRuleType').value;



    const targetEl = document.getElementById('excTargetVendor');



    const shiftOpts = document.getElementById('excShiftOptions');



    const daysAmt = document.getElementById('excDaysAmount');



    const rankEl = document.getElementById('excRankType');



    



    if (targetEl) targetEl.style.display = 'none';



    if (shiftOpts) shiftOpts.style.display = 'none';



    if (daysAmt) daysAmt.style.display = 'none';



    if (rankEl) rankEl.style.display = 'none';







    if (rule === 'SEPARAR') {



        if (targetEl) targetEl.style.display = 'block';



    } else if (rule === 'BLOQUEAR_TURNO') {



        if (shiftOpts) {



            shiftOpts.style.display = 'flex';



            if (document.getElementById('excShift')) document.getElementById('excShift').style.display = 'block';



        }



    } else if (rule === 'FORZAR_TRABAJO') {



        if (shiftOpts) {



            shiftOpts.style.display = 'flex';



            if (document.getElementById('excShift')) document.getElementById('excShift').style.display = 'none';



        }



    } else if (rule === 'CANTIDAD_DESCANSOS') {



        if (daysAmt) daysAmt.style.display = 'block';



    } else if (rule === 'FORZAR_RANGO') {



        if (rankEl) rankEl.style.display = 'block';



    }



};







window.addExcepcion = function() {



    const vendor = document.getElementById('excVendor').value.trim();



    const rule = document.getElementById('excRuleType').value;



    const targetVendor = document.getElementById('excTargetVendor') ? document.getElementById('excTargetVendor').value.trim() : '';



    const daysAmount = document.getElementById('excDaysAmount') ? document.getElementById('excDaysAmount').value : '1';



    const rankType = document.getElementById('excRankType') ? document.getElementById('excRankType').value : 'VETERANO';



    



    // For BLOQUEAR_TURNO



    const shift = document.getElementById('excShift') ? document.getElementById('excShift').value : '';



    let selectedDays = [];



    document.querySelectorAll('.excDayChk:checked').forEach(chk => {



        selectedDays.push(chk.value);



    });



    



    if (!vendor) {



        return alert('Por favor selecciona el nombre del vendedor principal.');



    }



    if (rule === 'SEPARAR' && !targetVendor) {



        return alert('Por favor selecciona a la persona con la que NO se debe juntar.');



    }



    if (rule === 'SEPARAR' && vendor === targetVendor) {



        return alert('No puedes separar a la misma persona de sí misma.');



    }



    if ((rule === 'BLOQUEAR_TURNO' || rule === 'FORZAR_TRABAJO') && selectedDays.length === 0) {



        return alert('Selecciona al menos un día para bloquear el turno.');



    }







    if (loadingOverlay) loadingOverlay.style.display = 'flex';



    const ref = db.ref('horario_settings/excepciones').push();



    ref.set({



        vendorName: vendor,



        rule: rule,



        targetVendor: rule === 'SEPARAR' ? targetVendor : '',



        shift: rule === 'BLOQUEAR_TURNO' ? shift : '',



        days: (rule === 'BLOQUEAR_TURNO' || rule === 'FORZAR_TRABAJO') ? selectedDays : [],



        daysAmount: rule === 'CANTIDAD_DESCANSOS' ? parseInt(daysAmount) : null,



        rankType: rule === 'FORZAR_RANGO' ? rankType : null,



        timestamp: Date.now()



    }).then(() => {



        if (loadingOverlay) loadingOverlay.style.display = 'none';



        document.getElementById('excVendor').value = '';



        document.getElementById('excTargetVendor').value = '';



    }).catch(err => {



        if (loadingOverlay) loadingOverlay.style.display = 'none';



        console.error(err);



        alert('Error: ' + err.message);



    });



};







window.deleteExcepcion = function(key) {



    Swal.fire({title: '¿Est\u00e1s seguro de eliminar esta excepci\u00f3n?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 



        db.ref('horario_settings/excepciones/' + key).remove(); } });



};







// Gestión de Usuarios



var currentUsersManagementData = {};







window.showPremios = function(element) {



    showView('premios');



    document.querySelectorAll('.crm-nav-link, .crm-nav-sublink').forEach(el => el.classList.remove('active'));



    if(element) element.classList.add('active');



    



    if (typeof isVendedoresPage !== 'undefined' && isVendedoresPage) {



        loadMyPremios();



    } else {



        loadPremiosManagement();



    }



};







window.showUsuarios = function(element) {



    showView('usuarios');



    document.querySelectorAll('.crm-nav-link, .crm-nav-sublink').forEach(el => el.classList.remove('active'));



    if(element) element.classList.add('active');



    loadUsersManagement();



};











window.toggleUsersCategory = function(cat) {



    const rows = document.querySelectorAll('.user-row-cat-' + cat);



    const icon = document.getElementById('icon-cat-' + cat);



    let isHidden = false;



    if (rows.length > 0) {



        isHidden = rows[0].style.display === 'none';



    }



    rows.forEach(r => {



        r.style.display = isHidden ? '' : 'none';



    });



    if (icon) {



        icon.innerHTML = isHidden ? '&#9660;' : '&#9654;';



    }



};



window.loadUsersManagement = function() {



    db.ref('users').off('value');



    db.ref('users').on('value', snap => {



        const tbody = document.getElementById('usersTableBody');



        if (!tbody) return;



        



        if (!snap.exists()) {



            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 2rem; color: #64748b;">No hay usuarios.</td></tr>';



            return;



        }







        currentUsersManagementData = snap.val();



        let html = '';



        try {



        const sortedKeys = Object.keys(currentUsersManagementData).sort((a, b) => {



            const userA = currentUsersManagementData[a];



            const userB = currentUsersManagementData[b];



            



            const activeA = userA.isActive === false ? 0 : 1;



            const activeB = userB.isActive === false ? 0 : 1;



            



            if (activeA !== activeB) {



                return activeB - activeA; // Activos primero (1 > 0)



            }



            



            const rolePriority = { 'gerente': 1, 'supervisor': 2, 'admin': 3, 'mod': 4, 'user': 5, 'nuevo_ingreso': 6 };



            const pA = rolePriority[userA.role] || 4;



            const pB = rolePriority[userB.role] || 4;



            if (pA !== pB) {



                return pA - pB;



            }



            



            const nameA = (userA.fullName || userA.firstName || '').toUpperCase();



            const nameB = (userB.fullName || userB.firstName || '').toUpperCase();



            return nameA.localeCompare(nameB);



        });







        let vendorCount = 1;



        let renderedHeaders = { 'gerente': false, 'supervisor': false, 'admin': false, 'mod': false, 'user': false, 'nuevo_ingreso': false, 'inactivo': false };



        



        sortedKeys.forEach(uid => {



            const u = currentUsersManagementData[uid];



            const roleKey = u.role || 'user';



            



            if (u.isActive === false) {



                if (!renderedHeaders['inactivo']) {



                    html += `<tr style="height: 1.5rem; background: transparent !important;"><td colspan="7" style="border: none;"></td></tr><tr class="js-group-header-row table-group-header inactivo-group" onclick="toggleUsersCategory('inactivo')" style="cursor: pointer; user-select: none;"><td colspan="7">Inactivos <span id="icon-cat-inactivo" class="group-icon">&#9654;</span></td></tr>`;



                    renderedHeaders['inactivo'] = true;



                }



            } else {



                if (!renderedHeaders[roleKey]) {



                    const headerLabels = {



                        'gerente': { label: 'Gerencia', color: '#f59e0b' },



                        'supervisor': { label: 'Supervisión', color: '#3b82f6' },



                        'admin': { label: 'Administradores', color: '#a855f7' },



                        'mod': { label: 'Moderadores (Ediciones)', color: '#8b5cf6' },



                        'user': { label: 'Vendedores', color: '#10b981' },



                        'nuevo_ingreso': { label: 'Nuevo Ingreso', color: '#64748b' }



                    };



                    const hl = headerLabels[roleKey] || headerLabels['user'];



                    html += `<tr style="height: 1.5rem; background: transparent !important;"><td colspan="7" style="border: none;"></td></tr><tr class="js-group-header-row table-group-header" onclick="toggleUsersCategory('${roleKey}')" style="cursor: pointer; user-select: none;"><td colspan="7"><span style="color: ${hl.color}; margin-right: 8px;">•</span> ${hl.label} <span id="icon-cat-${roleKey}" class="group-icon">&#9654;</span></td></tr>`;



                    renderedHeaders[roleKey] = true;



                }



            }



            



            let numPrefix = '';



            if ((roleKey === 'admin' || roleKey === 'mod' || roleKey === 'user' || roleKey === 'nuevo_ingreso') && u.isActive !== false) {



                numPrefix = `#${vendorCount}`;



                vendorCount++;



            }



            



            // Si no tiene fullName, mostramos una etiqueta de "Pendiente" o su viejo firstName



            let fullName = u.fullName || `<span style="color: #ef4444; font-size: 0.85rem; font-style: italic;">(Actualizar) ${u.firstName || u.name || ''}</span>`;



            



            if (u.isActive === false) {



                fullName += ` <span style="color: #ef4444; font-size: 0.7rem; font-weight: bold; background: #fee2e2; padding: 2px 6px; border-radius: 4px; margin-left: 8px;">[INACTIVO]</span>`;



            }







            // El 'Usuario' (corto) lo habíamos guardado en firstName o name históricamente



            let username = u.firstName || u.name || '<span style="color: #9ca3af; font-style: italic;">Sin usuario</span>';



            



            let roleBadge = '';



            if (u.role === 'gerente') roleBadge = '<span style="background: transparent; border: 1px solid #f59e0b; color: #f59e0b; padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; white-space: nowrap;">Gerente</span>';



            else if (u.role === 'supervisor') roleBadge = '<span style="background: transparent; border: 1px solid var(--text-main); color: var(--text-main); padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; white-space: nowrap;">Supervisor</span>';



            else if (u.role === 'admin') roleBadge = '<span style="background: transparent; border: 1px solid #a855f7; color: #a855f7; padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; white-space: nowrap;">Administrador</span>';



            else if (u.role === 'mod') roleBadge = '<span style="background: transparent; border: 1px solid #8b5cf6; color: #8b5cf6; padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; white-space: nowrap;">Mod. Ediciones</span>';



            else if (u.role === 'nuevo_ingreso') roleBadge = '<span style="background: transparent; border: 1px solid var(--text-main); color: var(--text-main); padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; white-space: nowrap;">Nuevo Ingreso</span>';



            else roleBadge = '<span style="background: transparent; border: 1px solid #10b981; color: #10b981; padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; white-space: nowrap;">Vendedor</span>';



            



            let currentAntiguedad = u.antiguedad !== undefined ? parseInt(u.antiguedad, 10) : 0;



            // Eliminada la lógica de antiguedadDate que sumaba meses erróneamente



            



            u.realAntiguedad = currentAntiguedad;



            



            let years = Math.floor(currentAntiguedad / 12);



            let months = currentAntiguedad % 12;



            let antiguedadText = '';



            if (years > 0) antiguedadText += `${years} año${years > 1 ? 's' : ''}`;



            if (years > 0 && months > 0) antiguedadText += ', ';



            if (months > 0 || years === 0) antiguedadText += `${months} mes${months !== 1 ? 'es' : ''}`;



            



            let tierBadge = '';



            if (u.tier) {



                let tierColors = {



                    'A': '#f59e0b',



                    'B': '#3b82f6',



                    'C': '#8b5cf6',



                    'D': '#64748b'



                };



                let c = tierColors[u.tier] || '#64748b';



                tierBadge = `<span style="background: ${c}; color: #fff; padding: 2px 8px; border-radius: 4px; font-size: 0.8rem; font-weight: bold;">${u.tier}</span>`;



            } else {



                tierBadge = '<span style="color: #94a3b8; font-style: italic; font-size: 0.8rem;">-</span>';



            }



            



            const rowOpacity = (u.isActive === false ? 'opacity: 0.5; ' : '') + 'display: none;';



            



            html += `



                <tr class="js-user-row user-row-cat-${u.isActive === false ? 'inactivo' : roleKey}" style="${rowOpacity}">



                    <td style="padding: 0.8rem; font-weight: bold; text-align: center;" class="td-muted">${numPrefix}</td>



                    <td style="padding: 0.8rem;">${fullName}</td>



                    <td style="padding: 0.8rem;" class="td-muted">${username}</td>



                    <td style="padding: 0.8rem;" class="td-muted">${uid}</td>



                    <td style="padding: 0.8rem;">${roleBadge}</td>



                    <td style="padding: 0.8rem; text-align: center;">${tierBadge}</td>



                    



                    <td style="padding: 0.8rem; text-align: right;">



                        <button onclick="editUser('${uid}')" style="background: transparent; border: none; color: #f8fafc; cursor: pointer; padding: 0.2rem 0.5rem;">&#x270F;&#xFE0F; Editar</button>



                    </td>



                </tr>



            `;



        });



        tbody.innerHTML = html;



        } catch(e) {



            console.error(e);



            tbody.innerHTML = '<tr><td colspan="7" style="color:red; text-align:center;">Error: ' + e.message + '<br>' + e.stack + '</td></tr>';



        }



    });



};







window.openUserModal = function() {



    document.getElementById('userModalTitle').innerText = 'Agregar Usuario';



    document.getElementById('userModalFullName').value = '';



    document.getElementById('userModalName').value = '';



    document.getElementById('userModalEmp').value = '';



    document.getElementById('userModalEmp').disabled = false;



    document.getElementById('userModalRole').value = 'user';



    document.getElementById('userModalTier').value = '';



    document.getElementById('userModalStatus').value = 'true';



    document.getElementById('userModalAntiguedad').value = '';



    document.getElementById('userModalPassword').value = '';



    const delSec = document.getElementById('userModalDeleteSection');



    if(delSec) delSec.style.display = 'none';



    if(window.updateAntiguedadText) window.updateAntiguedadText('');



    document.getElementById('userModal').style.display = 'flex';



};







window.updateAntiguedadText = function(val) {



    const span = document.getElementById('userModalAntiguedadText');



    if (!span) return;



    const total = parseInt(val) || 0;



    let years = Math.floor(total / 12);



    let months = total % 12;



    let text = '';



    if (years > 0) text += `${years} año${years > 1 ? 's' : ''}`;



    if (years > 0 && months > 0) text += ', ';



    if (months > 0 || years === 0) text += `${months} mes${months !== 1 ? 'es' : ''}`;



    span.innerText = text;



};







window.toggleDeleteUserLock = function() {



    const btnDel = document.getElementById('btnDeleteUser');



    const btnLock = document.getElementById('btnUnlockDeleteUser');



    if (btnDel.disabled) {



        btnDel.disabled = false;



        btnDel.style.cursor = 'pointer';



        btnDel.style.background = '#ef4444';



        btnDel.style.color = 'white';



        btnLock.innerHTML = '&#x1F513;';



        btnLock.style.color = '#ef4444';



        btnLock.style.borderColor = '#ef4444';



        btnLock.title = 'Bloquear Borrado';



    } else {



        btnDel.disabled = true;



        btnDel.style.cursor = 'not-allowed';



        btnDel.style.background = '#64748b';



        btnDel.style.color = '#94a3b8';



        btnLock.innerHTML = '&#x1F512;';



        btnLock.style.color = '#cbd5e1';



        btnLock.style.borderColor = '#475569';



        btnLock.title = 'Desbloquear Borrado';



    }



};







window.deleteUserFromModal = function() {



    const uid = document.getElementById('userModalEmp').value;



    if (!uid) return;



    deleteUser(uid);



};







window.closeUserModal = function() {



    document.getElementById('userModal').style.display = 'none';



};







window.editUser = function(uid) {



    const u = currentUsersManagementData[uid];



    if (!u) return;



    



    document.getElementById('userModalTitle').innerText = 'Editar Usuario';



    document.getElementById('userModalFullName').value = u.fullName || '';



    document.getElementById('userModalName').value = u.firstName || u.name || '';



    document.getElementById('userModalEmp').value = uid;



    document.getElementById('userModalEmp').disabled = true; // Key no se edita



    document.getElementById('userModalRole').value = u.role || 'user';



    document.getElementById('userModalTier').value = u.tier || '';



    document.getElementById('userModalStatus').value = (u.isActive === false) ? 'false' : 'true';



    const antVal = u.realAntiguedad !== undefined ? u.realAntiguedad : (u.antiguedad || 0);



    document.getElementById('userModalAntiguedad').value = antVal;



    document.getElementById('userModalPassword').value = ''; // Se limpia para no mostrar la actual



    



    const delSec = document.getElementById('userModalDeleteSection');



    if(delSec) {



        delSec.style.display = 'flex';



        const btnLock = document.getElementById('btnUnlockDeleteUser');



        const btnDel = document.getElementById('btnDeleteUser');



        btnDel.disabled = true;



        btnDel.style.cursor = 'not-allowed';



        btnDel.style.background = '#64748b';



        btnDel.style.color = '#94a3b8';



        btnLock.innerHTML = '&#x1F512;';



        btnLock.style.color = '#cbd5e1';



        btnLock.style.borderColor = '#475569';



    }



    if(window.updateAntiguedadText) window.updateAntiguedadText(antVal);



    



    document.getElementById('userModal').style.display = 'flex';



};







window.saveUserModal = function() {



    const emp = document.getElementById('userModalEmp').value.trim();



    const fullName = document.getElementById('userModalFullName').value.trim().toUpperCase();



    const name = document.getElementById('userModalName').value.trim().toUpperCase();



    const role = document.getElementById('userModalRole').value;



    const tier = document.getElementById('userModalTier').value;



    const isActive = document.getElementById('userModalStatus').value === 'true';



    const antiguedad = parseInt(document.getElementById('userModalAntiguedad').value, 10) || 0;



    const pwd = document.getElementById('userModalPassword').value.trim();



    const nowISO = new Date().toISOString();



    



    if (!emp || !fullName || !name) { 



        alert('Todos los campos son obligatorios.'); 



        return; 



    }



    



    if (loadingOverlay) loadingOverlay.style.display = 'flex';



    



    // Tanto en crear como en actualizar, simplemente hacemos .update() en el ID



    let updateData = {



        fullName: fullName,



        firstName: name, // Aquí mapeamos el Usuario (ej. NANCY) a firstName para ser compatible con auth.js



        name: name,



        role: role,



        tier: tier,



        isActive: isActive,



        antiguedad: antiguedad,



        antiguedadDate: nowISO



    };



    



    if (pwd !== '') {



        updateData.password = pwd;



    }



    



    db.ref('users/' + emp).update(updateData).then(() => {



        if (loadingOverlay) loadingOverlay.style.display = 'none';



        closeUserModal();



    }).catch(err => {



        if (loadingOverlay) loadingOverlay.style.display = 'none';



        alert('Error: ' + err.message);



    });



};







window.deleteUser = function(uid) {



    Swal.fire({title: 'Confirmar: ¿Estás seguro de que quieres borrar a ' + uid + ' permanentemente?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 



        db.ref('users/' + uid).remove(); } });



};







window.setCombinedFilter = function(view, time, element) {



    const _rStrF = (typeof isVendedoresPage !== 'undefined' && isVendedoresPage) ? 'vend' : 'admin';



    localStorage.setItem('powerline_last_filter_' + view + '_' + _rStrF, time);



    showView(view);



    



    document.querySelectorAll('#podioSubMenu .crm-nav-sublink, #resultadosSubMenu .crm-nav-sublink').forEach(el => el.classList.remove('active'));



    if (element) element.classList.add('active');



    



    timeFilter = time;



    if (timeFilter === 'yearly') {
        datePicker.type = 'number';
        datePicker.min = '2024';
        datePicker.max = '2050';
        datePicker.value = currentDate.substring(0, 4);
    } else if (timeFilter === 'monthly') {

        datePicker.type = 'month';



        datePicker.value = currentDate.substring(0, 7);



    } else {



        datePicker.type = 'date';



        datePicker.value = currentDate;



    }



    



    renderDashboard();



};







// Firebase Config







var db = firebase.database();







// State - Dashboard



var fullHistoryData = {}; 



var timeFilter = 'daily'; 



var lobbyFilter = 'ALL';  



var viewFilter = 'vendedores'; 



var _now = new Date(); let currentDate = _now.getFullYear() + '-' + String(_now.getMonth()+1).padStart(2,'0') + '-' + String(_now.getDate()).padStart(2,'0');



var searchQuery = '';







var currentUserData = null;



try {



    const savedUser = localStorage.getItem('powerline_current_user');



    if (savedUser) {



        currentUserData = JSON.parse(savedUser);



    }



} catch(e) {}



var currentUser = currentUserData && currentUserData.firstName ? currentUserData.firstName.toUpperCase() : '';



window.currentUser = currentUser;



var currentUserUid = currentUserData && currentUserData.employeeId ? currentUserData.employeeId : null;



window.currentUserUid = currentUserUid;







// Adjust Sidebar Profile based on page and logged-in user



if (isVendedoresPage) {



    let displayName = 'Panel P\u00fablico';



    let initial = 'V';



    if (currentUserData) {



        // Prefer fullName if available, otherwise fallback to firstName



        displayName = currentUserData.fullName || currentUserData.firstName || displayName;



        initial = displayName.charAt(0).toUpperCase();



    }



    



    const avatarEl = document.getElementById('sidebarAvatar');



    const nameEl = document.getElementById('sidebarUserName');



    const roleEl = document.getElementById('sidebarUserRole');



    



    if (avatarEl) avatarEl.textContent = initial;



    if (nameEl) nameEl.textContent = displayName;



    if (roleEl) roleEl.textContent = 'VENDEDORES';



}



var currentVacationTab = 'Días de descanso';







window.toggleVacacionesMenu = function() {



    const menu = document.getElementById('vacacionesSubMenu');



    const arrow = document.getElementById('vacArrow');



    if (menu) {



        if (menu.style.display === 'none') {



            menu.style.display = 'flex';



            if(arrow) arrow.style.transform = 'rotate(180deg)';



        } else {



            menu.style.display = 'none';



        }



    }



};







window.toggleEstanciaMenu = function() {



    const menu = document.getElementById('estanciaSubMenu');



    const arrow = document.getElementById('estanciaArrow');



    if (menu) {



        if (menu.style.display === 'none') {



            menu.style.display = 'flex';



            if(arrow) arrow.style.transform = 'rotate(180deg)';



        } else {



            menu.style.display = 'none';



            if(arrow) arrow.style.transform = 'rotate(0deg)';



        }



    }



};







window.showVacaciones = function(type, element) {



    const _rStrV = (typeof isVendedoresPage !== 'undefined' && isVendedoresPage) ? 'vend' : 'admin';



    localStorage.setItem('powerline_last_vac_tab_' + _rStrV, type);



    currentVacationTab = type;



    showView('vacaciones');



    



    // Highlight active sublink



    document.querySelectorAll('#vacacionesSubMenu .crm-nav-sublink').forEach(el => el.classList.remove('active'));



    if (element) {



        element.classList.add('active');



    }



    



    // Update titles to reflect current tab



    const viewTitle = document.querySelector('#viewVacaciones h2');



    if (viewTitle) {



        viewTitle.innerHTML = type === 'Días de descanso' ? '&#x1F3D6;&#xFE0F; Días de Descanso' : '&#x2708;&#xFE0F; Días de Vacaciones';



    }



    



    renderVacaciones();



};







// State - Vacaciones & Estancias



var peticionesData = {};



var estanciasData = {};



var currentEstanciaTab = 'Noches';



var showArchivedEstancias = false;



var usersData = {}; // To store all registered users for dropdowns



var peticionesTabVendedor = 'activas';



var peticionesTabSupervisor = 'activas';



var selectedDatesArray = [];



var currentCalendarDate = new Date();







// DOM Elements



var datePicker = document.getElementById('datePicker');



var searchInput = document.getElementById('searchInput');



var resultsTitle = document.getElementById('resultsTitle');



var dashTbody = document.getElementById('dashTbody');



var colNameHeader = document.getElementById('colNameHeader');



var loadingOverlay = document.getElementById('loadingOverlay');







var podiumVentasList = document.getElementById('podiumVentasList');



var podiumCierreList = document.getElementById('podiumCierreList');



var btnEditDailySheet = document.getElementById('btnEditDailySheet');







// Initialization



datePicker.value = currentDate;







var promises = [];



if (typeof isVendedoresPage !== 'undefined' && isVendedoresPage) {



    promises = [



        Promise.resolve({ exists: () => false }), // mock historico



        db.ref('peticiones').once('value'),



        db.ref('estancias').once('value'),



        Promise.resolve({ exists: () => false })  // mock users



    ];



} else {



    // Safe sessionStorage helper (iOS Safari Private Mode blocks sessionStorage)



    function _safeGet(key) { try { return sessionStorage.getItem(key); } catch(e) { return null; } }



    function _safeSet(key, val) { try { sessionStorage.setItem(key, val); } catch(e) {} }







    // Check Cache first for immediate rendering



    let cachedHist = _safeGet('historicoCache');



    let cachedUsers = _safeGet('usersCache');



    let cachedEst = _safeGet('estanciasCache');



    let cachedPet = _safeGet('peticionesCache');



    



    if (cachedHist && cachedUsers) {



        try {



            fullHistoryData = JSON.parse(cachedHist);



            usersData = JSON.parse(cachedUsers);



            if (cachedEst) estanciasData = JSON.parse(cachedEst);



            if (cachedPet) peticionesData = JSON.parse(cachedPet);



            



            if (typeof populateNameDropdown === 'function') populateNameDropdown();



            let ovCache = document.getElementById('loadingOverlay');



            if (ovCache) ovCache.style.display = 'none';



            if (typeof renderDashboard === 'function') renderDashboard();



            if (typeof renderPeticiones === 'function') renderPeticiones();



            if (typeof renderEstancias === 'function') renderEstancias();



        } catch(e) {



            console.error("Cache parsing error", e);



            // Cache was corrupt — hide overlay anyway and load fresh from Firebase



            let ovCache = document.getElementById('loadingOverlay');



            if (ovCache) ovCache.style.display = 'none';



        }



    }







    promises = [



        db.ref('historico').once('value'),



        db.ref('peticiones').once('value'),



        db.ref('estancias').once('value'),



        db.ref('users').once('value'),



        db.ref('historico_links').once('value')



    ];



}







// Safety net: if Firebase takes > 10s on slow iPad connections, force-hide the overlay



var _overlayTimeout = setTimeout(function() {



    var ov = document.getElementById('loadingOverlay');



    if (ov && ov.style.display !== 'none') {



        console.warn('Overlay safety timeout fired — force-hiding after 10s');



        ov.style.display = 'none';



    }



}, 10000);







Promise.all(promises).then(([histSnap, petSnap, estáSnap, usersSnap, linksSnap]) => {



    clearTimeout(_overlayTimeout);



    try {



        let ov = document.getElementById('loadingOverlay');







        if (histSnap.exists()) {



            fullHistoryData = histSnap.val();



        } else {



            fullHistoryData = {};



        }



        



        if (linksSnap && linksSnap.exists()) {



            const linksDataObj = linksSnap.val();



            for (let lobby in linksDataObj) {



                if (!fullHistoryData[lobby]) fullHistoryData[lobby] = {};



                for (let date in linksDataObj[lobby]) {



                    if (!fullHistoryData[lobby][date]) fullHistoryData[lobby][date] = [];



                    let linkArr = linksDataObj[lobby][date];



                    if (Array.isArray(linkArr)) {



                        linkArr.forEach(l => {



                            fullHistoryData[lobby][date].push({



                                name: l.name,



                                ventas: l.amount,



                                isLink: true,



                                agency: 'VENTA LINK'



                            });



                        });



                    }



                }



            }



        }



        



        _safeSet('historicoCache', JSON.stringify(fullHistoryData));



        if (petSnap.exists()) {



            peticionesData = petSnap.val();



            _safeSet('peticionesCache', JSON.stringify(peticionesData));



        }



        if (estáSnap.exists()) {



            estanciasData = estáSnap.val();



            _safeSet('estanciasCache', JSON.stringify(estanciasData));



        }



        if (usersSnap.exists()) {



            usersData = usersSnap.val();



            _safeSet('usersCache', JSON.stringify(usersData));



            if (typeof populateNameDropdown === 'function') populateNameDropdown();



        }



        



        if (ov) ov.style.display = 'none';



        



        // Re-render quietly with fresh data



        if (typeof renderDashboard === 'function') renderDashboard();



        if (typeof renderPeticiones === 'function') renderPeticiones();



        if (typeof renderEstancias === 'function') renderEstancias();



    } catch (e) {



        console.error('Error in Promise.all then:', e);



        // ALWAYS hide the overlay even if render fails



        let ov = document.getElementById('loadingOverlay');



        if (ov) ov.style.display = 'none';



    }



}).catch(err => {



    clearTimeout(_overlayTimeout);



    console.error('Firebase load error:', err);



    // Hide overlay and show a friendly toast instead of leaving the page frozen



    let ov = document.getElementById('loadingOverlay');



    if (ov) ov.style.display = 'none';



    // Show a non-blocking error banner



    var errBanner = document.createElement('div');



    errBanner.style.cssText = 'position:fixed;top:1rem;left:50%;transform:translateX(-50%);background:#ef4444;color:#fff;padding:0.75rem 1.5rem;border-radius:8px;font-weight:700;font-size:0.9rem;z-index:99999;box-shadow:0 4px 20px rgba(239,68,68,0.4);';



    errBanner.textContent = '⚠️ Error de conexión con Firebase: ' + err.message;



    document.body.appendChild(errBanner);



    setTimeout(() => errBanner.remove(), 8000);



});







function populateNameDropdown() {



    const nameSelect = document.getElementById('vacName');



    if (nameSelect && nameSelect.tagName === 'SELECT') {



        // Clear existing options except placeholder if we want



        nameSelect.innerHTML = '<option value="">Selecciona un vendedor...</option>';



        const names = [];



        Object.values(usersData).forEach(u => {



            if (u.firstName && u.firstName.trim() !== '') {



                names.push(u.firstName.trim().toUpperCase());



            }



        });



        names.sort().forEach(n => {



            const opt = document.createElement('option');



            opt.value = n;



            opt.textContent = n;



            nameSelect.appendChild(opt);



        });



    }



}







// Sidebar Filters Logic



window.setTimeFilter = function(time, element) {



    if (document.getElementById('viewVacaciones') && !document.getElementById('viewVacaciones').classList.contains('hidden')) {



        showView(currentDashboardView);



    }



    



    document.querySelectorAll('.crm-nav-sublink[data-time]').forEach(b => b.classList.remove('active'));



    element.classList.add('active');



    timeFilter = time;



    



    if (timeFilter === 'yearly') {
        datePicker.type = 'number';
        datePicker.min = '2024';
        datePicker.max = '2050';
        datePicker.value = currentDate.substring(0, 4);
    } else if (timeFilter === 'monthly') {

        datePicker.type = 'month';



        datePicker.value = currentDate.substring(0, 7);



    } else {



        datePicker.type = 'date';



        datePicker.value = currentDate;



    }



    



    renderDashboard();



};







// Event Listeners Dashboard



document.querySelectorAll('#lobbyFilters .filter-btn').forEach(btn => {



    btn.addEventListener('click', (e) => {



        document.querySelectorAll('#lobbyFilters .filter-btn').forEach(b => b.classList.remove('active'));



        e.target.classList.add('active');



        lobbyFilter = e.target.getAttribute('data-lobby');



        renderDashboard();



    });



});







document.querySelectorAll('#viewFilters .filter-btn').forEach(btn => {



    btn.addEventListener('click', (e) => {



        document.querySelectorAll('#viewFilters .filter-btn').forEach(b => b.classList.remove('active'));



        e.target.classList.add('active');



        viewFilter = e.target.getAttribute('data-view');



        if (viewFilter === 'vendedores') colNameHeader.textContent = '🧑‍💼 VENDEDOR';



        else if (viewFilter === 'agencias') colNameHeader.textContent = '🏢 AGENCIA';



        else if (viewFilter === 'lobbies') colNameHeader.textContent = '📍 LOBBY';



        renderDashboard();



    });



});







datePicker.addEventListener('change', (e) => {



    if (!e.target.value) return;



    if (timeFilter === 'yearly') {
        currentDate = e.target.value + '-01-01';
    } else if (timeFilter === 'monthly') {

        currentDate = e.target.value + '-01';



    } else {



        currentDate = e.target.value;



    }



    renderDashboard();



});







searchInput.addEventListener('input', (e) => {



    searchQuery = e.target.value.toLowerCase().trim();



    renderDashboard(); 



});







if (btnEditDailySheet) {



    btnEditDailySheet.addEventListener('click', () => {



        if (lobbyFilter === 'ALL' || timeFilter !== 'daily') return;



        localStorage.setItem('powerline_current_lobby', lobbyFilter);



        const readOnlyParam = isVendedoresPage ? '&readonly=true' : '';



        const cb = '&cb=' + Date.now();



        window.location.href = `index.html?date=${currentDate}${readOnlyParam}${cb}`;



    });



}







// Utilities Dashboard



function getDatesInRange() {



    if (timeFilter === 'daily') {



        return [currentDate];



    } 



    else if (timeFilter === 'yearly') {
        const prefix = currentDate.substring(0, 4); 
        const dates = [];
        Object.keys(fullHistoryData).forEach(lobby => {
            Object.keys(fullHistoryData[lobby]).forEach(dateStr => {
                if (dateStr.startsWith(prefix) && !dates.includes(dateStr)) {
                    dates.push(dateStr);
                }
            });
        });
        return dates.sort();
    } 
    else if (timeFilter === 'monthly') {

        const prefix = currentDate.substring(0, 7); 



        const dates = [];



        Object.keys(fullHistoryData).forEach(lobby => {



            Object.keys(fullHistoryData[lobby]).forEach(dateStr => {



                if (dateStr.startsWith(prefix) && !dates.includes(dateStr)) {



                    dates.push(dateStr);



                }



            });



        });



        return dates;



    } 



    else if (timeFilter === 'weekly') {



        const d = new Date(currentDate + "T00:00:00"); 



        const day = d.getDay() || 7; 



        d.setDate(d.getDate() - day + 1); 



        



        const dates = [];



        for (let i = 0; i < 7; i++) {



            const tempD = new Date(d);



            tempD.setDate(d.getDate() + i);



            const yyyy = tempD.getFullYear();



            const mm = String(tempD.getMonth() + 1).padStart(2, '0');



            const dd = String(tempD.getDate()).padStart(2, '0');



            dates.push(`${yyyy}-${mm}-${dd}`);



        }



        return dates;



    }



    return [];



}







window.currentExportData = [];







function renderDashboard() {



    const validDates = getDatesInRange();



    const lobbiesToSearch = lobbyFilter === 'ALL' ? Object.keys(fullHistoryData) : [lobbyFilter];



    



    const aggregatedData = {}; 







    lobbiesToSearch.forEach(lobby => {



        if (!fullHistoryData[lobby]) return;



        



        validDates.forEach(date => {



            if (!fullHistoryData[lobby][date]) return;



            const rows = fullHistoryData[lobby][date];



            if (!Array.isArray(rows)) return;







            rows.forEach(row => {



                if (!row) return;







                if (row.name && row.name.trim() !== '') {



                    let key;



                    if (viewFilter === 'vendedores') key = row.name.trim().toUpperCase();



                    else if (viewFilter === 'agencias') key = (row.agency || 'S/A').trim().toUpperCase();



                    else if (viewFilter === 'lobbies') key = lobby.toUpperCase();



                    if (!aggregatedData[key]) aggregatedData[key] = { shots: 0, ventas: 0, ads: 0, arpon: 0, exp: 0 };



                    



                    // Express Checkout is added during ventas calculation



                    const isFreeShot = (row.agency === 'FREE SHOT' || row.agency === 'BENEFICIARIO' || row.agency === 'TO EU' || row.agency === 'USO CASA');



                    const isSalto = (row.agency === 'SALTO');



                    const isSdmPitchada = (row.agency === 'SDM (PITCHADA)');



                    const hasSale = (row.ventas > 0 || row.arponVentas > 0);



                    const hasRoom = (row.rooms && row.rooms.length > 0 && String(row.rooms[0]).trim() !== '');



                    const countsAsShot = (!row.isLink) && ((!isFreeShot && !isSalto && !isSdmPitchada) || (isFreeShot && hasSale)) && hasRoom;







                    if (countsAsShot) {



                        let multiplier = (row.rooms && row.rooms.length > 0) ? row.rooms.length : 1;



                        if (row.rooms && row.rooms.length === 1 && row.rooms[0].trim() === '') multiplier = 1;



                        aggregatedData[key].shots += multiplier;



                    }







                    if (row.ventas > 0) {



                        aggregatedData[key].ventas += row.ventas;



                        if (row.exp === true) aggregatedData[key].exp += row.ventas;



                        if (row.ventas > 1) aggregatedData[key].ads += (row.ventas - 1);



                    }



                }







                if (row.arpon && row.arpon.trim() !== '') {



                    let arponKey;



                    if (viewFilter === 'vendedores') arponKey = row.arpon.trim().toUpperCase();



                    else if (viewFilter === 'agencias') arponKey = (row.agency || 'S/A').trim().toUpperCase();



                    else if (viewFilter === 'lobbies') arponKey = lobby.toUpperCase();



                    if (!aggregatedData[arponKey]) aggregatedData[arponKey] = { shots: 0, ventas: 0, ads: 0, arpon: 0, exp: 0 };



                    



                    if (row.arponVentas > 0) {



                        aggregatedData[arponKey].arpon += row.arponVentas;



                        aggregatedData[arponKey].ventas += row.arponVentas;



                        if (row.exp === true) aggregatedData[arponKey].exp += row.arponVentas;



                        if (row.arponVentas > 1) aggregatedData[arponKey].ads += (row.arponVentas - 1);



                    }



                }



            });



        });



    });







    let displayTitle = '';



    if (timeFilter === 'daily') displayTitle = `Resultados del ${currentDate}`;



    else if (timeFilter === 'yearly') displayTitle = `Resultados de ${currentDate.substring(0,4)}`;
    else if (timeFilter === 'monthly') displayTitle = `Resultados de ${currentDate.substring(0,7)}`;



    else if (timeFilter === 'weekly') displayTitle = `Semana del ${validDates[0]} al ${validDates[6]}`;



    



    displayTitle += ` (${lobbyFilter})`;



    resultsTitle.textContent = displayTitle;



    



    const podioTitleDisplay = document.getElementById('podioTitleDisplay');



    if (podioTitleDisplay) podioTitleDisplay.textContent = `🏆 EL PODIO - ${lobbyFilter} (${timeFilter})`;







    let resultsArray = Object.keys(aggregatedData).map(k => {



        const d = aggregatedData[k];



        let cierre = 0;



        if (d.shots > 0) cierre = ((d.ventas) / d.shots) * 100;



        else if ((d.ventas) > 0) cierre = 100;



        return { name: k, ...d, cierre: cierre };



    });







    if (searchQuery) resultsArray = resultsArray.filter(r => r.name.toLowerCase().includes(searchQuery));







    resultsArray.sort((a, b) => {



        if (b.ventas !== a.ventas) return b.ventas - a.ventas;



        return b.cierre - a.cierre;



    });







    // btnEditDailySheet visibility



    if (btnEditDailySheet) {



        if (timeFilter === 'daily' && lobbyFilter !== 'ALL') {



            btnEditDailySheet.style.display = 'block';



            if (isVendedoresPage) {



                btnEditDailySheet.innerHTML = '&#x1F441;&#xFE0F; Ver Hoja Diaria';



            }



        } else {



            btnEditDailySheet.style.display = 'none';



        }



    }







    // Export buttons visibility (Supervisors only, Weekly/Monthly only, Resultados Generales only)



    const btnPdf = document.getElementById('btnExportPDF');



    const btnExcel = document.getElementById('btnExportExcel');



    if (btnPdf && btnExcel) {



        if (!isVendedoresPage && (timeFilter === 'weekly' || timeFilter === 'monthly' || timeFilter === 'yearly')) {



            btnPdf.style.display = 'block';



            btnExcel.style.display = 'block';



        } else {



            btnPdf.style.display = 'none';



            btnExcel.style.display = 'none';



        }



    }







    window.currentExportData = resultsArray;











    if (podiumVentasList) {



        let sortedArray = [...resultsArray].sort((a, b) => {



            if (b.ventas !== a.ventas) return b.ventas - a.ventas;



            return b.cierre - a.cierre; // Empate: mejor % de cierre



        });



        let topVentas = sortedArray.filter(r => (r.ventas) > 0).slice(0, 3);



        renderPodium(podiumVentasList, topVentas, false);



    }







    dashTbody.innerHTML = '';



    



    if (resultsArray.length === 0) {



        dashTbody.innerHTML = `<tr><td colspan="6" style="padding: 3rem; color: #9ca3af; text-align: center;">No se encontraron resultados para los filtros seleccionados.</td></tr>`;



        return;



    }







    let tShots = 0, tVentas = 0, tAds = 0, tArpon = 0, tExp = 0;



    resultsArray.forEach(r => { tShots += r.shots; tVentas += r.ventas; tAds += r.ads; tArpon += r.arpon; tExp += (r.exp || 0); });



    let tCierre = tShots > 0 ? (((tVentas) / tShots) * 100).toFixed(1) : (tVentas > 0 ? 100 : 0).toFixed(1);







    const totalsTr = document.createElement('tr');



    totalsTr.style.background = 'transparent';



    totalsTr.style.borderTop = '2px solid rgba(255, 255, 255, 0.1)';



    totalsTr.style.borderBottom = 'none';



    totalsTr.innerHTML = `



        <td style="color: var(--text-main); font-weight: 800;"></td>



        <td class="col-name" style="color: var(--text-main); font-weight: 800; text-align: left; padding-left: 0.5rem;">TOTALES</td>



        <td style="color: var(--text-main); font-weight: 800;">${tShots}</td>



        <td  style="font-weight: 800;">${tVentas}</td>



        <td>${(() => { const c=parseFloat(tCierre); const col=c>=30?'#10b981':c>=20?'#eab308':'#ef4444'; const bg=c>=30?'rgba(16,185,129,0.12)':c>=20?'rgba(234,179,8,0.12)':'rgba(239,68,68,0.12)'; return '<span style="background:'+bg+';color:'+col+';padding:3px 10px;border-radius:12px;font-weight:700;font-size:0.88rem;border:1px solid '+col+'40;">'+tCierre+'%</span>'; })()}</td>



        <td style="color: var(--text-main); font-weight: 800;">${tAds}</td>



        <td style="color: var(--text-main); font-weight: 800;">${tExp}</td>



        <td style="color: var(--text-main); font-weight: 800;">${tArpon}</td>



    `;







    resultsArray.forEach((r, index) => {



        const tr = document.createElement('tr');



        tr.innerHTML = `



            <td style="color: #64748b; font-size: 0.85em; font-weight: bold; padding: 1rem 0.5rem; text-align: center;">${index + 1}</td>



            <td class="col-name" style="text-align: left; padding: 1rem 0.5rem; font-weight: bold;">${r.name.toUpperCase()}</td>



            <td style="padding: 1rem 0.5rem;">${r.shots}</td>



            <td  style="font-weight: bold; padding: 1rem 0.5rem;">${r.ventas}</td>



            <td style="padding: 1rem 0.5rem;">${(() => { const c=r.cierre; const col=c>=30?'#10b981':c>=20?'#eab308':'#ef4444'; const bg=c>=30?'rgba(16,185,129,0.12)':c>=20?'rgba(234,179,8,0.12)':'rgba(239,68,68,0.12)'; return '<span style="background:'+bg+';color:'+col+';padding:3px 10px;border-radius:12px;font-weight:700;font-size:0.88rem;border:1px solid '+col+'40;">'+c.toFixed(1)+'%</span>'; })()}</td>



            <td style="color: var(--text-main); padding: 1rem 0.5rem;">${r.ads > 0 ? r.ads : '0'}</td>



            <td style="color: var(--text-main); padding: 1rem 0.5rem;">${(r.exp || 0) > 0 ? r.exp : '0'}</td>



            <td style="color: var(--text-main); padding: 1rem 0.5rem;">${r.arpon > 0 ? r.arpon : '—'}</td>



        `;



        dashTbody.appendChild(tr);



    });







    dashTbody.appendChild(totalsTr);



}







// ==========================================



// VACATION MODULE LOGIC



// ==========================================







var editingVacationId = null;



var btnSolicitarVacaciones = document.getElementById('btnSolicitarVacaciones');



var vacationModal = document.getElementById('vacationModal');



var btnSaveVacation = document.getElementById('btnSaveVacation');







window.editVacation = function(id) {



    const req = vacacionesData[id];



    if (!req) return;



    editingVacationId = id;



    document.getElementById('vacName').value = req.name;



    document.getElementById('vacStart').value = req.start;



    document.getElementById('vacEnd').value = req.end;



    document.getElementById('vacReason').value = req.reason || '';



    if (document.getElementById('vacType')) {



        document.getElementById('vacType').value = req.type || 'Días de descanso';



    }



    vacationModal.style.display = 'flex';



};







if (btnSolicitarVacaciones) {



    btnSolicitarVacaciones.addEventListener('click', () => {



        editingVacationId = null;



        document.getElementById('vacName').value = '';



        document.getElementById('vacStart').value = '';



        document.getElementById('vacEnd').value = '';



        document.getElementById('vacReason').value = '';



        



        // Auto-select based on current tab and disable changing it if we are using tabs



        const vacTypeEl = document.getElementById('vacType');



        if (vacTypeEl) {



            vacTypeEl.value = currentVacationTab;



        }



        



        if (isVendedoresPage && currentUser) {



            const vacNameInput = document.getElementById('vacName');



            if(vacNameInput) {



                vacNameInput.value = currentUser;



                vacNameInput.readOnly = true;



            }



        }



        vacationModal.style.display = 'flex';



    });



}







if (btnSaveVacation) {



    btnSaveVacation.addEventListener('click', () => {



        const name = document.getElementById('vacName').value.trim();



        const start = document.getElementById('vacStart').value;



        const end = document.getElementById('vacEnd').value;



        const reason = document.getElementById('vacReason').value.trim();



        const reqType = document.getElementById('vacType') ? document.getElementById('vacType').value : 'Dias de descanso';







        if (!name || !start || !end) {



            alert('Por favor completa tu Nombre, Fecha de Inicio y Fecha de Fin.');



            return;



        }







        if (new Date(start) > new Date(end)) {



            alert('La Fecha de Fin no puede ser anterior a la Fecha de Inicio.');



            return;



        }







        const payload = {



            name: name,



            start: start,



            end: end,



            reason: reason,



            type: reqType,



            status: 'PENDIENTE',



            timestamp: Date.now()



        };







        db.ref('vacaciones').push(payload).then(() => {



            alert('✅ Solicitud enviada correctamente.');



            vacationModal.style.display = 'none';



            // Reset form



            document.getElementById('vacName').value = '';



            document.getElementById('vacStart').value = '';



            document.getElementById('vacEnd').value = '';



            document.getElementById('vacReason').value = '';



            // Refresh



            db.ref('vacaciones').once('value').then(snap => {



                if(snap.exists()) vacacionesData = snap.val();



                renderVacaciones();



            });



        });



    });



}







function renderVacaciones() {



    const yearGrid = document.getElementById('yearGrid');



    if (!yearGrid) return;



    yearGrid.innerHTML = '';







    const currentYear = new Date().getFullYear();



    document.getElementById('vacationYearDisplay').textContent = currentYear;







    const months = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];



    



    // Aggregate data by month based on start date



    const monthlyReqs = Array(12).fill().map(() => []);







    let totalReqs = 0;



    let pendingReqs = 0;







    Object.keys(vacacionesData).forEach(key => {



        const req = vacacionesData[key];



        req.id = key; // Attach ID for actions



        



        // Si estamos en Vendedores, ocultar las peticiones de los demás



        if (isVendedoresPage) {



            if (req.employeeId && window.currentUserUid) {



                if (req.employeeId !== window.currentUserUid) return;



            } else if (currentUser && req.name.trim().toUpperCase() !== currentUser) {



                return;



            }



        }







        // Filtro por tab (Días de descanso vs Vacaciones)



        const dbType = req.type || 'Días de descanso';



        if (dbType !== currentVacationTab) {



            return;



        }







        const startDate = new Date(req.start + "T00:00:00");



        if (startDate.getFullYear() === currentYear) {



            const monthIndex = startDate.getMonth();



            monthlyReqs[monthIndex].push(req);



            totalReqs++;



            if (req.status === 'PENDIENTE') pendingReqs++;



        }



    });







    // Find busy month



    let maxLen = 0;



    let busyMonthIdx = -1;



    monthlyReqs.forEach((arr, idx) => {



        if(arr.length > maxLen) { maxLen = arr.length; busyMonthIdx = idx; }



    });







    document.getElementById('statTotalReq').textContent = totalReqs;



    document.getElementById('statConflicts').textContent = pendingReqs;



    document.getElementById('statBusyMonth').textContent = busyMonthIdx > -1 ? months[busyMonthIdx] : '---';







    // Render Grid



    months.forEach((monthName, idx) => {



        const reqs = monthlyReqs[idx];



        



        let bodyHtml = '';



        if (reqs.length === 0) {



            bodyHtml = `<div style="flex:1; display:flex; align-items:center; justify-content:center; color: #4b5563; font-size: 0.9rem;">Sin registros</div>`;



        } else {



            // Sort requestás by start date



            reqs.sort((a,b) => new Date(a.start) - new Date(b.start));



            



            reqs.forEach(r => {



                const dias = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];



                const formatWithDay = (dStr) => {



                    if(!dStr) return '';



                    const parts = dStr.split('-');



                    if(parts.length === 3) {



                        const d = new Date(parts[0], parts[1]-1, parts[2]);



                        return `${dias[d.getDay()]} ${parts[2]}/${parts[1]}`;



                    }



                    return dStr;



                };



                const startStr = formatWithDay(r.start);



                const endStr = formatWithDay(r.end) || startStr;



                const statusClass = r.status.toLowerCase(); // 'pendiente', 'aprobada', 'rechazada'



                



                let actionBtns = '';



                if (!isVendedoresPage && r.status === 'PENDIENTE') {



                    actionBtns = `



                        <div style="margin-top: 10px; display: flex; gap: 5px;">



                            <button onclick="updateVacationStatus('${r.id}', 'APROBADA')" style="background: transparent; color: #10b981; border: 1px solid #10b981; padding: 5px 5px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.75rem">Aprobar</button>



                            <button onclick="updateVacationStatus('${r.id}', 'RECHAZADA')" style="background: transparent; color: #ef4444; border: 1px solid #ef4444; padding: 5px 5px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.75rem">Rechazar</button>



                            <button onclick="editVacation('${r.id}')" style="background: transparent; color: #eab308; border: 1px solid #eab308; padding: 5px 5px; border-radius: 4px; cursor: pointer; font-weight: bold; font-size: 0.75rem">Editar</button>



                            <button onclick="deleteVacation('${r.id}')" style="background: transparent; color: #6b7280; border: 1px solid #6b7280; padding: 5px 5px; border-radius: 4px; cursor: pointer; font-weight: bold; font-size: 0.75rem">Borrar</button>



                        </div>



                    `;



                } else if (!isVendedoresPage) {



                    actionBtns = `



                        <div style="margin-top: 10px; display: flex; gap: 5px;">



                            <button onclick="editVacation('${r.id}')" style="background: transparent; color: #eab308; border: 1px solid #eab308; padding: 5px 10px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.8rem">Editar</button>



                            <button onclick="deleteVacation('${r.id}')" style="background: transparent; color: #6b7280; border: 1px solid #6b7280; padding: 5px 10px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.8rem">Borrar</button>



                        </div>



                    `;



                } else {



                    actionBtns = `



                        <div style="margin-top: 10px; display: flex; gap: 5px;">



                            <button onclick="editVacation('${r.id}')" style="background: transparent; color: #eab308; border: 1px solid #eab308; padding: 5px 10px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.8rem">Editar</button>



                            <button onclick="deleteVacation('${r.id}')" style="background: transparent; color: #ef4444; border: 1px solid #ef4444; padding: 5px 10px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.8rem">Borrar</button>



                        </div>



                    `;



                }



                



                bodyHtml += `



                    <div class="vacation-requestá ${statusClass}">



                        <div class="vr-header">



                            <div>



                                <span class="vr-name">${r.name}</span>



                                <div style="font-size: 0.75rem; color: #9ca3af; margin-top: 2px;">${r.type || 'Dias de descanso'}</div>



                                ${r.fromEstanciaId ? `<div style="font-size: 0.7rem; color: #f59e0b; margin-top: 3px; display: flex; align-items: center; gap: 3px;">&#x2705; Generado por estancia autorizada</div>` : ''}



                            </div>



                            <span class="vr-status ${statusClass}">${r.status}</span>



                        </div>



                        <div class="vr-dates">



                            &#x1F4C5; ${startStr} - ${endStr}



                        </div>



                        ${actionBtns}



                    </div>



                `;



            });



        }







        const card = document.createElement('div');



        card.className = 'month-card';



        card.innerHTML = `



            <div class="month-card-header" style="cursor: pointer;" onclick="const b = this.nextElementSibling; b.style.display = b.style.display === 'none' ? 'flex' : 'none';">



                <h3 class="month-card-title" style="display: flex; align-items: center; gap: 0.5rem;">



                    <span style="font-size: 0.8rem; color: #9ca3af;">&#x25BC;</span> ${monthName}



                </h3>



                <div class="month-badge" style="${reqs.length > 0 ? 'background: #f8fafc;' : 'background: #4b5563;'}">${reqs.length}</div>



            </div>



            <div class="month-card-body" style="display: ${reqs.length > 0 ? 'flex' : 'none'};">



                ${bodyHtml}



            </div>



        `;



        yearGrid.appendChild(card);



    });



}







window.deleteVacation = function(id) {



    Swal.fire({title: '¿Estás seguro de que deseas eliminar esta solicitud permanentemente?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 



        const loadingOverlay = document.getElementById('loadingOverlay');



        if(loadingOverlay) loadingOverlay.style.display = 'flex';



        



        db.ref('vacaciones/' + id).remove().then(() => {



            delete vacacionesData[id];



            renderVacaciones();



            if(loadingOverlay) loadingOverlay.style.display = 'none'; }).catch(err => {



            console.error(err);



            alert('Error al eliminar: ' + err.message);



            if(loadingOverlay) loadingOverlay.style.display = 'none';



        });



    } });



};







// Function to update vacation status



window.updateVacationStatus = function(id, newStatus) {



    Swal.fire({title: `¿Estás seguro de marcar esta solicitud como ${newStatus}?`, icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 



        const loadingOverlay = document.getElementById('loadingOverlay');



        if(loadingOverlay) loadingOverlay.style.display = 'flex';



        



        db.ref('vacaciones/' + id).update({ status: newStatus }).then(() => {



            vacacionesData[id].status = newStatus;



            renderVacaciones();



            if(loadingOverlay) loadingOverlay.style.display = 'none'; }).catch(err => {



            console.error(err);



            alert('Error al actualizar el estado: ' + err.message);



            if(loadingOverlay) loadingOverlay.style.display = 'none';



        });



    } });



};







// Helper para dibujar el podio dinamico



function renderPodium(container, topArray, isCierre) {



    if (!container) return;



    if (!topArray || topArray.length === 0) {



        container.innerHTML = `<div style="text-align: center; color: #9ca3af; padding: 2rem 0; font-style: italic;">Sin datos para mostrar</div>`;



        return;



    }    



    const p1 = topArray[0] || null;



    const p2 = topArray[1] || null;



    const p3 = topArray[2] || null;







    const renderBar = (place, data, height, bg, color, textcolor, emoji) => {



        if (!data) return `<div style="width: 30%;"></div>`;



        const scoreVentas = (data.ventas) + ' Vts';



        const scoreCierre = data.cierre.toFixed(1) + '%';



        return `



            <div style="display: flex; flex-direction: column; align-items: center; width: 32%; animation: slideUp 0.6s ease-out; position: relative;">



                ${emoji ? `<div style="font-size: 1.5rem; margin-bottom: -5px; animation: bounce 2s infinite;">${emoji}</div>` : ''}



                <span style="font-size: ${place===1?'1.1rem':'0.9rem'}; font-weight: 800; margin-bottom: 5px; text-align: center; color: ${textcolor}; text-shadow: 0 2px 4px rgba(0,0,0,0.5); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; width: 100%;">${data.name}</span>



                <div style="background: ${bg}; width: 100%; height: ${height}px; border-radius: 8px 8px 0 0; display: flex; justify-content: center; align-items: flex-start; padding-top: 10px; font-size: ${place===1?'2rem':'1.5rem'}; font-weight: 900; color: ${color}; box-shadow: 0 -4px 15px rgba(0,0,0,0.3); position: relative; overflow: hidden;">



                    ${place}



                    <div style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: linear-gradient(135deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0) 100%);"></div>



                </div>



                <div style="margin-top: 8px; display: flex; flex-direction: column; align-items: center; gap: 3px;">



                    <span style="font-weight: 900; color: ${textcolor}; background: rgba(0,0,0,0.4); padding: 4px 10px; border-radius: 12px; font-size: 0.95rem; border: 1px solid rgba(255,255,255,0.1);">${scoreVentas}</span>



                    <span style="font-weight: bold; color: var(--text-muted); font-size: 0.8rem; background: rgba(0,0,0,0.2); padding: 2px 6px; border-radius: 8px;">Cierre: ${scoreCierre}</span>



                </div>



            </div>



        `;



    };







    const c1 = 'linear-gradient(to top, #b45309, #fbbf24)';



    const c2 = 'linear-gradient(to top, #252525, #94a3b8)';



    const c3 = 'linear-gradient(to top, #78350f, #b45309)';



    



    const tc1 = '#fcd34d';



    const tc2 = '#cbd5e1';



    const tc3 = '#d97706';







    container.innerHTML = `



        <div style="display: flex; justify-content: center; align-items: flex-end; min-height: 260px; gap: 0.5rem; margin-top: 2.5rem; padding-bottom: 0.5rem;">



            ${renderBar(2, p2, 80, c2, 'var(--border-color)', tc2, '')}



            ${renderBar(1, p1, 130, c1, '#fff', tc1, '&#x1F451;')}



            ${renderBar(3, p3, 50, c3, '#fff', tc3, '')}



        </div>



    `;



}







// ============================================================



// EXPORT LOGIC — PDF (jsPDF + AutoTable) & EXCEL (SheetJS)



// ============================================================







function getColorByCierre(pct) {



    if (pct >= 25) return { bg: '#166534', fg: '#bbf7d0' }; // green



    if (pct >= 15) return { bg: '#713f12', fg: '#fef08a' }; // yellow



    return { bg: '#7f1d1d', fg: '#fecaca' };                 // red



}







function hexToRgb(hex) {



    const r = parseInt(hex.slice(1,3),16);



    const g = parseInt(hex.slice(3,5),16);



    const b = parseInt(hex.slice(5,7),16);



    return [r, g, b];



}







var btnExportPDF = document.getElementById('btnExportPDF');



if (btnExportPDF) {



    btnExportPDF.addEventListener('click', () => {



        if (typeof window.jspdf === 'undefined') {



            alert('jsPDF no cargó todavía, intenta en unos segundos.');



            return;



        }







        const { jsPDF } = window.jspdf;







        const rows = window.currentExportData || [];



        if (rows.length === 0) {



            alert('No hay datos para exportar.');



            return;



        }



        



        const requiredHeight = Math.max(210, 60 + (rows.length * 10));



        const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [297, requiredHeight] });







        let displayTitle = document.getElementById('resultsTitle').textContent;



        const today = new Date();



        const exportDateStr = ((d) => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'))(today);







        // Header



        doc.setFillColor(15, 23, 42); // dark bg



        doc.rect(0, 0, 297, requiredHeight, 'F');







        doc.setFont('helvetica', 'bold');



        doc.setFontSize(18);



        doc.setTextColor(255, 255, 255);



        doc.text('POWERLINE MVG - RESULTADOS GENERALES', 148.5, 16, { align: 'center' });







        doc.setFontSize(10);



        doc.setTextColor(156, 163, 175);



        doc.text(displayTitle, 148.5, 23, { align: 'center' });







        // Stats summary bar



        let tShots = 0, tVentas = 0, tAds = 0, tArpon = 0, tExp = 0;



        rows.forEach(r => { tShots += r.shots; tVentas += r.ventas; tAds += r.ads; tArpon += r.arpon; tExp += (r.exp || 0); });



        let tCierre = tShots > 0 ? (((tVentas) / tShots) * 100).toFixed(1) : (tVentas > 0 ? 100 : 0).toFixed(1);







        const summaryY = 28;



        doc.setFillColor(30, 41, 59);



        doc.roundedRect(14, summaryY, 269, 12, 3, 3, 'F');



        doc.setFontSize(9);



        doc.setTextColor(148, 163, 184);



        doc.text(`SHOTS: ${tShots}    VENTAS: ${tVentas}    % CIERRE: ${tCierre}%    PERSONAS: ${rows.length}`, 148.5, summaryY + 8, { align: 'center' });







        // Table



        const tableRows = rows.map((r, i) => [



            i + 1,



            r.name.toUpperCase(),



            r.shots,



            r.ventas,



            r.cierre.toFixed(1) + '%',



            r.ads || '-',



            r.exp || '-',



            r.arpon || '-'



        ]);







        // Totals row



        tableRows.push([



            '—',



            'TOTALES',



            tShots,



            tVentas,



            tCierre + '%',



            tAds || '-',



            tExp || '-',



            tArpon || '-'



        ]);







        doc.autoTable({



            startY: summaryY + 16,



            head: [['#', 'VENDEDOR', 'SHOTS', 'VENTAS', '% CIERRE', 'ADS', 'EXP.C', 'ARPÓN']],



            body: tableRows,



            theme: 'grid',



            styles: {



                fillColor: [15, 23, 42],



                textColor: [226, 232, 240],



                fontSize: 9,



                cellPadding: 3,



                font: 'helvetica',



                lineColor: [51, 65, 85],



                lineWidth: 0.3



            },



            headStyles: {



                fillColor: [30, 58, 138],



                textColor: [255, 255, 255],



                fontStyle: 'bold',



                fontSize: 9,



                halign: 'center'



            },



            columnStyles: {



                0: { halign: 'center', cellWidth: 10 },



                1: { halign: 'left', cellWidth: 55 },



                2: { halign: 'center' },



                3: { halign: 'center' },



                4: { halign: 'center' },



                5: { halign: 'center' },



                6: { halign: 'center' },



                7: { halign: 'center' }



            },



            didParseCell: (data) => {



                // Color the % CIERRE column



                if (data.column.index === 4 && data.section === 'body') {



                    const raw = rows[data.row.index];



                    if (raw) {



                        const col = getColorByCierre(raw.cierre);



                        data.cell.styles.fillColor = hexToRgb(col.bg);



                        data.cell.styles.textColor = hexToRgb(col.fg);



                        data.cell.styles.fontStyle = 'bold';



                    }



                }



                // Last row (totals) gets a special style



                if (data.row.index === tableRows.length - 1 && data.section === 'body') {



                    data.cell.styles.fillColor = [30, 41, 59];



                    data.cell.styles.textColor = [255, 255, 255];



                    data.cell.styles.fontStyle = 'bold';



                }



            },



            alternateRowStyles: { fillColor: [22, 33, 54] }



        });







        // iOS Forced Download Workaround



        const blob = doc.output('blob');



        const forcedBlob = new Blob([blob], { type: 'application/octet-stream' });



        const url = URL.createObjectURL(forcedBlob);



        const a = document.createElement('a');



        a.style.display = 'none';



        a.href = url;



        a.download = `Resultados_${exportDateStr}.pdf`;



        document.body.appendChild(a);



        a.click();



        setTimeout(() => {



            document.body.removeChild(a);



            window.URL.revokeObjectURL(url);



        }, 500);



    });



}







var btnExportExcel = document.getElementById('btnExportExcel');



if (btnExportExcel) {



    btnExportExcel.addEventListener('click', async () => {



        try {



        if (typeof ExcelJS === 'undefined') {



            alert('ExcelJS no cargó todavía, intenta en unos segundos.');



            return;



        }







        const rows = window.currentExportData || [];



        if (rows.length === 0) {



            alert('No hay datos para exportar.');



            return;



        }



        



        const isAdvancedMode = (!isVendedoresPage && (timeFilter === 'weekly' || timeFilter === 'monthly' || timeFilter === 'yearly'));







        const workbook = new ExcelJS.Workbook();



        const ws = workbook.addWorksheet('Resultados');







        let displayTitle = document.getElementById('resultsTitle').textContent;



        const today = new Date();



        const exportDateStr = ((d) => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'))(today);







        if (!isAdvancedMode) {



             // Fallback for simple daily view



             ws.addRow(['POWERLINE MVG — RESULTADOS GENERALES']).font = { bold: true };



             ws.addRow([displayTitle]).font = { bold: true };



             ws.addRow([]);



             ws.addRow(['#', 'VENDEDOR', 'SHOTS', 'VENTAS', '% CIERRE', 'ADS', 'EXP.C', 'ARPÓN']);



             let tShots = 0, tVentas = 0, tAds = 0, tArpon = 0, tExp = 0;



             rows.forEach((r, i) => {



                 tShots += r.shots; tVentas += r.ventas; tAds += r.ads; tArpon += r.arpon; tExp += (r.exp || 0);



                 const cierre = r.shots > 0 ? (r.ventas / r.shots) : (r.ventas > 0 ? 1 : 0);



                 ws.addRow([i + 1, r.name.toUpperCase(), r.shots, r.ventas, cierre, r.ads || 0, r.exp || 0, r.arpon || 0]);



             });



             const tCierre = tShots > 0 ? (tVentas / tShots) : 0;



             ws.addRow(['', 'TOTALES', tShots, tVentas, tCierre, tAds, tExp, tArpon]);



             ws.getColumn(5).numFmt = '0.0%';



             



             ws.getColumn(2).width = 28;



             for(let i=3; i<=8; i++) ws.getColumn(i).width = 10;



        } else {



             // Complex Excel Mode



            const dates = window.exportDatesList || [];







            ws.addRow(['POWERLINE MVG — RESULTADOS GENERALES']).font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };



            ws.addRow([displayTitle]).font = { bold: true, size: 12, color: { argb: 'FFFFFFFF' } };



            ws.addRow([]); 



            



            ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F62FE' } };



            ws.getRow(2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F62FE' } };







            let headerRow1 = ['NOMBRE']; 



            let headerRow2 = ['']; 



            let headerRow3 = ['']; 







            const daysOfWeek = ['DOMINGO', 'LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO'];







            let colIndex = 2; 



            let dateMergeRanges = [];







            dates.forEach(d => {



                const dateObj = new Date(d + 'T12:00:00Z');



                const dayName = daysOfWeek[dateObj.getUTCDay()];



                



                headerRow1.push(dayName, ''); 



                headerRow2.push(d, '');       



                headerRow3.push('SHOTS', 'VENTAS');







                dateMergeRanges.push({ s: colIndex, e: colIndex + 1 });



                colIndex += 2;



            });







            headerRow1.push('SHOTS', 'VENTAS', '% CIERRE', 'SHOTS +', 'CXL', 'ADS', '% ADS');



            headerRow2.push('', '', '', '', '', '', '');



            headerRow3.push('', '', '', '', '', '', '');







            const r4 = ws.addRow(headerRow1);



            const r5 = ws.addRow(headerRow2);



            const r6 = ws.addRow(headerRow3);







            dateMergeRanges.forEach(range => {



                ws.mergeCells(4, range.s, 4, range.e); 



                ws.mergeCells(5, range.s, 5, range.e); 



            });







            let totalColsStart = colIndex;



            for (let i = 0; i < 7; i++) {



                ws.mergeCells(4, totalColsStart + i, 6, totalColsStart + i);



                r4.getCell(totalColsStart + i).value = headerRow1[totalColsStart + i - 1]; 



            }



            



            ws.mergeCells(4, 1, 6, 1);



            r4.getCell(1).value = 'NOMBRE';







            [r4, r5, r6].forEach(row => {



                row.eachCell({ includeEmpty: true }, cell => {



                    cell.font = { bold: true };



                    cell.alignment = { vertical: 'middle', horizontal: 'center' };



                    cell.border = {



                        top: { style: 'thin' }, left: { style: 'thin' },



                        bottom: { style: 'thin' }, right: { style: 'thin' }



                    };



                });



            });







            dateMergeRanges.forEach(range => {



                for(let c = range.s; c <= range.e; c++) {



                    r4.getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF9BC2E6' } };



                    r5.getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFBDD7EE' } };



                }



                r6.getCell(range.s).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEAEAEA' } };



                r6.getCell(range.e).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD0D0D0' } };



            });







            const totalHeadersColors = ['FFBDD7EE', 'FFBDD7EE', 'FF9BC2E6', 'FFBDD7EE', 'FFBDD7EE', 'FFBDD7EE', 'FF9BC2E6'];



            for (let i = 0; i < 7; i++) {



                r4.getCell(totalColsStart + i).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: totalHeadersColors[i] } };



            }







            let totalShots = 0, totalVentas = 0, totalAds = 0;



            let dayTotals = {};



            dates.forEach(d => dayTotals[d] = { shots: 0, ventas: 0 });







            rows.forEach((r, idx) => {



                let rowData = [r.name.toUpperCase()];



                



                dates.forEach(d => {



                    const nameUpper = r.name.toUpperCase();



                    const dayData = (window.dailyExportData[nameUpper] && window.dailyExportData[nameUpper][d]) ? window.dailyExportData[nameUpper][d] : { shots: 0, ventas: 0 };



                    rowData.push(dayData.shots || 0, dayData.ventas || 0);



                    dayTotals[d].shots += (dayData.shots || 0);



                    dayTotals[d].ventas += (dayData.ventas || 0);



                });







                const cierre = r.shots > 0 ? (r.ventas / r.shots) : (r.ventas > 0 ? 1 : 0);



                const ads = r.ads || 0;



                const pctAds = r.ventas > 0 ? (ads / r.ventas) : 0;







                rowData.push(r.shots, r.ventas, cierre, '', '', ads, pctAds);



                



                totalShots += r.shots;



                totalVentas += r.ventas;



                totalAds += ads;







                const dataRow = ws.addRow(rowData);



                



                let cIdx = 2;



                dates.forEach(() => {



                    dataRow.getCell(cIdx).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEAEAEA' } };



                    dataRow.getCell(cIdx+1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD0D0D0' } };



                    cIdx += 2;



                });







                dataRow.getCell(colIndex + 2).numFmt = '0.00%'; 



                dataRow.getCell(colIndex + 6).numFmt = '0%'; 







                const vCell = dataRow.getCell(colIndex + 1);



                vCell.font = { bold: true };



                if (r.ventas >= 10) vCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF92D050' } }; 



                else if (r.ventas >= 7) vCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFC000' } }; 



                else vCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFF0000' } }; 







                dataRow.eachCell({ includeEmpty: true }, cell => {



                    cell.border = {



                        top: { style: 'thin' }, left: { style: 'thin' },



                        bottom: { style: 'thin' }, right: { style: 'thin' }



                    };



                    cell.alignment = { vertical: 'middle', horizontal: 'center' };



                });



            });







            let footerRowData = ['TOTALES'];



            dates.forEach(d => {



                footerRowData.push(dayTotals[d].shots, dayTotals[d].ventas);



            });



            const totalCierre = totalShots > 0 ? (totalVentas / totalShots) : 0;



            const totalPctAds = totalVentas > 0 ? (totalAds / totalVentas) : 0;







            footerRowData.push(totalShots, totalVentas, totalCierre, '', '', totalAds, totalPctAds);



            



            const footerRow = ws.addRow(footerRowData);



            footerRow.eachCell({ includeEmpty: true }, cell => {



                cell.font = { bold: true };



                cell.border = {



                    top: { style: 'medium' }, left: { style: 'thin' },



                    bottom: { style: 'thin' }, right: { style: 'thin' }



                };



                cell.alignment = { vertical: 'middle', horizontal: 'center' };



                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEAEAEA' } };



            });







            footerRow.getCell(totalColsStart + 2).numFmt = '0.00%';



            footerRow.getCell(totalColsStart + 6).numFmt = '0%';



            



            let pctFooterData = ['% CIERRE'];



            dates.forEach(d => {



                const pct = dayTotals[d].shots > 0 ? (dayTotals[d].ventas / dayTotals[d].shots) : 0;



                pctFooterData.push(pct);



                pctFooterData.push('');



            });



            const pctFooterRow = ws.addRow(pctFooterData);



            



            let cfIdx = 2;



            dates.forEach(d => {



                ws.mergeCells(pctFooterRow.number, cfIdx, pctFooterRow.number, cfIdx + 1);



                pctFooterRow.getCell(cfIdx).numFmt = '0%';



                pctFooterRow.getCell(cfIdx).font = { bold: true };



                pctFooterRow.getCell(cfIdx).alignment = { horizontal: 'center' };



                



                const pct = dayTotals[d].shots > 0 ? (dayTotals[d].ventas / dayTotals[d].shots) : 0;



                let color = 'FFD0D0D0';



                if (pct >= 0.3) color = 'FF92D050'; 



                else if (pct >= 0.2) color = 'FFFFC000'; 



                else color = 'FFFF0000'; 



                



                pctFooterRow.getCell(cfIdx).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: color } };



                



                cfIdx += 2;



            });







            ws.getColumn(1).width = 15; 



            for (let i = 2; i < colIndex; i++) ws.getColumn(i).width = 8; 



            ws.getColumn(colIndex).width = 10; 



            ws.getColumn(colIndex + 1).width = 10; 



            ws.getColumn(colIndex + 2).width = 12; 



            ws.getColumn(colIndex + 3).width = 10; 



            ws.getColumn(colIndex + 4).width = 8;  



            ws.getColumn(colIndex + 5).width = 8;  



            ws.getColumn(colIndex + 6).width = 10; 







            ws.mergeCells(1, 1, 1, colIndex + 6);



            ws.mergeCells(2, 1, 2, colIndex + 6);



        }







        const buffer = await workbook.xlsx.writeBuffer();



        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });



        const url = window.URL.createObjectURL(blob);



        const a = document.createElement('a');



        a.href = url;



        a.download = `Resultados_${exportDateStr}.xlsx`;



        document.body.appendChild(a);



        a.click();



        setTimeout(() => {



            document.body.removeChild(a);



            window.URL.revokeObjectURL(url);



        }, 100);



        } catch (error) {



            alert("Error Exportando Excel: " + error.message + "\nLine: " + error.lineNumber + "\nStack: " + error.stack);



            console.error("EXCEL ERROR:", error);



        }



    });



}



window.showEstancia = function(type, element) {



    const _rStrE = (typeof isVendedoresPage !== 'undefined' && isVendedoresPage) ? 'vend' : 'admin';



    localStorage.setItem('powerline_last_está_tab_' + _rStrE, type);



    currentEstanciaTab = type;



    showView('estancias');



    



    // Highlight active sublink



    document.querySelectorAll('#estanciaSubMenu .crm-nav-sublink').forEach(el => el.classList.remove('active'));



    if (element) {



        element.classList.add('active');



    }



    



    const viewTitle = document.querySelector('#viewEstancias h2');



    if (viewTitle) {



        viewTitle.innerHTML = type === 'Noches' ? '&#x1F319; Noches' : '&#x1F3DE;&#xFE0F; Day Pass';



    }



    



    renderEstancias();



};







window.editEstancia = function(id) {



    const req = estanciasData[id];



    if (!req) return;



    editingEstanciaId = id;



    window.editingEstanciaWonWeek = req.wonWeek || undefined;



    



    document.getElementById('estáType').value = req.type;



    const isDayPass = req.type === 'Day Pass';



    const startLabel = document.getElementById('estáDíateStartLabel');



    if(startLabel) startLabel.textContent = isDayPass ? 'Fecha:' : 'Llegada:';



    const endCont = document.getElementById('estáDíateEndContainer');



    if(endCont) endCont.style.display = isDayPass ? 'none' : 'block';







    const nameEl = document.getElementById('estáName');



    if (nameEl.tagName === 'SELECT') {



        nameEl.innerHTML = '<option value="">Cargando vendedores...</option>';



        db.ref('users').once('value').then(snap => {



            let optHtml = '<option value="">Selecciona un colaborador...</option>';



            if(snap.exists()){



                let usersArr = Object.entries(snap.val()).filter(([uid, u]) => u.firstName && u.firstName.trim() !== '');



                usersArr.sort((a, b) => {



                    const nameA = `${a[1].firstName} ${a[1].lastName || ''}`.trim().toUpperCase();



                    const nameB = `${b[1].firstName} ${b[1].lastName || ''}`.trim().toUpperCase();



                    return nameA.localeCompare(nameB);



                });



                usersArr.forEach(([uid, u]) => {



                    optHtml += `<option value="${uid}">${u.firstName} ${u.lastName || ''}</option>`;



                });



            }



            nameEl.innerHTML = optHtml;



            if (req.employeeId && req.employeeId !== 'SUPERVISOR') {



                nameEl.value = req.employeeId;



                // Dispatch change event to load wallet



                nameEl.dispatchEvent(new Event('change'));



            } else {



                // Try to find by name



                for (let i = 0; i < nameEl.options.length; i++) {



                    if (nameEl.options[i].text.toUpperCase() === req.name.toUpperCase()) {



                        nameEl.selectedIndex = i;



                        nameEl.dispatchEvent(new Event('change'));



                        break;



                    }



                }



            }



        });



    } else {



        nameEl.value = req.name;



    }







    document.getElementById('estáHotel').value = req.hotel;



    document.getElementById('estáDíateStart').value = req.dateStart || req.date || '';



    document.getElementById('estáDíateEnd').value = req.dateEnd || '';



    



    // We set a timeout for wonWeek so the wallet load has time to populate the select



    setTimeout(() => {



        const wonWeekEl = document.getElementById('estáWonWeek');



        if (wonWeekEl) wonWeekEl.value = req.wonWeek || req.weeks || '';



    }, 1000);







    document.getElementById('estáPax').value = req.pax || '0';



    document.getElementById('estáOccupancy').value = req.occupancy || '';



    



    document.getElementById('estanciaModal').style.display = 'flex';



};







window.deleteEstancia = function(id) {



    Swal.fire({title: 'Seguro que deseas eliminar esta solicitud de estancia?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 



        if(loadingOverlay) loadingOverlay.style.display = 'flex';



        var está = estanciasData[id];



        db.ref('estancias/' + id).remove().then(() => {



            // Eliminar peticiones auto-generadas



            db.ref('peticiones').orderByChild('fromEstanciaId').equalTo(id).once('value').then(snap => {



                if(snap.exists()) {



                    let updates = {};



                    snap.forEach(child => { updates[child.key] = null; });



                    db.ref('peticiones').update(updates); } });







            if (está && está.employeeId && está.employeeId !== 'SUPERVISOR' && está.paymentMethod !== 'Tarifa') {



                let passesToProcess = [];



                if (está.wonWeeks && Array.isArray(está.wonWeeks)) {



                    passesToProcess = está.wonWeeks;



                } else if (está.wonWeek) {



                    passesToProcess = [está.wonWeek];



                }



                passesToProcess.forEach(passId => {



                    if (passId.startsWith('-')) {



                        db.ref('users/' + está.employeeId + '/wallet/day_passes/' + passId).update({ status: 'disponible' });



                    } else if (passId.startsWith('sem_') || passId.startsWith('manual_')) {



                        db.ref('users/' + está.employeeId + '/wallet/day_passes').once('value').then(snap => {



                            if (snap.exists()) {



                                let foundPid = null;



                                snap.forEach(child => { if (child.val().id === passId) foundPid = child.key; });



                                if (foundPid) db.ref('users/' + está.employeeId + '/wallet/day_passes/' + foundPid).update({ status: 'disponible' });



                            }



                        });



                    }



                });



            }



            // Delete associated auto-generated vacation requestá if it exists



            db.ref('peticiones').orderByChild('fromEstanciaId').equalTo(id).once('value').then(snap => {



                if (snap.exists()) {



                    snap.forEach(child => {



                        db.ref('peticiones/' + child.key).remove();



                    });



                }



            });



            delete estanciasData[id];



            renderEstancias();



            if(loadingOverlay) loadingOverlay.style.display = 'none';



        }).catch(err => {



            console.error(err);



            alert('Error al eliminar: ' + err.message);



            if(loadingOverlay) loadingOverlay.style.display = 'none';



        });



    } });



};







window.updateEstanciaStatus = function(id, newStatus) {



    Swal.fire({title: '\u00bfCambiar estado a ' + newStatus + '?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 



        if(loadingOverlay) loadingOverlay.style.display = 'flex';



        db.ref('estancias/' + id).update({ status: newStatus }).then(function() {



            var está = estanciasData[id];



            estanciasData[id].status = newStatus;







            // Helper to refund or burn passes



            function processPasses(statusAction) {



                const uid = está.employeeId;



                if (!uid || uid === 'SUPERVISOR' || está.paymentMethod === 'Tarifa') return;



                



                let passesToProcess = [];



                if (está.wonWeeks && Array.isArray(está.wonWeeks)) {



                    passesToProcess = está.wonWeeks; } else if (está.wonWeek) {



                    passesToProcess = [está.wonWeek];



                }



                



                if (passesToProcess.length === 0) return;



                



                passesToProcess.forEach(passId => {



                    if (passId.startsWith('-')) {



                        db.ref('users/' + uid + '/wallet/day_passes/' + passId).update({ status: statusAction });



                    } else if (passId.startsWith('sem_') || passId.startsWith('manual_')) {



                        db.ref('users/' + uid + '/wallet/day_passes').once('value').then(snap => {



                            if (snap.exists()) {



                                let foundPid = null;



                                snap.forEach(child => { if (child.val().id === passId) foundPid = child.key; });



                                if (foundPid) db.ref('users/' + uid + '/wallet/day_passes/' + foundPid).update({ status: statusAction });



                            }



                        });



                    }



                });



            }







            // If rejected, refund the passes



            if (newStatus === 'RECHAZADA' || newStatus === 'CANCELADA') {



                processPasses('disponible');



            }







            // If approved, burn the passes



            if (newStatus === 'APROBADA') {



                processPasses('usado');



            }







            if (newStatus === 'APROBADA' && !estanciasData[id].autoRequestáGenerated) {



                var está = estanciasData[id];



                var isDayPass = está.type === 'Day Pass';



                var nights = 1;



                if (!isDayPass && está.dateStart && está.dateEnd) {



                    var msPerDay = 1000 * 60 * 60 * 24;



                    var dStart = new Date(está.dateStart + 'T00:00:00');



                    var dEnd   = new Date(está.dateEnd   + 'T00:00:00');



                    nights = Math.max(1, Math.round((dEnd - dStart) / msPerDay));



                }



                var reqType = nights < 3 ? 'dia_libre' : 'vacaciones';



                var datesArr = [];



                if (isDayPass) {



                    datesArr.push(está.date || está.dateStart || '');



                } else {



                    if (está.dateStart && está.dateEnd) {



                        var currD = new Date(está.dateStart + 'T00:00:00');



                        var endD = new Date(está.dateEnd + 'T00:00:00');



                        while (currD <= endD) {



                            var yyyy = currD.getFullYear();



                            var mm = String(currD.getMonth() + 1).padStart(2, '0');



                            var dd = String(currD.getDate()).padStart(2, '0');



                            datesArr.push(`${yyyy}-${mm}-${dd}`);



                            currD.setDate(currD.getDate() + 1);



                        }



                    } else if (está.dateStart) {



                        datesArr.push(está.dateStart);



                    }



                }



                var autoPayload = {



                    name: está.name,



                    dates: datesArr,



                    reason: 'Aprobaci\u00f3n de ' + está.type + ' en ' + (está.hotel || ''),



                    type: reqType,



                    status: 'APROBADA',



                    timestamp: Date.now(),



                    fromEstanciaId: id



                };



                if (está.employeeId) autoPayload.uid = está.employeeId;



                db.ref('peticiones').push(autoPayload).then(function() {



                    db.ref('estancias/' + id).update({ autoRequestáGenerated: true });



                    estanciasData[id].autoRequestáGenerated = true;



                });



            }







            renderEstancias();



            if(loadingOverlay) loadingOverlay.style.display = 'none';



        }).catch(function(err) {



            console.error(err);



            alert('Error al actualizar el estado: ' + err.message);



            if(loadingOverlay) loadingOverlay.style.display = 'none';



        });



    } });



};







window.archiveEstancia = function(id) {



    Swal.fire({title: '\u00bfArchivar esta estancia? Ya no aparecer\u00e1 en la lista activa.', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 



        if(loadingOverlay) loadingOverlay.style.display = 'flex';



        db.ref('estancias/' + id).update({ archived: true }).then(function() {



            if(estanciasData[id]) estanciasData[id].archived = true;



            renderEstancias();



            if(loadingOverlay) loadingOverlay.style.display = 'none'; }).catch(function(err) {



            console.error(err);



            alert('Error al archivar.');



            if(loadingOverlay) loadingOverlay.style.display = 'none';



        });



    } });



};







window.unarchiveEstancia = function(id) {



    Swal.fire({title: 'ADesarchivar esta estancia? Volverá a aparecer en la lista activa.', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 



        if(loadingOverlay) loadingOverlay.style.display = 'flex';



        db.ref('estancias/' + id).update({ archived: false }).then(function() {



            if(estanciasData[id]) estanciasData[id].archived = false;



            renderEstancias();



            if(loadingOverlay) loadingOverlay.style.display = 'none'; }).catch(function(err) {



            console.error(err);



            alert('Error al desarchivar.');



            if(loadingOverlay) loadingOverlay.style.display = 'none';



        });



    } });



};







function renderEstancias() {



    const grid = document.getElementById('estanciasGrid');



    if (!grid) return;



    grid.innerHTML = '';







    let totalReqs = 0;



    let pendingReqs = 0;







    const now = new Date();



    now.setHours(0,0,0,0);







    const estanciasArray = Object.keys(estanciasData).map(key => {



        let req = { ...estanciasData[key], id: key };



        



        // Auto-archive logic



        if (req.status === 'APROBADA' && !req.archived) {



            let targetDateStr = req.dateEnd || req.dateStart || req.date;



            if (targetDateStr) {



                // targetDateStr is usually YYYY-MM-DD



                const targetDate = new Date(targetDateStr + 'T00:00:00');



                if (now > targetDate) {



                    req.archived = true;



                    estanciasData[key].archived = true; // Update local cache immediately to prevent loop



                    db.ref('estancias/' + key).update({ archived: true });



                }



            }



        }



        



        return req;



    });







    // Filter by type (Noches or Day Pass) and archive state



    const filteredEstancias = estanciasArray.filter(req => {



        if (req.type !== currentEstanciaTab) return false;



        if (showArchivedEstancias) return req.archived === true;



        return req.archived !== true;



    });







    // Archive toggle button



    const toggleBtn = document.createElement('div');



    toggleBtn.style.cssText = 'grid-column: 1 / -1; display: flex; justify-content: flex-end; margin-bottom: -0.5rem;';



    toggleBtn.innerHTML = `<button onclick="showArchivedEstancias = !showArchivedEstancias; renderEstancias();" style="background: transparent; color: #f8fafc; border: 1px solid #f8fafc; padding: 6px 14px; border-radius: 20px; cursor: pointer; font-size: 0.8rem; font-weight: 600">&#x1F4C2; ${showArchivedEstancias ? 'Ver Activas' : 'Ver Archivados'}</button>`;



    grid.appendChild(toggleBtn);







    filteredEstancias.sort((a,b) => new Date(a.dateStart || a.date || 0) - new Date(b.dateStart || b.date || 0));







    filteredEstancias.forEach(req => {



        // Si estamos en Vendedores, ocultar las peticiones de los dems



        if (isVendedoresPage) {



            if (req.employeeId && window.currentUserUid) {



                if (req.employeeId !== window.currentUserUid) return;



            } else if (currentUser && req.name.trim().toUpperCase() !== currentUser) {



                return;



            }



        }







        totalReqs++;



        if (req.status === 'PENDIENTE') pendingReqs++;







        const dateStrStart = req.dateStart ? req.dateStart.split('-').reverse().join('/') : '';



        const dateStrEnd = req.dateEnd ? req.dateEnd.split('-').reverse().join('/') : '';



        let dateStr = dateStrStart || (req.date ? req.date.split('-').reverse().join('/') : '');



        if (req.type === 'Noches' && dateStrStart && dateStrEnd) {



            dateStr = `${dateStrStart} al ${dateStrEnd}`;



        }



        let wonWeekStr = '';



        if (req.wonWeekLabels && Array.isArray(req.wonWeekLabels)) {



            wonWeekStr = req.wonWeekLabels.map(label => {



                let parts = label.split(' - ');



                if (parts.length > 2) {



                    return parts[0] + ' - ' + parts[1];



                }



                return label;



            }).join(', ');



        } else {



            wonWeekStr = req.wonWeekLabel || '';



            if (!wonWeekStr) {



                if (req.wonWeek && !req.wonWeek.startsWith('-') && !req.wonWeek.startsWith('sem_') && !req.wonWeek.startsWith('manual_')) {



                    wonWeekStr = req.wonWeek.split('-').reverse().join('/');



                } else {



                    wonWeekStr = req.wonWeek || req.weeks || '';



                }



            }



            if (wonWeekStr.includes(', ')) {



                wonWeekStr = wonWeekStr.split(', ').map(part => {



                    let p = part.split(' - ');



                    return (p.length > 2) ? p[0] + ' - ' + p[1] : part;



                }).join(', ');



            } else {



                let parts = wonWeekStr.split(' - ');



                if (parts.length > 2) wonWeekStr = parts[0] + ' - ' + parts[1];



            }



        }



        if (wonWeekStr.includes('-W')) {



            const match = wonWeekStr.match(/(\d{4})-W(\d{2})/);



            if (match) {



                const y = parseInt(match[1], 10);



                const w = parseInt(match[2], 10);



                const simple = new Date(y, 0, 1 + (w - 1) * 7);



                const dow = simple.getDay();



                const iso = simple;



                if (dow <= 4) iso.setDate(simple.getDate() - simple.getDay() + 1);



                else iso.setDate(simple.getDate() + 8 - simple.getDay());



                const dd = String(iso.getDate()).padStart(2, '0');



                const mm = String(iso.getMonth() + 1).padStart(2, '0');



                wonWeekStr = wonWeekStr.replace(match[0], `${dd}/${mm}/${y}`);



            }



        } else if (wonWeekStr.startsWith('sem_')) {



            const match = wonWeekStr.match(/sem_(\d+)_(\d{4})/);



            if (match) {



                const w = parseInt(match[1], 10);



                const y = parseInt(match[2], 10);



                const simple = new Date(y, 0, 1 + (w - 1) * 7);



                const dow = simple.getDay();



                const iso = simple;



                if (dow <= 4) iso.setDate(simple.getDate() - simple.getDay() + 1);



                else iso.setDate(simple.getDate() + 8 - simple.getDay());



                const dd = String(iso.getDate()).padStart(2, '0');



                const mm = String(iso.getMonth() + 1).padStart(2, '0');



                wonWeekStr = `${dd}/${mm}/${y}`;



            }



        }



        



        const statusClass = req.status ? req.status.toLowerCase() : '';



        let actionBtns = '';



        if (!isVendedoresPage && req.status === 'PENDIENTE') {



            actionBtns = `



                <div style="margin-top: 10px; display: flex; gap: 5px;">



                    <button onclick="updateEstanciaStatus('${req.id}', 'APROBADA')" style="background: transparent; color: #10b981; border: 1px solid #10b981; padding: 5px 5px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.75rem">Aprobar</button>



                    <button onclick="updateEstanciaStatus('${req.id}', 'RECHAZADA')" style="background: transparent; color: #ef4444; border: 1px solid #ef4444; padding: 5px 5px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.75rem">Rechazar</button>



                    <button onclick="editEstancia('${req.id}')" style="background: transparent; color: #eab308; border: 1px solid #eab308; padding: 5px 5px; border-radius: 4px; cursor: pointer; font-weight: bold; font-size: 0.75rem">Editar</button>



                    <button onclick="deleteEstancia('${req.id}')" style="background: transparent; color: #6b7280; border: 1px solid #6b7280; padding: 5px 5px; border-radius: 4px; cursor: pointer; font-weight: bold; font-size: 0.75rem">Borrar</button>



                </div>



            `;



        } else if (!isVendedoresPage) {



            actionBtns = `



                <div style="margin-top: 10px; display: flex; gap: 5px; flex-wrap: wrap;">



                    <button onclick="editEstancia('${req.id}')" style="background: transparent; color: #eab308; border: 1px solid #eab308; padding: 5px 10px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.8rem">Editar</button>



                    <button onclick="deleteEstancia('${req.id}')" style="background: transparent; color: #6b7280; border: 1px solid #6b7280; padding: 5px 10px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.8rem">Borrar</button>



                    <button onclick="openDescuentosModal('${req.id}')" style="background: transparent; color: #10b981; border: 1px solid #10b981; padding: 5px 10px; border-radius: 4px; cursor: pointer; width: 100%; font-weight: bold; font-size: 0.8rem; margin-top: 5px">DESCUENTOS / COMENTARIOS</button>



                    ${req.status === 'APROBADA' ? `<button onclick="downloadEstanciaFormat('${req.id}')" style="background: transparent; color: #f8fafc; border: 1px solid #f8fafc; padding: 5px 10px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.8rem; margin-top: 5px">Descargar Formato</button>` : ''}



                    ${(req.status === 'APROBADA' && !req.archived) ? `<button onclick="archiveEstancia('${req.id}')" style="background: transparent; color: #4b5563; border: 1px solid #4b5563; padding: 5px 10px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.8rem; margin-top: 5px">Archivar</button>` : ''}



                    ${req.archived ? `<button onclick="unarchiveEstancia('${req.id}')" style="background: transparent; color: #8b5cf6; border: 1px solid #8b5cf6; padding: 5px 10px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.8rem; margin-top: 5px">Desarchivar</button>` : ''}



                </div>



            `;



        } else if (isVendedoresPage && req.status === 'PENDIENTE') {



            actionBtns = `



                <div style="margin-top: 10px; display: flex; gap: 5px;">



                    <button onclick="deleteEstancia('${req.id}')" style="background: transparent; color: #6b7280; border: 1px solid #6b7280; padding: 5px 10px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.8rem">Cancelar Solicitud</button>



                </div>



            `;



        } else if (isVendedoresPage && req.status === 'APROBADA') {



            actionBtns = ``;



        }







        const card = document.createElement('div');



        card.style.background = 'var(--bg-card)';



        card.style.padding = '1rem';



        card.style.borderRadius = '8px';



        card.style.border = '1px solid var(--border-color)';



        card.innerHTML = `



            <div style="display: flex; justify-content: space-between; align-items: flex-start;">



                <div style="font-weight: bold; font-size: 1rem; color: var(--text-main);">${req.name}</div>



                <div class="status-badge ${statusClass}">${req.status}</div>



            </div>



            <div style="margin-top: 0.5rem; font-size: 0.85rem; color: var(--text-muted); display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem;">



                <div><strong>Hotel:</strong> ${req.hotel}</div>



                <div><strong>Fecha:</strong> ${dateStr}</div>



                <div><strong>Semana ganada:</strong> ${wonWeekStr}</div>



                <div><strong>Pax:</strong> ${req.pax}</div>



                <div><strong>Ocupación:</strong> ${req.occupancy ? req.occupancy + '%' : '-'}</div>



            </div>



            ${actionBtns}



        `;



        grid.appendChild(card);



    });







    if (grid.innerHTML === '') {



        grid.innerHTML = '<div style="flex:1; display:flex; align-items:center; justify-content:center; color: #4b5563; font-size: 0.9rem;">Sin registros</div>';



    }







    const stTotal = document.getElementById('statTotalEstancias');



    const stPend = document.getElementById('statPendingEstancias');



    if(stTotal) stTotal.textContent = totalReqs;



    if(stPend) stPend.textContent = pendingReqs;



}







var btnSolicitarEstancia = document.getElementById('btnSolicitarEstancia');



var btnSaveEstancia = document.getElementById('btnSaveEstancia');







window.openEstanciaModal = function() {



        const doOpen = () => {



            editingEstanciaId = null;



            



            let localName = 'Vendedor';



            if (typeof currentUser !== 'undefined' && currentUser) {



                localName = currentUser;



            } else {



                try {



                    let uData = JSON.parse(localStorage.getItem('powerline_current_user'));



                    if(uData && uData.firstName) localName = uData.firstName;



                } catch(e) {}



            }



            



            document.getElementById('estáType').value = currentEstanciaTab;



            const isDayPass = currentEstanciaTab === 'Day Pass';



            const startLabel = document.getElementById('estáDíateStartLabel');



            if(startLabel) startLabel.textContent = isDayPass ? 'Fecha:' : 'Llegada:';



            const endCont = document.getElementById('estáDíateEndContainer');



            if(endCont) endCont.style.display = isDayPass ? 'none' : 'block';







            const nameEl = document.getElementById('estáName');



            if (nameEl.tagName === 'SELECT') {



                nameEl.innerHTML = '<option value="">Cargando vendedores...</option>';



                db.ref('users').once('value').then(snap => {



                    let optHtml = '<option value="">Selecciona un colaborador...</option>';



                    if(snap.exists()){



                        let usersArr = Object.entries(snap.val()).filter(([uid, u]) => u.firstName && u.firstName.trim() !== '');



                        usersArr.sort((a, b) => {



                            const nameA = `${a[1].firstName} ${a[1].lastName || ''}`.trim().toUpperCase();



                            const nameB = `${b[1].firstName} ${b[1].lastName || ''}`.trim().toUpperCase();



                            return nameA.localeCompare(nameB);



                        });



                        usersArr.forEach(([uid, u]) => {



                            optHtml += `<option value="${uid}">${u.firstName} ${u.lastName || ''}</option>`;



                        });



                    }



                    nameEl.innerHTML = optHtml;



                });



            } else {



                nameEl.value = localName;



            }







            document.getElementById('estáHotel').value = 'NIZUC';



            document.getElementById('estáDíateStart').value = '';



            document.getElementById('estáDíateEnd').value = '';



            



            const wonWeekContainer = document.getElementById('estáWonWeekContainer');



            if (wonWeekContainer) {



                if (typeof isVendedoresPage !== 'undefined' && isVendedoresPage && document.getElementById('estáWonWeek')) {



                    // Mantener el select inyectado por la consulta a Firebase



                    document.getElementById('estáWonWeek').value = '';



                } else {



                    wonWeekContainer.innerHTML = '<input type="date" id="estáWonWeek" class="modal-input">';



                }



            } else if (document.getElementById('estáWonWeek') && document.getElementById('estáWonWeek').tagName === 'INPUT') {



                document.getElementById('estáWonWeek').value = '';



            }



            



            document.getElementById('estáPax').value = '0';



            document.getElementById('estáOccupancy').value = '';



            



            document.getElementById('estanciaModal').style.display = 'flex';



        };







        if (typeof isVendedoresPage !== 'undefined' && isVendedoresPage && typeof currentUserUid !== 'undefined') {



            db.ref('users/' + currentUserUid + '/wallet/day_passes').once('value').then(snap => {



                let disp = 0;



                let optionsHtml = '';



                if(snap.exists()){



                    const passes = snap.val();



                    const now = Date.now();



                    Object.keys(passes).forEach(pid => {



                        const p = passes[pid];



                        if(p.status === 'disponible' && now < p.expires_at) {



                            disp++;



                            let earnedDateStr = String(p.earned_dates || 'Sin fecha');



                            if (earnedDateStr.includes('-W')) {



                                const match = earnedDateStr.match(/(\d{4})-W(\d{2})/);



                                if (match) {



                                    const y = parseInt(match[1], 10);



                                    const w = parseInt(match[2], 10);



                                    const simple = new Date(y, 0, 1 + (w - 1) * 7);



                                    const dow = simple.getDay();



                                    const iso = simple;



                                    if (dow <= 4) iso.setDate(simple.getDate() - simple.getDay() + 1);



                                    else iso.setDate(simple.getDate() + 8 - simple.getDay());



                                    const dd = String(iso.getDate()).padStart(2, '0');



                                    const mm = String(iso.getMonth() + 1).padStart(2, '0');



                                    earnedDateStr = earnedDateStr.replace(match[0], `${dd}/${mm}/${y}`);



                                }



                            }



                            optionsHtml += '<div style="display: flex; gap: 0.5rem; align-items: center; margin-bottom: 0.5rem;"><input type="checkbox" id="cb_' + pid + '" name="estáWonWeekCheckbox" value="' + pid + '" data-label="' + earnedDateStr + '" onchange="window.updateCheckboxStatus()"> <label for="cb_' + pid + '" style="color: var(--text-main); font-size: 0.9rem; cursor: pointer;">Premio ganado: ' + earnedDateStr + '</label></div>';



                        }



                    });



                }



                



                const wonWeekContainer = document.getElementById('estáWonWeekContainer');



                if (wonWeekContainer) {



                    



wonWeekContainer.innerHTML = '<div id="estáCostLabel" style="font-weight: bold; color: #10b981; margin-bottom: 0.5rem;">Costo Total: Calculando...</div>' + 



'<div id="estáCostStatusLabel" style="font-weight: bold; color: #ef4444; margin-bottom: 0.5rem;">0 / X premios seleccionados</div>' +



'<div id="estáWonWeek" style="max-height: 150px; overflow-y: auto; background: var(--bg-card); border: 1px solid var(--border); border-radius: 4px; padding: 0.5rem;">' + optionsHtml + '</div>';



setTimeout(window.updateEstanciaCost, 100);







                }







                if (disp < 1) {



                    // Silenciado para permitir uso de Tarifa de Colaborador sin molestar



                }



                doOpen();



            });



        } else { doOpen(); } };







if (btnSaveEstancia) {



    btnSaveEstancia.addEventListener('click', () => {



        const type = document.getElementById('estáType').value;



        const isDayPass = type === 'Day Pass';



        



        const methodEl = document.getElementById('estáPaymentMethod');



        const paymentMethod = methodEl ? methodEl.value : 'Premio';



        



        const nameEl = document.getElementById('estáName');



        let name = '';



        let empId = (typeof currentUserUid !== 'undefined' && currentUserUid) ? currentUserUid : 'SUPERVISOR';



        



        if (nameEl.tagName === 'SELECT') {



            if (nameEl.selectedIndex >= 0 && nameEl.value) {



                name = nameEl.options[nameEl.selectedIndex].text;



                empId = nameEl.value;



            } else {



                alert('Por favor selecciona un colaborador.');



                return;



            }



        } else {



            name = nameEl.value.trim();



        }







        const hotel = document.getElementById('estáHotel').value.trim();



        const dateStart = document.getElementById('estáDíateStart').value;



        const dateEnd = document.getElementById('estáDíateEnd').value;



        let wonWeeks = [];



        let wonWeekLabels = [];



        const checkboxes = document.querySelectorAll('input[name="estáWonWeekCheckbox"]:checked');



        if (checkboxes.length > 0) {



            checkboxes.forEach(cb => {



                wonWeeks.push(cb.value);



                wonWeekLabels.push(cb.dataset.label || cb.value);



            });



        } else {



            const wonWeekEl = document.getElementById('estáWonWeek');



            if (wonWeekEl && wonWeekEl.tagName === 'INPUT' && wonWeekEl.value) {



                wonWeeks.push(wonWeekEl.value);



                wonWeekLabels.push(wonWeekEl.value);



            }



        }



        



        const wonWeek = wonWeeks.length > 0 ? wonWeeks[0] : '';



        const wonWeekLabel = wonWeekLabels.length > 0 ? wonWeekLabels[0] : '';







        const pax = document.getElementById('estáPax').value;



        const occupancy = document.getElementById('estáOccupancy').value;







        if (!name || !hotel || !dateStart || (!isDayPass && !dateEnd)) {



            alert('Por favor completa Nombre, Hotel y Fechas.');



            return;



        }







        if (paymentMethod === 'Premio') {



            const req = window.currentEstanciaRequiredCost || 1;



            if (wonWeeks.length !== req && (checkboxes.length > 0 || !wonWeek)) {



                alert('Debes seleccionar exactamente ' + req + ' premios para esta solicitud.');



                return;



            }



        }







        const lobby = localStorage.getItem('powerline_current_lobby') || '';







        const payload = {



            type, name, hotel, dateStart, dateEnd, wonWeek, wonWeekLabel, wonWeeks, wonWeekLabels, pax, occupancy, lobby, paymentMethod,



            status: 'PENDIENTE',







            timestamp: Date.now(),



            employeeId: empId



        };







        if (loadingOverlay) loadingOverlay.style.display = 'flex';







        if (editingEstanciaId) {



            // Edit



            const ref = db.ref('estancias/' + editingEstanciaId);



            ref.once('value').then(snap => {



                const oldData = snap.val();



                payload.status = oldData.status || 'PENDIENTE';



                payload.timestamp = oldData.timestamp || Date.now();



                return ref.set(payload);



            }).then(() => {



                alert('Solicitud actualizada correctamente.');



                document.getElementById('estanciaModal').style.display = 'none';



                db.ref('estancias').once('value').then(snap => {



                    if(snap.exists()) estanciasData = snap.val();



                    else estanciasData = {};



                    renderEstancias();



                    if(loadingOverlay) loadingOverlay.style.display = 'none';



                });



            }).catch(err => {



                console.error(err);



                alert('Error: ' + err.message);



                if(loadingOverlay) loadingOverlay.style.display = 'none';



            });



        } else {



            // Create



            db.ref('estancias').push(payload).then(() => {



                if (payload.paymentMethod === 'Premio' && payload.employeeId && payload.employeeId !== 'SUPERVISOR') {



                    let passesToProcess = [];



                    if (payload.wonWeeks && Array.isArray(payload.wonWeeks)) {



                        passesToProcess = payload.wonWeeks;



                    } else if (payload.wonWeek) {



                        passesToProcess = [payload.wonWeek];



                    }



                    passesToProcess.forEach(passId => {



                        if (passId.startsWith('-')) {



                            db.ref('users/' + payload.employeeId + '/wallet/day_passes/' + passId).update({ status: 'usado' });



                        } else if (passId.startsWith('sem_') || passId.startsWith('manual_')) {



                            db.ref('users/' + payload.employeeId + '/wallet/day_passes').once('value').then(snap => {



                                if (snap.exists()) {



                                    let foundPid = null;



                                    snap.forEach(child => {



                                        if (child.val().id === passId) foundPid = child.key;



                                    });



                                    if (foundPid) {



                                        db.ref('users/' + payload.employeeId + '/wallet/day_passes/' + foundPid).update({ status: 'usado' });



                                    }



                                }



                            });



                        }



                    });



                }



                alert('¡Listo! Solicitud enviada correctamente.');



                document.getElementById('estanciaModal').style.display = 'none';



                db.ref('estancias').once('value').then(snap => {



                    if(snap.exists()) estanciasData = snap.val();



                    else estanciasData = {};



                    renderEstancias();



                    if(loadingOverlay) loadingOverlay.style.display = 'none';



                });



            }).catch(err => {



                console.error(err);



                alert('Error al enviar: ' + err.message);



                if(loadingOverlay) loadingOverlay.style.display = 'none';



            });



        }



    });



}











window.updateEstanciaCost = function() {



    const typeEl = document.getElementById('estáType');



    const hotelEl = document.getElementById('estáHotel');



    const dateStartEl = document.getElementById('estáDíateStart');



    const dateEndEl = document.getElementById('estáDíateEnd');



    const costLabel = document.getElementById('estáCostLabel');



    const paymentMethodEl = document.getElementById('estáPaymentMethod');



    



    if (!typeEl || !hotelEl || !dateStartEl || !dateEndEl) return;



    



    const isDayPass = typeEl.value === 'Day Pass';



    const hotel = hotelEl.value || '';



    const dateStart = dateStartEl.value;



    const dateEnd = dateEndEl.value;



    const isPremium = hotel === 'THE GRAND' || hotel === 'LEBLANC';







    let baseCost = 1;



    if (isPremium) {



        baseCost = isDayPass ? 2 : 8;



    } else {



        baseCost = isDayPass ? 1 : 4;



    }







    let multiplier = 1;



    if (!isDayPass && dateStart && dateEnd) {



        const d1 = new Date(dateStart);



        const d2 = new Date(dateEnd);



        const diffTime = d2 - d1;



        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));



        if (diffDays > 0) {



            multiplier = diffDays;



        }



    }



    



    const totalCost = baseCost * multiplier;



    window.currentEstanciaRequiredCost = totalCost; // Global variable to use later



    



    // Update labels and checkboxes



    if (costLabel) {



        costLabel.innerText = 'Costo Total: ' + totalCost + (totalCost === 1 ? ' premio' : ' premios');



    }



    



    updateCheckboxStatus();



};







window.updateCheckboxStatus = function() {



    const checkboxes = document.querySelectorAll('input[name="estáWonWeekCheckbox"]');



    let checkedCount = 0;



    checkboxes.forEach(cb => {



        if (cb.checked) checkedCount++;



    });



    



    const req = window.currentEstanciaRequiredCost || 1;



    



    const statusLabel = document.getElementById('estáCostStatusLabel');



    if (statusLabel) {



        statusLabel.innerText = checkedCount + ' / ' + req + ' premios seleccionados';



        if (checkedCount === req) {



            statusLabel.style.color = '#10b981'; // Green



        } else {



            statusLabel.style.color = '#ef4444'; // Red



        }



    }



    



    // Disable unchecked boxes if max reached



    checkboxes.forEach(cb => {



        if (!cb.checked && checkedCount >= req) {



            cb.disabled = true;



        } else {



            cb.disabled = false;



        }



    });



};







window.togglePaymentMethod = function() {



    const method = document.getElementById('estáPaymentMethod').value;



    const wonWeekContainer = document.getElementById('estáWonWeekContainer');



    if (wonWeekContainer) {



        if (method === 'Tarifa') {



            wonWeekContainer.style.display = 'none';



            // Clear required behavior if needed



        } else {



            wonWeekContainer.style.display = 'block';



        }



    }



};







window.toggleEstanciaMenu = function() {



    const menu = document.getElementById('estanciaSubMenu');



    const arrow = document.getElementById('estanciaArrow');



    if(menu) {



        if(menu.style.display === 'none') {



            menu.style.display = 'flex';



            if(arrow) arrow.style.transform = 'rotate(180deg)';



        } else {



            menu.style.display = 'none';



            if(arrow) arrow.style.transform = 'rotate(0deg)';



        }



    }



};







var currentDescuentosId = null;







window.openDescuentosModal = function(id) {



    const req = estanciasData[id];



    if (!req) return;



    currentDescuentosId = id;



    



    document.getElementById('descAdulto').value = req.descAdulto || '';



    document.getElementById('descMenor').value = req.descMenor || '';



    document.getElementById('comentariosEstancia').value = req.comentariosEstancia || '';



    



    document.getElementById('descuentosModal').style.display = 'flex';



};







var btnSaveDesc = document.getElementById('btnSaveDescuentos');



if (btnSaveDesc) {



    btnSaveDesc.addEventListener('click', () => {



        if (!currentDescuentosId) return;



    



    const descAdulto = document.getElementById('descAdulto').value.trim();



    const descMenor = document.getElementById('descMenor').value.trim();



    const comentarios = document.getElementById('comentariosEstancia').value.trim();



    



    const req = estanciasData[currentDescuentosId];



    if (!req) return;



    



    req.descAdulto = descAdulto;



    req.descMenor = descMenor;



    req.comentariosEstancia = comentarios;



    



    if (loadingOverlay) loadingOverlay.style.display = 'flex';



    db.ref('estancias/' + currentDescuentosId).set(req)



        .then(() => {



            document.getElementById('descuentosModal').style.display = 'none';



        })



        .finally(() => {



            if (loadingOverlay) loadingOverlay.style.display = 'none';



        });



    });



}







window.downloadEstanciaFormat = async function(id) {



    const req = estanciasData[id];



    if (!req) return;







    try {



        if(loadingOverlay) loadingOverlay.style.display = 'flex';



        



        // Fetch the template with cache busting



        const response = await fetch('formato_day_pass.xlsx?v=' + new Date().getTime());



        if (!response.ok) throw new Error('No se encontro el archivo plantilla');



        const arrayBuffer = await response.arrayBuffer();







        // Load into ExcelJS



        const workbook = new ExcelJS.Workbook();



        await workbook.xlsx.load(arrayBuffer);



        const ws = workbook.worksheets[0];







        // Find full name if possible



        let fullNameToUse = req.name;



        if (usersData) {



            let foundUser = Object.values(usersData).find(u => u.firstName && u.firstName.trim().toUpperCase() === (req.name || '').trim().toUpperCase());



            if (foundUser && foundUser.fullName) {



                fullNameToUse = foundUser.fullName;



            }



        }







        // Fill data



        ws.getCell('B10').value = fullNameToUse;



        if (req.type === 'Day Pass') {



            ws.getCell('C10').value = req.dateStart || req.date;



            ws.getCell('D10').value = '';



        } else {



            ws.getCell('C10').value = '';



            ws.getCell('D10').value = (req.dateStart && req.dateEnd) ? `${req.dateStart} al ${req.dateEnd}` : req.dateStart || req.date;



        }



        ws.getCell('E10').value = req.pax;



        ws.getCell('G10').value = req.lobby || '';



        ws.getCell('J10').value = req.hotel;



        



        let wonWeekStr = '';



        if (req.wonWeekLabels && Array.isArray(req.wonWeekLabels)) {



            wonWeekStr = req.wonWeekLabels.map(label => {



                let parts = label.split(' - ');



                if (parts.length > 2) {



                    return parts[0] + ' - ' + parts[1];



                }



                return label;



            }).join(', ');



        } else {



            wonWeekStr = req.wonWeekLabel || '';



            if (!wonWeekStr) {



                if (req.wonWeek && !req.wonWeek.startsWith('-') && !req.wonWeek.startsWith('sem_') && !req.wonWeek.startsWith('manual_')) {



                    wonWeekStr = req.wonWeek.split('-').reverse().join('/');



                } else {



                    wonWeekStr = req.wonWeek || req.weeks || '';



                }



            }



            if (wonWeekStr.includes(', ')) {



                wonWeekStr = wonWeekStr.split(', ').map(part => {



                    let p = part.split(' - ');



                    return (p.length > 2) ? p[0] + ' - ' + p[1] : part;



                }).join(', ');



            } else {



                let parts = wonWeekStr.split(' - ');



                if (parts.length > 2) wonWeekStr = parts[0] + ' - ' + parts[1];



            }



        }



        



        



        // Convert whatever we have into a week range



        wonWeekStr = wonWeekStr.trim();



        const formatWeekRange = (str) => {



            if (str.match(/^\d{2}\/\d{2}\/\d{4}\s*-\s*\d{2}\/\d{2}\/\d{4}$/)) return str;



            



            const formatDt = d => String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth()+1).padStart(2, '0') + '/' + d.getFullYear();



            



            const semMatch = str.match(/Semana\s+(\d+)\s*\((\d{4})\)/i);



            if (semMatch) {



                const w = parseInt(semMatch[1]);



                const y = parseInt(semMatch[2]);



                const simple = new Date(y, 0, 1 + (w - 1) * 7);



                const dow = simple.getDay();



                const ISOweekStart = new Date(simple);



                if (dow <= 4) ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);



                else ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());



                



                const end = new Date(ISOweekStart);



                end.setDate(end.getDate() + 6);



                return `${formatDt(ISOweekStart)} - ${formatDt(end)}`;



            }



            



            const dateMatch = str.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);



            if (dateMatch) {



                const d = new Date(dateMatch[3], dateMatch[2]-1, dateMatch[1]);



                const day = d.getDay() || 7;



                const start = new Date(d);



                start.setDate(d.getDate() - day + 1);



                const end = new Date(start);



                end.setDate(start.getDate() + 6);



                return `${formatDt(start)} - ${formatDt(end)}`;



            }



            return str;



        };



        



        ws.getCell('N10').value = wonWeekStr.split(', ').map(part => formatWeekRange(part.trim())).join(', ');



        



        ws.getCell('O10').value = req.descAdulto || '';



        ws.getCell('P10').value = req.descMenor || '';



        ws.getCell('Q10').value = req.comentariosEstancia || ''; 







        // Set print options



        ws.pageSetup.fitToPage = true;



        ws.pageSetup.fitToWidth = 1;



        ws.pageSetup.fitToHeight = 1;







        // Generate download



        const buffer = await workbook.xlsx.writeBuffer();



        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });



        const filename = `Formato_Estancia_${req.name}.xlsx`;



        



        if (navigator.share) {



            try {



                const file = new File([blob], filename, { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });



                if (navigator.canShare && navigator.canShare({ files: [file] })) {



                    await navigator.share({



                        files: [file],



                        title: filename



                    });



                    if(loadingOverlay) loadingOverlay.style.display = 'none';



                    return;



                }



            } catch (e) {



                console.log("Share cancelled or failed", e);



                if (e.name === 'AbortError') {



                    if(loadingOverlay) loadingOverlay.style.display = 'none';



                    return;



                }



            }



        }



        



        const url = window.URL.createObjectURL(blob);



        const a = document.createElement('a');



        a.href = url;



        a.download = filename;



        document.body.appendChild(a);



        a.click();



        document.body.removeChild(a);



        window.URL.revokeObjectURL(url);



        



        if(loadingOverlay) loadingOverlay.style.display = 'none';



    } catch (err) {



        console.error(err);



        alert('Error al generar el archivo: ' + err.message);



        if(loadingOverlay) loadingOverlay.style.display = 'none';



    }



};







// ==========================================



// PREMIOS (DAY PASSES WALLET) LOGIC



// ==========================================



var currentPremiosUsers = {};







window.loadPremiosManagement = function() {



    db.ref('users').off('value');



    db.ref('users').on('value', snap => {



        const tbody = document.getElementById('walletTableBody');



        if (!tbody) return;



        



        if (!snap.exists()) {



            tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 2rem; color: #64748b;">No hay billeteras.</td></tr>';



            return;



        }







        currentPremiosUsers = snap.val();



        let html = '';



        const sortedKeys = Object.keys(currentPremiosUsers).sort((a, b) => {



            const nameA = (currentPremiosUsers[a].fullName || currentPremiosUsers[a].firstName || '').toUpperCase();



            const nameB = (currentPremiosUsers[b].fullName || currentPremiosUsers[b].firstName || '').toUpperCase();



            return nameA.localeCompare(nameB);



        });







        sortedKeys.forEach(uid => {



            const user = currentPremiosUsers[uid];



            if(user.role === 'supervisor' || user.role === 'gerente' || user.role === 'admin') return;



            



            const wallet = user.wallet || {};



            const passes = wallet.day_passes || {};



            



            let disponibles = 0;



            let usados = 0;



            let expirados = 0;



            const now = new Date().getTime();







            let needsUpdate = false;



            Object.keys(passes).forEach(pid => {



                const p = passes[pid];



                if (p.status === 'disponible' && now > p.expires_at) {



                    p.status = 'expirado';



                    needsUpdate = true;



                }



                



                if (p.status === 'disponible') disponibles++;



                else if (p.status === 'usado') usados++;



                else if (p.status === 'expirado') expirados++;



            });







            if (needsUpdate) {



                db.ref('users/' + uid + '/wallet/day_passes').set(passes);



            }







            const name = user.fullName || user.firstName || 'Sin Nombre';



            html += `



                <tr style="border-bottom: 1px solid #2D2D2D;">



                    <td style="padding: 1rem; color: var(--text-main);">${name}</td>



                    <td style="padding: 1rem; color: #10b981; font-weight: bold; text-align: center;">${disponibles}</td>



                    <td style="padding: 1rem; color: #64748b; text-align: center;">${usados}</td>



                    <td style="padding: 1rem; color: #ef4444; text-align: center;">${expirados}</td>



                    <td style="padding: 1rem; text-align: right;">



                        <button onclick="openEditWalletModal('${uid}')" style="background: transparent; border: 1px solid #f8fafc; color: #f8fafc; padding: 0.4rem 0.8rem; border-radius: 4px; cursor: pointer; font-size: 0.8rem">Ver Pases</button>



                    </td>



                </tr>



            `;



        });



        



        tbody.innerHTML = html;



    });



};







window.openManualPassModal = function() {



    const sel = document.getElementById('manualPassVendor');



    sel.innerHTML = '<option value="">Selecciona un vendedor...</option>';



    



    let usersArr = Object.keys(currentPremiosUsers).filter(uid => currentPremiosUsers[uid].isActive !== false).map(uid => {



        const u = currentPremiosUsers[uid];



        const name = u.fullName || u.firstName || 'Sin Nombre';



        return { uid, name: name.toUpperCase() };



    });



    usersArr.sort((a, b) => a.name.localeCompare(b.name));



    usersArr.forEach(item => {



        sel.innerHTML += `<option value="${item.uid}">${item.name}</option>`;



    });



    



    document.getElementById('manualPassReason').value = '';



    document.getElementById('manualPassModal').style.display = 'flex';



};







window.closeManualPassModal = function() {



    document.getElementById('manualPassModal').style.display = 'none';



};







window.openEditWalletModal = function(uid) {



    const user = currentPremiosUsers[uid];



    if (!user) return;



    



    document.getElementById('editWalletUserName').textContent = user.fullName || user.firstName || 'Sin Nombre';



    



    const tbody = document.getElementById('editWalletTableBody');



    const passes = (user.wallet && user.wallet.day_passes) ? user.wallet.day_passes : {};



    



    if (Object.keys(passes).length === 0) {



        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 1rem; color: #64748b;">No hay pases en esta billetera.</td></tr>';



        document.getElementById('editWalletModal').style.display = 'flex';



        return;



    }



    



    let html = '';



    const sortedPids = Object.keys(passes).sort((a,b) => {



        const tA = passes[a].created_at || (passes[a].expires_at - 15778463000); // approx 6 months



        const tB = passes[b].created_at || (passes[b].expires_at - 15778463000);



        return tB - tA;



    });



    



    sortedPids.forEach(pid => {



        const p = passes[pid];



        let d = new Date(p.expires_at);



        d.setMonth(d.getMonth() - 6);



        const dateStr = new Date(p.created_at || d.getTime()).toLocaleDateString('es-ES', {day: '2-digit', month: 'short', year: 'numeric'});



        const expStr = new Date(p.expires_at).toLocaleDateString('es-ES', {day: '2-digit', month: 'short', year: 'numeric'});



        



        let statusColor = '#9ca3af';



        if (p.status === 'disponible') statusColor = '#10b981';



        if (p.status === 'expirado') statusColor = '#ef4444';



        



        const isDisponible = p.status === 'disponible';



        const isUsado = p.status === 'usado';



        



        html += `



            <tr style="border-bottom: 1px solid #2D2D2D;">



                <td style="padding: 0.8rem; font-size: 0.85rem; color: var(--text-main);">



                    <div style="font-weight: 500;">${dateStr}</div>



                    <div style="color: #9ca3af; font-size: 0.75rem;">${p.earned_dates || p.reason || 'Premio'}</div>



                </td>



                <td style="padding: 0.8rem; font-size: 0.85rem; color: var(--text-muted);">${expStr}</td>



                <td style="padding: 0.8rem; font-size: 0.85rem; color: ${statusColor}; text-transform: capitalize;">${p.status}</td>



                <td style="padding: 0.8rem; text-align: right;">



                    <div style="display: flex; gap: 0.5rem; justify-content: flex-end;">



                        ${isUsado ? '' : `<button onclick="toggleDayPassStatus('${uid}', '${pid}', '${p.status}')" style="background: transparent; border: 1px solid #10b981; color: #10b981; padding: 0.3rem 0.6rem; border-radius: 4px; font-size: 0.7rem; cursor: pointer" title="Marcar como ${isDisponible ? 'Usado' : 'Disponible'}">${isDisponible ? 'Gastar' : 'Restaurar'}</button>`}



                        <button onclick="deleteDayPass('${uid}', '${pid}')" style="background: transparent; border: 1px solid #ef4444; color: #ef4444; padding: 0.3rem 0.6rem; border-radius: 4px; font-size: 0.7rem; cursor: pointer" title="Eliminar Pase">&#x1F5D1;</button>



                    </div>



                </td>



            </tr>



        `;



    });



    



    tbody.innerHTML = html;



    document.getElementById('editWalletModal').style.display = 'flex';



};







window.closeEditWalletModal = function() {



    document.getElementById('editWalletModal').style.display = 'none';



};







window.deleteDayPass = function(uid, pid) {



    Swal.fire({title: '¿Estás seguro de eliminar este Day Pass permanentemente?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 



        db.ref('users/' + uid + '/wallet/day_passes/' + pid).remove().then(() => {



            // refresh modal automatically handled by .on('value')? No, we might need to manually call openEditWalletModal again



            openEditWalletModal(uid); });



    } });



};







window.toggleDayPassStatus = function(uid, pid, currentStatus) {



    const newStatus = currentStatus === 'disponible' ? 'usado' : 'disponible';



    Swal.fire({title: `¿Cambiar estado a ${newStatus.toUpperCase()}?`, icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 



        db.ref('users/' + uid + '/wallet/day_passes/' + pid).update({ status: newStatus }).then(() => {



            openEditWalletModal(uid); });



    } });



};







window.toggleManualReason = function() {



    const sel = document.getElementById('manualPassReasonSelect');



    const inp = document.getElementById('manualPassReason');



    if (sel && inp) {



        if (sel.value === 'Otro') {



            inp.style.display = 'block';



        } else {



            inp.style.display = 'none';



        }



    }



};







window.saveManualPass = function() {



    const uid = document.getElementById('manualPassVendor').value;



    const selectVal = document.getElementById('manualPassReasonSelect') ? document.getElementById('manualPassReasonSelect').value : 'Otro';



    const rawReason = document.getElementById('manualPassReason').value.trim();



    const reason = (selectVal === 'Otro') ? rawReason : selectVal;







    const weekInput = document.getElementById('manualPassWeek').value;



    



    if (!uid) return alert('Selecciona un vendedor.');



    if (!reason) return alert('Ingresa un motivo.');



    if (!weekInput) return alert('Selecciona una semana.');



    



    const year = parseInt(weekInput.substring(0, 4));



    const weekStr = weekInput.substring(6);



    const week = parseInt(weekStr);



    



    function getDateOfISOWeek(w, y) {



        var simple = new Date(y, 0, 1 + (w - 1) * 7);



        var dow = simple.getDay();



        var ISOweekStart = simple;



        if (dow <= 4)



            ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);



        else



            ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());



        return ISOweekStart;



    }



    



    const monday = getDateOfISOWeek(week, year);



    const sunday = new Date(monday);



    sunday.setDate(sunday.getDate() + 6);



    



    const now = new Date();



    const expires = new Date(monday);



    expires.setMonth(expires.getMonth() + 6);



    



    const ddM = String(monday.getDate()).padStart(2, '0');



    const mmM = String(monday.getMonth() + 1).padStart(2, '0');



    const yyyyM = monday.getFullYear();



    



    const ddS = String(sunday.getDate()).padStart(2, '0');



    const mmS = String(sunday.getMonth() + 1).padStart(2, '0');



    const yyyyS = sunday.getFullYear();



    



    let formattedDate = `${ddM}/${mmM}/${yyyyM} - ${ddS}/${mmS}/${yyyyS}`;



    



    const dp = {



        id: 'manual_' + now.getTime(),



        created_at: now.getTime(),



        earned_dates: `${formattedDate} - ${reason}`,



        expires_at: expires.getTime(),



        status: 'disponible'



    };



    



    db.ref('users/' + uid + '/wallet/day_passes').push(dp).then(() => {



        alert('Premio otorgado manualmente.');



        closeManualPassModal();



        if (typeof renderSuperEstancias === 'function') renderSuperEstancias();



    }).catch(err => {



        console.error(err);



        alert('Error: ' + err.message);



    });



};







window.syncDayPasses = function() {



    const weekInput = document.getElementById('horarioVariablesWeek').value;



    if (!weekInput) return alert('Selecciona una semana.');



    



    const year = parseInt(weekInput.substring(0, 4));



    const weekStr = weekInput.substring(6);



    const week = parseInt(weekStr);



    



    function getDateOfISOWeek(w, y) {



        var simple = new Date(y, 0, 1 + (w - 1) * 7);



        var dow = simple.getDay();



        var ISOweekStart = simple;



        if (dow <= 4)



            ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);



        else



            ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());



        return ISOweekStart;



    }



    



    const monday = getDateOfISOWeek(week, year);



    const sunday = new Date(monday);



    sunday.setDate(sunday.getDate() + 6);



    



    const dateRangeStr = `${monday.toLocaleDateString('es-ES', {day: '2-digit', month:'short'})} al ${sunday.toLocaleDateString('es-ES', {day:'2-digit', month:'short', year:'numeric'})}`;



    const weekId = `sem_${week}_${year}`;



    



    const lobbies = ['NIZUC', 'SUNRISE', 'THE GRAND'];



    let allDates = [];



    for(let i=0; i<7; i++){



        let d = new Date(monday);



        d.setDate(d.getDate() + i);



        allDates.push(((d) => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'))(d));



    }



    



    let userTotals = {};



    



    Promise.all([db.ref('historico').once('value'), db.ref('historico_links').once('value')]).then(([snap, linksSnap]) => {



        if (!snap.exists()) {



            alert('No hay datos historicos para calcular.'); return;



        }



        const hData = snap.val();



        if (linksSnap && linksSnap.exists()) {



            const linksDataObj = linksSnap.val();



            for (let lobby in linksDataObj) {



                if (!hData[lobby]) hData[lobby] = {};



                for (let date in linksDataObj[lobby]) {



                    if (!hData[lobby][date]) hData[lobby][date] = [];



                    let linkArr = linksDataObj[lobby][date];



                    if (Array.isArray(linkArr)) {



                        linkArr.forEach(l => {



                            hData[lobby][date].push({



                                name: l.name,



                                ventas: l.amount,



                                isLink: true,



                                agency: 'VENTA LINK'



                            });



                        });



                    }



                }



            }



        }



        



        lobbies.forEach(lobby => {



            if(!hData[lobby]) return;



            allDates.forEach(date => {



                if(!hData[lobby][date]) return;



                const rows = hData[lobby][date];



                if(Array.isArray(rows)){



                    rows.forEach(r => {



                        if(!r.name || r.name === 'VACIO' || r.name === 'DESCANSO') return;



                        if(!userTotals[r.name]) userTotals[r.name] = { name: r.name, ventas: 0, arpon: 0, cierre: 0, uid: null };



                        userTotals[r.name].ventas += (parseFloat(r.ventas) || 0);



                        userTotals[r.name].arpon += (parseFloat(r.arpon) || 0);



                        userTotals[r.name].cierre += (parseFloat(r.cierre) || 0);



                    });



                } else {



                    Object.keys(rows).forEach(idx => {



                        const r = rows[idx];



                        if(!r.name || r.name === 'VACIO' || r.name === 'DESCANSO') return;



                        if(!userTotals[r.name]) userTotals[r.name] = { name: r.name, ventas: 0, arpon: 0, cierre: 0, uid: null };



                        userTotals[r.name].ventas += (parseFloat(r.ventas) || 0);



                        userTotals[r.name].arpon += (parseFloat(r.arpon) || 0);



                        userTotals[r.name].cierre += (parseFloat(r.cierre) || 0);



                    });



                }



            });



        });



        



        let resultsArray = Object.values(userTotals);



        let sortedArray = [...resultsArray].sort((a, b) => {



            if (b.ventas !== a.ventas) return b.ventas - a.ventas;



            return b.cierre - a.cierre; 



        });



        



        let topVentasNames = sortedArray.filter(r => (r.ventas) > 0).slice(0, 3).map(u => u.name.toUpperCase());



        



        if (topVentasNames.length === 0) {



            return alert('No hubo ventas registradas en esa semana. No hay Top 3.');



        }







        Object.keys(currentPremiosUsers).forEach(uid => {



            const u = currentPremiosUsers[uid];



            const shortName = (u.firstName || u.name || u.fullName || '').toUpperCase().trim();



            const fullName = (u.fullName || '').toUpperCase().trim();



            



            const isTop3 = topVentasNames.some(topName => {



                const cleanTop = topName.trim();



                return cleanTop === shortName || cleanTop === fullName || shortName.startsWith(cleanTop) || fullName.startsWith(cleanTop) || fullName.includes(cleanTop) || cleanTop.includes(shortName);



            });







            if (isTop3) {



                let passes = (u.wallet && u.wallet.day_passes) ? u.wallet.day_passes : {};



                let hasThisWeek = false;



                Object.keys(passes).forEach(pid => {



                    if (passes[pid].id === weekId) hasThisWeek = true;



                });



                



                if (!hasThisWeek) {



                    const now = new Date();



                    const expires = new Date();



                    expires.setMonth(expires.getMonth() + 6);



                    db.ref('users/' + uid + '/wallet/day_passes').push({



                        id: weekId,



                        created_at: now.getTime(),



                        earned_dates: `Top 3 - Sem ${week}`,



                        expires_at: expires.getTime(),



                        status: 'disponible'



                    });



                }



            } else {



                if (u.wallet && u.wallet.day_passes) {



                    Object.keys(u.wallet.day_passes).forEach(pid => {



                        const p = u.wallet.day_passes[pid];



                        if (p.id === weekId) {



                            if (p.status === 'disponible') {



                                db.ref('users/' + uid + '/wallet/day_passes/' + pid).remove();



                            } else {



                                console.warn(`Usuario ${shortName} ya uso el Day Pass revocado de ${weekId}`);



                            }



                        }



                    });



                }



            }



        });



        



        alert(`Sincronizacion completada.\\n\\nTop 3 detectado:\\n1. ${topVentasNames[0] || '-'}\\n2. ${topVentasNames[1] || '-'}\\n3. ${topVentasNames[2] || '-'}`);



    });



};







window.loadMyPremios = function() {



    if (!currentUserUid) return;



    db.ref('users/' + currentUserUid).on('value', snap => {



        const tbody = document.getElementById('myWalletTableBody');



        if (!tbody) return;



        



        const statDisp = document.getElementById('walletStatDisponibles');



        const statUsa = document.getElementById('walletStatUsados');



        const statExp = document.getElementById('walletStatExpirados');







        if (!snap.exists()) {



            tbody.innerHTML = '<tr><td colspan="3" style="text-align: center; padding: 2rem; color: #64748b;">No hay premios registrados.</td></tr>';



            return;



        }







        const user = snap.val();



        const wallet = user.wallet || {};



        const passes = wallet.day_passes || {};



        



        let disponibles = 0;



        let usados = 0;



        let expirados = 0;



        const now = new Date().getTime();







        let needsUpdate = false;



        let html = '';



        



        const passesArray = Object.keys(passes).map(k => { return { pid: k, ...passes[k] }});



        passesArray.sort((a,b) => b.expires_at - a.expires_at);







        if (passesArray.length === 0) {



            tbody.innerHTML = '<tr><td colspan="3" style="text-align: center; padding: 2rem; color: #64748b;">No tienes premios ganados a\u00fan.</td></tr>';



            if(statDisp) statDisp.innerText = '0';



            if(statUsa) statUsa.innerText = '0';



            if(statExp) statExp.innerText = '0';



            return;



        }







        passesArray.forEach(p => {



            if (p.status === 'disponible' && now > p.expires_at) {



                p.status = 'expirado';



                needsUpdate = true;



            }



            



            if (p.status === 'disponible') disponibles++;



            else if (p.status === 'usado') usados++;



            else if (p.status === 'expirado') expirados++;



            



            const expiresDate = new Date(p.expires_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });



            let statusBadge = '';



            if (p.status === 'disponible') statusBadge = '<span style="background: rgba(16, 185, 129, 0.2); color: #10b981; padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; font-weight: bold;">DISPONIBLE</span>';



            else if (p.status === 'usado') statusBadge = '<span style="background: rgba(100, 116, 139, 0.2); color: #64748b; padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; font-weight: bold;">USADO</span>';



            else statusBadge = '<span style="background: rgba(239, 68, 68, 0.2); color: #ef4444; padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; font-weight: bold;">EXPIRADO</span>';



            



                let earnedDateStr = String(p.earned_dates || 'Sin fecha');



                if (earnedDateStr.includes('-W')) {



                    const match = earnedDateStr.match(/(\d{4})-W(\d{2})/);



                    if (match) {



                        const y = parseInt(match[1], 10);



                        const w = parseInt(match[2], 10);



                        const simple = new Date(y, 0, 1 + (w - 1) * 7);



                        const dow = simple.getDay();



                        const iso = simple;



                        if (dow <= 4) iso.setDate(simple.getDate() - simple.getDay() + 1);



                        else iso.setDate(simple.getDate() + 8 - simple.getDay());



                        const dd = String(iso.getDate()).padStart(2, '0');



                        const mm = String(iso.getMonth() + 1).padStart(2, '0');



                        earnedDateStr = earnedDateStr.replace(match[0], `${dd}/${mm}/${y}`);



                    }



                }



                html += `



                <tr style="border-bottom: 1px solid #2D2D2D;">



                    <td style="padding: 1rem; color: var(--text-main);">${earnedDateStr}</td>



                    <td style="padding: 1rem; color: #9ca3af;">${expiresDate}</td>



                    <td style="padding: 1rem; text-align: center;">${statusBadge}</td>



                </tr>



            `;



        });







        if (needsUpdate) {



            let updateObj = {};



            passesArray.forEach(p => { updateObj[p.pid] = { id: p.id, earned_dates: p.earned_dates, expires_at: p.expires_at, status: p.status }; });



            db.ref('users/' + currentUserUid + '/wallet/day_passes').set(updateObj);



        }







        tbody.innerHTML = html;



        if(statDisp) statDisp.innerText = disponibles;



        if(statUsa) statUsa.innerText = usados;



        if(statExp) statExp.innerText = expirados;



    });



};











document.addEventListener('change', function(e) { 



    if(e.target && e.target.id === 'estáName' && e.target.tagName === 'SELECT') { 



        const uid = e.target.value; 



        const wonWeekContainer = document.getElementById('estáWonWeekContainer'); 



        if(!uid) { 



            if(wonWeekContainer) wonWeekContainer.innerHTML = '<input type="date" id="estáWonWeek" class="modal-input">'; 



            return; 



        } 



        db.ref('users/' + uid + '/wallet/day_passes').once('value').then(snap => { 



            let disp = 0; 



            let optionsHtml = ''; 



            if(snap.exists()) { 



                const passes = snap.val(); 



                const now = Date.now(); 



                Object.keys(passes).forEach(pid => { 



                    const p = passes[pid];



                    const isSelected = (typeof window.editingEstanciaWonWeek !== 'undefined' && window.editingEstanciaWonWeek === p.id);



                    if((p.status === 'disponible' && now < p.expires_at) || isSelected) { 



                        if (p.status === 'disponible') disp++; 



                        let earnedDateStr = String(p.earned_dates || 'Sin fecha'); 



                        if (earnedDateStr.includes('-W')) { 



                            const match = earnedDateStr.match(/(\d{4})-W(\d{2})/); 



                            if (match) { 



                                const y = parseInt(match[1], 10); 



                                const w = parseInt(match[2], 10); 



                                const simple = new Date(y, 0, 1 + (w - 1) * 7); 



                                const dow = simple.getDay(); 



                                const iso = new Date(simple); 



                                if (dow <= 4) iso.setDate(simple.getDate() - simple.getDay() + 1); 



                                else iso.setDate(simple.getDate() + 8 - simple.getDay()); 



                                const dd = String(iso.getDate()).padStart(2, '0'); 



                                const mm = String(iso.getMonth() + 1).padStart(2, '0'); 



                                earnedDateStr = earnedDateStr.replace(match[0], dd + '/' + mm + '/' + y); 



                            } 



                        } 



                        const extraLabel = isSelected && p.status !== 'disponible' ? ` (${p.status})` : '';



                        optionsHtml += '<div style="display: flex; gap: 0.5rem; align-items: center; margin-bottom: 0.5rem;"><input type="checkbox" id="cb_' + pid + '" name="estáWonWeekCheckbox" value="' + pid + '" data-label="' + earnedDateStr + extraLabel + '" onchange="window.updateCheckboxStatus()"> <label for="cb_' + pid + '" style="color: var(--text-main); font-size: 0.9rem; cursor: pointer;">Premio ganado: ' + earnedDateStr + extraLabel + '</label></div>'; 



                    } 



                }); 



            } 



            if(wonWeekContainer) { 



                



wonWeekContainer.innerHTML = '<div id="estáCostLabel" style="font-weight: bold; color: #10b981; margin-bottom: 0.5rem;">Costo Total: Calculando...</div>' + 



'<div id="estáCostStatusLabel" style="font-weight: bold; color: #ef4444; margin-bottom: 0.5rem;">0 / X premios seleccionados</div>' +



'<div id="estáWonWeek" style="max-height: 150px; overflow-y: auto; background: var(--bg-card); border: 1px solid var(--border); border-radius: 4px; padding: 0.5rem;">' + optionsHtml + '</div>';



setTimeout(window.updateEstanciaCost, 100);



 



            } 



            if (disp < 1) { 



                // Silenciado para permitir Tarifa de Colaborador



            } 



        }); 



    } 



});







(function restáoreState() {



    const rStr = (typeof isVendedoresPage !== 'undefined' && isVendedoresPage) ? 'vend' : 'admin';



    const savedView = localStorage.getItem('powerline_last_view_' + rStr) || 'podio';



    



    if (savedView === 'vacaciones') {



        const savedVacTab = localStorage.getItem('powerline_last_vac_tab_' + rStr) || 'D\u00edas de descanso';



        let el = Array.from(document.querySelectorAll('#vacacionesSubMenu .crm-nav-sublink')).find(l => l.textContent.includes(savedVacTab) || (l.getAttribute('onclick') && l.getAttribute('onclick').includes(savedVacTab)));



        if(window.showVacaciones) window.showVacaciones(savedVacTab, el);



        if (document.getElementById('vacacionesSubMenu')) document.getElementById('vacacionesSubMenu').style.display = 'flex';



        if (document.getElementById('vacArrow')) document.getElementById('vacArrow').style.transform = 'rotate(180deg)';



    } else if (savedView === 'estancias') {



        const savedEstTab = localStorage.getItem('powerline_last_está_tab_' + rStr) || 'Noches';



        let el = Array.from(document.querySelectorAll('#estanciaSubMenu .crm-nav-sublink')).find(l => l.textContent.includes(savedEstTab) || (l.getAttribute('onclick') && l.getAttribute('onclick').includes(savedEstTab)));



        if(window.showEstancia) window.showEstancia(savedEstTab, el);



        if (document.getElementById('estanciaSubMenu')) document.getElementById('estanciaSubMenu').style.display = 'flex';



        if (document.getElementById('estanciaArrow')) document.getElementById('estanciaArrow').style.transform = 'rotate(180deg)';



    } else if (savedView === 'horario') {



        const savedHorTab = localStorage.getItem('powerline_last_hor_tab_' + rStr) || 'Generador';



        let el = Array.from(document.querySelectorAll('#horarioSubMenu .crm-nav-sublink')).find(l => l.getAttribute('onclick') && l.getAttribute('onclick').includes(savedHorTab));



        if(window.showHorario) window.showHorario(savedHorTab, el);



        if (document.getElementById('horarioSubMenu')) document.getElementById('horarioSubMenu').style.display = 'flex';



        if (document.getElementById('horarioArrow')) document.getElementById('horarioArrow').style.transform = 'rotate(180deg)';



    } else if (savedView === 'resultados') {



        const filter = localStorage.getItem('powerline_last_filter_resultados_' + rStr) || 'weekly';



        let el = Array.from(document.querySelectorAll('#resultadosSubMenu .crm-nav-sublink')).find(l => l.getAttribute('onclick') && l.getAttribute('onclick').includes(`'resultados', '${filter}'`));



        if (window.setCombinedFilter && el) {



            window.setCombinedFilter('resultados', filter, el);



        } else if(window.showView) {



            window.showView('resultados');



        }



        if (document.getElementById('resultadosSubMenu')) document.getElementById('resultadosSubMenu').style.display = 'flex';



        if (document.getElementById('resultadosArrow')) document.getElementById('resultadosArrow').style.transform = 'rotate(180deg)';



    } else if (savedView === 'podio') {



        const filter = localStorage.getItem('powerline_last_filter_podio_' + rStr) || 'daily';



        let el = Array.from(document.querySelectorAll('#podioSubMenu .crm-nav-sublink')).find(l => l.getAttribute('onclick') && l.getAttribute('onclick').includes(`'podio', '${filter}'`));



        if (window.setCombinedFilter && el) {



            window.setCombinedFilter('podio', filter, el);



        } else if(window.showView) {



            window.showView('podio');



        }



        if (document.getElementById('podioSubMenu')) document.getElementById('podioSubMenu').style.display = 'flex';



        if (document.getElementById('podioArrow')) document.getElementById('podioArrow').style.transform = 'rotate(180deg)';



    } else if (savedView === 'usuarios') {



        let el = document.querySelector('.crm-nav-link[onclick="showUsuarios(this)"]');



        if(window.showUsuarios) window.showUsuarios(el);



    } else if (savedView === 'premios') {



        let el = document.querySelector('.crm-nav-link[onclick="showPremios(this)"]');



        if(window.showPremios) window.showPremios(el);



    } else {



        if(window.showView) window.showView(savedView);



    }



})();







// Custom Filter for User Table



window.filterUserTable = function() {



    const input = document.getElementById('userSearchInput');



    if (!input) return;



    const filter = input.value.toUpperCase();



    const tbody = document.getElementById('usersTableBody');



    if (!tbody) return;



    const trs = tbody.getElementsByTagName('tr');



    



    for (let i = 0; i < trs.length; i++) {



        // Ignorar encabezados de categora que tienen colspan 7



        if (trs[i].cells.length === 1) {



            continue;



        }



        



        // Cells: 0: #, 1: fullName, 2: username, 3: ID, 4: Role, 5: Aúntiguedad, 6: Actions



        const fullName = trs[i].cells[1] ? trs[i].cells[1].textContent : '';



        const username = trs[i].cells[2] ? trs[i].cells[2].textContent : '';



        const uid = trs[i].cells[3] ? trs[i].cells[3].textContent : '';



        



        if (fullName.toUpperCase().indexOf(filter) > -1 || 



            username.toUpperCase().indexOf(filter) > -1 ||



            uid.toUpperCase().indexOf(filter) > -1) {



            trs[i].style.display = '';



        } else {



            trs[i].style.display = 'none';



        }



    }



};



















window.addEventListener('load', () => {



    const params = new URLSearchParams(window.location.search);



    const view = params.get('view');



    if (view && typeof showView === 'function') {



        setTimeout(() => showView(view), 200);



    }



});



