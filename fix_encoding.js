const fs = require('fs');
const files = ['vendedores.html', 'historico.html'];

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    
    // Reverse the bad replacements from D[^\w]as
    content = content.replace(/Dashboard/g, 'dashboard');
    content = content.replace(/Dash/g, 'dash');
    content = content.replace(/SeleccionaDas/g, 'Seleccionadas');
    content = content.replace(/archivaDas/g, 'archivadas');
    content = content.replace(/ArchivaDas/g, 'Archivadas');
    content = content.replace(/SolicitaDas/g, 'Solicitadas');
    
    // Fix the real mojibake
    content = content.replace(/Das/g, 'Días');
    content = content.replace(/das/g, 'días');
    content = content.replace(/rpida/g, 'rápida');
    content = content.replace(/Seleccin/g, 'Selección');
    content = content.replace(/Mic/g, 'Mié'); // Just in case
    content = content.replace(/Sb/g, 'Sáb');
    content = content.replace(/Peticin/g, 'Petición');
    content = content.replace(/Aade/g, 'Añade');
    content = content.replace(/algn/g, 'algún');
    content = content.replace(/Accin/g, 'Acción');
    content = content.replace(/Gestin/g, 'Gestión');
    
    // The previous agent's DA-as stuff
    content = content.replace(/DA-as/g, 'Días');
    content = content.replace(/rApida/g, 'rápida');
    content = content.replace(/SelecciA3n/g, 'Selección');
    content = content.replace(/PeticiA3n/g, 'Petición');
    content = content.replace(/AcciA3n/g, 'Acción');
    content = content.replace(/GestiA3n/g, 'Gestión');
    content = content.replace(/MiAc/g, 'Mié');
    content = content.replace(/SAb/g, 'Sáb');
    content = content.replace(/AAade/g, 'Añade');
    content = content.replace(/algAn/g, 'algún');
    
    fs.writeFileSync(file, content, 'utf8');
});
console.log("Done");
