import re

with open('generator.js', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Replace findBestWorker and remove pickFromTop initialization
new_helper = """
            // NUEVA FUNCIÓN: Encontrar al trabajador de forma EQUITATIVA por número de turnos en el lobby
            let findBestWorker = (targetLobby, checkFn) => {
                let bestScore = Infinity;
                let sIndex = -1;
                
                let vetsInLobby = 0;
                for (let k = 0; k < sellers.length; k++) {
                    let s = sellers[k];
                    if (generatedSchedule[s.name] && generatedSchedule[s.name][d] && generatedSchedule[s.name][d].lobby === targetLobby) {
                        if (s.seniority >= 6) vetsInLobby++;
                    }
                }
                let needsVeteran = (vetsInLobby === 0);

                for (let j = 0; j < availableWorkers.length; j++) {
                    let wName = availableWorkers[j].name;
                    let wSen = availableWorkers[j].seniority || 0;
                    if (checkFn(wName)) {
                        let count = stats[wName].lobbies[targetLobby] || 0;
                        let isRookie = wSen < 6;
                        
                        // Equitativo: count * 1000
                        // Evitar puros novatos: penalización de 500 si se necesita veterano y es novato.
                        // Flexible (no 50/50): empate aleatorio.
                        let score = count * 1000 + (needsVeteran && isRookie ? 500 : 0) + Math.random();
                        
                        if (score < bestScore) {
                            bestScore = score;
                            sIndex = j;
                        }
                    }
                }
                return sIndex;
            };
"""

pattern_helper = r'let pickFromTop = true;[\s\S]*?return sIndex;\s*\};'
content = re.sub(pattern_helper, new_helper.strip(), content)

# 2. Remove all `pickFromTop = !pickFromTop;`
content = re.sub(r'\s*pickFromTop = !pickFromTop;', '', content)

# 3. Remove FASE 4.5
fase45_pattern = r'\s*// FASE 4\.5: Re-balanceo Equitativo[\s\S]*?(?=//[^\n]*FASE 5)'
content = re.sub(fase45_pattern, '\n\n        ', content)

with open('generator.js', 'w', encoding='utf-8') as f:
    f.write(content)
