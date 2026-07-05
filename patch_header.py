import re

# 1. Update index.html
with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Replace lobbyBadge inline styles to remove the old button look
old_btn = r'<button id="lobbyBadge"[^>]*>.*?</button>'
new_btn = r'<button id="lobbyBadge" style="background: transparent; border: none; padding: 0; margin: 0; cursor: pointer; outline: none; display: none;"></button>'
html = re.sub(old_btn, new_btn, html, flags=re.DOTALL)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)

# 2. Update auth.js to inject the exact HTML
with open('auth.js', 'r', encoding='utf-8') as f:
    auth_js = f.read()

# We need to replace the badge.innerHTML assignment we did before
old_auth = r'badge\.innerHTML = `<span class="header-lobby-pill">.*?if \(lobby === \'THE GRAND\'\) \{.*?\}'
new_auth = """        badge.innerHTML = `<div class="header-lobby-pill" style="display:flex; align-items:center; gap:8px;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg> 
            <span>${lobby}</span> 
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"></polyline><polyline points="23 20 23 14 17 14"></polyline><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"></path></svg>
        </div>`;
        const pill = badge.querySelector('.header-lobby-pill');
        if (lobby === 'NIZUC') {
            pill.style.borderColor = '#38bdf8'; pill.style.color = '#38bdf8'; pill.style.boxShadow = '0 0 10px rgba(56,189,248,0.2)';
        } else if (lobby === 'SUNRISE') {
            pill.style.borderColor = '#fb7185'; pill.style.color = '#fb7185'; pill.style.boxShadow = '0 0 10px rgba(251,113,133,0.2)';
        } else if (lobby === 'THE GRAND') {
            pill.style.borderColor = '#fbbf24'; pill.style.color = '#fbbf24'; pill.style.boxShadow = '0 0 10px rgba(251,191,36,0.2)';
        }"""

auth_js = re.sub(old_auth, new_auth, auth_js, flags=re.DOTALL)

with open('auth.js', 'w', encoding='utf-8') as f:
    f.write(auth_js)

# 3. Update app.ts for "En línea" wifi
with open('app.ts', 'r', encoding='utf-8') as f:
    app_ts = f.read()

# Replace "Conectado" with the wifi icon + "En línea"
old_con = 'connectionText.textContent = "Conectado";'
new_con = 'connectionText.innerHTML = \'<svg width="16" height="16" style="vertical-align: middle; margin-right: 4px;" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.55a11 11 0 0 1 14.08 0"></path><path d="M1.42 9a16 16 0 0 1 21.16 0"></path><path d="M8.53 16.11a6 6 0 0 1 6.95 0"></path><line x1="12" y1="20" x2="12.01" y2="20"></line></svg><span style="color: #10b981; font-weight: bold;">En l&iacute;nea</span>\';'

app_ts = app_ts.replace(old_con, new_con)

# Remove the red dot when online
old_dot = "connectionStatus.classList.add('online');"
new_dot = "connectionStatus.classList.add('online');\n        const dot = document.querySelector('.status-dot');\n        if(dot) dot.style.display = 'none';"

app_ts = app_ts.replace(old_dot, new_dot)

with open('app.ts', 'w', encoding='utf-8') as f:
    f.write(app_ts)

print("SUCCESS: Header patched.")
