// --- Rep Weekly View ---
// Bloqueo temporal de captura/edición para vendedores (solo lectura hasta nuevo aviso)
const REP_STATS_READONLY = true;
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
        const isLocked = !!stat || isFuture || REP_STATS_READONLY;
        const disabledAttr = isLocked ? 'disabled' : '';
        
        const numEdits = stat ? (stat.edits || 0) : 0;
        
        let btnHtml = '';
        if (isFuture) {
            btnHtml = `<span style="color: var(--text-muted); font-size: 0.8rem; font-style: italic;">Próximamente</span>`;
        } else if (REP_STATS_READONLY) {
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
            <td style="text-align: center; font-weight: bold; color: var(--primary); vertical-align: middle;" id="rep-visual-vts-${i}">${stat ? (() => { const s=stat.singles||0,d=stat.dobles||0,t=stat.triples||0,c=stat.cuadruples||0,q=stat.quintuples||0,a=stat.ads||0,ar=stat.arpones||0,l=stat.links||0; return s+d+t+c+q+a+ar+l || stat.ventas || 0; })() : 0}</td>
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
        // Helper: always recalculate ventas from individual fields to avoid double-counting links
        function calcVentas(d) {
            const singles    = Number(d.singles)    || 0;
            const dobles     = Number(d.dobles)     || 0;
            const triples    = Number(d.triples)    || 0;
            const cuadruples = Number(d.cuadruples) || 0;
            const quintuples = Number(d.quintuples) || 0;
            const arpones    = Number(d.arpones)    || 0;
            const ads        = Number(d.ads)        || 0;
            const links      = Number(d.links)      || 0;
            const storedV    = Number(d.ventas)     || 0;
            const hasBreakdown = (singles + dobles + triples + cuadruples + quintuples + arpones + ads) > 0 || storedV === 0;
            return hasBreakdown
                ? (singles + dobles + triples + cuadruples + quintuples + arpones + ads + links)
                : (storedV + links);
        }

        // Current Week
        let semVentas = 0, semShots = 0, semCxl = 0, semSpiff = 0;
        results.forEach(result => {
            const stat = result.stat;
            if (stat) {
                semVentas += calcVentas(stat);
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
            prevVentas += calcVentas(data);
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
            monthVentas += calcVentas(data);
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
    if (REP_STATS_READONLY) {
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
    if (REP_STATS_READONLY) {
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


let yoyData = { prev: {}, curr: {} };
let yoyCurrentYear = new Date().getFullYear();
let yoyLoadedForUser = null;

async function loadYearOverYearComparison(realName) {
    if (yoyLoadedForUser === realName) return;

    const loadingEl = document.getElementById('yoy-loading');
    const tableEl = document.getElementById('yoy-table');

    if (loadingEl) loadingEl.style.display = 'block';
    if (tableEl) tableEl.style.opacity = '0.3';

    yoyCurrentYear = new Date().getFullYear();
    const prevYear = yoyCurrentYear - 1;

    // Initialize empty buckets for both years
    yoyData = { prev: {}, curr: {} };
    for (let i = 1; i <= 12; i++) {
        const m = String(i).padStart(2, '0');
        yoyData.prev[prevYear + '-' + m] = { ventas: 0, shots: 0, ads: 0, links: 0 };
        yoyData.curr[yoyCurrentYear + '-' + m] = { ventas: 0, shots: 0, ads: 0, links: 0 };
    }

    try {
        // Query raw stats directly — covers ALL history regardless of stats_monthly
        const snap = await firestore.collection('stats')
            .where('name', '==', realName)
            .where('date', '>=', prevYear + '-01-01')
            .where('date', '<=', yoyCurrentYear + '-12-31')
            .get();

        console.log('[YoY] raw stats docs for', realName, ':', snap.size);

        snap.forEach(doc => {
            const data = doc.data();
            if (!data.date) return;
            const month = data.date.substring(0, 7); // YYYY-MM

            const vts = (data.singles || 0) + (data.dobles || 0) + (data.triples || 0) +
                        (data.cuadruples || 0) + (data.quintuples || 0) +
                        (data.arpones || 0) + (data.ads || 0) + (data.links || 0);
            const shots = data.shots || 0;
            const ads = data.ads || 0;
            const links = data.links || 0;

            if (yoyData.prev[month] !== undefined) {
                yoyData.prev[month].ventas += vts;
                yoyData.prev[month].shots += shots;
                yoyData.prev[month].ads += ads;
                yoyData.prev[month].links += links;
            } else if (yoyData.curr[month] !== undefined) {
                yoyData.curr[month].ventas += vts;
                yoyData.curr[month].shots += shots;
                yoyData.curr[month].ads += ads;
                yoyData.curr[month].links += links;
            }
        });

        yoyLoadedForUser = realName;
    } catch (e) {
        console.error("Error loading YoY stats:", e);
    } finally {
        if (loadingEl) loadingEl.style.display = 'none';
        if (tableEl) tableEl.style.opacity = '1';
        renderYoYTable();
    }
}

window.renderYoYTable = function() {
    const tbody = document.getElementById('yoy-table-body');
    const metricEl = document.getElementById('yoy-metric-select');
    const metric = metricEl ? metricEl.value : 'ventas';
    
    if (!tbody) {
        // Retry in 300ms in case the view is still loading
        setTimeout(window.renderYoYTable, 300);
        return;
    }
    
    const prevYear = yoyCurrentYear - 1;
    const colPrev = document.getElementById('yoy-col-prev');
    const colCurr = document.getElementById('yoy-col-curr');
    if (colPrev) colPrev.innerText = prevYear;
    if (colCurr) colCurr.innerText = yoyCurrentYear;
    
    const monthNames = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
    const currentMonth = new Date().getMonth() + 1;
    
    let html = '';
    for (let i = 1; i <= 12; i++) {
        const m = String(i).padStart(2, '0');
        const prevKey = prevYear + '-' + m;
        const currKey = yoyCurrentYear + '-' + m;
        
        const prevData = yoyData.prev[prevKey] || {};
        const currData = yoyData.curr[currKey] || {};
        
        let prevVal = 0, currVal = 0;
        if (metric === 'cierre') {
            const pShots = prevData.shots || 0;
            const pVts = prevData.ventas || 0;
            prevVal = pShots > 0 ? parseFloat(((pVts / pShots) * 100).toFixed(1)) : 0;
            const cShots = currData.shots || 0;
            const cVts = currData.ventas || 0;
            currVal = cShots > 0 ? parseFloat(((cVts / cShots) * 100).toFixed(1)) : 0;
        } else {
            prevVal = prevData[metric] || 0;
            currVal = currData[metric] || 0;
        }
        
        const diff = parseFloat((currVal - prevVal).toFixed(1));
        const isFuture = i > currentMonth;
        
        const fmtVal = (v) => metric === 'cierre' ? v + '%' : v;
        
        let diffHtml = '<span style="color: var(--text-muted);">-</span>';
        if (!isFuture || currVal > 0) {
            if (diff > 0) {
                diffHtml = '<span style="color: var(--success); font-weight: bold;">+' + fmtVal(diff) + '</span>';
            } else if (diff < 0) {
                diffHtml = '<span style="color: var(--danger); font-weight: bold;">' + fmtVal(diff) + '</span>';
            } else if (currVal > 0 || prevVal > 0) {
                diffHtml = '<span style="color: var(--text-muted);">=</span>';
            }
        }
        
        const cValDisplay = (isFuture && currVal === 0) 
            ? '<span style="color: var(--text-muted);">-</span>' 
            : fmtVal(currVal);
        
        html += '<tr><td><strong>' + monthNames[i-1] + '</strong></td>'
            + '<td style="text-align:center;">' + fmtVal(prevVal) + '</td>'
            + '<td style="text-align:center;">' + cValDisplay + '</td>'
            + '<td style="text-align:center;">' + diffHtml + '</td></tr>';
    }
    
    console.log('[YoY] renderYoYTable called. tbody:', !!tbody, 'html rows:', html.split('<tr>').length - 1);
    tbody.innerHTML = html;
};
