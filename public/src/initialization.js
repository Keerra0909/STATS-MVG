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
        // Always recalculate ventas from individual fields to avoid double-counting links
        const singles    = Number(d.singles)    || 0;
        const dobles     = Number(d.dobles)     || 0;
        const triples    = Number(d.triples)    || 0;
        const cuadruples = Number(d.cuadruples) || 0;
        const quintuples = Number(d.quintuples) || 0;
        const arpones    = Number(d.arpones)    || 0;
        const dAds       = Number(d.ads)        || 0;
        const dLinks     = Number(d.links)      || 0;
        const storedV    = Number(d.ventas)     || 0;
        const breakdownSum = singles + dobles + triples + cuadruples + quintuples + arpones + dAds;
        const hasBreakdown = breakdownSum > 0 || storedV === 0;
        // Detect if links were already baked into storedV (bug from brief period) - if so, don't add them again
        const linksAlreadyInVentas = !hasBreakdown && (storedV === breakdownSum + dLinks);
        ventas += hasBreakdown
            ? (breakdownSum + dLinks)
            : linksAlreadyInVentas ? storedV : (storedV + dLinks);
        ads   += dAds;
        links += dLinks;
        cxl   += (Number(d.cxl) || 0);
    });
    
    const docId = `${cleanName}_${month}`;
    await firestore.collection('stats_monthly').doc(docId).set({
        name: realName,
        month: month,
        shots, ventas, ads, links, cxl
    }, { merge: true });
}

// Admins temporales (Cancún): entran con su mismo PIN y rol admin para captura diaria
const TEMP_ADMIN_USERS = new Set(['ADMIN', 'PAOLO', 'HITCH', 'ANDRES G', 'PANCHO']);

function isAuthorizedAdminName(rawName) {
    const normalized = String(rawName || '').trim().toUpperCase().replace(/\.+$/, '');
    return TEMP_ADMIN_USERS.has(normalized);
}

function handleAuthState() {
    currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) {
        document.getElementById('btn-logout').style.display = 'none';
        navigate('login');
        return;
    }

    if (isAuthorizedAdminName(currentUser.name) && currentUser.role !== 'admin') {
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
            const assignedRole = isAuthorizedAdminName(finalName) ? 'admin' : 'rep';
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


