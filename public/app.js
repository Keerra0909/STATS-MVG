
// === src\header.js ===
// --- Firebase Setup ---
const firebaseConfig = {
    apiKey: "AIzaSyB6bBY99Jt507YdRiYLaM77k-AZGOv56XM",
    authDomain: "statsmvg.firebaseapp.com",
    projectId: "statsmvg",
    storageBucket: "statsmvg.firebasestorage.app",
    messagingSenderId: "605661495564",
    appId: "1:605661495564:web:34636c9b7a598d49114929",
    measurementId: "G-WTJVL9J96C"
};
firebase.initializeApp(firebaseConfig);
const firestore = firebase.firestore();
firestore.enablePersistence()
    .catch(err => console.warn("Firestore persistence disabled:", err.code));
// === src\auth_state.js ===
// --- Auth State ---
let currentUser = null;
let globalGoals = { ventas: 55, cierre: 30 }; // Default goals
// === src\database_setup_legacy_local.js ===
// --- Database Setup (Legacy Local) ---
let myChart = null;
let dashTrendChart = null;
let academyModalChart = null;
let academyChartData = {}; // { repName: { months: [], shots: [], ventas: [] } }
// === src\navigation.js ===
// --- Navigation ---
function navigate(viewId) {
    document.querySelectorAll('.view').forEach(el => el.classList.add('hidden'));
    document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active'));
    if (typeof currentUser !== 'undefined' && currentUser && currentUser.role !== 'admin') {
        const adminOnly = ['spiffs', 'daily', 'team', 'academy', 'lobbies', 'logs'];
        if (adminOnly.includes(viewId)) {
            viewId = 'rep-weekly';
        }
    }
    // Show/hide nav links based on view
    const navLinks = document.querySelector('.nav-links');
    if (viewId === 'login') {
        navLinks.style.display = 'none';
    } else {
        navLinks.style.display = 'flex';
    }
    document.getElementById(`view-${viewId}`).classList.remove('hidden');
    if (viewId !== 'login') {
        const activeBtn = document.getElementById(`btn-${viewId}`);
        if (activeBtn) {
            activeBtn.classList.add('active');
            moveNavPill(activeBtn);
        }
        localStorage.setItem('view', viewId);
    }
    setTimeout(() => {
        if (viewId === 'team') loadTeam();
    if (viewId === 'daily') loadDailyEntries();
    if (viewId === 'dashboard') loadDashboard();
    if (viewId === 'cancellations' && window.initCancellations) window.initCancellations();
    if (viewId === 'rep-weekly') loadRepWeekly();
    if (viewId === 'academy') loadAcademy();
    if (viewId === 'spiffs') loadSpiffs();
    if (viewId === 'carrera') loadCarrera();
    if (viewId === 'lobbies') loadLobbiesDashboard();
    if (viewId === 'logs' && window.loadLogs) loadLogs();
    }, 10);
}
function moveNavPill(btn) {
    const pill = document.getElementById('nav-pill');
    const container = document.getElementById('nav-links');
    if (!pill || !btn || !container) return;
    const containerRect = container.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    pill.style.left = (btnRect.left - containerRect.left) + 'px';
    pill.style.width = btnRect.width + 'px';
}
// === src\theme_toggle.js ===
// --- Theme Toggle ---
function toggleTheme() {
    const html = document.documentElement;
    const current = html.getAttribute('data-theme');
    const next = current === 'light' ? 'dark' : 'light';
    html.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    document.getElementById('theme-toggle').innerText = next === 'light' ? '🌙' : '☀️';
}
async function downloadSpiffImage(spiffId) {
    const card = document.getElementById(`spiff-card-${spiffId}`);
    if (!card) return;
    const origBg = card.style.background;
    card.style.background = '#1a1a1a'; // Ensure dark background for image
    try {
        const canvas = await html2canvas(card, {
            backgroundColor: '#1a1a1a',
            scale: 2
        });
        const link = document.createElement('a');
        link.download = `Spiff_${spiffId}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    } catch (err) {
        console.error("Error downloading spiff:", err);
        alert("Hubo un error al generar la imagen.");
    } finally {
        card.style.background = origBg;
    }
}
async function downloadCarreraImage() {
    const container = document.querySelector('#view-carrera .card');
    if (!container) return;
    const btn = document.getElementById('btn-download-carrera');
    if (btn) btn.style.display = 'none';
    try {
        const canvas = await html2canvas(container, {
            backgroundColor: '#1a1a1a',
            scale: 2
        });
        const link = document.createElement('a');
        link.download = `Carrera_Semanal.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    } catch (err) {
        console.error("Error downloading carrera:", err);
        alert("Hubo un error al generar la imagen.");
    } finally {
        if (btn) btn.style.display = 'inline-block';
    }
}
// === src\custom_confirm_modal.js ===
// --- Custom Confirm Modal ---
let confirmCallback = null;
function showConfirmModal(message, onConfirm) {
    document.getElementById('confirm-modal-msg').innerText = message;
    confirmCallback = onConfirm;
    document.getElementById('confirm-modal').style.display = 'flex';
    document.getElementById('btn-confirm-yes').onclick = () => {
        const cb = confirmCallback;
        closeConfirmModal();
        if (cb) cb();
    };
}
function closeConfirmModal() {
    document.getElementById('confirm-modal').style.display = 'none';
    confirmCallback = null;
}
async function saveCarreraConfig() {
    const btn = document.getElementById('btn-save-carrera-cfg');
        btn.disabled = true;


    btn.innerText = 'Guardando...';
    const newCfg = {
        p1: parseFloat(document.getElementById('cfg-p1').value) || 0,
        p2: parseFloat(document.getElementById('cfg-p2').value) || 0,
        p3: parseFloat(document.getElementById('cfg-p3').value) || 0,
        p4: parseFloat(document.getElementById('cfg-p4').value) || 0,
        p5: parseFloat(document.getElementById('cfg-p5').value) || 0,
        pa: parseFloat(document.getElementById('cfg-pa').value) || 0,
        min: parseInt(document.getElementById('cfg-min').value) || 0
    };
    try {
        await firestore.collection('settings').doc('carrera').set(newCfg, { merge: true });
        carreraConfig = newCfg;
        closeCarreraConfig();
        // Reload carrera view to reflect changes
        loadCarrera();
    } catch(e) {
        console.error("Error saving config", e);
        alert("Error al guardar configuración");
    } finally {
        btn.disabled = false;
        btn.innerText = 'Guardar';
    }
}
// === src\rep_weekly_view.js ===
// --- Rep Weekly View ---
let repWeekOffset = 0;
function changeRepWeek(dir) {
    repWeekOffset += dir;
    if (repWeekOffset > 0) repWeekOffset = 0;
    const nextBtn = document.getElementById('rep-week-next-btn');
    if (nextBtn) nextBtn.disabled = (repWeekOffset === 0);
    loadRepWeekly();
}
async function loadRepWeekly() {
    if (!currentUser || currentUser.role !== 'rep') return;
    const tbody = document.getElementById('rep-weekly-body');
    tbody.innerHTML = '';
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 = Sunday
    const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Adjust to Monday
    const monday = new Date(today.getFullYear(), today.getMonth(), diff + (repWeekOffset * 7));
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    const label = document.getElementById('rep-week-label');
    if (label) {
        if (repWeekOffset === 0) {
            label.innerText = 'Semana actual';
        } else {
            const m = String(monday.getMonth() + 1).padStart(2, '0');
            const d = String(monday.getDate()).padStart(2, '0');
            const ms = String(sunday.getMonth() + 1).padStart(2, '0');
            const ds = String(sunday.getDate()).padStart(2, '0');
            label.innerText = `Semana del ${d}/${m} al ${ds}/${ms}`;
        }
    }
    const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    const fetchPromises = [];
    for (let i = 0; i < 7; i++) {
        const d = new Date(monday);
        d.setDate(monday.getDate() + i);
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const dateStr = `${y}-${m}-${day}`;
        const cleanName = currentUser.name.replace(/ /g, '_');
        const docId = `${cleanName}_${dateStr}`;
        fetchPromises.push(
            firestore.collection('stats').doc(docId).get().then(doc => ({
                index: i,
                dateStr: dateStr,
                stat: doc.exists ? doc.data() : null
            }))
        );
    }
    const results = await Promise.all(fetchPromises);
    results.forEach(result => {
        const i = result.index;
        const dateStr = result.dateStr;
        const stat = result.stat;
        const tr = document.createElement('tr');
        const rowDate = new Date(dateStr + 'T00:00:00');
        const todayTime = new Date().setHours(0,0,0,0);
        const isFuture = rowDate.getTime() > todayTime;
        // If stat exists, future day, or rep stats are locked read-only, lock mode
        const isRepReadOnly = (typeof REP_STATS_READONLY !== 'undefined') ? REP_STATS_READONLY : true;
        const isLocked = !!stat || isFuture || isRepReadOnly;
        const disabledAttr = isLocked ? 'disabled' : '';
        const numEdits = stat ? (stat.edits || 0) : 0;
        let btnHtml = '';
        if (isFuture) {
            btnHtml = `<span style="color: var(--text-muted); font-size: 0.8rem; font-style: italic;">Próximamente</span>`;
        } else if (isRepReadOnly) {
            btnHtml = stat
                ? `<span id="saved-msg-${i}" style="color: var(--success); font-weight: bold; font-size: 0.85rem;">Guardado ✔️</span>`
                : `<span style="color: var(--text-muted); font-size: 0.8rem; font-style: italic;">Solo lectura</span>`;
        } else {
            if (isLocked) {
                if (numEdits < 1) {
                    btnHtml = `<span id="saved-msg-${i}" style="color: var(--success); font-weight: bold; font-size: 0.85rem; margin-right: 5px;">Guardado ✔️</span>
                               <button id="btn-edit-${i}" class="btn-secondary" onclick="editRepStat(${i})" style="padding: 0.2rem 0.5rem; font-size: 0.7rem;">Editar</button>
                               <button id="btn-save-${i}" class="btn-primary" onclick="saveRepStat(${i}, '${dateStr}')" style="display: none; padding: 0.4rem 0.8rem; font-size: 0.8rem;">Guardar</button>`;
                } else {
                    btnHtml = `<span id="saved-msg-${i}" style="color: var(--success); font-weight: bold; font-size: 0.85rem;">Guardado ✔️ (Editado)</span>`;
                }
            } else {
                btnHtml = `<button id="btn-save-${i}" class="btn-primary" onclick="saveRepStat(${i}, '${dateStr}')" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;">Guardar</button>
                           <span id="saved-msg-${i}" style="display: none; color: var(--success); font-weight: bold; font-size: 0.85rem;">Guardado ✔️</span>`;
            }
        }
        tr.innerHTML = `
            <td>
                <strong>${dias[i]}</strong>
                <div style="font-size: 0.75rem; color: var(--text-muted);">${dateStr.substring(5).replace('-', '/')}</div>
            </td>
            <td style="text-align: center;"><input type="number" min="0" id="rep-shots-${i}" value="${stat ? (stat.shots !== undefined ? stat.shots : 0) : ''}" class="input-field" style="width: 60px; text-align: center;" oninput="calcTotales('rep-', '-${i}', 'shots')" ${disabledAttr}></td>
            <td style="text-align: center; font-weight: bold; color: var(--primary); vertical-align: middle;" id="rep-visual-vts-${i}">${stat ? (stat.ventas || 0) : 0}</td>
            <td style="text-align: center;"><input type="number" min="0" id="rep-singles-${i}" value="${stat ? (stat.singles !== undefined ? stat.singles : (stat.ventas || 0)) : ''}" class="input-field" style="width: 45px; text-align: center; padding: 0.2rem;" oninput="calcTotales('rep-', '-${i}', 'singles')" ${disabledAttr}></td>
            <td style="text-align: center;"><input type="number" min="0" id="rep-dobles-${i}" value="${stat ? (stat.dobles || '') : ''}" class="input-field" style="width: 45px; text-align: center; padding: 0.2rem;" oninput="calcTotales('rep-', '-${i}', 'dobles')" ${disabledAttr}></td>
            <td style="text-align: center;"><input type="number" min="0" id="rep-triples-${i}" value="${stat ? (stat.triples || '') : ''}" class="input-field" style="width: 45px; text-align: center; padding: 0.2rem;" oninput="calcTotales('rep-', '-${i}', 'triples')" ${disabledAttr}></td>
            <td style="text-align: center;"><input type="number" min="0" id="rep-cuadruples-${i}" value="${stat ? (stat.cuadruples || '') : ''}" class="input-field" style="width: 45px; text-align: center; padding: 0.2rem;" oninput="calcTotales('rep-', '-${i}', 'cuadruples')" ${disabledAttr}></td>
            <td style="text-align: center;"><input type="number" min="0" id="rep-quintuples-${i}" value="${stat ? (stat.quintuples || '') : ''}" class="input-field" style="width: 45px; text-align: center; padding: 0.2rem;" oninput="calcTotales('rep-', '-${i}', 'quintuples')" ${disabledAttr}></td>
            <td style="text-align: center;"><input type="number" min="0" id="rep-arpones-${i}" value="${stat ? (stat.arpones || '') : ''}" class="input-field" style="width: 45px; text-align: center; padding: 0.2rem;" oninput="calcTotales('rep-', '-${i}', 'arpones')" ${disabledAttr}></td>
            <td style="text-align: center;"><input type="number" min="0" id="rep-ads-${i}" value="${stat ? (stat.ads !== undefined ? stat.ads : 0) : ''}" class="input-field" style="width: 60px; text-align: center;" oninput="calcTotales('rep-', '-${i}', 'ads')" ${disabledAttr}></td>
            <td style="text-align: center;"><input type="number" min="0" id="rep-links-${i}" value="${stat ? (stat.links !== undefined ? stat.links : 0) : ''}" class="input-field" style="width: 60px; text-align: center;" oninput="calcTotales('rep-', '-${i}', 'links')" ${disabledAttr}></td>
            
            <td style="text-align: center;">
                <select id="rep-lobby-${i}" class="input-field" style="width: 80px; font-size: 0.75rem; padding: 0.2rem; text-align: center;" ${disabledAttr}>
                    <option value=""></option>
                    <option value="Nizuc" ${stat && stat.lobby === 'Nizuc' ? 'selected' : ''}>Nizuc</option>
                    <option value="Sunrise" ${stat && stat.lobby === 'Sunrise' ? 'selected' : ''}>Sunrise</option>
                    <option value="The Grand" ${stat && stat.lobby === 'The Grand' ? 'selected' : ''}>The Grand</option>
                </select>
            </td>
            <td style="text-align: center; vertical-align: middle;">
                <div style="display: flex; justify-content: center; align-items: center; min-height: 40px; gap: 0.5rem;">
                    ${btnHtml}
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
    if (typeof updateWeeklyTotals === 'function') {
        updateWeeklyTotals();
    }
    // --- Calculate Weekly Summaries ---
    try {
        // Current Week
        let semVentas = 0, semShots = 0, semCxl = 0, semSpiff = 0;
        results.forEach(result => {
            const stat = result.stat;
            if (stat) {
                semVentas += stat.ventas || 0;
                semShots += stat.shots || 0;
                semCxl += stat.cxl || 0;
                semSpiff += stat.spiffPoints || 0;
            }
        });
        // Last Week
        const prevWeekPromises = [];
        for (let i = 0; i < 7; i++) {
            const d = new Date(monday);
            d.setDate(monday.getDate() - 7 + i);
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            const dateStr = `${y}-${m}-${day}`;
            const cleanName = currentUser.name.replace(/ /g, '_');
            const docId = `${cleanName}_${dateStr}`;
            prevWeekPromises.push(
                firestore.collection('stats').doc(docId).get().then(doc => doc.exists ? doc.data() : null)
            );
        }
        const prevWeekDocs = await Promise.all(prevWeekPromises);
        let prevVentas = 0, prevShots = 0, prevCxl = 0, prevSpiff = 0;
        prevWeekDocs.forEach(data => {
            if (!data) return;
            prevVentas += data.ventas || 0;
            prevShots += data.shots || 0;
            prevCxl += data.cxl || 0;
            prevSpiff += data.spiffPoints || 0;
        });
    } catch(e) { console.error("Error calculating weekly summaries", e); }
    // --- Calculate Monthly Progress ---
    try {
        const y = today.getFullYear();
        const mo = today.getMonth(); // 0-indexed
        const daysInMonth = new Date(y, mo + 1, 0).getDate();
        const cleanName = currentUser.name.replace(/ /g, '_');
        // Fetch all days of current month using the known docId pattern
        const monthPromises = [];
        for (let d = 1; d <= daysInMonth; d++) {
            const dd = String(d).padStart(2, '0');
            const mm = String(mo + 1).padStart(2, '0');
            const dateStr = `${y}-${mm}-${dd}`;
            const docId = `${cleanName}_${dateStr}`;
            monthPromises.push(
                firestore.collection('stats').doc(docId).get().then(doc => doc.exists ? doc.data() : null)
            );
        }
        const monthDocs = await Promise.all(monthPromises);
        let monthVentas = 0;
        let monthShots = 0;
        let monthCxl = 0;
        let monthSpiff = 0;
        monthDocs.forEach(data => {
            if (!data) return;
            monthVentas += data.ventas || 0;
            monthShots += data.shots || 0;
            monthCxl += data.cxl || 0;
            monthSpiff += data.spiffPoints || 0;
        });
        // Populate Este Mes Stats Panel
        monthVentas = Math.max(0, monthVentas - monthCxl);
        const goalVentas = globalGoals.ventas || 55;
        const goalCierre = (globalGoals.cierre || 30) / 100;
        let percVentas = goalVentas > 0 ? (monthVentas / goalVentas) * 100 : 0;
        if (percVentas > 100) percVentas = 100;
        let actualCierre = monthShots > 0 ? (monthVentas / monthShots) : 0;
        let percCierre = goalCierre > 0 ? (actualCierre / goalCierre) * 100 : 0;
        if (percCierre > 100) percCierre = 100;
        document.getElementById('rep-goal-ventas-text').innerText = `${monthVentas} / ${goalVentas}`;
        const barVentas = document.getElementById('rep-goal-ventas-bar');
        barVentas.style.width = `${percVentas}%`;
        document.getElementById('rep-blanqueos-text').innerText = globalMonthlyBlanks[currentUser.name] || 0;
        // Ventas colors: Red <= 30, Yellow 31-54, Green >= 55
        if (monthVentas <= 30) {
            barVentas.style.backgroundColor = 'var(--danger)';
        } else if (monthVentas <= 54) {
            barVentas.style.backgroundColor = '#f1c40f'; // Yellow
        } else {
            barVentas.style.backgroundColor = 'var(--success)';
        }
        document.getElementById('rep-goal-cierre-target').innerText = globalGoals.cierre || 30;
        document.getElementById('rep-goal-cierre-text').innerText = `${(actualCierre * 100).toFixed(1)}%`;
        const barCierre = document.getElementById('rep-goal-cierre-bar');
        barCierre.style.width = `${percCierre}%`;
        // Cierre colors based on target
        const actualCierrePct = parseFloat((actualCierre * 100).toFixed(1));
        if (actualCierrePct >= 30.0) {
            barCierre.style.backgroundColor = 'var(--success)';
        } else if (actualCierrePct >= 25.0) {
            barCierre.style.backgroundColor = '#f1c40f'; // Yellow
        } else {
            barCierre.style.backgroundColor = 'var(--danger)';
        }
    } catch(e) { console.error("Error calculating monthly progress", e); }
}
function editRepStat(index) {
    if (typeof REP_STATS_READONLY === 'undefined' || REP_STATS_READONLY) {
        alert('La modificación de estadísticas está temporalmente deshabilitada para vendedores.');
        return;
    }
    // Unlock all input fields for this row
    document.getElementById(`rep-shots-${index}`).disabled = false;
    document.getElementById(`rep-singles-${index}`).disabled = false;
    document.getElementById(`rep-dobles-${index}`).disabled = false;
    document.getElementById(`rep-triples-${index}`).disabled = false;
    document.getElementById(`rep-cuadruples-${index}`).disabled = false;
    document.getElementById(`rep-quintuples-${index}`).disabled = false;
    document.getElementById(`rep-arpones-${index}`).disabled = false;
    document.getElementById(`rep-ads-${index}`).disabled = false;
    document.getElementById(`rep-links-${index}`).disabled = false;
    document.getElementById(`rep-lobby-${index}`).disabled = false;
    // UI changes for buttons
    document.getElementById(`btn-edit-${index}`).style.display = 'none';
    document.getElementById(`saved-msg-${index}`).style.display = 'none';
    document.getElementById(`btn-save-${index}`).style.display = 'inline-block';
}
async function saveRepStat(index, dateStr) {
    if (typeof REP_STATS_READONLY === 'undefined' || REP_STATS_READONLY) {
        alert('La captura y modificación de estadísticas está temporalmente deshabilitada para vendedores.');
        return;
    }
    const cleanName = currentUser.name.replace(/ /g, '_');
    const shots = Math.max(0, parseInt(document.getElementById(`rep-shots-${index}`).value) || 0);
    const singles = Math.max(0, parseInt(document.getElementById(`rep-singles-${index}`).value) || 0);
    const dobles = Math.max(0, parseInt(document.getElementById(`rep-dobles-${index}`).value) || 0);
    const triples = Math.max(0, parseInt(document.getElementById(`rep-triples-${index}`).value) || 0);
    const cuadruples = Math.max(0, parseInt(document.getElementById(`rep-cuadruples-${index}`).value) || 0);
    const quintuples = Math.max(0, parseInt(document.getElementById(`rep-quintuples-${index}`).value) || 0);
    const arpones = Math.max(0, parseInt(document.getElementById(`rep-arpones-${index}`).value) || 0);
    
    const ads = Math.max(0, parseInt(document.getElementById(`rep-ads-${index}`).value) || 0);
    const links = Math.max(0, parseInt(document.getElementById(`rep-links-${index}`).value) || 0);
    const cxl = 0;
    const lobby = document.getElementById(`rep-lobby-${index}`).value;
    const ventas = singles + dobles + triples + cuadruples + quintuples + ads + arpones;
    const spiffPoints = (singles * 0.5) + (dobles * 1.0) + (triples * 1.5) + (cuadruples * 2.0) + (quintuples * 2.5) + (arpones * 1.0);
    const docId = `${cleanName}_${dateStr}`;
    const btn = document.getElementById(`btn-save-${index}`);
    btn.innerText = 'Guardando...';
    btn.disabled = true;

    let existingDoc = null;
    try {
        existingDoc = await firestore.collection('stats').doc(docId).get();
    } catch(e) {}



    try {
        const existing = await firestore.collection('stats').doc(docId).get();
        const numEdits = existing.exists ? (existing.data().edits || 0) + 1 : 0;
        let updateData = {
            name: currentUser.name,
            date: dateStr,
            shots, ventas, singles, dobles, triples, cuadruples, quintuples, arpones, spiffPoints, ads, links, modifiedBy: currentUser.name, cxl, lobby, edits: numEdits
        };
        if (existing.exists) {
            updateData.repEdited = true;
            const oldData = existing.data();
            await firestore.collection('audit_logs').add({
                timestamp: firebase.firestore.FieldValue.serverTimestamp(),
                repName: currentUser.name,
                modifiedBy: currentUser.name,
                dateStr: dateStr,
                oldValues: oldData,
                newValues: updateData
            });
        }
        const oldCxl = existing.exists ? (existing.data().cxl || 0) : 0;
        if (cxl > oldCxl) {
            const diff = cxl - oldCxl;
            for (let i = 0; i < diff; i++) {
                await firestore.collection('cancellations').add({
                    repName: currentUser.name,
                    date: dateStr,
                    reason: 'Agregada automáticamente desde reporte',
                    status: 'Pendiente',
                    comments: [],
                    createdAt: new Date()
                }).catch(e => console.error("Error creating auto-cancellation:", e));
            }
        }
        await Promise.race([
            firestore.collection('stats').doc(docId).set(updateData, { merge: true }),
            new Promise((_, reject) => setTimeout(() => reject(new Error("Tiempo de espera agotado. El iPad podría haber perdido conexión a internet. Intenta de nuevo.")), 6000))
        ]);
        await recalculateUserMonth(cleanName, currentUser.name, dateStr).catch(e => console.error("Error updating monthly stats:", e));
        // Telegram notification
        if (typeof sendTelegramNotification === 'function') {
            const dias = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
            const dp = dateStr.split('-');
            const dateObj = new Date(dp[0], dp[1]-1, dp[2]);
            const diaNombre = dias[dateObj.getDay()];
            
            const regulares = singles + dobles + triples + cuadruples + quintuples;
            const breakdown = [];
            if (regulares > 0) breakdown.push(`${regulares} Reg`);
            if (links > 0) breakdown.push(`${links} Links`);
            if (arpones > 0) breakdown.push(`${arpones} Arpón`);
            if (ads > 0) breakdown.push(`${ads} Ads`);
            const breakdownStr = breakdown.length > 0 ? ` (${breakdown.join(', ')})` : '';
            const displayVentas = ventas + links;
            
            if (existing && existing.exists) {
                const old = existing.data();
                const changes = [];
                if ((old.shots||0) !== shots) changes.push(`🔸 Shots: de <b>${old.shots||0}</b> ➡️ a <b>${shots}</b>`);
                
                const oldDisplayVentas = (old.ventas||0) + (old.links||0);
                if (oldDisplayVentas !== displayVentas) {
                    changes.push(`🔸 Ventas: de <b>${oldDisplayVentas}</b> ➡️ a <b>${displayVentas}</b>${breakdownStr}`);
                } else if ((old.ventas||0) !== ventas || (old.links||0) !== links || (old.arpones||0) !== arpones || (old.ads||0) !== ads || (old.singles||0) !== singles) {
                    changes.push(`🔸 Ventas: Distribución editada ➡️ <b>${displayVentas}</b>${breakdownStr}`);
                }
                
                if ((old.cxl||0) !== cxl) changes.push(`🔸 Cancelaciones: de <b>${old.cxl||0}</b> ➡️ a <b>${cxl}</b>`);
                if ((old.lobby||'') !== lobby) changes.push(`🔸 Lobby: de <b>${old.lobby||''}</b> ➡️ a <b>${lobby}</b>`);
                
                if (changes.length > 0) {
                    const actor = (typeof realName !== 'undefined') ? ' (Admin)' : '';
                    const v_name = (typeof realName !== 'undefined') ? realName : (typeof currentUser !== 'undefined' ? currentUser.name : '');
                    sendTelegramNotification(`⚠️ <b>EDICIÓN DE STATS${actor}</b> ⚠️\n👤 <b>Vendedor:</b> ${v_name}\n📅 <b>Fecha:</b> ${diaNombre} ${dateStr}\n📝 <b>Cambios realizados:</b>\n${changes.join('\\n')}`);
                }
            } else {
                const isRep = (typeof realName === 'undefined');
                if (isRep) {
                    sendTelegramNotification(`📱 <b>${typeof currentUser !== 'undefined' ? currentUser.name : ''}</b> guardó sus stats (${diaNombre} ${dateStr})\n🎯 Shots: ${shots}\n💰 Ventas: ${displayVentas}${breakdownStr}\n🏨 Lobby: ${lobby}`);
                } else {
                    sendTelegramNotification(`📋 <b>Admin</b> guardó stats de <b>${realName}</b> (${diaNombre} ${dateStr})\n🎯 Shots: ${shots}\n💰 Ventas: ${displayVentas}${breakdownStr}\n🏨 Lobby: ${lobby}`);
                }
            }
        }
    } catch (err) {
        alert(err.message || "Error al guardar. Revisa tu conexión a internet.");
        btn.innerText = 'Guardar';
        btn.disabled = false;
    }
}
function updateWeeklyTotals() {
    const tfoot = document.getElementById('rep-weekly-tfoot');
    if (!tfoot) return;
    let totals = {
        shots: 0, vts: 0, singles: 0, dobles: 0, triples: 0, cuadruples: 0, quintuples: 0,
        arpones: 0, ads: 0, links: 0
    };
    for (let i = 0; i < 7; i++) {
        totals.shots += parseInt(document.getElementById(`rep-shots-${i}`)?.value) || 0;
        totals.vts += parseInt(document.getElementById(`rep-visual-vts-${i}`)?.innerText) || 0;
        totals.singles += parseInt(document.getElementById(`rep-singles-${i}`)?.value) || 0;
        totals.dobles += parseInt(document.getElementById(`rep-dobles-${i}`)?.value) || 0;
        totals.triples += parseInt(document.getElementById(`rep-triples-${i}`)?.value) || 0;
        totals.cuadruples += parseInt(document.getElementById(`rep-cuadruples-${i}`)?.value) || 0;
        totals.quintuples += parseInt(document.getElementById(`rep-quintuples-${i}`)?.value) || 0;
        totals.arpones += parseInt(document.getElementById(`rep-arpones-${i}`)?.value) || 0;
        totals.ads += parseInt(document.getElementById(`rep-ads-${i}`)?.value) || 0;
        totals.links += parseInt(document.getElementById(`rep-links-${i}`)?.value) || 0;
        
    }
    tfoot.innerHTML = `
        <tr style="background: var(--nav-bg); font-weight: bold;">
            <td style="text-align: right; border-right: 2px solid var(--primary);">TOTALES</td>
            <td style="text-align: center; color: var(--text-main);">${totals.shots}</td>
            <td style="text-align: center; color: var(--primary);">${totals.vts}</td>
            <td style="text-align: center;">${totals.singles}</td>
            <td style="text-align: center;">${totals.dobles}</td>
            <td style="text-align: center;">${totals.triples}</td>
            <td style="text-align: center;">${totals.cuadruples}</td>
            <td style="text-align: center;">${totals.quintuples}</td>
            <td style="text-align: center;">${totals.arpones}</td>
            <td style="text-align: center;">${totals.ads}</td>
            <td style="text-align: center;">${totals.links}</td>
            
            <td style="text-align: center; color: var(--success); font-weight: bold;" title="% de Cierre">
                ${totals.shots > 0 ? ((totals.vts / totals.shots) * 100).toFixed(1) + '%' : '0%'}
            </td>
            <td></td>
        </tr>
    `;
}
// === src\initialization.js ===
// --- Telegram Notifications ---
window.sendTelegramNotification = async function(message) {
    const token = '8992553175:AAH5Px7KB9QeJIFmw4ogB-SDR-xTiIUR4FA';
    const chatId = '-5491935750'; // Grupo MVG stats
    const url = `https://api.telegram.org/bot${token}/sendMessage`;
    try {
        await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                chat_id: chatId,
                text: message,
                parse_mode: 'HTML'
            })
        });
    } catch (e) {
        console.error("Error sending Telegram notification", e);
    }
};
// --- Initialization ---
document.addEventListener('DOMContentLoaded', async () => {
    // Restore saved theme
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    document.getElementById('theme-toggle').innerText = savedTheme === 'light' ? '🌙' : '☀️';
    // Set today for inputs
    const d = new Date();
    const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    document.getElementById('entry-date').value = localStorage.getItem('entryDate') || today;
    document.getElementById('academy-start').value = today;
    document.getElementById('academy-end').value = today;
    const savedRange = localStorage.getItem('dashRangeType');
    if (savedRange) {
        setDashRange(savedRange);
    } else {
        setDashRange('week');
    }
    const savedAcademyRange = localStorage.getItem('academyRangeType');
    if (savedAcademyRange) {
        setAcademyRange(savedAcademyRange);
    } else {
        setAcademyRange('month'); // Defaults to month for better academy data
    }
    function initPills() {
        requestAnimationFrame(() => {
            const pill = document.getElementById('seg-pill');
            const activeBtn = document.querySelector('.dash-range-btn.active');
            if (pill && activeBtn) {
                pill.style.transition = 'none';
                pill.style.left = activeBtn.offsetLeft + 'px';
                pill.style.width = activeBtn.offsetWidth + 'px';
                requestAnimationFrame(() => { pill.style.transition = ''; });
            }
            const academyPill = document.getElementById('academy-seg-pill');
            const activeAcademyBtn = document.querySelector('#academy-segmented .dash-range-btn.active');
            if (academyPill && activeAcademyBtn) {
                academyPill.style.transition = 'none';
                academyPill.style.left = activeAcademyBtn.offsetLeft + 'px';
                academyPill.style.width = activeAcademyBtn.offsetWidth + 'px';
                requestAnimationFrame(() => { academyPill.style.transition = ''; });
            }
            const navPill = document.getElementById('nav-pill');
            const activeNavBtn = document.querySelector('.nav-btn.active');
            if (navPill && activeNavBtn) {
                navPill.style.transition = 'none';
                navPill.style.left = activeNavBtn.offsetLeft + 'px';
                navPill.style.width = activeNavBtn.offsetWidth + 'px';
                requestAnimationFrame(() => { navPill.style.transition = ''; });
            }
        });
    }
    // Run immediately on DOMContentLoaded
    initPills();
    // Run when all resources (including fonts) have fully loaded
    window.addEventListener('load', initPills);
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(initPills);
    }
    // Run on window resize to keep pills aligned
    window.addEventListener('resize', initPills);
    // Run migrations without blocking UI
    // Removed buildMonthlyStats to drastically improve startup performance on mobile/iPad.
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        handleAuthState();
    } else {
        navigate('login');
    }
});
async function recalculateUserMonth(cleanName, realName, dateStr) {
    const month = dateStr.substring(0, 7); // YYYY-MM
    const startStr = `${month}-01`;
    const endStr = `${month}-31`;
    const snap = await firestore.collection('stats')
        .where('name', '==', realName)
        .where('date', '>=', startStr)
        .where('date', '<=', endStr)
        .get();
    let shots = 0, ventas = 0, ads = 0, links = 0, cxl = 0;
    snap.forEach(doc => {
        const d = doc.data();
        shots += (Number(d.shots) || 0);
        ventas += (Number(d.ventas) || 0);
        ads += (Number(d.ads) || 0);
        links += (Number(d.links) || 0);
        cxl += (Number(d.cxl) || 0);
        
    });
    const docId = `${cleanName}_${month}`;
    await firestore.collection('stats_monthly').doc(docId).set({
        name: realName,
        month: month,
        shots, ventas, ads, links, cxl
    }, { merge: true });
}
function handleAuthState() {
    currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) {
        document.getElementById('btn-logout').style.display = 'none';
        navigate('login');
        return;
    }
    if (typeof isAuthorizedAdminName === 'function' && isAuthorizedAdminName(currentUser.name) && currentUser.role !== 'admin') {
        currentUser.role = 'admin';
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
    }
    document.getElementById('btn-logout').style.display = 'block';
    if (currentUser.role === 'admin') {
        document.getElementById('btn-dashboard').style.display = 'block';
        document.getElementById('btn-spiffs').style.display = 'block';
        document.getElementById('btn-rep-weekly').style.display = 'none';
        document.getElementById('btn-daily').style.display = 'block';
        document.getElementById('btn-team').style.display = 'block';
        document.getElementById('btn-academy').style.display = 'block';
        document.getElementById('btn-download-top3').style.display = 'inline-block';
        const lobbiesBtn = document.getElementById('btn-lobbies');
        if (lobbiesBtn) lobbiesBtn.style.display = 'block';
        const cxlsBtn = document.getElementById('btn-cancellations');
        if (cxlsBtn) cxlsBtn.style.display = 'block';
        const logsBtn = document.getElementById('btn-logs');
        if (logsBtn) logsBtn.style.display = 'block';
        document.querySelectorAll('.admin-only-btn').forEach(btn => btn.style.display = 'inline-block');
        const cfgBtn = document.getElementById('btn-config-carrera');
        if (cfgBtn) cfgBtn.style.display = 'inline-block';
        const podioBtn = document.getElementById('btn-toggle-podium');
        if (podioBtn) podioBtn.style.display = 'inline-block';
        document.getElementById('btn-download').style.display = 'inline-block';
        document.getElementById('btn-export-excel').style.display = 'inline-block';
        const copyBtn = document.getElementById('btn-copy-table');
        if (copyBtn) copyBtn.style.display = 'inline-block';
        const savedView = localStorage.getItem('view');
        if (savedView && savedView !== 'login' && savedView !== 'rep-weekly') {
            navigate(savedView);
        } else {
            navigate('dashboard');
        }
    } else {
        document.getElementById('btn-dashboard').style.display = 'block';
        document.getElementById('btn-spiffs').style.display = 'none';
        document.getElementById('btn-rep-weekly').style.display = 'block';
        document.getElementById('btn-daily').style.display = 'none';
        document.getElementById('btn-team').style.display = 'none';
        document.getElementById('btn-academy').style.display = 'none';
        document.getElementById('btn-download-top3').style.display = 'none';
        const lobbiesBtn = document.getElementById('btn-lobbies');
        if (lobbiesBtn) lobbiesBtn.style.display = 'none';
        const logsBtn = document.getElementById('btn-logs');
        if (logsBtn) logsBtn.style.display = 'none';
        document.querySelectorAll('.admin-only-btn').forEach(btn => btn.style.display = 'none');
        document.getElementById('btn-download').style.display = 'none';
        document.getElementById('btn-export-excel').style.display = 'none';
        document.getElementById('rep-welcome-msg').innerText = `¡Hola ${currentUser.name}!`;
        const savedView = localStorage.getItem('view');
        if (savedView === 'spiffs') {
            navigate('rep-weekly');
        } else if (savedView && savedView !== 'login') {
            navigate(savedView);
        } else {
            navigate('rep-weekly');
        }
    }
}
async function login() {
    const name = document.getElementById('login-username').value.trim().toUpperCase();
    const pin = document.getElementById('login-pin').value.trim();
    const errorDiv = document.getElementById('login-error');
    if (name === 'ADMIN' && pin === '7777') {
        currentUser = { name: 'ADMIN', role: 'admin' };
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        errorDiv.style.display = 'none';
        handleAuthState();
        return;
    }
    if (!name || !pin) {
        errorDiv.innerText = 'Llena ambos campos';
        errorDiv.style.display = 'block';
        return;
    }
    // Check against Firestore
    try {
        let matchedDoc = null;
        const candidates = Array.from(new Set([name, name.replace(/\.+$/, '')])).filter(Boolean);
        for (const cand of candidates) {
            // 1. Try querying by the 'name' field directly
            const querySnap = await firestore.collection('users').where('name', '==', cand).get();
            if (!querySnap.empty) {
                matchedDoc = querySnap.docs[0];
                break;
            }
            // 2. Fallback to document ID exactly as typed
            let docSnap = await firestore.collection('users').doc(cand).get();
            if (docSnap.exists) {
                matchedDoc = docSnap;
                break;
            }
            // 3. Fallback to document ID with spaces replaced by underscores
            const cleanName = cand.replace(/ /g, '_');
            docSnap = await firestore.collection('users').doc(cleanName).get();
            if (docSnap.exists) {
                matchedDoc = docSnap;
                break;
            }
        }
        if (matchedDoc && matchedDoc.data().pin === pin) {
            const finalName = matchedDoc.data().name || name;
            const assignedRole = (typeof isAuthorizedAdminName === 'function' && isAuthorizedAdminName(finalName)) ? 'admin' : 'rep';
            currentUser = { name: finalName, role: assignedRole };
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            errorDiv.style.display = 'none';
            handleAuthState();
        } else {
            errorDiv.innerText = 'Credenciales incorrectas';
            errorDiv.style.display = 'block';
        }
    } catch (e) {
        console.error(e);
        errorDiv.innerText = 'Error: ' + String(e.message || e);
        errorDiv.style.display = 'block';
    }
}
window.logout = function() {
    localStorage.removeItem('currentUser');
    currentUser = null;
    showView('login');
    const headerEl = document.getElementById('main-header');
    if (headerEl) headerEl.style.display = 'none';
}
window.calcTotales = function(idPrefix, idSuffix, fieldChanged) {
    const singles = parseInt(document.getElementById(`${idPrefix}singles${idSuffix}`).value) || 0;
    const dobles = parseInt(document.getElementById(`${idPrefix}dobles${idSuffix}`).value) || 0;
    const triples = parseInt(document.getElementById(`${idPrefix}triples${idSuffix}`).value) || 0;
    const cuadruples = parseInt(document.getElementById(`${idPrefix}cuadruples${idSuffix}`).value) || 0;
    const quintuples = parseInt(document.getElementById(`${idPrefix}quintuples${idSuffix}`).value) || 0;
    const arpones = parseInt(document.getElementById(`${idPrefix}arpones${idSuffix}`).value) || 0;
    const adsInput = document.getElementById(`${idPrefix}ads${idSuffix}`);
    if (['dobles', 'triples', 'cuadruples', 'quintuples'].includes(fieldChanged)) {
        const implicitAds = (dobles * 1) + (triples * 2) + (cuadruples * 3) + (quintuples * 4);
        if (adsInput) {
            adsInput.value = implicitAds > 0 ? implicitAds : '';
        }
    }
    const ads = parseInt(adsInput ? adsInput.value : 0) || 0;
    const links = parseInt(document.getElementById(`${idPrefix}links${idSuffix}`).value) || 0;
    const baseSales = singles + dobles + triples + cuadruples + quintuples;
    const totalVentas = baseSales + ads + arpones + links;
    const visualVts = document.getElementById(`${idPrefix}visual-vts${idSuffix}`);
    if (visualVts) {
        visualVts.innerText = totalVentas > 0 ? totalVentas : '0';
    }
    if (typeof updateWeeklyTotals === 'function') {
        updateWeeklyTotals();
    }
}
window.logout = function() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    document.getElementById('btn-logout').style.display = 'none';
    navigate('login');
}
// === src\carrera_config.js ===
// --- Carrera Config ---
let carreraConfig = { p1: 0.5, p2: 1.0, p3: 1.5, p4: 2.0, p5: 2.5, pa: 1.0, min: 10 };
window.togglePodium = function() {
    const podio = document.getElementById('carrera-podio');
    const btn = document.getElementById('btn-toggle-podium');
    if (!podio) return;
    if (podio.style.display === 'none') {
        podio.style.display = 'grid';
        btn.innerText = '🙈 Ocultar Podio';
    } else {
        podio.style.display = 'none';
        btn.innerText = '🏆 Revelar Podio';
    }
}
async function openCarreraConfig() {
    try {
        const doc = await firestore.collection('settings').doc('carrera').get();
        if (doc.exists) {
            carreraConfig = { ...carreraConfig, ...doc.data() };
        }
    } catch(e) { console.error("Error loading config", e); }
    document.getElementById('cfg-p1').value = carreraConfig.p1;
    document.getElementById('cfg-p2').value = carreraConfig.p2;
    document.getElementById('cfg-p3').value = carreraConfig.p3;
    document.getElementById('cfg-p4').value = carreraConfig.p4;
    document.getElementById('cfg-p5').value = carreraConfig.p5;
    document.getElementById('cfg-pa').value = carreraConfig.pa;
    document.getElementById('cfg-min').value = carreraConfig.min;
    document.getElementById('carrera-config-modal').style.display = 'flex';
}
function closeCarreraConfig(e) {
    if (e && e.target !== e.currentTarget) return;
    document.getElementById('carrera-config-modal').style.display = 'none';
}
// === src\team_management.js ===
// --- Team Management ---
let teamLoaded = false;
async function loadTeam() {
    if (teamLoaded) return;
    teamLoaded = true;
    const activeDiv = document.getElementById('active-users-list');
    const inactiveDiv = document.getElementById('inactive-users-list');
    if (window.teamUnsubscribe) window.teamUnsubscribe();
    window.teamUnsubscribe = firestore.collection('users').onSnapshot(async usersSnap => {
    activeDiv.innerHTML = ''; inactiveDiv.innerHTML = '';
    let users = [];
    usersSnap.forEach(doc => {
        if (doc.data().role !== 'admin') {
            const data = doc.data();
            data.name = data.name || doc.id;
            users.push({ id: doc.id, ...data });
        }
    });
    users.sort((a, b) => a.name.localeCompare(b.name));
    let activeCount = 0;
    let inactiveCount = 0;
    users.forEach(u => {
        const card = document.createElement('div');
        card.className = 'user-card';
        card.innerHTML = `
            <strong>${u.name}</strong>
            <div style="display: flex; gap: 0.5rem; align-items: center;">
                ${u.active ? 
                    `<button class="btn-danger" onclick="toggleUser('${u.id}', 0)">Desactivar</button>` : 
                    `<button class="btn-success" onclick="toggleUser('${u.id}', 1)">Activar</button>`}
                <button class="btn-icon" title="Borrar permanentemente" onclick="deleteUser('${u.id}', '${u.name.replace(/'/g, "\\'")}')">🗑️</button>
            </div>
        `;
        if (u.active) {
            activeDiv.appendChild(card);
            activeCount++;
        } else {
            inactiveDiv.appendChild(card);
            inactiveCount++;
        }
    });
    document.getElementById('active-count').innerText = `(${activeCount})`;
    document.getElementById('inactive-count').innerText = `(${inactiveCount})`;
    // Load goals
    await loadGoals();
    });
}
async function loadGoals() {
    try {
        const doc = await firestore.collection('config').doc('metas').get();
        if (doc.exists) {
            globalGoals = doc.data();
            if (document.getElementById('goal-ventas')) {
                document.getElementById('goal-ventas').value = globalGoals.ventas;
            }
            if (document.getElementById('goal-cierre')) {
                document.getElementById('goal-cierre').value = globalGoals.cierre;
            }
        }
    } catch(e) { console.error("Error loading goals:", e); }
}
async function saveGoals() {
    const btn = document.getElementById('btn-save-goals');
    const v = parseInt(document.getElementById('goal-ventas').value) || 55;
    const c = parseInt(document.getElementById('goal-cierre').value) || 30;
    btn.innerText = 'Guardando...';
        btn.disabled = true;


    try {
        await Promise.race([
            firestore.collection('config').doc('metas').set({
                ventas: v,
                cierre: c
            }, { merge: true }),
            new Promise((_, reject) => setTimeout(() => reject(new Error("Tiempo de espera agotado. Revisa tu conexión a internet.")), 6000))
        ]);
        globalGoals = { ventas: v, cierre: c };
        btn.innerText = '¡Guardado!';
        btn.disabled = false;
        btn.classList.remove('btn-primary');
        btn.classList.add('btn-success');
        setTimeout(() => {
            btn.innerText = 'Guardar Metas';
            btn.classList.remove('btn-success');
            btn.classList.add('btn-primary');
        }, 2000);
    } catch(e) {
        console.error(e);
        alert(e.message || "Error al guardar metas.");
        btn.innerText = 'Guardar Metas';
        btn.disabled = false;
    }
}
async function addUser(e) {
    e.preventDefault();
    const input = document.getElementById('new-user-name');
    const name = input.value.trim().toUpperCase();
    if (name) {
        await firestore.collection('users').doc(name).set({ 
            name: name, 
            active: 1,
            role: 'rep',
            pin: '1234'
        });
        input.value = '';
        globalActiveUsers = null;
    }
}
async function toggleUser(id, status) {
    await firestore.collection('users').doc(id).update({ active: status });
    globalActiveUsers = null;
}
function deleteUser(id, name) {
    showConfirmModal(`¿Estás súper seguro de borrar PERMANENTEMENTE a "${name}"?\n\n¡Esto eliminará todo su historial de la base de datos de inmediato!`, async () => {
        await firestore.collection('users').doc(id).delete();
        // Delete daily stats
        const statsSnap = await firestore.collection('stats').where('name', '==', name).get();
        const batch = firestore.batch();
        (statsSnap && statsSnap.forEach ? statsSnap : {forEach:()=>{}}).forEach(doc => {
            batch.delete(doc.ref);
        });
        await batch.commit();
        // Delete monthly stats
        const monthSnap = await firestore.collection('monthly_stats').where('name', '==', name).get();
        const batch2 = firestore.batch();
        monthSnap.forEach(doc => {
            batch2.delete(doc.ref);
        });
        await batch2.commit();
        globalActiveUsers = null;
        loadDashboard();
    });
}
// === src\daily_entry.js ===
// --- Daily Entry ---
let lastDailyLoadedStr = null;
async function loadDailyEntries() {
    const dateStr = document.getElementById('entry-date').value;
    if (lastDailyLoadedStr === dateStr) return;
    lastDailyLoadedStr = dateStr;
    localStorage.setItem('entryDate', dateStr);
    const dateObj = new Date(dateStr + 'T12:00:00');
    const dayLabel = document.getElementById('entry-day-label');
    if (dayLabel) {
        if (!dateStr) {
            dayLabel.innerText = '';
        } else {
            const parts = dateStr.split('-');
            const d = new Date(parts[0], parts[1] - 1, parts[2]);
            const dias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
            dayLabel.innerText = dias[d.getDay()];
        }
    }
    const tbody = document.getElementById('daily-entry-body');
    if (tbody) {
        tbody.innerHTML = '';
        tbody.style.opacity = '0.5';
    }
    let users = [];
    if (globalActiveUsers && globalActiveUsers.length > 0) {
        users = globalActiveUsers;
    } else {
        
        let usersSnap;
        try {
            usersSnap = await firestore.collection('users').where('active', '==', 1).get({ source: 'server' });
        } catch (e) {
            try {
                usersSnap = await firestore.collection('users').where('active', '==', 1).get();
            } catch (e2) {
                alert('FIREBASE USERS ERROR: ' + e2.message);
            }
        }

        usersSnap.forEach(doc => {
            if (doc.data().role !== 'admin') users.push(doc.data());
        });
        users.sort((a, b) => a.name.localeCompare(b.name));
        if (users.length > 0) globalActiveUsers = users; else globalActiveUsers = null;
    }
    // Fetch all stats in a single query for massive performance boost
    const statsSnap = await firestore.collection('stats').where('date', '==', dateStr).get();
    const statsMap = {};
    (statsSnap && statsSnap.forEach ? statsSnap : {forEach:()=>{}}).forEach(doc => {
        statsMap[doc.id] = doc.data();
    });
    for (let i = 0; i < users.length; i++) {
        const u = users[i];
        const cleanName = u.name.replace(/ /g, '_');
        const docId = `${cleanName}_${dateStr}`;
        const stat = statsMap[docId] || null;
        const isLocked = !!stat;
        const disabledAttr = isLocked ? 'disabled' : '';
        const btnHtml = isLocked 
            ? `<button id="btn-save-admin-${cleanName}" class="btn-success" style="padding: 0.3rem 0.6rem; display: none;" onclick="saveDaily('${cleanName}', '${u.name.replace(/'/g, "\\'")}')">Guardar</button>
               <span id="saved-msg-admin-${cleanName}" style="color: var(--success); font-weight: bold; font-size: 0.85rem;">Guardado ✔️</span>
               <button id="btn-edit-admin-${cleanName}" class="btn-secondary" style="padding: 0.2rem 0.5rem; font-size: 0.7rem; margin-left: 0.5rem;" onclick="editDaily('${cleanName}')">Editar</button>`
            : `<button id="btn-save-admin-${cleanName}" class="btn-primary" onclick="saveDaily('${cleanName}', '${u.name.replace(/'/g, "\\'")}')" style="padding: 0.3rem 0.6rem;">Guardar</button>
               <span id="saved-msg-admin-${cleanName}" style="display: none; color: var(--success); font-weight: bold; font-size: 0.85rem;">Guardado ✔️</span>
               <button id="btn-edit-admin-${cleanName}" class="btn-secondary" style="display: none; padding: 0.2rem 0.5rem; font-size: 0.7rem; margin-left: 0.5rem;" onclick="editDaily('${cleanName}')">Editar</button>`;
        const editBadge = (stat && stat.repEdited) ? `<span style="font-size: 0.75rem; color: #fbbf24; margin-left: 5px;" title="Modificado por el vendedor">📝 (Editado)</span>` : '';
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${u.name}</strong>${editBadge}</td>
            <td style="text-align: center;"><input type="number" min="0" id="shots-${cleanName}" value="${stat ? (stat.shots !== undefined ? stat.shots : 0) : ''}" class="input-field" style="width: 50px; text-align: center; padding: 0.2rem;" oninput="calcTotales('', '-${cleanName}', 'shots')" ${disabledAttr}></td>
            <td style="text-align: center; font-weight: bold; color: var(--primary); vertical-align: middle;" id="visual-vts-${cleanName}">${stat ? (stat.ventas || 0) : 0}</td>
            <td style="text-align: center;"><input type="number" min="0" id="singles-${cleanName}" value="${stat ? (stat.singles !== undefined ? stat.singles : (stat.ventas || 0)) : ''}" class="input-field" style="width: 40px; text-align: center; padding: 0.2rem;" oninput="calcTotales('', '-${cleanName}', 'singles')" ${disabledAttr}></td>
            <td style="text-align: center;"><input type="number" min="0" id="dobles-${cleanName}" value="${stat ? (stat.dobles || '') : ''}" class="input-field" style="width: 40px; text-align: center; padding: 0.2rem;" oninput="calcTotales('', '-${cleanName}', 'dobles')" ${disabledAttr}></td>
            <td style="text-align: center;"><input type="number" min="0" id="triples-${cleanName}" value="${stat ? (stat.triples || '') : ''}" class="input-field" style="width: 40px; text-align: center; padding: 0.2rem;" oninput="calcTotales('', '-${cleanName}', 'triples')" ${disabledAttr}></td>
            <td style="text-align: center;"><input type="number" min="0" id="cuadruples-${cleanName}" value="${stat ? (stat.cuadruples || '') : ''}" class="input-field" style="width: 40px; text-align: center; padding: 0.2rem;" oninput="calcTotales('', '-${cleanName}', 'cuadruples')" ${disabledAttr}></td>
            <td style="text-align: center;"><input type="number" min="0" id="quintuples-${cleanName}" value="${stat ? (stat.quintuples || '') : ''}" class="input-field" style="width: 40px; text-align: center; padding: 0.2rem;" oninput="calcTotales('', '-${cleanName}', 'quintuples')" ${disabledAttr}></td>
            <td style="text-align: center;"><input type="number" min="0" id="arpones-${cleanName}" value="${stat ? (stat.arpones || '') : ''}" class="input-field" style="width: 40px; text-align: center; padding: 0.2rem;" oninput="calcTotales('', '-${cleanName}', 'arpones')" ${disabledAttr}></td>
            <td style="text-align: center;"><input type="number" min="0" id="ads-${cleanName}" value="${stat ? (stat.ads !== undefined ? stat.ads : 0) : ''}" class="input-field" style="width: 50px; text-align: center; padding: 0.2rem;" oninput="calcTotales('', '-${cleanName}', 'ads')" ${disabledAttr}></td>
            <td style="text-align: center;"><input type="number" min="0" id="links-${cleanName}" value="${stat ? (stat.links !== undefined ? stat.links : 0) : ''}" class="input-field" style="width: 50px; text-align: center; padding: 0.2rem;" oninput="calcTotales('', '-${cleanName}', 'links')" ${disabledAttr}></td>
            
            <td style="text-align: center;"><input type="number" min="0" id="cxl-${cleanName}" value="${stat ? (stat.cxl !== undefined ? stat.cxl : 0) : ''}" class="input-field" style="width: 50px; text-align: center; padding: 0.2rem;" ${disabledAttr}></td>
            <td style="text-align: center;">
                <select id="lobby-${cleanName}" class="input-field" style="width: 80px; font-size: 0.75rem; padding: 0.2rem; text-align: center;" ${disabledAttr}>
                    <option value=""></option>
                    <option value="Nizuc" ${stat && stat.lobby === 'Nizuc' ? 'selected' : ''}>Nizuc</option>
                    <option value="Sunrise" ${stat && stat.lobby === 'Sunrise' ? 'selected' : ''}>Sunrise</option>
                    <option value="The Grand" ${stat && stat.lobby === 'The Grand' ? 'selected' : ''}>The Grand</option>
                </select>
            </td>
            <td style="text-align: center; vertical-align: middle;">
                <div style="display: flex; justify-content: center; align-items: center; min-height: 40px; gap: 0.5rem;">
                    ${btnHtml}
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    }
    if (tbody) {
        tbody.style.opacity = '1';
    }
}
function editDaily(cleanName) {
    document.getElementById(`shots-${cleanName}`).disabled = false;
    document.getElementById(`singles-${cleanName}`).disabled = false;
    document.getElementById(`dobles-${cleanName}`).disabled = false;
    document.getElementById(`triples-${cleanName}`).disabled = false;
    document.getElementById(`cuadruples-${cleanName}`).disabled = false;
    document.getElementById(`quintuples-${cleanName}`).disabled = false;
    document.getElementById(`arpones-${cleanName}`).disabled = false;
    
    document.getElementById(`ads-${cleanName}`).disabled = false;
    document.getElementById(`links-${cleanName}`).disabled = false;
    document.getElementById(`cxl-${cleanName}`).disabled = false;
    document.getElementById(`lobby-${cleanName}`).disabled = false;
    document.getElementById(`btn-save-admin-${cleanName}`).style.display = 'block';
    document.getElementById(`btn-save-admin-${cleanName}`).className = 'btn-primary';
    document.getElementById(`btn-save-admin-${cleanName}`).innerText = 'Guardar';
    document.getElementById(`saved-msg-admin-${cleanName}`).style.display = 'none';
    document.getElementById(`btn-edit-admin-${cleanName}`).style.display = 'none';
}
async function saveDaily(cleanName, realName) {
    const dateStr = document.getElementById('entry-date').value;
    const shots = Math.max(0, parseInt(document.getElementById(`shots-${cleanName}`).value) || 0);
    const singles = Math.max(0, parseInt(document.getElementById(`singles-${cleanName}`).value) || 0);
    const dobles = Math.max(0, parseInt(document.getElementById(`dobles-${cleanName}`).value) || 0);
    const triples = Math.max(0, parseInt(document.getElementById(`triples-${cleanName}`).value) || 0);
    const cuadruples = Math.max(0, parseInt(document.getElementById(`cuadruples-${cleanName}`).value) || 0);
    const quintuples = Math.max(0, parseInt(document.getElementById(`quintuples-${cleanName}`).value) || 0);
    const arpones = Math.max(0, parseInt(document.getElementById(`arpones-${cleanName}`).value) || 0);
    
    const ads = Math.max(0, parseInt(document.getElementById(`ads-${cleanName}`).value) || 0);
    const links = Math.max(0, parseInt(document.getElementById(`links-${cleanName}`).value) || 0);
    const cxl = Math.max(0, parseInt(document.getElementById(`cxl-${cleanName}`).value) || 0);
    const lobby = document.getElementById(`lobby-${cleanName}`).value;
    const ventas = singles + dobles + triples + cuadruples + quintuples + ads + arpones;
    const spiffPoints = (singles * 0.5) + (dobles * 1.0) + (triples * 1.5) + (cuadruples * 2.0) + (quintuples * 2.5) + (arpones * 1.0);
    const docId = `${cleanName}_${dateStr}`;
    const btn = document.getElementById(`btn-save-admin-${cleanName}`);
    btn.innerText = 'Guardando...';
        btn.disabled = true;


    try {
        const existing = await firestore.collection('stats').doc(docId).get();
        let updateData = {
            name: realName,
            date: dateStr,
            shots, ventas, singles, dobles, triples, cuadruples, quintuples, arpones, spiffPoints, ads, links, cxl, lobby
        };
        if (existing.exists && document.getElementById(`btn-edit-admin-${cleanName}`).style.display === 'none') {
            // This is an edit action
            const oldData = existing.data();
            await firestore.collection('audit_logs').add({
                timestamp: firebase.firestore.FieldValue.serverTimestamp(),
                repName: realName,
                modifiedBy: 'ADMIN',
                dateStr: dateStr,
                oldValues: oldData,
                newValues: updateData
            }).catch(e => console.error("Error saving audit log:", e));
        }
        const oldCxl = existing.exists ? (existing.data().cxl || 0) : 0;
        if (cxl > oldCxl) {
            const diff = cxl - oldCxl;
            for (let i = 0; i < diff; i++) {
                await firestore.collection('cancellations').add({
                    repName: realName,
                    date: dateStr,
                    reason: 'Agregada automáticamente desde reporte',
                    status: 'Pendiente',
                    comments: [],
                    createdAt: new Date()
                }).catch(e => console.error("Error creating auto-cancellation:", e));
            }
        }
        await Promise.race([
            firestore.collection('stats').doc(docId).set(updateData, { merge: true }),
            new Promise((_, reject) => setTimeout(() => reject(new Error("Tiempo de espera agotado. El iPad podría haber perdido conexión a internet. Intenta de nuevo.")), 6000))
        ]);
        await recalculateUserMonth(cleanName, realName, dateStr).catch(e => console.error("Error updating monthly stats:", e));
        // Lock the row
        document.getElementById(`shots-${cleanName}`).disabled = true;
        document.getElementById(`singles-${cleanName}`).disabled = true;
        document.getElementById(`dobles-${cleanName}`).disabled = true;
        document.getElementById(`triples-${cleanName}`).disabled = true;
        document.getElementById(`cuadruples-${cleanName}`).disabled = true;
        document.getElementById(`quintuples-${cleanName}`).disabled = true;
        document.getElementById(`arpones-${cleanName}`).disabled = true;
        
        document.getElementById(`ads-${cleanName}`).disabled = true;
        document.getElementById(`links-${cleanName}`).disabled = true;
        document.getElementById(`cxl-${cleanName}`).disabled = true;
        document.getElementById(`lobby-${cleanName}`).disabled = true;
        btn.style.display = 'none';
        btn.disabled = false;
        document.getElementById(`saved-msg-admin-${cleanName}`).style.display = 'inline-block';
        document.getElementById(`btn-edit-admin-${cleanName}`).style.display = 'inline-block';
    } catch (err) {
        alert(err.message || "Error al guardar. Revisa tu conexión a internet.");
        btn.innerText = 'Guardar';
        btn.disabled = false;
    }
}
// === src\dashboard.js ===
// --- Dashboard ---
function setAcademyRange(type) {
    if (type) localStorage.setItem('academyRangeType', type);
    const today = new Date();
    let start = new Date(today);
    let end = new Date(today);
    if (type === 'today') {
        // start and end are today
    } else if (type === 'yesterday') {
        start.setDate(today.getDate() - 1);
        end = new Date(start);
    } else if (type === 'week') {
        const day = start.getDay();
        const diff = start.getDate() - day + (day === 0 ? -6 : 1);
        start.setDate(diff);
    } else if (type === 'lastWeek') {
        const day = start.getDay();
        const diff = start.getDate() - day + (day === 0 ? -6 : 1);
        start.setDate(diff - 7);
        end = new Date(start);
        end.setDate(start.getDate() + 6);
    } else if (type === 'month') {
        start = new Date(today.getFullYear(), today.getMonth(), 1);
    } else if (type === 'lastMonth') {
        start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        end = new Date(today.getFullYear(), today.getMonth(), 0);
    } else if (type === 'last2Months') {
        start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    } else if (type === 'last4Months') {
        start = new Date(today.getFullYear(), today.getMonth() - 3, 1);
    } else if (type === 'last6Months') {
        start = new Date(today.getFullYear(), today.getMonth() - 5, 1);
    } else if (type === 'year') {
        start = new Date(today.getFullYear(), 0, 1);
    }
    const fmt = (d) => {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    };
    document.getElementById('academy-start').value = fmt(start);
    document.getElementById('academy-end').value = fmt(end);
    // Update period label
    const labelMap = {
        week: 'Esta Semana', lastWeek: 'Semana Pasada',
        month: 'Este Mes', lastMonth: 'Mes Pasado',
        last2Months: 'Últimos 2 Meses', last4Months: 'Últimos 4 Meses',
        last6Months: 'Últimos 6 Meses', year: 'Este Año'
    };
    const labelEl = document.getElementById('academy-period-label');
    if (labelEl && type) labelEl.textContent = labelMap[type] || '';
    document.querySelectorAll('#academy-segmented .dash-range-btn').forEach(btn => btn.classList.remove('active'));
    if (type) {
        const activeBtn = document.getElementById(`academy-btn-${type}`);
        if (activeBtn) {
            activeBtn.classList.add('active');
            moveAcademyPill(activeBtn);
        }
    }
    loadAcademy();
}
function moveAcademyPill(btn) {
    const pill = document.getElementById('academy-seg-pill');
    if (!pill || !btn) return;
    pill.style.left = btn.offsetLeft + 'px';
    pill.style.width = btn.offsetWidth + 'px';
    pill.style.opacity = '1';
}
function setDashRange(type) {
    if (currentUser && currentUser.role === 'rep' && ['last2Months', 'last4Months', 'last6Months'].includes(type)) {
        type = 'month';
    }
    if (type) localStorage.setItem('dashRangeType', type);
    const today = new Date();
    let start = new Date(today);
    let end = new Date(today); // Default to today
    if (type === 'today') {
        // start and end are today
    } else if (type === 'yesterday') {
        start.setDate(today.getDate() - 1);
        end = new Date(start);
    } else if (type === 'week') {
        const day = start.getDay();
        const diff = start.getDate() - day + (day === 0 ? -6 : 1); // Adjust to Monday
        start.setDate(diff);
    } else if (type === 'lastWeek') {
        const day = start.getDay();
        const diff = start.getDate() - day + (day === 0 ? -6 : 1);
        start.setDate(diff - 7); // Last Monday
        end = new Date(start);
        end.setDate(start.getDate() + 6); // Last Sunday
    } else if (type === 'month') {
        start = new Date(today.getFullYear(), today.getMonth(), 1);
    } else if (type === 'lastMonth') {
        start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        end = new Date(today.getFullYear(), today.getMonth(), 0); // Last day of previous month
    } else if (type === 'last2Months') {
        start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    } else if (type === 'last4Months') {
        start = new Date(today.getFullYear(), today.getMonth() - 3, 1);
    } else if (type === 'last6Months') {
        start = new Date(today.getFullYear(), today.getMonth() - 5, 1);
    } else if (type === 'year') {
        start = new Date(today.getFullYear(), 0, 1);
    }
    const fmt = (d) => {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    };
    document.getElementById('dash-start').value = fmt(start);
    document.getElementById('dash-end').value = fmt(end);
    // Update active button styling + slide the pill
    document.querySelectorAll('#dash-segmented .dash-range-btn').forEach(btn => btn.classList.remove('active'));
    if (type) {
        const activeBtn = document.getElementById(`dash-btn-${type}`);
        if (activeBtn) {
            activeBtn.classList.add('active');
            movePill(activeBtn);
        }
    }
    loadDashboard();
}
function movePill(btn) {
    const pill = document.getElementById('seg-pill');
    if (!pill || !btn) return;
    pill.style.left = btn.offsetLeft + 'px';
    pill.style.width = btn.offsetWidth + 'px';
}
let dashData = [];
let sortCol = 'ventas';
let sortAsc = false;
let isMatrixMode = false;
let matrixDates = [];
let hideOffline = false;
let globalActiveUsers = null;
function toggleOffline() {
    hideOffline = !hideOffline;
    const btn = document.getElementById('btn-toggle-off');
    if (btn) {
        btn.innerText = hideOffline ? 'Mostrar OFFs' : 'Ocultar OFFs';
        btn.className = hideOffline ? 'btn-primary' : 'btn-secondary';
    }
    
    
    const tbodyDebug = document.getElementById('dash-table-body');
    if (tbodyDebug && dashData.length === 0) {
        tbodyDebug.innerHTML = '<tr><td colspan="15" style="padding: 20px; background: orange; color: black; font-weight: bold; font-size: 1.2rem;">END REACHED BUT DASH DATA IS EMPTY! Users=' + users.length + ' Stats=' + (statsSnap.docs ? statsSnap.docs.length : (statsSnap.size || 0)) + '</td></tr>';
    }

    renderDashTable();

}
// === src\streaks_logic.js ===
// --- Streaks Logic ---
let globalStreaks = {};
let globalIceStreaks = {};
let globalMonthlyBlanks = {};
let globalLastWeekMvp = null;
let globalLastMonthMvp = null;

// --- Download Image ---
function downloadImage() {
    const btn = document.getElementById('btn-download');
    const origHTML = btn ? btn.innerHTML : '';
    if (btn) {
        btn.innerHTML = 'Generando Imagen...';
        btn.disabled = true;
    }

    const target = document.getElementById('table-card');
    if (!target) {
        if (btn) {
            btn.innerHTML = origHTML;
            btn.disabled = false;
        }
        return;
    }

    // Determine current theme
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const bgColor = isDark ? '#1e1e1e' : '#ffffff';
    const textColor = isDark ? '#f5f6fa' : '#2c3e50';

    // Find live table to measure natural unconstrained full width
    const liveTable = target.querySelector('.data-table');
    const naturalWidth = liveTable ? Math.max(liveTable.scrollWidth, liveTable.offsetWidth, 900) : 1000;
    const cardWidth = Math.max(naturalWidth + 40, 1100);

    // Create an offscreen wrapper fixed at (0, 0) behind the page
    // This isolates the export from screen width & mobile scroll offsets
    const exportWrapper = document.createElement('div');
    exportWrapper.id = 'table-card-export-wrapper';
    exportWrapper.style.position = 'fixed';
    exportWrapper.style.left = '0';
    exportWrapper.style.top = '0';
    exportWrapper.style.width = cardWidth + 'px';
    exportWrapper.style.minWidth = cardWidth + 'px';
    exportWrapper.style.maxWidth = cardWidth + 'px';
    exportWrapper.style.zIndex = '-9999';
    exportWrapper.style.pointerEvents = 'none';
    exportWrapper.style.opacity = '1';
    exportWrapper.style.visibility = 'visible';
    exportWrapper.style.padding = '0';
    exportWrapper.style.margin = '0';
    exportWrapper.style.boxSizing = 'border-box';

    // Deep clone the table card
    const cardClone = target.cloneNode(true);
    cardClone.id = 'table-card-clone-export';
    cardClone.style.width = cardWidth + 'px';
    cardClone.style.minWidth = cardWidth + 'px';
    cardClone.style.maxWidth = cardWidth + 'px';
    cardClone.style.boxSizing = 'border-box';
    cardClone.style.padding = '1.25rem';
    cardClone.style.margin = '0';
    cardClone.style.overflow = 'visible';
    cardClone.style.backgroundColor = bgColor;
    cardClone.style.color = textColor;
    cardClone.style.borderRadius = '12px';
    cardClone.style.boxShadow = 'none';

    // Remove buttons & interactive controls from clone
    cardClone.querySelectorAll('[data-html2canvas-ignore="true"], #btn-download, #btn-copy-matrix, #btn-toggle-off, #btn-export-excel, #btn-copy-table').forEach(el => el.remove());

    // Ensure header row (title + subtitle) has beautiful spacing & brand tag
    const headerRow = cardClone.querySelector('div');
    if (headerRow) {
        headerRow.style.display = 'flex';
        headerRow.style.justifyContent = 'space-between';
        headerRow.style.alignItems = 'center';
        headerRow.style.marginBottom = '1rem';
        
        const brandTag = document.createElement('span');
        brandTag.innerText = 'MVG STATS';
        brandTag.style.fontWeight = '800';
        brandTag.style.fontSize = '0.9rem';
        brandTag.style.letterSpacing = '1px';
        brandTag.style.color = 'var(--primary)';
        brandTag.style.paddingRight = '0.5rem';
        headerRow.appendChild(brandTag);
    }

    // Ensure table container inside clone has no horizontal scroll or overflow clipping
    const clonedContainer = cardClone.querySelector('.table-container');
    if (clonedContainer) {
        clonedContainer.style.overflow = 'visible';
        clonedContainer.style.overflowX = 'visible';
        clonedContainer.style.width = '100%';
        clonedContainer.style.maxWidth = 'none';
        clonedContainer.style.padding = '0';
        clonedContainer.scrollLeft = 0;
    }

    // Ensure cloned table spans full width without column wrapping
    const clonedTable = cardClone.querySelector('.data-table');
    if (clonedTable) {
        clonedTable.style.width = '100%';
        clonedTable.style.maxWidth = 'none';
        clonedTable.style.whiteSpace = 'nowrap';
        clonedTable.style.borderCollapse = 'collapse';

        // Reset sticky headers to static so html2canvas renders them in place without scroll offset
        clonedTable.querySelectorAll('th').forEach(th => {
            th.style.position = 'static';
            th.style.top = 'auto';
            th.style.zIndex = 'auto';
        });
    }

    exportWrapper.appendChild(cardClone);
    document.body.appendChild(exportWrapper);

    setTimeout(() => {
        html2canvas(cardClone, {
            backgroundColor: bgColor,
            scale: 2,
            scrollX: 0,
            scrollY: 0,
            width: cardWidth,
            windowWidth: cardWidth + 100,
            logging: false,
            useCORS: true
        }).then(async (canvas) => {
            const dateStr = (document.getElementById('dash-start') && document.getElementById('dash-start').value) || 'stats';
            const filename = `Reporte_${dateStr}.png`;
            const dataUrl = canvas.toDataURL('image/png');

            try {
                const res = await fetch(dataUrl);
                const blob = await res.blob();
                const link = document.createElement('a');
                link.download = filename;
                const blobUrl = URL.createObjectURL(blob);
                link.href = blobUrl;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
            } catch (e) {
                console.error(e);
                const link = document.createElement('a');
                link.download = filename;
                link.href = dataUrl;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }

            if (document.body.contains(exportWrapper)) {
                document.body.removeChild(exportWrapper);
            }
            if (btn) {
                btn.innerHTML = origHTML;
                btn.disabled = false;
            }
        }).catch(err => {
            console.error('html2canvas error:', err);
            if (document.body.contains(exportWrapper)) {
                document.body.removeChild(exportWrapper);
            }
            if (btn) {
                btn.innerHTML = origHTML;
                btn.disabled = false;
            }
            alert('Error al generar la imagen.');
        });
    }, 150);
}

// === src\top_3_podium.js ===
// --- Top 3 Podium ---
function renderTop3() {
    const specialNames = ['EN REPORTE', 'TOTALES'];
    const candidates = dashData.filter(d => !specialNames.includes(d.name) && (d.totals.ventas > 0 || d.totals.shots > 0 || (d.totals.links || 0) > 0));
    // Calculate podium score: ventas
    candidates.forEach(c => {
        c.podiumScore = c.totals.ventas;
    });
    // Sort by podiumScore DESC, then % Cierre DESC
    candidates.sort((a, b) => {
        if (b.podiumScore !== a.podiumScore) {
            return b.podiumScore - a.podiumScore;
        }
        return b.cierre - a.cierre;
    });
    const top3 = candidates.slice(0, 3);
    const container = document.getElementById('top3-container');
    const podium = document.getElementById('top3-podium');
    const startStr = document.getElementById('dash-start').value;
    const endStr = document.getElementById('dash-end').value;
    // Hide podium if there's no data OR if it's a single day ("Hoy")
    if (top3.length === 0 || startStr === endStr) {
        container.style.display = 'none';
        return;
    }
    container.style.display = 'block';
    // Podium arrangement: [2nd, 1st, 3rd] for visual effect
    const places = [];
    if (top3[1]) places.push({ 
        ...top3[1], 
        rank: 2, 
        icon: '', 
        finalHeight: 130, 
        gradient: 'linear-gradient(180deg, #66a6ff 0%, #3a7bd5 100%)',
        glow: 'rgba(102, 166, 255, 0.4)',
        textColor: '#89f7fe',
        delay: 0,
        medalBg: 'linear-gradient(135deg, #e6e9f0 0%, #aeb4c3 100%)',
        medalColor: '#111'
    });
    if (top3[0]) places.push({ 
        ...top3[0], 
        rank: 1, 
        icon: '👑', 
        finalHeight: 180, 
        gradient: 'linear-gradient(180deg, #00d2ff 0%, #3a7bd5 100%)',
        glow: 'rgba(0, 210, 255, 0.5)',
        textColor: '#00d2ff',
        delay: 200,
        medalBg: 'linear-gradient(135deg, #ffe066 0%, #f9a826 100%)',
        medalColor: '#111'
    });
    if (top3[2]) places.push({ 
        ...top3[2], 
        rank: 3, 
        icon: '', 
        finalHeight: 100, 
        gradient: 'linear-gradient(180deg, #b224ef 0%, #7579ff 100%)',
        glow: 'rgba(178, 36, 239, 0.5)',
        textColor: '#d946ef',
        delay: 100,
        medalBg: 'linear-gradient(135deg, #e69d73 0%, #b85c34 100%)',
        medalColor: '#111'
    });
    // Build HTML with data attributes for animation targets
    let html = '';
    places.forEach((p) => {
        html += `
            <div class="podium-card" data-rank="${p.rank}" data-ventas="${p.podiumScore}" data-cierre="${(p.cierre * 100).toFixed(1)}" data-delay="${p.delay}"
                 style="display: flex; flex-direction: column; align-items: center; width: 140px; opacity: 0; transform: translateY(30px); transition: opacity 0.4s ease, transform 0.4s ease;">
                <div style="font-size: 1.5rem; margin-bottom: 0.2rem; filter: drop-shadow(0 0 8px ${p.textColor}); height: 24px;">${p.icon}</div>
                <strong style="font-size: 1.15rem; color: #ffffff; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 0.2rem; text-shadow: 0 2px 4px rgba(0,0,0,0.8), 0 0 12px rgba(255,255,255,0.6); text-align: center; font-weight: 900;">${p.name}</strong>
                <div class="podium-cierre" style="font-size: 0.75rem; color: ${p.textColor}; font-weight: bold; margin-bottom: 0.8rem; text-shadow: 0 0 8px ${p.glow}; letter-spacing: 0.5px;">Cierre: 0%</div>
                <div style="width: 100%; border-radius: 16px; display: flex; flex-direction: column; box-shadow: 0 0 25px ${p.glow}, inset 0 2px 10px rgba(255,255,255,0.3); overflow: hidden; background: ${p.gradient};">
                    <div class="podium-bar" style="height: 0px; display: flex; justify-content: center; align-items: flex-start; padding-top: 15px; position: relative; transition: height 0.7s cubic-bezier(0.34, 1.56, 0.64, 1);">
                        <div style="position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: linear-gradient(135deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 50%); pointer-events: none;"></div>
                        <div style="width: 32px; height: 32px; border-radius: 50%; background: ${p.medalBg}; display: flex; justify-content: center; align-items: center; font-weight: 900; font-size: 1.1rem; color: ${p.medalColor}; box-shadow: 0 4px 8px rgba(0,0,0,0.5); z-index: 1; border: 1px solid rgba(255,255,255,0.5);">
                            ${p.rank}
                        </div>
                    </div>
                    <div style="background: rgba(10, 10, 15, 0.75); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); padding: 14px 0; display: flex; justify-content: center; align-items: baseline; border-top: 1px solid rgba(255,255,255,0.15);">
                        <span class="podium-ventas" style="font-size: 1.6rem; font-weight: 900; color: #fff; text-shadow: 0 2px 4px rgba(0,0,0,0.5);">0</span>
                        <span style="font-size: 0.85rem; color: #aaa; margin-left: 4px; font-weight: bold;">Vts</span>
                    </div>
                </div>
            </div>
        `;
    });
    podium.innerHTML = html;
    // Animate each card with staggered delay
    const cards = podium.querySelectorAll('.podium-card');
    cards.forEach(card => {
        const delay = parseInt(card.dataset.delay);
        const finalVentas = parseFloat(card.dataset.ventas);
        const finalCierre = parseFloat(card.dataset.cierre);
        const rank = parseInt(card.dataset.rank);
        const finalHeight = rank === 1 ? 180 : rank === 2 ? 130 : 100;
        setTimeout(() => {
            // Fade-in + slide up
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
            // Grow the bar after card appears
            const bar = card.querySelector('.podium-bar');
            setTimeout(() => { bar.style.height = finalHeight + 'px'; }, 80);
            // Count up ventas and cierre
            const ventasEl = card.querySelector('.podium-ventas');
            const cierreEl = card.querySelector('.podium-cierre');
            const duration = 900;
            let startTs = null;
            const countStep = (ts) => {
                if (!startTs) startTs = ts;
                const progress = Math.min((ts - startTs) / duration, 1);
                const ease = 1 - Math.pow(1 - progress, 3);
                const val = ease * finalVentas;
                ventasEl.textContent = Number.isInteger(finalVentas) ? Math.floor(val) : val.toFixed(1);
                cierreEl.textContent = `Cierre: ${(ease * finalCierre).toFixed(1)}%`;
                if (progress < 1) requestAnimationFrame(countStep);
                else {
                    ventasEl.textContent = finalVentas;
                    cierreEl.textContent = `Cierre: ${finalCierre}%`;
                }
            };
            requestAnimationFrame(countStep);
        }, delay);
    });
}
function downloadTop3() {
    const btn = document.getElementById('btn-download-top3');
    const origHTML = btn.innerHTML;
    btn.innerHTML = 'Generando...';
        btn.disabled = true;


    // Create an off-screen container for WhatsApp vertical format
    const exportDiv = document.createElement('div');
    exportDiv.style.position = 'absolute';
    exportDiv.style.left = '-9999px';
    exportDiv.style.top = '0';
    exportDiv.style.width = '540px';
    exportDiv.style.height = '960px'; // 9:16 aspect ratio
    exportDiv.style.backgroundColor = '#0a0a0f';
    exportDiv.style.backgroundImage = 'radial-gradient(circle at 50% 30%, #1a1a2e 0%, #0a0a0f 70%)';
    exportDiv.style.display = 'flex';
    exportDiv.style.flexDirection = 'column';
    exportDiv.style.alignItems = 'center';
    exportDiv.style.justifyContent = 'center';
    exportDiv.style.fontFamily = 'Inter, sans-serif';
    exportDiv.style.overflow = 'hidden';
    // Premium Background Elements (Stars/Confetti effect)
    const bgEffect = document.createElement('div');
    bgEffect.style.position = 'absolute';
    bgEffect.style.inset = '0';
    bgEffect.style.background = 'radial-gradient(circle at 50% 10%, rgba(0,210,255,0.15) 0%, transparent 50%), radial-gradient(circle at 50% 80%, rgba(196,113,237,0.1) 0%, transparent 50%)';
    bgEffect.style.pointerEvents = 'none';
    // Add some "confetti" dots via box-shadow
    const dots = document.createElement('div');
    dots.style.width = '4px';
    dots.style.height = '4px';
    dots.style.background = 'transparent';
    dots.style.borderRadius = '50%';
    dots.style.position = 'absolute';
    dots.style.top = '0';
    dots.style.left = '0';
    dots.style.boxShadow = '100px 200px #ffd700, 400px 150px #ff007a, 250px 400px #00d2ff, 450px 600px #00ff88, 150px 700px #ffd700, 350px 850px #c471ed, 50px 500px #ff007a, 480px 300px #00d2ff, 200px 100px #c471ed';
    dots.style.opacity = '0.6';
    bgEffect.appendChild(dots);
    exportDiv.appendChild(bgEffect);
    // Logo
    const logo = document.createElement('div');
    logo.innerHTML = 'MVG <span style="color: #00d2ff;">STATS</span>';
    logo.style.color = '#fff';
    logo.style.fontSize = '2.5rem';
    logo.style.fontWeight = '900';
    logo.style.marginBottom = '2.5rem';
    logo.style.letterSpacing = '2px';
    const title = document.createElement('h1');
    title.innerText = 'TOP 3 VENDEDORES';
    title.style.fontSize = '2.2rem';
    title.style.marginBottom = '0.5rem';
    title.style.color = '#ffdf00'; // Bright gold
    title.style.textShadow = '0 4px 15px rgba(0,0,0,0.9), 0 2px 4px rgba(0,0,0,0.8)';
    title.style.fontWeight = '900';
    title.style.letterSpacing = '1px';
    // Date
    const dateSub = document.createElement('h2');
    const dStart = document.getElementById('dash-start').value.split('-').reverse().join('/');
    const dEnd = document.getElementById('dash-end').value.split('-').reverse().join('/');
    dateSub.innerText = `${dStart} al ${dEnd}`;
    dateSub.style.color = '#888';
    dateSub.style.fontSize = '1.1rem';
    dateSub.style.marginBottom = '5rem';
    // Podium Clone
    const podiumClone = document.getElementById('top3-podium').cloneNode(true);
    podiumClone.style.borderBottom = 'none';
    // Glowing pedestal underneath
    const pedestal = document.createElement('div');
    pedestal.style.width = '100%';
    pedestal.style.height = '20px';
    pedestal.style.background = 'radial-gradient(ellipse at center, rgba(0, 210, 255, 0.4) 0%, transparent 70%)';
    pedestal.style.marginTop = '-10px';
    pedestal.style.zIndex = '-1';
    const podiumWrapper = document.createElement('div');
    podiumWrapper.style.position = 'relative';
    podiumWrapper.style.display = 'flex';
    podiumWrapper.style.flexDirection = 'column';
    podiumWrapper.style.alignItems = 'center';
    podiumWrapper.appendChild(podiumClone);
    podiumWrapper.appendChild(pedestal);
    // Append all
    exportDiv.appendChild(logo);
    exportDiv.appendChild(title);
    exportDiv.appendChild(dateSub);
    exportDiv.appendChild(podiumWrapper);
    // Watermark
    const water = document.createElement('div');
    water.innerHTML = '🔥 POWERED BY <strong>MVG STATS</strong>';
    water.style.position = 'absolute';
    water.style.bottom = '2rem';
    water.style.color = 'rgba(255,255,255,0.2)';
    water.style.fontSize = '0.9rem';
    water.style.letterSpacing = '1px';
    exportDiv.appendChild(water);
    document.body.appendChild(exportDiv);
    setTimeout(() => {
        html2canvas(exportDiv, {
            backgroundColor: '#0a0a0f',
            scale: 2 // Outputs 1080x1920 image
        }).then(async (canvas) => {
            const dateStr = document.getElementById('dash-start').value;
            const filename = `Top3_${dateStr}.png`;
            const dataUrl = canvas.toDataURL('image/png');
            try {
                const res = await fetch(dataUrl);
                const blob = await res.blob();
                // Force direct download to the Downloads folder
                const link = document.createElement('a');
                link.download = filename;
                const blobUrl = URL.createObjectURL(blob);
                link.href = blobUrl;
                link.click();
                setTimeout(() => URL.revokeObjectURL(blobUrl), 100);
            } catch(e) {
                console.error(e);
                const link = document.createElement('a');
                link.download = filename;
                link.href = dataUrl;
                link.click();
            }
            btn.innerHTML = origHTML;
            btn.disabled = false;
            document.body.removeChild(exportDiv);
        }).catch(err => {
            console.error(err);
            btn.innerHTML = origHTML;
            btn.disabled = false;
            document.body.removeChild(exportDiv);
        });
    }, 500);
}
async function generateLogoBase64() {
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 100;
    const ctx = canvas.getContext('2d');
    // Draw text
    ctx.fillStyle = '#0a0a0f';
    ctx.font = 'bold 30px \"Inter\", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MOON VACATION', 200, 40);
    ctx.font = 'normal 16px \"Inter\", sans-serif';
    ctx.fillStyle = '#666666';
    ctx.fillText('G E T A W A Y', 200, 75);
    // Draw a subtle line underneath
    ctx.beginPath();
    ctx.moveTo(100, 90);
    ctx.lineTo(300, 90);
    ctx.strokeStyle = '#0070C0';
    ctx.lineWidth = 2;
    ctx.stroke();
    return canvas.toDataURL('image/png');
}
async function exportToExcel() {
    if (!dashData || dashData.length === 0) return;
    const btn = document.getElementById('btn-export-excel');
    const origHTML = btn.innerHTML;
    btn.innerHTML = 'Generando...';
        btn.disabled = true;


    try {
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('Reporte');
        const startStr = document.getElementById('dash-start').value;
        const endStr = document.getElementById('dash-end').value;
        const startDate = new Date(startStr + 'T00:00:00');
        const endDate = new Date(endStr + 'T00:00:00');
        const rawDates = [];
        let curr = new Date(startDate);
        while (curr <= endDate) {
            const y = curr.getFullYear();
            const m = String(curr.getMonth() + 1).padStart(2, '0');
            const d = String(curr.getDate()).padStart(2, '0');
            rawDates.push(y + '-' + m + '-' + d);
            curr.setDate(curr.getDate() + 1);
        }
        const dates = [];
        let currentWeek = [];
        rawDates.forEach(d => {
            const dateObj = new Date(d + 'T00:00:00');
            currentWeek.push(d);
            if (dateObj.getDay() === 0 || d === rawDates[rawDates.length - 1]) {
                dates.push(currentWeek[0] + '|' + currentWeek[currentWeek.length - 1]);
                currentWeek = [];
            }
        });
        const dateDays = dates.map(() => '');
        const dateStrsForHeader = dates.map(w => {
            const parts = w.split('|');
            const d1 = new Date(parts[0] + 'T00:00:00');
            const d2 = new Date(parts[1] + 'T00:00:00');
            const months = ["ENERO", "FEBRERO", "MARZO", "ABRIL", "MAYO", "JUNIO", "JULIO", "AGOSTO", "SEPTIEMBRE", "OCTUBRE", "NOVIEMBRE", "DICIEMBRE"];
            return 'DEL ' + String(d1.getDate()).padStart(2,'0') + ' AL ' + String(d2.getDate()).padStart(2,'0') + ' DE ' + months[d1.getMonth()];
        });
        const logoBase64 = await generateLogoBase64();
        const imageId = workbook.addImage({
            base64: logoBase64.split('base64,')[1],
            extension: 'png',
        });
        const titleRow = sheet.addRow(['SEMANA DEL ' + startStr.split('-').reverse().join('/') + ' AL ' + endStr.split('-').reverse().join('/')]);
        titleRow.height = 75;
        titleRow.font = { size: 12, bold: true, color: { argb: 'FF000000' } };
        for(let i = 1; i <= 1 + (dates.length * 2); i++) {
            titleRow.getCell(i).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9E1F2' } };
            titleRow.getCell(i).border = { 
                top: {style:'thin'}, 
                bottom: {style:'thin'}, 
                left: i === 1 ? {style:'thin'} : undefined, 
                right: i === 1 + (dates.length * 2) ? {style:'thin'} : undefined 
            };
        }
        titleRow.getCell(1).alignment = { vertical: 'middle' };
        const row2 = [''];
        dates.forEach(d => { row2.push(dateDays[dates.indexOf(d)]); row2.push(null); });
        row2.push('', '', '', '', '', '');
        const headerRow2 = sheet.addRow(row2);
        const row3 = [''];
        dates.forEach(d => { row3.push(dateStrsForHeader[dates.indexOf(d)]); row3.push(null); });
        row3.push('', '', '', '', '', '');
        const headerRow3 = sheet.addRow(row3);
        const row4 = ['NOMBRE'];
        dates.forEach(() => { row4.push('SHOTS'); row4.push('VENTAS'); });
        row4.push('TOTAL SHOTS', 'TOTAL VENTAS', '% CIERRE', 'CXL', 'ADS', 'LINKS');
        const headerRow4 = sheet.addRow(row4);
        const totalColsStart = 2 + (dates.length * 2);
        [headerRow2, headerRow3, headerRow4].forEach((row, rIdx) => {
            row.eachCell({ includeEmpty: true }, (cell, cNumber) => {
                let bgColor = 'FF0070C0'; // Dark Blue
                let txtColor = 'FFFFFFFF'; // White
                if (cNumber >= totalColsStart) {
                    bgColor = 'FF9BC2E6'; // Lighter Blue
                    txtColor = 'FF000000'; // Black
                }
                let hAlign = 'center';
                let vAlign = 'middle';
                let wrap = false;
                let topBorder = rIdx === 0 ? {style:'thin'} : undefined;
                let bottomBorder = rIdx === 2 ? {style:'thin'} : undefined;
                let leftBorder = {style:'thin'};
                let rightBorder = {style:'thin'};
                // For the date columns, they are faked merged horizontally in row 2 and 3
                if (cNumber > 1 && cNumber < totalColsStart) {
                    topBorder = {style:'thin'};
                    bottomBorder = {style:'thin'};
                    if (rIdx === 0 || rIdx === 1) { // Row 2 or 3
                        hAlign = 'centerContinuous';
                        if (cNumber % 2 === 0) { // Left column (SHOTS)
                            rightBorder = undefined;
                        } else { // Right column (VENTAS)
                            leftBorder = undefined;
                        }
                    }
                }
                if (rIdx === 2) { // Row 4
                    vAlign = 'top';
                    wrap = true;
                }
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgColor } };
                cell.font = { bold: true, color: { argb: txtColor } };
                cell.alignment = { horizontal: hAlign, vertical: vAlign, wrapText: wrap };
                cell.border = { top: topBorder, left: leftBorder, bottom: bottomBorder, right: rightBorder };
            });
        });
        const specialNames = ['EN REPORTE', 'TOTALES'];
        const regularData = dashData.filter(d => !specialNames.includes(d.name));
        function getColLetter(colIndex) {
            let temp, letter = '';
            while (colIndex > 0) {
                temp = (colIndex - 1) % 26;
                letter = String.fromCharCode(temp + 65) + letter;
                colIndex = (colIndex - temp - 1) / 26;
            }
            return letter;
        }
        const addDataRow = (u, rowIndex) => {
            const rowData = [u.name];
            dates.forEach(w => {
                const parts = w.split('|');
                let wShots = 0, wVentas = 0;
                let c = new Date(parts[0] + 'T00:00:00');
                const e = new Date(parts[1] + 'T00:00:00');
                while(c <= e) {
                   const dStr = c.getFullYear() + '-' + String(c.getMonth()+1).padStart(2,'0') + '-' + String(c.getDate()).padStart(2,'0');
                   if (u.daily && u.daily[dStr]) {
                       wShots += u.daily[dStr].shots || 0;
                       wVentas += u.daily[dStr].ventas || 0;
                   }
                   c.setDate(c.getDate() + 1);
                }
                rowData.push(wShots);
                rowData.push(wVentas);
            });
            const row = sheet.addRow(rowData);
            const shotsCells = [];
            const ventasCells = [];
            for (let i = 0; i < dates.length; i++) {
                shotsCells.push(getColLetter(2 + (i * 2)) + rowIndex);
                ventasCells.push(getColLetter(3 + (i * 2)) + rowIndex);
            }
            const tShotsCol = getColLetter(totalColsStart);
            const tVentasCol = getColLetter(totalColsStart + 1);
            row.getCell(totalColsStart).value = { formula: shotsCells.length > 0 ? shotsCells.join('+') : '0' };
            row.getCell(totalColsStart + 1).value = { formula: ventasCells.length > 0 ? ventasCells.join('+') : '0' };
            row.getCell(totalColsStart + 2).value = { formula: 'IFERROR(' + tVentasCol + rowIndex + '/' + tShotsCol + rowIndex + ', 0)' };
            row.getCell(totalColsStart + 3).value = u.totals.cxl || 0;
            row.getCell(totalColsStart + 4).value = u.totals.ads || 0;
            row.getCell(totalColsStart + 5).value = u.totals.links || 0;
            const isEven = rowIndex % 2 === 0;
            const baseColor = isEven ? 'FFD9E1F2' : 'FFFFFFFF';
            row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
                let cellColor = baseColor;
                let cellFontColor = 'FF000000'; // Default black
                if (colNumber === totalColsStart + 2) {
                    const tShots = u.totals.shots || 0;
                    const tVentas = u.totals.ventas || 0;
                    const pctCierre = tShots > 0 ? (tVentas / tShots) : 0;
                    if (pctCierre >= 0.30) {
                        cellColor = 'FFC6EFCE'; // Good background
                        cellFontColor = 'FF006100'; // Good text
                    } else if (pctCierre >= 0.25) {
                        cellColor = 'FFFFEB9C'; // Neutral background
                        cellFontColor = 'FF9C6500'; // Neutral text
                    } else {
                        cellColor = 'FFFFC7CE'; // Bad background
                        cellFontColor = 'FF9C0006'; // Bad text
                    }
                }
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: cellColor } };
                if (colNumber === totalColsStart + 2) {
                    cell.font = { color: { argb: cellFontColor } };
                }
                cell.border = {
                    top: {style:'thin', color: {argb:'FF000000'}}, left: {style:'thin', color: {argb:'FF000000'}}, 
                    bottom: {style:'thin', color: {argb:'FF000000'}}, right: {style:'thin', color: {argb:'FF000000'}}
                };
                cell.alignment = { horizontal: 'center' };
                if (colNumber === totalColsStart + 2) cell.numFmt = '0.00%';
                if (colNumber === 1) cell.alignment = { horizontal: 'left' };
            });
        };
        regularData.sort((a, b) => a.name.localeCompare(b.name));
        let currentRow = 5; 
        regularData.forEach((u) => {
            addDataRow(u, currentRow);
            currentRow++;
        });
        const enReporte = dashData.find(d => d.name === 'EN REPORTE');
        if (enReporte) {
            addDataRow(enReporte, currentRow);
            currentRow++;
        }
        const lastDataRow = currentRow - 1;
        const separatorRow = sheet.addRow([]);
        separatorRow.height = 4;
        currentRow++;
        const totRow = sheet.addRow(['TOTALES']);
        for (let i = 0; i < dates.length; i++) {
            const sCol = getColLetter(2 + (i * 2));
            const vCol = getColLetter(3 + (i * 2));
            totRow.getCell(2 + (i * 2)).value = { formula: 'SUM(' + sCol + '5:' + sCol + lastDataRow + ')' };
            totRow.getCell(3 + (i * 2)).value = { formula: 'SUM(' + vCol + '5:' + vCol + lastDataRow + ')' };
        }
        const tShotsCol = getColLetter(totalColsStart);
        const tVentasCol = getColLetter(totalColsStart + 1);
        const tCierreCol = getColLetter(totalColsStart + 2);
        totRow.getCell(totalColsStart).value = { formula: 'SUM(' + tShotsCol + '5:' + tShotsCol + lastDataRow + ')' };
        totRow.getCell(totalColsStart + 1).value = { formula: 'SUM(' + tVentasCol + '5:' + tVentasCol + lastDataRow + ')' };
        totRow.getCell(totalColsStart + 2).value = { formula: 'IFERROR(' + tVentasCol + currentRow + '/' + tShotsCol + currentRow + ', 0)' };
        const tCxlCol = getColLetter(totalColsStart + 3);
        const tAdsCol = getColLetter(totalColsStart + 4);
        const tLinksCol = getColLetter(totalColsStart + 5);
        totRow.getCell(totalColsStart + 3).value = { formula: 'SUM(' + tCxlCol + '5:' + tCxlCol + lastDataRow + ')' };
        totRow.getCell(totalColsStart + 4).value = { formula: 'SUM(' + tAdsCol + '5:' + tAdsCol + lastDataRow + ')' };
        totRow.getCell(totalColsStart + 5).value = { formula: 'SUM(' + tLinksCol + '5:' + tLinksCol + lastDataRow + ')' };
        totRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
            cell.font = { bold: true };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9E1F2' } };
            cell.border = { top: {style:'thin', color:{argb:'FF000000'}}, left: {style:'thin', color:{argb:'FF000000'}}, bottom: {style:'thin', color:{argb:'FF000000'}}, right: {style:'thin', color:{argb:'FF000000'}} };
            cell.alignment = { horizontal: 'center' };
            if (colNumber === totalColsStart + 2) cell.numFmt = '0.00%';
            if (colNumber === 1) cell.alignment = { horizontal: 'left' };
        });
        sheet.addConditionalFormatting({
            ref: tCierreCol + currentRow,
            rules: [
                { type: 'cellIs', operator: 'greaterThanOrEqual', formulae: [0.3], style: { fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFC6EFCE' } }, font: { bold: true, color: { argb: 'FF006100' } } } },
                { type: 'cellIs', operator: 'between', formulae: [0.25, 0.2999], style: { fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFEB9C' } }, font: { bold: true, color: { argb: 'FF9C6500' } } } },
                { type: 'cellIs', operator: 'lessThan', formulae: [0.25], style: { fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFC7CE' } }, font: { bold: true, color: { argb: 'FF9C0006' } } } }
            ]
        });
        currentRow++; // Move to % CIERRE row
        const percCierreRow = sheet.addRow(['% CIERRE']);
        for (let i = 0; i < dates.length; i++) {
            const sCol = getColLetter(2 + (i * 2));
            const vCol = getColLetter(3 + (i * 2));
            // Put formula in VENTAS column, leave SHOTS blank so no merge is needed
            percCierreRow.getCell(3 + (i * 2)).value = { formula: 'IFERROR(' + vCol + currentRow + '/' + sCol + currentRow + ', 0)' };
            const cell1 = percCierreRow.getCell(2 + (i * 2));
            cell1.border = { top: {style:'thin', color:{argb:'FF000000'}}, left: {style:'thin', color:{argb:'FF000000'}}, bottom: {style:'thin', color:{argb:'FF000000'}}, right: {style:'thin', color:{argb:'FF000000'}} };
            const cell = percCierreRow.getCell(3 + (i * 2));
            cell.numFmt = '0.00%';
            cell.alignment = { horizontal: 'center' };
            cell.font = { bold: true };
            cell.border = { top: {style:'thin', color:{argb:'FF000000'}}, left: {style:'thin', color:{argb:'FF000000'}}, bottom: {style:'thin', color:{argb:'FF000000'}}, right: {style:'thin', color:{argb:'FF000000'}} };
            sheet.addConditionalFormatting({
                ref: vCol + (currentRow+1),
                rules: [
                    { type: 'cellIs', operator: 'greaterThanOrEqual', formulae: [0.3], style: { fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFC6EFCE' } }, font: { color: { argb: 'FF006100' } } } },
                    { type: 'cellIs', operator: 'between', formulae: [0.25, 0.2999], style: { fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFEB9C' } }, font: { color: { argb: 'FF9C6500' } } } },
                    { type: 'cellIs', operator: 'lessThan', formulae: [0.25], style: { fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFC7CE' } }, font: { color: { argb: 'FF9C0006' } } } }
                ]
            });
        }
        percCierreRow.getCell(1).font = { bold: true };
        percCierreRow.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9E1F2' } };
        percCierreRow.getCell(1).border = { top: {style:'thin', color:{argb:'FF000000'}}, left: {style:'thin', color:{argb:'FF000000'}}, bottom: {style:'thin', color:{argb:'FF000000'}}, right: {style:'thin', color:{argb:'FF000000'}} };
        sheet.addImage(imageId, {
            tl: { col: totalColsStart + 1, row: 0 },
            ext: { width: 300, height: 75 }
        });
        // Add AutoFilter to Row 4 (Headers) down to the last data row
        const endColLetter = getColLetter(totalColsStart + 5);
        sheet.autoFilter = `A4:${endColLetter}${lastDataRow}`;
        sheet.getColumn(1).width = 18;
        for(let i=2; i<=1 + (dates.length * 2); i++) {
            sheet.getColumn(i).width = 9;
        }
        for(let i=totalColsStart; i<=totalColsStart+5; i++) {
            sheet.getColumn(i).width = 15;
        }
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        saveAs(blob, 'Reporte_Stats_' + startStr + '_al_' + endStr + '.xlsx');
    } catch (e) {
        console.error(e);
        alert('Error generando Excel: ' + e.message);
    } finally {
        btn.innerHTML = origHTML;
        btn.disabled = false;
    }
}
window.copyTableToClipboard = function() {
    const table = document.querySelector('.data-table');
    if (!table) return alert('No hay tabla para copiar');
    let tsv = '';
    // Funciona extraer texto sin saltos
    const extractText = (el) => {
        let text = el.innerText || el.textContent;
        return text.replace(/[\n\r]+/g, ' ').replace(/\s+/g, ' ').trim();
    };
    // Headers
    const headers = Array.from(table.querySelectorAll('thead tr:first-child th')).map(extractText);
    tsv += headers.join('\t') + '\n';
    // Filas
    const rows = table.querySelectorAll('tbody tr');
    rows.forEach(tr => {
        if (tr.style.display !== 'none' && !tr.classList.contains('hidden')) {
            const cells = Array.from(tr.querySelectorAll('td')).map(extractText);
            tsv += cells.join('\t') + '\n';
        }
    });
    // Totales
    const tfoot = table.querySelector('tfoot tr');
    if (tfoot) {
        const cells = Array.from(tfoot.querySelectorAll('td')).map(extractText);
        tsv += cells.join('\t') + '\n';
    }
    // Copiar
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(tsv).then(() => {
            alert('�Tabla copiada al portapapeles! Ya puedes pegarla directo en tu Excel.');
        }).catch(err => {
            console.error(err);
            fallbackCopy(tsv);
        });
    } else {
        fallbackCopy(tsv);
    }
    function fallbackCopy(text) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        try {
            document.execCommand('copy');
            alert('�Tabla copiada al portapapeles! Ya puedes pegarla directo en tu Excel.');
        } catch (err) {
            console.error('Fallback error', err);
            alert('No se pudo copiar autom�ticamente. Da permisos al portapapeles.');
        }
        textArea.remove();
    }
};
// === src\academy.js ===
// --- Academy ---
async function loadAcademy() {
    const startStr = document.getElementById('academy-start').value;
    const endStr = document.getElementById('academy-end').value;
    if (!startStr || !endStr) return;
    let usersSnap = null;
    let statsSnap = null;
    const rangeType = localStorage.getItem('academyRangeType') || 'month';
    const monthlyReady = !!localStorage.getItem('monthly_stats_built_v3');
    const useMonthly = monthlyReady && ['month', 'lastMonth', 'last2Months', 'last4Months', 'last6Months', 'year'].includes(rangeType);
    const todayMonth = new Date().toISOString().substring(0, 7);
    const startMonth = startStr.substring(0, 7);
    const endMonth = endStr.substring(0, 7);
    const pastEndMonth = (endMonth >= todayMonth) ?
        new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1).toISOString().substring(0, 7)
        : endMonth;
    const usePastMonthly = useMonthly && startMonth <= pastEndMonth;
    if (!globalActiveUsers) {
        
        try {
            usersSnap = await firestore.collection('users').where('active', '==', 1).get({ source: 'server' });
        } catch (e) {
            try {
                usersSnap = await firestore.collection('users').where('active', '==', 1).get();
            } catch (e2) {
                alert('DASHBOARD USERS ERROR: ' + e2.message);
            }
        }

        let users = [];
        usersSnap.forEach(doc => {
            if (doc.data().role !== 'admin') users.push(doc.data());
        });
        if (users.length > 0) globalActiveUsers = users; else globalActiveUsers = null;
    }
    if (useMonthly) {
        const queries = [];
        if (usePastMonthly) {
            queries.push(firestore.collection('stats_monthly')
                .where('month', '>=', startMonth)
                .where('month', '<=', pastEndMonth).get());
        }
        if (endMonth >= todayMonth) {
            const curMonthStart = `${todayMonth}-01`;
            queries.push(firestore.collection('stats')
                .where('date', '>=', curMonthStart)
                .where('date', '<=', endStr).get());
        }
        const snaps = await Promise.all(queries);
        const allDocs = [];
        snaps.forEach(snap => snap.forEach(doc => allDocs.push(doc)));
        statsSnap = { forEach: (fn) => allDocs.forEach(fn), docs: allDocs };

    } else {
        statsSnap = await firestore.collection('stats')
            .where('date', '>=', startStr)
            .where('date', '<=', endStr).get();
    }
    let users = globalActiveUsers;
    
    

    if (users.length === 0) {
        
    const tbodyUsers = document.getElementById('dash-table-body');
    if (tbodyUsers) tbodyUsers.innerHTML = '<tr><td colspan="15" style="padding: 20px; background: purple; color: white; font-weight: bold; font-size: 1.2rem;">USERS IS EMPTY! ' + (globalActiveUsers ? globalActiveUsers.length : "null") + ' snap:' + (usersSnap ? "exists" : "null") + '</td></tr>';

    }
    const subtitleDiag = document.getElementById('dash-table-subtitle');

    if (subtitleDiag) {
        subtitleDiag.innerHTML += " [DEBUG docs=" + (statsSnap.docs ? statsSnap.docs.length : (statsSnap.size || 0)) + " users=" + users.length + " useMonthly=" + useMonthly + "]";
    }

    let userStats = {};
    users.forEach(u => {
        userStats[u.name] = { shots: 0, ventas: 0 };
    });
    (statsSnap && statsSnap.forEach ? statsSnap : {forEach:()=>{}}).forEach(doc => {
        const data = doc.data();
        if (data.name && userStats[data.name]) {
            userStats[data.name].shots += (Number(data.shots) || 0);
            userStats[data.name].ventas += (Number(data.ventas) || 0);
        }
    });
    let totalShots = 0;
    let totalVentas = 0;
    let activeRepsCount = 0;
    let repsArray = [];
    for (let name in userStats) {
        const s = userStats[name];
        if (s.shots > 0) { // Only count reps that actually had traffic in this period
            totalShots += s.shots;
            totalVentas += s.ventas;
            activeRepsCount++;
            repsArray.push({
                name,
                shots: s.shots,
                ventas: s.ventas,
                pct: (s.ventas / s.shots) * 100
            });
        }
    }
    if (activeRepsCount === 0) {
        document.getElementById('academy-avg-shots').innerText = '0';
        document.getElementById('academy-avg-pct').innerText = '0%';
        ['rojos', 'francotiradores', 'ametralladoras', 'estrellas'].forEach(id => {
            document.getElementById(`academy-list-${id}`).innerHTML = '<li style="color:#666; font-size: 0.8rem;">Sin datos en este periodo</li>';
        });
        return;
    }
    const avgShots = totalShots / activeRepsCount;
    const avgPct = (totalVentas / totalShots) * 100;
    document.getElementById('academy-avg-shots').innerText = avgShots.toFixed(1);
    document.getElementById('academy-avg-pct').innerText = avgPct.toFixed(1) + '%';
    const lists = {
        rojos: [],
        francotiradores: [],
        ametralladoras: [],
        estrellas: []
    };
    repsArray.forEach(rep => {
        const highShots = rep.shots >= avgShots;
        const highPct = rep.pct >= avgPct;
        if (highShots && highPct) lists.estrellas.push(rep);
        else if (highShots && !highPct) lists.ametralladoras.push(rep);
        else if (!highShots && highPct) lists.francotiradores.push(rep);
        else lists.rojos.push(rep);
    });
    const renderList = (id, arr) => {
        const ul = document.getElementById(`academy-list-${id}`);
        ul.innerHTML = '';
        if (arr.length === 0) {
            ul.innerHTML = '<li style="color:#666; font-size: 0.8rem;">Ninguno</li>';
            return;
        }
        arr.sort((a, b) => b.pct - a.pct);
        arr.forEach(rep => {
            ul.innerHTML += `<li onclick="openAcademyModal('${rep.name.replace(/'/g, "\\'")}', ${rep.shots}, ${rep.ventas}, ${rep.pct})"
                style="display: flex; justify-content: space-between; padding: 0.5rem; background: var(--bg-color); border: 1px solid var(--border); border-radius: 8px; margin-bottom: 0.4rem; cursor: pointer; transition: background 0.15s;" 
                onmouseover="this.style.background='rgba(0,210,255,0.06)'" onmouseout="this.style.background='var(--bg-color)'">
                <span style="font-weight: bold; font-size: 0.9rem; color: var(--text-main);">${rep.name}</span>
                <div style="text-align: right; display: flex; align-items: center; gap: 8px;">
                    <div style="font-size: 0.8rem; color: var(--text-muted);">${rep.shots} sh <span style="margin: 0 4px; opacity: 0.3;">|</span> <span style="color: var(--text-main); font-weight: bold;">${rep.pct.toFixed(1)}%</span></div>
                    <span style="font-size: 0.7rem; color: #00d2ff; opacity: 0.6;">📈</span>
                </div>
            </li>`;
        });
    };
    renderList('rojos', lists.rojos);
    renderList('francotiradores', lists.francotiradores);
    renderList('ametralladoras', lists.ametralladoras);
    renderList('estrellas', lists.estrellas);
}
// === src\dashboard_trend_chart.js ===
// --- Dashboard Trend Chart ---
let dashChartInstance = null;
async function renderDashChart(startStr, endStr, rangeType) {
    const chartRanges = ['month', 'lastMonth', 'last2Months', 'last4Months', 'last6Months', 'year'];
    const container = document.getElementById('dash-chart-container');
    const canvas = document.getElementById('dash-trend-chart');
    if (!container || !canvas) return;
    if (!chartRanges.includes(rangeType) || (typeof currentUser !== 'undefined' && currentUser && currentUser.role === 'rep')) {
        container.style.display = 'none';
        return;
    }
    container.style.display = 'block';
    const byMonth = ['last2Months', 'last4Months', 'last6Months', 'year'].includes(rangeType);
    const buckets = {};
    if (byMonth) {
        // Use stats_monthly collection — fast rollup data, grouped by month
        const todayMonth = new Date().toISOString().substring(0, 7);
        const startMonth = startStr.substring(0, 7);
        const endMonth   = endStr.substring(0, 7);
        const pastEnd    = endMonth >= todayMonth
            ? new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1).toISOString().substring(0, 7)
            : endMonth;
        const queries = [];
        if (startMonth <= pastEnd) {
            queries.push(firestore.collection('stats_monthly')
                .where('month', '>=', startMonth)
                .where('month', '<=', pastEnd).get());
        }
        if (endMonth >= todayMonth) {
            queries.push(firestore.collection('stats')
                .where('date', '>=', `${todayMonth}-01`)
                .where('date', '<=', endStr).get());
        }
        const snaps = await Promise.all(queries);
        // queries[0] is stats_monthly IF startMonth <= pastEnd
        let hasMonthlyData = false;
        if (startMonth <= pastEnd && snaps.length > 0) {
            hasMonthlyData = !snaps[0].empty;
        }
        snaps.forEach(snap => {
            snap.forEach(doc => {
                const d = doc.data();
                let key = d.month;
                if (!key && d.date) key = d.date.substring(0, 7);
                if (!key && doc.id.includes('_')) key = doc.id.split('_').pop(); 
                if (!key) return;
                if (!buckets[key]) buckets[key] = { shots: 0, ventas: 0 };
                buckets[key].shots  += Number(d.shots)  || 0;
                buckets[key].ventas += Number(d.ventas) || 0;
            });
        });
        // FALLBACK: If stats_monthly was completely empty (e.g. migration failed), fetch from raw stats
        if (!hasMonthlyData && startMonth <= pastEnd) {
            const fallbackSnap = await firestore.collection('stats')
                .where('date', '>=', startStr)
                .where('date', '<=', endStr).get();
            fallbackSnap.forEach(doc => {
                const d = doc.data();
                if (!d.date) return;
                const key = d.date.substring(0, 7);
                if (!buckets[key]) buckets[key] = { shots: 0, ventas: 0 };
                buckets[key].shots  += Number(d.shots)  || 0;
                buckets[key].ventas += Number(d.ventas) || 0;
            });
        }
    } else {
        // Fetch daily stats directly for day-by-day granularity (Este Mes, Mes Pasado)
        const snap = await firestore.collection('stats')
            .where('date', '>=', startStr)
            .where('date', '<=', endStr).get();
        snap.forEach(doc => {
            const d = doc.data();
            if (!d.date) return;
            if (!buckets[d.date]) buckets[d.date] = { shots: 0, ventas: 0 };
            buckets[d.date].shots  += Number(d.shots)  || 0;
            buckets[d.date].ventas += Number(d.ventas) || 0;
        });
    }
    const sortedKeys = Object.keys(buckets).sort();
    const labels = sortedKeys.map(k => {
        if (byMonth) {
            try {
                const parts = k.split('-');
                if (parts.length < 2) return k;
                const y = parseInt(parts[0], 10);
                const m = parseInt(parts[1], 10);
                if (isNaN(y) || isNaN(m)) return k;
                return new Date(y, m - 1).toLocaleDateString('es-MX', { month: 'short', year: '2-digit' });
            } catch (e) { return k; }
        } else {
            try {
                const d = new Date(k + 'T12:00:00');
                if (isNaN(d.getTime())) return k;
                return d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
            } catch (e) { return k; }
        }
    });
    const shotsData  = sortedKeys.map(k => buckets[k].shots);
    const ventasData = sortedKeys.map(k => buckets[k].ventas);
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
    const textColor = isDark ? '#888' : '#aaa';
    // Remove skeleton
    const skeleton = container.querySelector('.skeleton');
    if (skeleton) skeleton.remove();
    canvas.style.display = 'block';
    try {
        if (dashChartInstance) {
            dashChartInstance.destroy();
            dashChartInstance = null;
        }
        dashChartInstance = new Chart(canvas, {
            type: 'line',
            data: {
                labels,
                datasets: [
                    {
                        label: 'Shots',
                        data: shotsData,
                        borderColor: '#00d2ff',
                        backgroundColor: 'rgba(0,210,255,0.08)',
                        borderWidth: 2.5,
                        pointRadius: sortedKeys.length <= 31 ? 3 : 0,
                        pointHoverRadius: 5,
                        tension: 0.35,
                        fill: true,
                    },
                    {
                        label: 'Ventas',
                        data: ventasData,
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16,185,129,0.08)',
                        borderWidth: 2.5,
                        pointRadius: sortedKeys.length <= 31 ? 3 : 0,
                        pointHoverRadius: 5,
                        tension: 0.35,
                        fill: true,
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                interaction: { mode: 'index', intersect: false },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(0,0,0,0.85)',
                        titleColor: '#fff',
                        bodyColor: '#ccc',
                        padding: 10,
                        callbacks: {
                            label: ctx => ` ${ctx.dataset.label}: ${ctx.parsed.y.toLocaleString()}`
                        }
                    }
                },
                scales: {
                    x: { grid: { color: gridColor }, ticks: { color: textColor, font: { size: 10 }, maxTicksLimit: 12 } },
                    y: { grid: { color: gridColor }, ticks: { color: textColor, font: { size: 10 } }, beginAtZero: true }
                }
            }
        });
    } catch (e) {
        console.error("Error drawing dash chart:", e);
    }
}
// === src\academy_modal.js ===
// --- Academy Modal ---
async function openAcademyModal(repName, repShots, repVentas, repPct) {
    const modal = document.getElementById('academy-modal');
    document.getElementById('academy-modal-name').textContent = repName;
    document.getElementById('academy-modal-stats').textContent =
        `${repShots} shots · ${repVentas} ventas · ${repPct.toFixed(1)}% cierre`;
    modal.style.display = 'flex';
    // Fetch last 6 months of data for this rep from stats_monthly
    const today = new Date();
    const sixMonthsAgo = new Date(today.getFullYear(), today.getMonth() - 5, 1);
    const startMonth = sixMonthsAgo.toISOString().substring(0, 7);
    const todayMonth = today.toISOString().substring(0, 7);
    // Fetch past months from rollups + current month from daily without composite queries
    const [pastSnap, curSnap] = await Promise.all([
        firestore.collection('stats_monthly')
            .where('name', '==', repName)
            .get(),
        firestore.collection('stats')
            .where('name', '==', repName)
            .get()
    ]);
    const byMonth = {};
    let hasMonthlyData = false;
    pastSnap.forEach(doc => {
        const d = doc.data();
        let m = d.month;
        if (!m && doc.id.includes('_')) m = doc.id.split('_').pop();
        if (!m || m < startMonth || m > todayMonth) return;
        hasMonthlyData = true;
        if (!byMonth[m]) byMonth[m] = { shots: 0, ventas: 0 };
        byMonth[m].shots  += Number(d.shots)  || 0;
        byMonth[m].ventas += Number(d.ventas) || 0;
    });
    if (!hasMonthlyData) {
        // Fallback for academy modal if stats_monthly is empty
        const fallbackSnap = await firestore.collection('stats')
            .where('name', '==', repName)
            .get();
        fallbackSnap.forEach(doc => {
            const d = doc.data();
            if (!d.date || d.date < startMonth + '-01' || d.date > todayMonth + '-31') return;
            const m = d.date.substring(0, 7);
            if (!byMonth[m]) byMonth[m] = { shots: 0, ventas: 0 };
            byMonth[m].shots  += Number(d.shots)  || 0;
            byMonth[m].ventas += Number(d.ventas) || 0;
        });
    }
    // Merge current month daily (only needed if fallback wasn't triggered, but safe to do anyway as it will just overwrite/add)
    if (hasMonthlyData) {
        curSnap.forEach(doc => {
            const d = doc.data();
            if (!d.date || d.date < todayMonth + '-01' || d.date > todayMonth + '-31') return;
            const m = d.date.substring(0, 7);
            if (!m) return;
            if (!byMonth[m]) byMonth[m] = { shots: 0, ventas: 0 };
            byMonth[m].shots  += Number(d.shots)  || 0;
            byMonth[m].ventas += Number(d.ventas) || 0;
        });
    }
    const sortedMonths = Object.keys(byMonth).sort();
    const labels  = sortedMonths.map(k => {
        try {
            const parts = k.split('-');
            if (parts.length < 2) return k;
            const y = parseInt(parts[0], 10);
            const m = parseInt(parts[1], 10);
            if (isNaN(y) || isNaN(m)) return k;
            return new Date(y, m - 1).toLocaleDateString('es-MX', { month: 'short', year: '2-digit' });
        } catch (e) { return k; }
    });
    const shotsArr  = sortedMonths.map(k => byMonth[k].shots);
    const ventasArr = sortedMonths.map(k => byMonth[k].ventas);
    const canvas = document.getElementById('academy-modal-chart');
    if (academyModalChart) { academyModalChart.destroy(); academyModalChart = null; }
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
    const textColor = isDark ? '#888' : '#999';
    try {
        academyModalChart = new Chart(canvas, {
            type: 'line',
            data: {
                labels,
                datasets: [
                    {
                        label: 'Shots',
                        data: shotsArr,
                        borderColor: '#4facfe',
                        backgroundColor: 'rgba(79,172,254,0.1)',
                        borderWidth: 2.5,
                        pointRadius: 4,
                        pointHoverRadius: 6,
                        tension: 0.35,
                        fill: true,
                    },
                    {
                        label: 'Ventas',
                        data: ventasArr,
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16,185,129,0.1)',
                        borderWidth: 2.5,
                        pointRadius: 4,
                        pointHoverRadius: 6,
                        tension: 0.35,
                        fill: true,
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                interaction: { mode: 'index', intersect: false },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(0,0,0,0.85)',
                        titleColor: '#fff',
                        bodyColor: '#ccc',
                        padding: 10,
                        callbacks: {
                            label: ctx => ` ${ctx.dataset.label}: ${ctx.parsed.y}`
                        }
                    }
                },
                scales: {
                    x: { grid: { color: gridColor }, ticks: { color: textColor, font: { size: 11 } } },
                    y: { grid: { color: gridColor }, ticks: { color: textColor, font: { size: 11 } }, beginAtZero: true }
                }
            }
        });
    } catch (e) {
        console.error("Error drawing academy chart:", e);
    }
}
function closeAcademyModal(e) {
    if (e && e.target !== document.getElementById('academy-modal')) return;
    document.getElementById('academy-modal').style.display = 'none';
    if (academyModalChart) { academyModalChart.destroy(); academyModalChart = null; }
}
// === src\spiffs.js ===
// --- SPIFFS ---
let editingSpiffId = null;
let currentCarreraBaseDate = new Date();
function changeCarreraWeek(offset) {
    currentCarreraBaseDate.setDate(currentCarreraBaseDate.getDate() + (offset * 7));
    loadCarrera();
}
async function loadCarrera() {
    const today = new Date(currentCarreraBaseDate);
    const day = today.getDay() || 7; 
    const monday = new Date(today);
    monday.setDate(today.getDate() - day + 1);
    const weekDates = [];
    for (let i = 0; i < 7; i++) {
        const d = new Date(monday);
        d.setDate(monday.getDate() + i);
        const localStr = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        weekDates.push(localStr);
    }
    const dateRangeEl = document.getElementById('carrera-date-range');
    if (dateRangeEl) {
        const startD = weekDates[0].split('-');
        const endD = weekDates[6].split('-');
        const months = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
        dateRangeEl.innerText = `(${startD[2]} ${months[parseInt(startD[1])-1]} - ${endD[2]} ${months[parseInt(endD[1])-1]})`;
    }
    try {
        // Fetch config first
        const cfgDoc = await firestore.collection('settings').doc('carrera').get();
        if (cfgDoc.exists) {
            carreraConfig = { ...carreraConfig, ...cfgDoc.data() };
        }
        const badge = document.getElementById('carrera-min-pts-badge');
        if (badge) badge.innerText = `Mínimo ${carreraConfig.min} Ventas`;
        const snap = await firestore.collection('stats')
            .where('date', 'in', weekDates)
            .get();
        const userStats = {};
        snap.forEach(doc => {
            const data = doc.data();
            if (!userStats[data.name]) {
                userStats[data.name] = { points: 0, ventas: 0, shots: 0 };
            }
            let pts = 0;
            if (data.singles !== undefined) {
                // New detailed data
                pts = (data.singles * carreraConfig.p1) + 
                      ((data.dobles || 0) * carreraConfig.p2) + 
                      ((data.triples || 0) * carreraConfig.p3) + 
                      ((data.cuadruples || 0) * carreraConfig.p4) + 
                      ((data.quintuples || 0) * carreraConfig.p5) + 
                      ((data.arpones || 0) * carreraConfig.pa) +
                      ((data.links || 0) * 0.5);
            } else {
                // Legacy data
                const v = data.ventas || 0;
                pts = v * carreraConfig.p1;
            }
            userStats[data.name].points += pts;
            userStats[data.name].ventas += (data.ventas || 0);
            userStats[data.name].shots += (data.shots || 0);
        });
        // OVERRIDE FOR WEEK JULY 13 - 19
        if (weekDates.includes('2026-07-13')) {
            const manualScores = {
                "ISA": 12.5, "MICHELLE": 10.0, "ANDERSON": 9.5, "ALEX": 9.0,
                "RICKY": 8.0, "TONY": 8.0, "GALA": 8.0, "GONZALO": 7.5,
                "ANDRES A": 7.5, "SEBASTIAN": 7.5, "ERICK": 7.0, "BONJO": 7.0,
                "MONTSE": 6.5, "CHRIS": 6.0, "GALAOR": 6.0, "ANTONIO": 5.5,
                "NANCY": 5.5, "JOSEFINA": 5.0, "PANCHO": 4.5, "ANA M": 4.5,
                "ANDRES G": 4.5, "ADRIAN": 4.5, "JUANJO JJ": 4.5, "BRUNO": 4.5,
                "RICARDO": 4.5, "SERGIO": 4.0, "MIKE": 3.5, "PAOLO": 3.5,
                "NONO": 3.0, "JP": 2.5, "LEONARDO": 1.5
            };
            Object.keys(manualScores).forEach(name => {
                if (!userStats[name]) userStats[name] = { points: 0, ventas: 0, shots: 0 };
                userStats[name].points = manualScores[name];
            });
            Object.keys(userStats).forEach(name => {
                if (manualScores[name] === undefined && manualScores[name.replace(' M', '')] === undefined) {
                    delete userStats[name];
                }
            });
        }
        const leaderboard = Object.keys(userStats)
            .map(name => {
                const s = userStats[name];
                const cierre = s.shots > 0 ? (s.ventas / s.shots) : 0;
                return { name, points: s.points, ventas: s.ventas, cierre };
            })
            .sort((a, b) => {
                if (a.points !== b.points) return b.points - a.points;
                if (a.ventas !== b.ventas) return b.ventas - a.ventas;
                return b.cierre - a.cierre;
            });
        // TEMPORARY OVERRIDE FOR THIS WEEK (July 13 - 19)
        if (weekDates.includes('2026-07-13')) {
            leaderboard.forEach(item => {
                const n = item.name.toUpperCase();
                if (n.includes('ISA')) item.points = 12.5;
                if (n.includes('MICHELLE')) item.points = 10;
                if (n.includes('ANDERSON')) item.points = 9.5;
                if (n.includes('RICKY')) item.points = 8.5; // Capped
                if (n.includes('GALA')) item.points = 8.0;  // Capped
            });
            leaderboard.sort((a, b) => b.points - a.points);
        }
        const renderMedal = (idx, idPrefix) => {
            const data = leaderboard[idx];
            const nameEl = document.getElementById(`${idPrefix}-${idx + 1}`);
            const ptsEl = document.getElementById(`${idPrefix}-pts-${idx + 1}`);
            if (data && data.points > 0) {
                nameEl.innerText = data.name;
                ptsEl.innerText = `${data.points} pts`;
                if (data.points < carreraConfig.min) {
                    nameEl.style.opacity = '0.5';
                    ptsEl.style.opacity = '0.5';
                } else {
                    nameEl.style.opacity = '1';
                    ptsEl.style.opacity = '1';
                }
            } else {
                nameEl.innerText = '--';
                ptsEl.innerText = '0 pts';
                nameEl.style.opacity = '1';
                ptsEl.style.opacity = '1';
            }
        };
        renderMedal(0, 'carrera');
        renderMedal(1, 'carrera');
        renderMedal(2, 'carrera');
        const tbody = document.getElementById('carrera-table-body');
        tbody.innerHTML = '';
        leaderboard.forEach((item, index) => {
            if (item.points === 0) return;
            const opacity = '1'; // Removed fading for readability
            let posStr = `${index + 1}`;
            if (index === 0) posStr = '🥇 1';
            if (index === 1) posStr = '🥈 2';
            if (index === 2) posStr = '🥉 3';
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="padding: 1rem; border-bottom: 1px solid var(--border); font-weight: bold; opacity: ${opacity};">${posStr}</td>
                <td style="padding: 1rem; border-bottom: 1px solid var(--border); opacity: ${opacity};">${item.name}</td>
                <td style="padding: 1rem; border-bottom: 1px solid var(--border); text-align: center; font-weight: bold; color: var(--primary); opacity: ${opacity};">${item.points}</td>
            `;
            tbody.appendChild(tr);
        });
    } catch (e) {
        console.error("Error loading carrera", e);
    }
}
async function loadSpiffs() {
    const adminPanel = document.getElementById('spiff-admin-panel');
    if (currentUser && currentUser.role === 'admin') {
        adminPanel.style.display = 'block';
    } else {
        adminPanel.style.display = 'none';
    }
    const activeContainer = document.getElementById('spiffs-active-container');
    const completedContainer = document.getElementById('spiffs-completed-container');
    const archivedContainer = document.getElementById('spiffs-archived-container');
    if(!activeContainer) return;
    activeContainer.innerHTML = '<div class="skeleton" style="height:150px; width:100%;"></div>';
    completedContainer.innerHTML = '<div class="skeleton" style="height:100px; width:100%;"></div>';
    if(archivedContainer) archivedContainer.innerHTML = '';
    try {
        const snap = await firestore.collection('spiffs').orderBy('createdAt', 'desc').get();
        activeContainer.innerHTML = '';
        completedContainer.innerHTML = '';
        if(archivedContainer) archivedContainer.innerHTML = '';
        if (snap.empty) {
            activeContainer.innerHTML = '<p style="color:var(--text-muted);">No hay Spiffs activos.</p>';
            return;
        }
        snap.forEach(doc => {
            const s = doc.data();
            s.id = doc.id;
            const card = document.createElement('div');
            card.id = `spiff-card-${s.id}`;
            card.style.background = 'var(--surface)';
            card.style.padding = '1.5rem';
            card.style.borderRadius = '12px';
            card.style.border = '1px solid var(--border)';
            card.style.position = 'relative';
            let dateStr = 'Hoy';
            if (s.createdAt) {
                const dateObj = s.createdAt.toDate ? s.createdAt.toDate() : new Date();
                dateStr = dateObj.toLocaleDateString('es-ES', {day: 'numeric', month: 'short'});
            }
            if (s.status === 'active') {
                card.innerHTML = `<h3 style="margin-top:0; color:#fff;">🔥 ${s.title} <span style="font-size:0.75rem; color:var(--text-muted); font-weight:normal; margin-left:10px;">(${dateStr})</span></h3>
                    <p style="color:var(--text-muted); font-size:0.85rem; margin-bottom:0.5rem;">🕒 ${s.time || 'Día completo'} | 🗓️ ${s.period.toUpperCase()}</p>
                    <p style="color:var(--text-muted); font-size:0.85rem; margin-bottom:0.25rem;">🎯 Métrica: ${s.metric}</p>
                    ${s.cierre ? `<p style="color:var(--text-muted); font-size:0.85rem; margin-bottom:1rem;">📈 Min % Cierre: ${s.cierre}</p>` : `<div style="margin-bottom:1rem;"></div>`}
                    <div style="background:rgba(16,185,129,0.1); color:#10b981; padding:0.5rem 1rem; border-radius:8px; display:inline-block; font-weight:bold; margin-bottom:1rem;">
                        Premio: ${s.prize}
                    </div>`;
                if (currentUser && currentUser.role === 'admin') {
                    const adminControls = document.createElement('div');
                    adminControls.style.marginTop = '1rem';
                    adminControls.style.borderTop = '1px solid var(--border)';
                    adminControls.style.paddingTop = '1rem';
                    let selectHtml = `<select id="winner-${s.id}" style="width:100%; margin-bottom:10px; padding:0.5rem; border-radius:6px; background:var(--bg-color); color:var(--text); border:1px solid var(--border);">
                        <option value="">Seleccionar Ganador...</option>
                        <option value="SIN GANADOR">❌ Nadie (Sin ganador)</option>`;
                    if (globalActiveUsers && globalActiveUsers.length > 0) {
                        globalActiveUsers.forEach(u => {
                            if(u.role !== 'admin') selectHtml += `<option value="${u.name}">${u.name}</option>`;
                        });
                    }
                    selectHtml += `</select><button onclick="declareSpiffWinner('${s.id}')" class="btn-primary" style="width:100%; padding:0.5rem; margin-bottom: 0.5rem;">Declarar Ganador 🏆</button>
                    <div style="display:flex; gap:0.5rem;">
                        <button onclick="editSpiff('${s.id}', '${s.title.replace(/'/g, "\\'")}', '${(s.time||'').replace(/'/g, "\\'")}', '${s.period}', '${(s.prize||'').replace(/'/g, "\\'")}', '${(s.metric||'').replace(/'/g, "\\'")}', '${(s.cierre||'').replace(/'/g, "\\'")}')" class="btn-secondary" style="flex:1; padding:0.5rem; color: #3b82f6; border-color: rgba(59, 130, 246, 0.3);">Editar ✏️</button>
                        <button onclick="deleteSpiff('${s.id}')" class="btn-secondary" style="flex:1; padding:0.5rem; color: #ef4444; border-color: rgba(239, 68, 68, 0.3);">Eliminar 🗑️</button>
                    </div>`;
                    adminControls.innerHTML = selectHtml;
                    card.appendChild(adminControls);
                }
                activeContainer.appendChild(card);
            } else if (s.status === 'completed') {
                card.innerHTML = `<h4 style="margin-top:0; color:var(--text-muted);">✔️ ${s.title} <span style="font-size:0.75rem; font-weight:normal; margin-left:5px;">(${dateStr})</span></h4>
                    <p style="color:var(--text-muted); font-size:0.85rem; margin-bottom:0.25rem;">⏱️ ${s.time || 'Día completo'} | 📅 ${s.period.toUpperCase()}</p>
                    <p style="color:var(--text-muted); font-size:0.85rem; margin-bottom:0.25rem;">📊 Métrica: ${s.metric}</p>
                    ${s.cierre ? `<p style="color:var(--text-muted); font-size:0.85rem; margin-bottom:0.25rem;">🎯 Min % Cierre: ${s.cierre}</p>` : ''}
                    <p style="color:var(--text-muted); font-size:0.85rem; margin-bottom:0.5rem;">Premio: ${s.prize}</p>
                    <div style="background:rgba(79,172,254,0.1); color:#4facfe; padding:0.5rem; border-radius:8px; text-align:center; font-weight:bold;">
                        ${s.winner === 'SIN GANADOR' ? '❌ SIN GANADOR' : `👑 Ganador: ${s.winner}`}
                    </div>`;
                if (currentUser && currentUser.role === 'admin') {
                    const controls = document.createElement('div');
                    controls.setAttribute('data-html2canvas-ignore', 'true');
                    controls.style.display = 'flex';
                    controls.style.gap = '0.5rem';
                    controls.style.marginTop = '10px';
                    const editBtn = document.createElement('button');
                    editBtn.className = 'btn-secondary';
                    editBtn.style.cssText = 'flex: 1; padding: 0.4rem; font-size: 0.8rem; color: #3b82f6; border-color: rgba(59, 130, 246, 0.3);';
                    editBtn.innerText = 'Editar ✏️';
                    editBtn.onclick = () => editSpiff(s.id, s.title, s.time, s.period, s.prize, s.metric, s.cierre);
                    const deleteBtn = document.createElement('button');
                    deleteBtn.className = 'btn-secondary';
                    deleteBtn.style.cssText = 'flex: 1; padding: 0.4rem; font-size: 0.8rem; color: #ef4444; border-color: rgba(239, 68, 68, 0.3);';
                    deleteBtn.innerText = 'Eliminar 🗑️';
                    deleteBtn.onclick = () => deleteSpiff(s.id);
                    const archiveBtn = document.createElement('button');
                    archiveBtn.className = 'btn-secondary';
                    archiveBtn.style.cssText = 'flex: 1; padding: 0.4rem; font-size: 0.8rem; color: #f59e0b; border-color: rgba(245, 158, 11, 0.3);';
                    archiveBtn.innerText = 'Archivar 📦';
                    archiveBtn.onclick = () => archiveSpiff(s.id);
                    controls.appendChild(editBtn);
                    controls.appendChild(deleteBtn);
                    controls.appendChild(archiveBtn);
                    card.appendChild(controls);
                }
                const dlBtn = document.createElement('button');
                dlBtn.setAttribute('data-html2canvas-ignore', 'true');
                dlBtn.className = 'btn-secondary';
                dlBtn.style.cssText = 'width: 100%; padding: 0.5rem; margin-top: 10px; font-size: 0.85rem; border-color: rgba(255, 255, 255, 0.2);';
                dlBtn.innerHTML = 'Descargar Foto 📸';
                dlBtn.onclick = () => downloadSpiffImage(s.id);
                card.appendChild(dlBtn);
                completedContainer.appendChild(card);
            } else if (s.status === 'archived') {
                card.innerHTML = `<h4 style="margin-top:0; color:var(--text-muted);">📦 ${s.title} <span style="font-size:0.75rem; font-weight:normal; margin-left:5px;">(${dateStr})</span></h4>
                    <p style="color:var(--text-muted); font-size:0.85rem; margin-bottom:0.25rem;">⏱️ ${s.time || 'Día completo'} | 📅 ${s.period.toUpperCase()}</p>
                    <p style="color:var(--text-muted); font-size:0.85rem; margin-bottom:0.25rem;">📊 Métrica: ${s.metric}</p>
                    ${s.cierre ? `<p style="color:var(--text-muted); font-size:0.85rem; margin-bottom:0.25rem;">🎯 Min % Cierre: ${s.cierre}</p>` : ''}
                    <p style="color:var(--text-muted); font-size:0.85rem; margin-bottom:0.5rem;">Premio: ${s.prize}</p>
                    <div style="background:rgba(255,255,255,0.05); color:var(--text-muted); padding:0.5rem; border-radius:8px; text-align:center; font-weight:bold;">
                        ${s.winner === 'SIN GANADOR' ? '❌ SIN GANADOR' : `👑 Ganador: ${s.winner}`}
                    </div>`;
                if (currentUser && currentUser.role === 'admin') {
                    const controls = document.createElement('div');
                    controls.setAttribute('data-html2canvas-ignore', 'true');
                    controls.style.display = 'flex';
                    controls.style.gap = '0.5rem';
                    controls.style.marginTop = '10px';
                    const unarchiveBtn = document.createElement('button');
                    unarchiveBtn.className = 'btn-secondary';
                    unarchiveBtn.style.cssText = 'flex: 1; padding: 0.4rem; font-size: 0.8rem; color: #10b981; border-color: rgba(16, 185, 129, 0.3);';
                    unarchiveBtn.innerText = 'Desarchivar ♻️';
                    unarchiveBtn.onclick = () => unarchiveSpiff(s.id);
                    const deleteBtn = document.createElement('button');
                    deleteBtn.className = 'btn-secondary';
                    deleteBtn.style.cssText = 'flex: 1; padding: 0.4rem; font-size: 0.8rem; color: #ef4444; border-color: rgba(239, 68, 68, 0.3);';
                    deleteBtn.innerText = 'Eliminar 🗑️';
                    deleteBtn.onclick = () => deleteSpiff(s.id);
                    controls.appendChild(unarchiveBtn);
                    controls.appendChild(deleteBtn);
                    card.appendChild(controls);
                }
                if(archivedContainer) archivedContainer.appendChild(card);
            }
        });
    } catch (e) {
        console.error("Error loading spiffs", e);
    }
}
async function createSpiff() {
    const title = document.getElementById('spiff-title').value;
    const time = document.getElementById('spiff-time').value;
    const period = document.getElementById('spiff-period').value;
    let prize = document.getElementById('spiff-prize').value.trim();
    // Auto-format prize to $X USD
    const prizeMatch = prize.match(/\d+/);
    if (prizeMatch) {
        prize = `$${prizeMatch[0]} USD`;
    }
    let metric = document.getElementById('spiff-metric').value.trim();
    let cierre = document.getElementById('spiff-cierre').value.trim();
    if (/^\d+$/.test(metric)) {
        metric = `Mínimo ${metric} ventas`;
    }
    if (/^\d+$/.test(cierre)) {
        cierre = `${cierre}%`;
    }
    if (!title || !prize || !metric) return alert('Por favor llena el título, premio y métrica.');
    try {
        if (editingSpiffId) {
            await firestore.collection('spiffs').doc(editingSpiffId).update({
                title, time, period, prize, metric, cierre, status: 'active', winner: null // Reactivates if completed
            });
            editingSpiffId = null;
            document.getElementById('spiff-submit-btn').innerText = 'Lanzar Spiff 🔥';
        } else {
            await firestore.collection('spiffs').add({
                title, time, period, prize, metric, cierre, status: 'active', winner: null, createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
        }
        document.getElementById('spiff-title').value = '';
        document.getElementById('spiff-time').value = '';
        document.getElementById('spiff-prize').value = '';
        document.getElementById('spiff-metric').value = '';
        document.getElementById('spiff-cierre').value = '';
        loadSpiffs();
    } catch (e) { console.error(e); alert('Error al crear spiff'); }
}
async function declareSpiffWinner(id) {
    const winner = document.getElementById('winner-' + id).value;
    if (!winner) return alert('Selecciona un ganador primero');
    try {
        await firestore.collection('spiffs').doc(id).update({
            status: 'completed', winner: winner, completedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        loadSpiffs();
    } catch(e) { console.error(e); alert('Error al declarar ganador'); }
}
function archiveSpiff(id) {
    showConfirmModal('¿Estás seguro de que deseas archivar este Spiff? Desaparecerá del historial.', async () => {
        try {
            await firestore.collection('spiffs').doc(id).update({
                status: 'archived', archivedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            loadSpiffs();
        } catch(e) { console.error(e); alert('Error al archivar Spiff'); }
    });
}
function deleteSpiff(id) {
    showConfirmModal('¿Estás seguro de que deseas eliminar este Spiff? Esta acción no se puede deshacer.', async () => {
        try {
            await firestore.collection('spiffs').doc(id).delete();
            loadSpiffs();
        } catch(e) { console.error(e); alert('Error al eliminar Spiff'); }
    });
}
async function unarchiveSpiff(id) {
    try {
        await firestore.collection('spiffs').doc(id).update({
            status: 'completed'
        });
        loadSpiffs();
    } catch(e) { console.error(e); alert('Error al desarchivar Spiff'); }
}
function toggleArchivedSpiffs() {
    const container = document.getElementById('spiffs-archived-container');
    const btn = document.getElementById('btn-toggle-archived');
    if (!container || !btn) return;
    if (container.style.display === 'none') {
        container.style.display = 'grid';
        btn.innerText = 'Ocultar Archivados 📦';
    } else {
        container.style.display = 'none';
        btn.innerText = 'Ver Archivados 📦';
    }
}
function editSpiff(id, title, time, period, prize, metric, cierre) {
    editingSpiffId = id;
    document.getElementById('spiff-title').value = title || '';
    document.getElementById('spiff-time').value = time || '';
    document.getElementById('spiff-period').value = period || 'diario';
    document.getElementById('spiff-prize').value = prize || '';
    document.getElementById('spiff-metric').value = metric || '';
    document.getElementById('spiff-cierre').value = cierre || '';
    document.getElementById('spiff-submit-btn').innerText = 'Guardar Cambios 💾';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}
// === src\lobbies_dashboard.js ===
// --- Lobbies Dashboard ---
let currentLobbiesRange = 'month';
let lobbiesChartInstance = null;
function setLobbiesRange(type) {
    currentLobbiesRange = type;
    document.querySelectorAll('#view-lobbies .dash-range-btn').forEach(btn => btn.classList.remove('active'));
    const btn = document.getElementById(`lobbies-btn-${type}`);
    if (btn) {
        btn.classList.add('active');
        const pill = document.getElementById('lobbies-seg-pill');
        if (pill) {
            pill.style.left = btn.offsetLeft + 'px';
            pill.style.width = btn.offsetWidth + 'px';
        }
    }
    loadLobbiesDashboard();
}
let lastLobbiesRange = null;
async function loadLobbiesDashboard() {
    if (lastLobbiesRange === currentLobbiesRange && currentLobbiesRange) return;
    lastLobbiesRange = currentLobbiesRange;
    try {
        const today = new Date();
        let start = new Date(today);
        let end = new Date(today);
        const type = currentLobbiesRange;
        let label = '';
        if (type === 'today') {
            label = 'Hoy';
        } else if (type === 'yesterday') {
            start.setDate(today.getDate() - 1);
            end = new Date(start);
            label = 'Ayer';
        } else if (type === 'week') {
            const day = start.getDay();
            const diff = start.getDate() - day + (day === 0 ? -6 : 1);
            start.setDate(diff);
            label = 'Esta Semana';
        } else if (type === 'lastWeek') {
            const day = start.getDay();
            const diff = start.getDate() - day + (day === 0 ? -6 : 1);
            start.setDate(diff - 7);
            end = new Date(start);
            end.setDate(start.getDate() + 6);
            label = 'Semana Pasada';
        } else if (type === 'month') {
            start = new Date(today.getFullYear(), today.getMonth(), 1);
            label = 'Este Mes';
        } else if (type === 'lastMonth') {
            start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
            end = new Date(today.getFullYear(), today.getMonth(), 0);
            label = 'Mes Pasado';
        } else if (type === 'last2Months') {
            start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
            label = 'Últimos 2 Meses';
        } else if (type === 'last4Months') {
            start = new Date(today.getFullYear(), today.getMonth() - 3, 1);
            label = 'Últimos 4 Meses';
        } else if (type === 'last6Months') {
            start = new Date(today.getFullYear(), today.getMonth() - 5, 1);
            label = 'Últimos 6 Meses';
        } else if (type === 'year') {
            start = new Date(today.getFullYear(), 0, 1);
            label = 'Este Año';
        }
        const fmt = (d) => {
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${y}-${m}-${day}`;
        };
        const startStr = fmt(start);
        const endStr = fmt(end);
        document.getElementById('lobbies-date-range').innerText = `(${label})`;
        const snap = await firestore.collection('stats')
            .where('date', '>=', startStr)
            .where('date', '<=', endStr)
            .get();
        const lobbyData = {
            'Nizuc': { shots: 0, ventas: 0, ads: 0, reps: {} },
            'Sunrise': { shots: 0, ventas: 0, ads: 0, reps: {} },
            'The Grand': { shots: 0, ventas: 0, ads: 0, reps: {} },
            'Sin Asignar': { shots: 0, ventas: 0, ads: 0, reps: {} }
        };
        snap.forEach(doc => {
            const data = doc.data();
            if (!data.name || !data.date) return;
            const l = data.lobby || 'Sin Asignar';
            if (!lobbyData[l]) {
                lobbyData[l] = { shots: 0, ventas: 0, ads: 0, reps: {} };
            }
            lobbyData[l].shots += (Number(data.shots) || 0);
            lobbyData[l].ventas += (Number(data.ventas) || 0);
            lobbyData[l].ads += (Number(data.ads) || 0);
            if (data.name) {
                if (!lobbyData[l].reps[data.name]) lobbyData[l].reps[data.name] = 0;
                lobbyData[l].reps[data.name] += (Number(data.ventas) || 0);
            }
        });
        const container = document.getElementById('lobbies-cards-container');
        container.innerHTML = '';
        let bestCierre = -1;
        let bestLobby = null;
        const lobbiesArray = Object.keys(lobbyData).filter(k => k !== 'Sin Asignar' || lobbyData[k].shots > 0);
        const metrics = lobbiesArray.map(l => {
            const d = lobbyData[l];
            let cierre = 0;
            if (d.shots > 0) {
                cierre = (d.ventas / d.shots) * 100;
            }
            if (cierre > bestCierre && d.shots > 0 && l !== 'Sin Asignar') {
                bestCierre = cierre;
                bestLobby = l;
            }
            let mvp = "N/A";
            let mvpVentas = 0;
            Object.keys(d.reps).forEach(rep => {
                if (d.reps[rep] > mvpVentas) {
                    mvpVentas = d.reps[rep];
                    mvp = rep;
                }
            });
            return {
                name: l,
                shots: d.shots,
                ventas: d.ventas,
                cierre: cierre,
                mvp: mvpVentas > 0 ? `${mvp} (${mvpVentas} vts)` : "N/A"
            };
        });
        metrics.forEach(m => {
            const isWinner = m.name === bestLobby && m.shots > 0;
            const bgGradient = isWinner ? 'linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(16,185,129,0.02) 100%)' : 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.01) 100%)';
            const borderCol = isWinner ? 'rgba(16,185,129,0.4)' : 'rgba(255,255,255,0.1)';
            const titleCol = isWinner ? '#10b981' : '#fff';
            const shadow = isWinner ? '0 8px 24px rgba(16,185,129,0.1)' : '0 4px 10px rgba(0,0,0,0.2)';
            const icon = isWinner ? '🏆 LÍDER' : '🏨';
            const card = document.createElement('div');
            card.style = `background: ${bgGradient}; border: 1px solid ${borderCol}; border-radius: 16px; padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem; box-shadow: ${shadow};`;
            card.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <h3 style="margin: 0; color: ${titleCol}; font-size: 1.3rem;">${m.name}</h3>
                    <span style="font-size: 0.8rem; font-weight: bold; background: rgba(0,0,0,0.3); padding: 0.3rem 0.6rem; border-radius: 20px; color: ${isWinner ? '#10b981' : 'var(--text-muted)'};">${icon}</span>
                </div>
                <div style="display: flex; justify-content: space-between;">
                    <div>
                        <p style="margin: 0; font-size: 0.8rem; color: var(--text-muted);">Shots</p>
                        <p style="margin: 0; font-size: 1.2rem; font-weight: bold;">${m.shots}</p>
                    </div>
                    <div>
                        <p style="margin: 0; font-size: 0.8rem; color: var(--text-muted);">Ventas</p>
                        <p style="margin: 0; font-size: 1.2rem; font-weight: bold; color: var(--primary);">${m.ventas}</p>
                    </div>
                    <div>
                        <p style="margin: 0; font-size: 0.8rem; color: var(--text-muted);">Cierre</p>
                        <p style="margin: 0; font-size: 1.2rem; font-weight: bold; color: ${isWinner ? '#10b981' : 'var(--text-main)'};">${m.cierre.toFixed(1)}%</p>
                    </div>
                </div>
                <div style="background: rgba(0,0,0,0.2); border-radius: 10px; padding: 0.8rem; margin-top: auto;">
                    <p style="margin: 0; font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px;">MVP del Periodo</p>
                    <p style="margin: 0.2rem 0 0 0; font-size: 0.95rem; font-weight: bold; color: #f59e0b;">⭐ ${m.mvp}</p>
                </div>
            `;
            container.appendChild(card);
        });
        const ctx = document.getElementById('lobbies-chart').getContext('2d');
        if (lobbiesChartInstance) lobbiesChartInstance.destroy();
        const labels = metrics.map(m => m.name);
        const dataShots = metrics.map(m => m.shots);
        const dataVentas = metrics.map(m => m.ventas);
        lobbiesChartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Shots',
                        data: dataShots,
                        backgroundColor: '#4facfe',
                        borderRadius: 4
                    },
                    {
                        label: 'Ventas',
                        data: dataVentas,
                        backgroundColor: '#10b981',
                        borderRadius: 4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: { color: '#a4b0be' }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(255,255,255,0.05)' },
                        ticks: { color: '#a4b0be' }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: '#a4b0be' }
                    }
                }
            }
        });
    } catch (e) {
        console.error("Error loading lobbies", e);
    }
}
const lobbyPatchData = {
    '2026-07-01': ['ERICK', 'PAOLO', 'TONY', 'JP', 'NANCY', 'ANA', 'JOSEFINA', 'NONO', 'MONTSE', 'JAS'],
    '2026-07-02': ['ANA', 'RICARDO', 'NONO', 'RINA', 'ALEX', 'ADRIAN', 'GALAOR', 'ANDRES A', 'BRUNO'],
    '2026-07-03': ['MIKE', 'PATTY', 'RICKY M', 'ANDRES G', 'JOSEFINA', 'TONY', 'CHRIS', 'JOS'],
    '2026-07-04': ['GINA', 'JP', 'TOÑO', 'GALGO R', 'MONTSE', 'TONY', 'GONZALO', 'BONJO', 'ISA', 'JOS', 'JOSEFINA'],
    '2026-07-05': ['BRUNO', 'GALGO R', 'TOÑO', 'SERGIO', 'ERICK', 'JOSEFINA', 'PATTY', 'ANA', 'ANDRES A', 'JOS'],
    '2026-07-06': ['ADRIAN', 'ANDERSON', 'TONY', 'MIKE', 'JP', 'GONZALO', 'GALAOR', 'PAOLO'],
    '2026-07-07': ['RICKY M', 'SERGIO', 'ANDRES A', 'MIKE', 'TOÑO', 'JJ', 'SEBAS', 'CHRIS', 'PAOLO', 'TONY'],
    '2026-07-08': ['GALAOR', 'ALEX', 'ERICK', 'MONTSE', 'NONO', 'PAOLO', 'JOSEFINA', 'ANDRES A', 'ANDERSON'],
    '2026-07-09': ['PAOLO', 'TONY', 'BRUNO', 'JJ', 'ANDERSON', 'BONJO', 'ISA', 'RICARDO', 'JOSEFINA', 'ERICK', 'SERGIO', 'LEO', 'SEBAS'],
    '2026-07-10': ['SERGIO', 'RICARDO', 'MONTSE', 'BRUNO', 'BONJO', 'ERICK', 'ANA', 'GALAOR', 'NONO', 'TONY', 'MIKE', 'PAOLO'],
    '2026-07-11': ['JP', 'CHRIS', 'MICHELLE', 'NANCY', 'TOÑO', 'JOSEFINA', 'ISA', 'ANDERSON', 'RICKY M', 'ADRIAN', 'PAOLO', 'BRUNO'],
    '2026-07-12': ['NANCY', 'NONO', 'ANA', 'GALAOR', 'MONTSE', 'ALEX', 'BONJO', 'MICHELLE', 'GONZALO', 'ADRIAN', 'MIKE', 'PAOLO', 'ISA'],
    '2026-07-13': ['ADRIAN', 'ALEX', 'RICKY M', 'ANDERSON', 'NONO', 'MIKE', 'JP', 'PAOLO', 'JJ', 'ISA'],
    '2026-07-14': ['BRUNO', 'MONTSE', 'MIKE', 'ALEX', 'GONZALO', 'SERGIO', 'TONY', 'ANDRES A', 'PAOLO'],
    '2026-07-15': ['MIKE', 'MONTSE', 'NANCY', 'JJ', 'SEBAS', 'ALEX', 'RICKY M', 'ERICK', 'ADRIAN'],
    '2026-07-16': ['GALAOR', 'RICARDO', 'ADRIAN', 'ERICK', 'JJ', 'SERGIO', 'BONJO', 'ISA', 'JOSEFINA', 'PAOLO', 'GONZALO', 'HITCH'],
    '2026-07-17': ['ANA', 'GALAOR', 'CHRIS', 'SERGIO', 'TONY', 'MICHELLE', 'JOSEFINA', 'BONJO', 'NANCY', 'LEO', 'PAOLO'],
    '2026-07-18': ['NANCY', 'MICHELLE', 'NONO', 'BONJO', 'RICARDO', 'RICKY M', 'ANA', 'MONTSE', 'PAOLO', 'CHRIS', 'TONY', 'ANDERSON', 'TOÑO', 'GALAOR', 'JP', 'LEO'],
    '2026-07-19': ['TOÑO', 'RICKY M', 'MICHELLE', 'ERICK', 'ANDRES A', 'GALAOR', 'TONY', 'BRUNO', 'NONO', 'ADRIAN', 'PAOLO'],
    '2026-07-20': ['CHRIS', 'BONJO', 'GALAOR', 'NONO', 'MONTSE', 'MICHELLE', 'JP', 'RICARDO', 'TONY', 'PAOLO']
};
window.runLobbyPatch = async function() {
    if (!confirm('¿Estás seguro de asignar estos nombres al lobby Sunrise para el mes de Julio? Esto actualizará la base de datos.')) return;
    const btn = document.getElementById('btn-sync-lobbies');
    btn.innerText = 'Sincronizando... (por favor espera)';
        btn.disabled = true;


    try {
        
        let usersSnap;
        try {
            usersSnap = await firestore.collection('users').where('active', '==', 1).get({ source: 'server' });
        } catch (e) {
            try {
                usersSnap = await firestore.collection('users').where('active', '==', 1).get();
            } catch (e2) {
                alert('FIREBASE USERS ERROR: ' + e2.message);
            }
        }

        const activeUsers = [];
        usersSnap.forEach(doc => {
            activeUsers.push(doc.data().name);
        });
        const batchPromises = [];
        for (const [date, names] of Object.entries(lobbyPatchData)) {
            // Find stats docs for this date
            const statsSnap = await firestore.collection('stats').where('date', '==', date).get();
            (statsSnap && statsSnap.forEach ? statsSnap : {forEach:()=>{}}).forEach(doc => {
                const data = doc.data();
                if (data.name) {
                    // Try to match the name loosely
                    const statName = data.name.toUpperCase();
                    let matched = false;
                    for (const n of names) {
                        const targetName = n.toUpperCase();
                        if (statName.includes(targetName) || targetName.includes(statName) || statName === targetName) {
                            matched = true;
                            break;
                        }
                    }
                    if (matched) {
                        // Update to Sunrise
                        batchPromises.push(firestore.collection('stats').doc(doc.id).update({ lobby: 'Sunrise' }));
                    }
                }
            });
        }
        await Promise.all(batchPromises);
        alert(`¡Sincronización completa! Se actualizaron ${batchPromises.length} registros exitosamente.`);
        btn.style.display = 'none'; // Hide button after success
        lastLobbiesRange = null; lastDashStart = null; loadLobbiesDashboard(); // Refresh
    } catch (e) {
        console.error("Error patching lobbies", e);
        alert("Ocurrió un error: " + e.message);
        btn.innerText = 'Reintentar Sincronización';
        btn.disabled = false;
    }
};
const grandPatchData = {
    '2026-07-01': ['BRUNO', 'GALAOR', 'RICKY M', 'PATTY', 'TOÑO', 'RICARDO', 'BONJO', 'ALEX', 'PANCHO'],
    '2026-07-02': ['TONY', 'GONZALO', 'PANCHO', 'ANDRES G', 'JP', 'RICARDO', 'PATTY', 'NANCY', 'GALA', 'MONTSE', 'BRUNO'],
    '2026-07-03': ['GINA', 'ISA', 'PAOLO', 'GALAOR', 'ADRIAN', 'MONTSE', 'BRUNO', 'PANCHO', 'JJ'],
    '2026-07-04': ['SERGIO', 'ERICK', 'JOSEFINA', 'JJ', 'ANA', 'ANDRES A', 'RICKY M', 'PAOLO', 'ALEX', 'GALAOR', 'ANDRES G'],
    '2026-07-05': ['MIKE', 'ISA', 'GONZALO', 'TONY', 'NANCY', 'NONO', 'JP', 'GALA', 'GINA', 'ANDERSON', 'ADRIAN', 'ANDRES G', 'RICARDO'],
    '2026-07-06': ['ERICK', 'ALEX', 'BONJO', 'ANA', 'ANDRES A', 'TOÑO', 'BRUNO', 'RICKY M', 'GONZALO', 'GALAOR', 'JOSEFINA'],
    '2026-07-07': ['RICARDO', 'NANCY', 'NONO', 'GONZALO', 'BRUNO', 'ANDERSON', 'GALA', 'MONTSE', 'GALAOR', 'ISA', 'PANCHO', 'ANDRES G'],
    '2026-07-08': ['BONJO', 'ADRIAN', 'CHRIS', 'GONZALO', 'RICARDO', 'NANCY', 'TONY', 'JJ', 'RICKY M', 'PANCHO'],
    '2026-07-09': ['MIKE', 'GONZALO', 'JP', 'MONTSE', 'MICHELLE', 'ALEX', 'PANCHO'],
    '2026-07-10': ['JP', 'ANDRES A', 'JJ', 'TOÑO', 'ADRIAN', 'ISA', 'RICKY M', 'PANCHO', 'MICHELLE', 'ANDERSON', 'JOSEFINA'],
    '2026-07-11': ['GALA', 'ERICK', 'ANA', 'MIKE', 'NONO', 'SERGIO', 'GALAOR', 'RICARDO', 'ALEX', 'TONY', 'PANCHO'],
    '2026-07-12': ['TOÑO', 'JOSEFINA', 'TONY', 'CHRIS', 'JJ', 'JP', 'ANDRES A', 'ERICK', 'BRUNO', 'ISA', 'SERGIO', 'GALA', 'PANCHO'],
    '2026-07-13': ['ANA', 'ANDRES A', 'BONJO', 'TOÑO', 'TONY', 'GALAOR', 'JOSEFINA', 'MICHELLE', 'JJ', 'PANCHO', 'LEO'],
    '2026-07-14': ['ADRIAN', 'CHRIS', 'JJ', 'ANDERSON', 'JP', 'RICKY M', 'NANCY', 'NONO', 'ERICK', 'GALAOR', 'SEBAS', 'PANCHO', 'JOSEFINA'],
    '2026-07-15': ['ANA', 'ANDERSON', 'TONY', 'SERGIO', 'GALA', 'GONZALO', 'PANCHO', 'RICKY M'],
    '2026-07-16': ['BRUNO', 'ANDRES A', 'MICHELLE', 'PANCHO', 'TOÑO', 'GALA', 'ALEX', 'JP', 'TONY'],
    '2026-07-17': ['NONO', 'BRUNO', 'ISA', 'ANDRES A', 'GALAOR', 'MONTSE', 'TOÑO', 'PANCHO', 'ANDERSON', 'RICARDO', 'ALEX'],
    '2026-07-18': ['GALA', 'JOSEFINA', 'GONZALO', 'JJ', 'ADRIAN', 'ERICK', 'SEBAS', 'ALEX', 'HITCH', 'ISA'],
    '2026-07-19': ['ANDERSON', 'SERGIO', 'JP', 'NANCY', 'HITCH', 'JJ', 'BONJO', 'RICARDO', 'SEBAS', 'GONZALO', 'CHRIS', 'MONTSE'],
    '2026-07-20': []
};
window.runGrandPatch = async function() {
    if (!confirm('¿Estás seguro de asignar estos nombres al lobby The Grand para el mes de Julio? Esto actualizará la base de datos.')) return;
    const btn = document.getElementById('btn-sync-lobbies-grand');
    btn.innerText = 'Sincronizando... (por favor espera)';
        btn.disabled = true;


    try {
        
        let usersSnap;
        try {
            usersSnap = await firestore.collection('users').where('active', '==', 1).get({ source: 'server' });
        } catch (e) {
            try {
                usersSnap = await firestore.collection('users').where('active', '==', 1).get();
            } catch (e2) {
                alert('FIREBASE USERS ERROR: ' + e2.message);
            }
        }

        const activeUsers = [];
        usersSnap.forEach(doc => {
            activeUsers.push(doc.data().name);
        });
        const batchPromises = [];
        for (const [date, names] of Object.entries(grandPatchData)) {
            // Find stats docs for this date
            const statsSnap = await firestore.collection('stats').where('date', '==', date).get();
            (statsSnap && statsSnap.forEach ? statsSnap : {forEach:()=>{}}).forEach(doc => {
                const data = doc.data();
                if (data.name) {
                    // Try to match the name loosely
                    const statName = data.name.toUpperCase();
                    let matched = false;
                    for (const n of names) {
                        const targetName = n.toUpperCase();
                        if (statName.includes(targetName) || targetName.includes(statName) || statName === targetName) {
                            matched = true;
                            break;
                        }
                    }
                    if (matched) {
                        // Update to The Grand
                        batchPromises.push(firestore.collection('stats').doc(doc.id).update({ lobby: 'The Grand' }));
                    }
                }
            });
        }
        await Promise.all(batchPromises);
        alert(`¡Sincronización completa! Se actualizaron ${batchPromises.length} registros exitosamente a The Grand.`);
        btn.style.display = 'none'; // Hide button after success
        lastLobbiesRange = null; lastDashStart = null; loadLobbiesDashboard(); // Refresh
    } catch (e) {
        console.error("Error patching lobbies", e);
        alert("Ocurrió un error: " + e.message);
        btn.innerText = 'Reintentar Sincronización The Grand';
        btn.disabled = false;
    }
};
// === src\cancellations.js ===
// --- Cancellations CRM Module ---
let unsubscribeCancellations = null;
let currentCancellations = [];
let activeCancellationId = null;
async function initCancellations() {
    await setupCancellationsUI();
    loadCancellations();
}
async function setupCancellationsUI() {
    let usersToUse = [];
    if (typeof globalActiveUsers !== 'undefined' && globalActiveUsers && globalActiveUsers.length > 0) {
        usersToUse = globalActiveUsers;
    } else {
        try {
            
        let usersSnap;
        try {
            usersSnap = await firestore.collection('users').where('active', '==', 1).get({ source: 'server' });
        } catch (e) {
            try {
                usersSnap = await firestore.collection('users').where('active', '==', 1).get();
            } catch (e2) {
                alert('FIREBASE USERS ERROR: ' + e2.message);
            }
        }

            usersSnap.forEach(doc => {
                if (doc.data().role !== 'admin') usersToUse.push(doc.data());
            });
        } catch(e) {
            console.error('Error fetching users for CXL filter:', e);
        }
    }
    const repSelect = document.getElementById('cxl-filter-rep');
    if (repSelect) {
        repSelect.innerHTML = '<option value="">Todos los vendedores</option>';
        usersToUse.forEach(u => {
            if (u.name && u.name !== 'EN REPORTE' && u.name !== 'TOTALES') {
                const opt = document.createElement('option');
                opt.value = u.name;
                opt.textContent = u.name;
                repSelect.appendChild(opt);
            }
        });
    }
    // Default date range: show ALL data (no filter by default)
    const startInput = document.getElementById('cxl-filter-start');
    const endInput = document.getElementById('cxl-filter-end');
    if (startInput) startInput.value = '';
    if (endInput) endInput.value = '';
    if (currentUser && currentUser.role === 'rep') {
        if (repSelect) repSelect.style.display = 'none';
    } else {
        if (repSelect) repSelect.style.display = 'inline-block';
    }
}
function loadCancellations() {
    if (unsubscribeCancellations) unsubscribeCancellations();
    const tbody = document.getElementById('cxl-accordion-container');
    if (tbody) tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#888; padding:30px;">Cargando...</td></tr>';
    try {
        let q = firestore.collection('cancellations');
        unsubscribeCancellations = q.onSnapshot(snap => {
                currentCancellations = [];
                snap.forEach(doc => {
                    const data = doc.data();
                    if (currentUser && currentUser.role === 'rep' && data.repName !== currentUser.name) {
                        return; // Skip other reps' CXLs
                    }
                    currentCancellations.push({ id: doc.id, ...data });
                });
                // Sort by repName ascending, then date descending in JS
                currentCancellations.sort((a, b) => {
                    const nameCmp = (a.repName || '').localeCompare(b.repName || '');
                    if (nameCmp !== 0) return nameCmp;
                    return (b.date || '').localeCompare(a.date || '');
                });
                renderCancellationsTable();
            }, err => {
                console.error('Error loading cancellations:', err);
                const tbody = document.getElementById('cxl-accordion-container');
                if (tbody) tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#ef4444; padding:20px;">Error: ' + err.message + '</td></tr>';
            });
    } catch(e) {
        console.error('Exception in loadCancellations:', e);
        if (tbody) tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#ef4444; padding:20px;">Excepcion: ' + e.message + '</td></tr>';
    }
}
function renderCancellationsTable() {
    const container = document.getElementById('cxl-accordion-container');
    if (!container) return;
    const repFilter = document.getElementById('cxl-filter-rep') ? document.getElementById('cxl-filter-rep').value : '';
    const startFilter = document.getElementById('cxl-filter-start') ? document.getElementById('cxl-filter-start').value : '';
    const endFilter = document.getElementById('cxl-filter-end') ? document.getElementById('cxl-filter-end').value : '';
    let filtered = currentCancellations.filter(c => {
        if (repFilter && c.repName !== repFilter) return false;
        if (startFilter && c.date < startFilter) return false;
        if (endFilter && c.date > endFilter) return false;
        return true;
    });
    container.innerHTML = '';
    if (filtered.length === 0) {
        container.innerHTML = '<div style="text-align:center; color:#888; padding:20px;">No hay cancelaciones registradas' + (startFilter || endFilter || repFilter ? ' en este filtro.' : '.') + '</div>';
        return;
    }
    // Group by month
    const groups = {};
    const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
    filtered.forEach(c => {
        let sortKey = '0000-00';
        let monthStr = 'Desconocido';
        if (c.date && c.date.length >= 7) {
            sortKey = c.date.substring(0, 7);
            const parts = c.date.split('-');
            if (parts.length >= 2) {
                const year = parts[0];
                const monthIdx = parseInt(parts[1], 10) - 1;
                monthStr = monthNames[monthIdx] + ' de ' + year;
            }
        }
        if (!groups[sortKey]) groups[sortKey] = { label: monthStr, items: [] };
        groups[sortKey].items.push(c);
    });
    const sortedMonths = Object.keys(groups).sort((a, b) => b.localeCompare(a));
    // Render accordions
    for (const key of sortedMonths) {
        const month = groups[key].label;
        const cxls = groups[key].items;
        const acc = document.createElement('div');
        acc.style.cssText = 'background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 8px; margin-bottom: 10px; overflow: hidden;';
        const header = document.createElement('div');
        header.style.cssText = 'padding: 15px 20px; display: flex; justify-content: space-between; align-items: center; cursor: pointer; background: rgba(0,0,0,0.2); transition: background 0.2s;';
        header.innerHTML = `
            <div style="font-weight: 600; font-size: 1.1rem; color: var(--primary);">🗓️ ${month}</div>
            <div style="background: var(--primary); color: white; padding: 2px 10px; border-radius: 12px; font-size: 0.85rem; font-weight: bold;">${cxls.length} CXLs</div>
        `;
        const body = document.createElement('div');
        body.style.cssText = 'display: none; padding: 10px; border-top: 1px solid rgba(255, 255, 255, 0.05);';
        header.onclick = () => {
            body.style.display = body.style.display === 'none' ? 'block' : 'none';
        };
        // Add table headers inside body
        const table = document.createElement('table');
        table.className = 'data-table';
        table.style.width = '100%';
        table.innerHTML = `
            <thead>
                <tr>
                    <th style="width:120px; text-align:center;">Fecha</th>
                    <th>Vendedor</th>
                    <th>Motivo</th>
                    <th style="width:130px; text-align:center;">Status</th>
                    <th style="width:110px; text-align:center;">Acción</th>
                </tr>
            </thead>
            <tbody></tbody>
        `;
        const tbody = table.querySelector('tbody');
        let lastRep = null;
        cxls.forEach(c => {
            const tr = document.createElement('tr');
            tr.style.cursor = 'pointer';
            tr.onclick = () => openCxlDetails(c.id);
            const statusColor = c.status === 'Recuperada' ? '#10b981' : (c.status === 'Pendiente' ? '#f59e0b' : '#ef4444');
            const isFirstOfRep = (c.repName !== lastRep);
            lastRep = c.repName;
            if (isFirstOfRep) {
                tr.style.borderTop = '1px solid rgba(255, 255, 255, 0.2)';
            }
            const repNameDisplay = `<span style="font-weight:bold; color:var(--primary);">${c.repName || '-'}</span>`;
            tr.innerHTML =
                '<td style="text-align:center;">' + (c.date || '-') + '</td>' +
                '<td>' + repNameDisplay + '</td>' +
                '<td>' + (c.reason || '-') + '</td>' +
                '<td style="text-align:center;"><span style="background:' + statusColor + '20; color:' + statusColor + '; padding:2px 8px; border-radius:12px; font-size:0.8rem;">' + (c.status || 'Pendiente') + '</span></td>' +
                '<td style="text-align:center;"><button class="btn-secondary" style="font-size:0.8rem; padding: 0.2rem 0.5rem;" onclick="event.stopPropagation(); openCxlDetails(\'' + c.id + '\')">Ver</button></td>';
            tbody.appendChild(tr);
        });
        body.appendChild(table);
        acc.appendChild(header);
        acc.appendChild(body);
        container.appendChild(acc);
    }
    // Build summary
    const summaryCounts = {};
    filtered.forEach(c => {
        const name = c.repName || 'Desconocido';
        summaryCounts[name] = (summaryCounts[name] || 0) + 1;
    });
    const summaryContainer = document.getElementById('cxl-summary-container');
    const summaryContent = document.getElementById('cxl-summary-content');
    if (summaryContainer && summaryContent) {
        summaryContainer.style.display = 'block';
        let sumHTML = '';
        const sortedReps = Object.keys(summaryCounts).sort((a, b) => summaryCounts[b] - summaryCounts[a]);
        sortedReps.forEach(rep => {
            sumHTML += `
                <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); padding: 10px; border-radius: 8px; text-align: center;">
                    <div style="font-weight: bold; color: var(--text-main); font-size: 0.95rem;">${rep}</div>
                    <div style="color: var(--danger); font-size: 1.2rem; font-weight: 800; margin-top: 5px;">${summaryCounts[rep]}</div>
                </div>
            `;
        });
        summaryContent.innerHTML = sumHTML;
    }
}
async function openNewCxlModal() {
    document.getElementById('modal-new-cxl').style.display = 'flex';
    document.getElementById('new-cxl-date').value = new Date().toISOString().split('T')[0];
    document.getElementById('new-cxl-reason').value = '';
    const repSelect = document.getElementById('new-cxl-rep');
    repSelect.innerHTML = '<option value="">Selecciona un vendedor...</option>';
    let usersToUse = [];
    if (typeof globalActiveUsers !== 'undefined' && globalActiveUsers && globalActiveUsers.length > 0) {
        usersToUse = globalActiveUsers;
    } else {
        
        let usersSnap;
        try {
            usersSnap = await firestore.collection('users').where('active', '==', 1).get({ source: 'server' });
        } catch (e) {
            try {
                usersSnap = await firestore.collection('users').where('active', '==', 1).get();
            } catch (e2) {
                alert('FIREBASE USERS ERROR: ' + e2.message);
            }
        }

        usersSnap.forEach(doc => {
            if (doc.data().role !== 'admin') usersToUse.push(doc.data());
        });
    }
    usersToUse.forEach(u => {
        if (u.name && u.name !== 'EN REPORTE' && u.name !== 'TOTALES') {
            const opt = document.createElement('option');
            opt.value = u.name;
            opt.textContent = u.name;
            repSelect.appendChild(opt);
        }
    });
}
function closeNewCxlModal() {
    document.getElementById('modal-new-cxl').style.display = 'none';
}
async function saveNewCxl() {
    const repName = document.getElementById('new-cxl-rep').value;
    const date = document.getElementById('new-cxl-date').value;
    const reason = document.getElementById('new-cxl-reason').value;
    if (!repName || !date) {
        alert('El vendedor y la fecha son obligatorios.');
        return;
    }
    const btn = document.getElementById('btn-save-cxl');
        btn.disabled = true;


    btn.innerText = 'Guardando...';
    try {
        await firestore.collection('cancellations').add({
            repName,
            date,
            reason,
            status: 'Pendiente',
            comments: [],
            createdAt: new Date()
        });
        closeNewCxlModal();
    } catch (e) {
        console.error(e);
        alert('Error al guardar: ' + e.message);
    }
    btn.disabled = false;
    btn.innerText = 'Guardar';
}
function openCxlDetails(id) {
    const cxl = currentCancellations.find(c => c.id === id);
    if (!cxl) return;
    activeCancellationId = id;
    document.getElementById('detail-cxl-client').innerText = cxl.clientName || 'Sin Nombre';
    document.getElementById('detail-cxl-rep').innerText = 'Vendedor: ' + cxl.repName;
    document.getElementById('detail-cxl-date').innerText = 'Fecha CXL: ' + cxl.date;
    document.getElementById('detail-cxl-reason').innerText = 'Motivo: ' + (cxl.reason || '-');
    document.getElementById('detail-cxl-status').value = cxl.status || 'Pendiente';
    renderCxlComments(cxl.comments || []);
    document.getElementById('modal-cxl-detail').style.display = 'flex';
}
function closeCxlDetails() {
    document.getElementById('modal-cxl-detail').style.display = 'none';
    activeCancellationId = null;
}
async function updateCxlStatus() {
    if (!activeCancellationId) return;
    const newStatus = document.getElementById('detail-cxl-status').value;
    try {
        await firestore.collection('cancellations').doc(activeCancellationId).update({ status: newStatus });
    } catch(e) {
        console.error(e);
        alert('Error actualizando status: ' + e.message);
    }
}
function renderCxlComments(comments) {
    const container = document.getElementById('cxl-comments-container');
    if (!container) return;
    container.innerHTML = '';
    if (!comments || comments.length === 0) {
        container.innerHTML = '<div style="color:#888; font-size:0.9rem; font-style:italic;">No hay notas aun.</div>';
        return;
    }
    comments.forEach(c => {
        const div = document.createElement('div');
        div.style.cssText = 'background:rgba(255,255,255,0.05); padding:10px; border-radius:8px; margin-bottom:10px;';
        let dateStr = '';
        try {
            const dateObj = c.createdAt ? (c.createdAt.toDate ? c.createdAt.toDate() : new Date(c.createdAt)) : new Date();
            dateStr = dateObj.toLocaleString();
        } catch(e) { dateStr = ''; }
        div.innerHTML =
            '<div style="display:flex; justify-content:space-between; margin-bottom:5px;">' +
            '<strong style="color:var(--primary); font-size:0.85rem;">' + (c.author || 'Usuario') + '</strong>' +
            '<span style="font-size:0.75rem; color:#888;">' + dateStr + '</span>' +
            '</div>' +
            '<div style="font-size:0.95rem; white-space:pre-wrap;">' + c.text + '</div>';
        container.appendChild(div);
    });
    container.scrollTop = container.scrollHeight;
}
async function addCxlComment() {
    if (!activeCancellationId) return;
    const input = document.getElementById('new-cxl-comment');
    const text = input.value.trim();
    if (!text) {
        alert('Por favor escribe una nota primero.');
        return;
    }
    const btn = document.getElementById('btn-add-cxl-comment');
        btn.disabled = true;


    const author = (typeof currentUser !== 'undefined' && currentUser && currentUser.name) ? currentUser.name : 'Admin';
    try {
        const docRef = firestore.collection('cancellations').doc(activeCancellationId);
        const doc = await docRef.get();
        if (doc.exists) {
            const comments = doc.data().comments || [];
            comments.push({ text, author, createdAt: new Date().toISOString() });
            await docRef.update({ comments });
            input.value = '';
            // Update local cache and re-render comments
            const idx = currentCancellations.findIndex(c => c.id === activeCancellationId);
            if (idx !== -1) {
                currentCancellations[idx].comments = comments;
                renderCxlComments(comments);
            }
        }
    } catch(e) {
        console.error(e);
        alert('Error al guardar nota: ' + e.message);
    }
    btn.disabled = false;
}
window.initCancellations = initCancellations;
window.renderCancellationsTable = renderCancellationsTable;
window.openNewCxlModal = openNewCxlModal;
window.closeNewCxlModal = closeNewCxlModal;
window.saveNewCxl = saveNewCxl;
window.openCxlDetails = openCxlDetails;
window.closeCxlDetails = closeCxlDetails;
window.updateCxlStatus = updateCxlStatus;
window.addCxlComment = addCxlComment;
// === src\patch_cxl.js ===
window.runCXLPatch = async function() {
    const cxlData = {
      "2026-01": { "ANDERSON": 11, "MIKE": 1, "PAOLO": 1, "JUANJO JJ": 8, "DUNIA": 1, "ISA": 2, "MICHELLE": 3, "HECTOR": 2, "ANA M": 4, "RENATA": 4, "PATTY": 1, "RICARDO": 1, "ERICK": 3 },
      "2026-02": { "BONJO": 2, "MICHELLE": 1, "SERGIO": 4, "SEBASTIAN": 1, "RENATA": 3, "JUANJO JJ": 1, "ESTEBAN": 1, "LUIS A": 1, "TONY": 8, "RICARDO": 2, "ANDERSON": 2 },
      "2026-03": { "MARIJO B": 1, "MIKE": 2, "ISA": 2, "JOSEFINA": 1, "HECTOR": 1, "SERGIO": 1, "ERICK": 2, "BONJO": 2, "GINA": 2, "ESTEBAN": 2, "RICKY": 1 },
      "2026-04": { "DUNIA": 2, "PATTY": 1, "BONJO": 1, "HECTOR": 1, "RICKY": 1, "NANCY": 1, "ISA": 2 },
      "2026-05": { "NANCY": 1, "ANA M": 4, "TONY": 1, "MONTSE": 1, "MIKE": 1, "PAOLO": 2, "GALA": 3, "ESTEBAN": 1 },
      "2026-06": { "ISA": 1, "ANDRES G": 1, "JOSEFINA": 1, "ADRIAN": 1, "RICKY": 2, "MICHELLE": 1, "CHRIS": 4, "ANDRES A": 1 }
    };
    if (!confirm('Patch CXL from Jan to June?')) return;
    try {
        let batchPromises = [];
        for (const [month, reps] of Object.entries(cxlData)) {
            const dateStr = month + '-28';
            for (const [rep, cxlCount] of Object.entries(reps)) {
                const docId = rep + '_' + dateStr;
                const p = firestore.collection('stats').doc(docId).set({
                    name: rep,
                    date: dateStr,
                    month: month,
                    cxl: cxlCount,
                    shots: 0,
                    ventas: 0,
                    ads: 0,
                    links: 0,
                    updatedAt: new Date()
                }, { merge: true });
                batchPromises.push(p);
            }
        }
        await Promise.all(batchPromises);
        alert('CXL Patched successfully!');
    } catch(e) {
        console.error(e);
        alert('Error: ' + e.message);
    }
}
