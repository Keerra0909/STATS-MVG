const fs = require('fs');

function applyOption3(content, isHtml) {
    // Both files have similar blocks for QUOTE OF THE DAY
    const regexLeftQuote = /<!-- QUOTE OF THE DAY a la izquierda -->[\s\S]*?<\/div>/;
    
    // First, remove the old quote from inside the action-bar
    content = content.replace(regexLeftQuote, '');
    
    // Then, insert the new Quote of the Day right before POWERLINE MVG
    // In index.html it's <!-- POWERLINE MVG como tÃ-tulo de secciÃ³n -->
    // In peticiones.js it's <!-- POWERLINE MVG como ttulo de seccin --> or similar
    const regexTitle = /(<!-- POWERLINE MVG como [^\n]+ -->)/;
    
    const newQuoteHtml = `<!-- QUOTE OF THE DAY (OPCION 3) -->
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
        
        $1`;
        
    return content.replace(regexTitle, newQuoteHtml);
}

['index.html', 'peticiones.js'].forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    content = applyOption3(content, file.endsWith('.html'));
    
    // Also change justify-content in action-bar to flex-end so buttons go right
    // since we removed the left-aligned quote
    content = content.replace(/justify-content:\s*space-between;/g, 'justify-content: flex-end;');
    
    fs.writeFileSync(file, content, 'utf8');
    console.log('Patched ' + file);
});
