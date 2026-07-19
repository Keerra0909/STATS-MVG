const fs = require('fs');
const jsdom = require('jsdom');
const { JSDOM } = jsdom;

const html = fs.readFileSync('historico.html', 'utf8');

try {
    const dom = new JSDOM(html);
    const doc = dom.window.document;
    
    const manualModal = doc.getElementById('manualModal');
    console.log('manualModal exists:', !!manualModal);
    
    // Find the button
    const buttons = doc.querySelectorAll('button');
    let manualBtn = null;
    for(let b of buttons) {
        if(b.textContent.includes('Nueva Petic')) {
            manualBtn = b;
            break;
        }
    }
    console.log('Manual Button exists:', !!manualBtn);
    if(manualBtn) {
        console.log('Button onclick attr:', manualBtn.getAttribute('onclick'));
    }
    
    const estanciasBtn = doc.querySelector('#btnSaveEstancia');
    console.log('btnSaveEstancia exists:', !!estanciasBtn);
    
} catch(e) {
    console.error('Error:', e);
}
