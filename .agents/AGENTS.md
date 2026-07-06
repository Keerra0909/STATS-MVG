# Reglas del Proyecto Powerline

- DespuÃ©s de realizar cualquier cambio en el cÃ³digo y hacer el despliegue a Firebase, **DEBES** siempre hacer un commit y empujar los cambios a Github (`git add . ; git commit -m "..." ; git push`). Github es la fuente principal de la verdad para este proyecto.

## Despliegue Automático
Siempre que realices cambios en el código de este proyecto, debes ejecutar automáticamente el script desplegar_cambios.bat para subir los cambios a Firebase, y empujar los cambios a GitHub (git push). El usuario no debe hacer esto manualmente.

- **JavaScript Variable Scoping & Code Injection**: When injecting new code or replacing file content in JavaScript, explicitly check the scope of the target function to ensure no let or const variables are being redeclared (which causes Uncaught SyntaxError). Always prefer unique, descriptive variable names (e.g., workerSpecificRules over wRules) to prevent accidental scope clobbering in large files.

- **Deployment Rule**: ALL HTML/JS changes must be deployed using \deploy.ps1\. This script now handles cache busting, GitHub pushing, AND Firebase deployment. Do NOT run \desplegar_cambios.bat\ manually anymore, \deploy.ps1\ is the single source of truth for deployments.


## UTF-8 Encoding Rule (CRITICAL - Never Break This)
- **ALWAYS** use `-Encoding UTF8` when reading OR writing files in PowerShell. Missing this causes Spanish characters (ñ, á, é, í, ó, ú, ¿, ¡) to corrupt into garbage like `ÃƒÆ'Ã‚Â³`.
