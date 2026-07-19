const fs = require('fs');
let content = fs.readFileSync('vendedores.html', 'utf8');

const regex = /<span>Enviar Petici.*?0\.5rem;"><\/i>/;
if (content.match(regex)) {
    content = content.replace(regex, '<span>Enviar Petición</span>');
    fs.writeFileSync('vendedores.html', content, 'utf8');
    console.log('Fixed button text in vendedores.html');
} else {
    console.log('Could not find regex match');
}
