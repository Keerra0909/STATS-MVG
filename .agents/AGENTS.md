# Reglas del Proyecto Powerline

- Después de realizar cualquier cambio en el código y hacer el despliegue a Firebase, **DEBES** siempre hacer un commit y empujar los cambios a Github (`git add . ; git commit -m "..." ; git push`). Github es la fuente principal de la verdad para este proyecto.

## Despliegue Autom�tico
Siempre que realices cambios en el c�digo de este proyecto, debes ejecutar autom�ticamente el script desplegar_cambios.bat para subir los cambios a Firebase, y empujar los cambios a GitHub (git push). El usuario no debe hacer esto manualmente.

- **JavaScript Variable Scoping & Code Injection**: When injecting new code or replacing file content in JavaScript, explicitly check the scope of the target function to ensure no let or const variables are being redeclared (which causes Uncaught SyntaxError). Always prefer unique, descriptive variable names (e.g., workerSpecificRules over wRules) to prevent accidental scope clobbering in large files.

- **Deployment Rule**: ALL HTML/JS changes must be deployed using \deploy.ps1\. This script now handles cache busting, GitHub pushing, AND Firebase deployment. Do NOT run \desplegar_cambios.bat\ manually anymore, \deploy.ps1\ is the single source of truth for deployments.


## UTF-8 Encoding Rule (CRITICAL - Never Break This)
- **ALWAYS** use `-Encoding UTF8` when reading OR writing files in PowerShell. Missing this causes Spanish characters (�, �, �, �, �, �, �, �) to corrupt into garbage like `Ã�'Â³`.


## Project Architecture Context
- **Live Table:** Managed entirely by pp.js and displayed in index.html. Uses Firebase path sessions/ (Note: 'THE GRAND' live path maps to 'THE GRAND V2').
- **Historical Data:** Handled by historico_v2.js and historico.html. Pulls from history_sessions/ and historico/.
- **Generator:** generator.js handles automatic schedule building based on Afectos (volume) and Tiers. It uses round-robin assignment to balance lobbies.
- **Requests:** peticiones_v3.js handles requests (days off, vacations).

## End of Session Protocol
At the end of every coding session, agents MUST:
1. Ensure all changes are thoroughly tested.
2. Run .\deploy.ps1 to deploy to Firebase and push to GitHub.
3. Document any structural or architectural changes in this AGENTS.md file so future sessions have up-to-date context.



## CRITICAL RULES
- DO NOT PUSH ANYTHING LIVE UNTIL EXPLICITLY TOLD BY THE USER. ALL CHANGES MUST BE LOCAL ONLY.

- IF ASKED TO FIX BUGS INVOLVING FIREBASE OR LOGIC THAT WRITES TO LIVE DATABASE, ALWAYS PROMPT THE USER WITH A WARNING BEFORE PROCEEDING.
## Troubleshooting Deployment
- When the user states they cannot see recent changes, ALWAYS check if the GitHub Action deployment failed. If it failed, manually run 
px firebase deploy --only hosting --project powerline-mvg --non-interactive from the user's local terminal to bypass GitHub Actions.
- Remember that iPads and mobile devices aggressively cache HTML/JS. If the deployment succeeded but the user still sees old code, it's a caching issue.
