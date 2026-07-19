const fs = require('fs');

const glob = require('fs').readdirSync('.');

const htmlFiles = glob.filter(f => f.endsWith('.html'));



htmlFiles.forEach(file => {

    let content = fs.readFileSync(file, 'utf8');

    let changed = false;

    

    let newContent = content.replace(

        /<button id="btnDescargarHorario" onclick="exportarHorarioImagen\(\)" class="btn" style="[^"]*">[^<]+<\/button>/g,

        '<button id="btnDescargarHorario" onclick="exportarHorarioImagen()" class="btn" style="background: transparent; border: 1px solid #10b981; color: #10b981; font-weight: bold; display: none; padding: 0.5rem 1rem; border-radius: 6px;">&#x1F4F8; Exportar a WhatsApp</button>'

    );

    if (newContent !== content) { changed = true; content = newContent; }

    

    newContent = content.replace(

        /<button id="btnGenerarHorario" class="btn" style="[^"]*">[^<]+<\/button>/g,

        '<button id="btnGenerarHorario" class="btn" style="background: transparent; border: 1px solid #eab308; color: #eab308; font-weight: bold; display: none; padding: 0.5rem 1rem; border-radius: 6px;">&#x26A1; Generar Horario</button>'

    );

    if (newContent !== content) { changed = true; content = newContent; }

    

    newContent = content.replace(

        /<button id="btnGuardarBorrador" onclick="saveDraftHorario\(\)" class="btn" style="[^"]*">[^<]+<\/button>/g,

        '<button id="btnGuardarBorrador" onclick="saveDraftHorario()" class="btn" style="background: transparent; border: 1px solid #06b6d4; color: #06b6d4; font-weight: bold; display: none; padding: 0.5rem 1rem; border-radius: 6px;">&#x1F4BE; Guardar Borrador</button>'

    );

    if (newContent !== content) { changed = true; content = newContent; }

    

    newContent = content.replace(

        /<button id="btnPublicarHorario" onclick="saveAndPublishHorario\(\)" class="btn" style="[^"]*">[^<]+<\/button>/g,

        '<button id="btnPublicarHorario" onclick="saveAndPublishHorario()" class="btn" style="background: transparent; border: 1px solid #ec4899; color: #ec4899; font-weight: bold; display: none; padding: 0.5rem 1rem; border-radius: 6px;">&#x1F4E2; Publicar Horario</button>'

    );

    if (newContent !== content) { changed = true; content = newContent; }

    

    if (changed) {

        fs.writeFileSync(file, content, 'utf8');

        console.log('Patched outline colors in ' + file);

    }

});

