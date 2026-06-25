import re

with open('generator.js', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add Max Lobby logic to canBeInLobby
can_be_in_lobby_addition = """
                let limitMaxGrand = parseInt(limites.maxGrand) || 3;
                let limitMaxSunrise = parseInt(limites.maxSunrise) || 3;
                if (lobbyName === 'THE GRAND' && stats[workerName] && stats[workerName].lobbies['THE GRAND'] >= limitMaxGrand) return false;
                if (lobbyName === 'SUNRISE' && stats[workerName] && stats[workerName].lobbies['SUNRISE'] >= limitMaxSunrise) return false;
"""
content = re.sub(r'(// REGLA NIZUC 1 DIA)', can_be_in_lobby_addition + r'\n                \1', content)

# 3. Add Exceptions logic to findBestWorker
exceptions_logic = """
                    let wSen = availableWorkers[j].seniority || 0;
                    let isRookie = wSen < 6;
                    if (limites.excepcionesAntiguedad) {
                        let exc = limites.excepcionesAntiguedad.find(e => e.name === wName);
                        if (exc) {
                            if (exc.force === 'VETERANO') isRookie = false;
                            if (exc.force === 'NOVATO') isRookie = true;
                        }
                    }
"""
content = re.sub(r'let wSen = availableWorkers\[j\]\.seniority \|\| 0;\s*let isRookie = wSen < 6;', exceptions_logic, content)

# 4. Phase 5 Block Swaps that break limits
phase5_check = """
                        let lobbyA = cellA.lobby, lobbyB = cellB.lobby;
                        if (lobbyA !== lobbyB) {
                            if (lobbyB === 'NIZUC' && stats[sA.name].lobbies['NIZUC'] >= 1) continue;
                            if (lobbyA === 'NIZUC' && stats[sB.name].lobbies['NIZUC'] >= 1) continue;
                            
                            // NO ROMPER LIMITES DE ORO
                            let limitMaxGrand = parseInt(limites.maxGrand) || 3;
                            let limitMaxSunrise = parseInt(limites.maxSunrise) || 3;
                            
                            if (lobbyB === 'THE GRAND' && stats[sA.name].lobbies['THE GRAND'] >= limitMaxGrand) continue;
                            if (lobbyB === 'SUNRISE' && stats[sA.name].lobbies['SUNRISE'] >= limitMaxSunrise) continue;
                            
                            if (lobbyA === 'THE GRAND' && stats[sB.name].lobbies['THE GRAND'] >= limitMaxGrand) continue;
                            if (lobbyA === 'SUNRISE' && stats[sB.name].lobbies['SUNRISE'] >= limitMaxSunrise) continue;
                        }
"""
content = re.sub(r'let lobbyA = cellA\.lobby, lobbyB = cellB\.lobby;\s*if \(lobbyA !== lobbyB\) \{[^\}]+\}', phase5_check, content)

with open('generator.js', 'w', encoding='utf-8') as f:
    f.write(content)

