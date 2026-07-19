const fs = require('fs');
let content = fs.readFileSync('index.html', 'utf8');

// Regex replace because exact spacing might vary
// We want to replace the whole <div> block that contains the title
let match = content.match(/<div style="display: flex; justify-content: flex-end; align-items: center; border-bottom: 1px solid var\(--border-color\); padding-bottom: 1rem; margin-bottom: 2rem;">[\s\S]*?<\/div>/);

if (match) {
    const replacement = `<div style="position: relative; text-align: center; border-bottom: 1px solid var(--border-color); padding-bottom: 1.5rem; margin-bottom: 2rem;">
                  <h2 style="font-size: 1.6rem; color: var(--text-main); margin: 0 auto; font-family: 'Sora', sans-serif; font-weight: 700; letter-spacing: -0.5px;">¿En qué lobby vas a operar hoy?</h2>
                  <button id="btnCancelLobby" style="position: absolute; top: 50%; right: 0; transform: translateY(-50%); background: transparent; border: none; color: var(--text-muted); font-size: 1.4rem; cursor: pointer; line-height: 1; padding: 4px 8px; border-radius: 6px; transition: color 0.2s;" onmouseover="this.style.color='var(--text-main)'" onmouseout="this.style.color='var(--text-muted)'">&times;</button>
              </div>`;
    
    content = content.replace(match[0], replacement);
    fs.writeFileSync('index.html', content, 'utf8');
    console.log('Title centered successfully');
} else {
    console.log('Could not find the target block');
}
