import re

with open('generator.js', 'r', encoding='utf-8') as f:
    content = f.read()

# Helper function to inject
helper = """
            let pickFromTop = true; // ESTRATEGIA PING-PONG: Alternar entre el más veterano y el más novato

            // NUEVA FUNCIÓN: Encontrar al trabajador de forma EQUITATIVA por número de turnos en el lobby
            let findBestWorker = (targetLobby, checkFn) => {
                let bestScore = Infinity;
                let sIndex = -1;
                for (let j = 0; j < availableWorkers.length; j++) {
                    let wName = availableWorkers[j].name;
                    if (checkFn(wName)) {
                        let count = stats[wName].lobbies[targetLobby] || 0;
                        // Score formula: primarily prioritize lowest assignments to targetLobby.
                        // Tie-breaker: j index (seniority is already sorted in availableWorkers)
                        // If pickFromTop is true, lower j is better (-1). If false, higher j is better (1).
                        let score = count * 1000 + (pickFromTop ? j : -j);
                        if (score < bestScore) {
                            bestScore = score;
                            sIndex = j;
                        }
                    }
                }
                return sIndex;
            };
"""

content = re.sub(r'let pickFromTop = true;[^\n]*\n', helper, content)

# Replacement 1: Normal assignment
p1 = r"""                    if \(pickFromTop\) \{
                        for \(let j = 0; j < availableWorkers\.length; j\+\+\) \{
                            if \(canBeInLobby\(availableWorkers\[j\]\.name, ([^,]+), d\)\) \{ sIndex = j; found = true; break; \}
                        \}
                    \} else \{
                        for \(let j = availableWorkers\.length - 1; j >= 0; j--\) \{
                            if \(canBeInLobby\(availableWorkers\[j\]\.name, \1, d\)\) \{ sIndex = j; found = true; break; \}
                        \}
                    \}"""
r1 = r"""                    sIndex = findBestWorker(\1, (wName) => canBeInLobby(wName, \1, d));
                    if (sIndex !== -1) found = true;"""
content = re.sub(p1, r1, content)

# Replacement 2: checkFallback pattern
p2 = r"""                        if \(pickFromTop\) \{
                            for \(let j = 0; j < availableWorkers\.length; j\+\+\) \{
                                if \(checkFallback\(availableWorkers\[j\]\.name\)\) \{ sIndex = j; found = true; break; \}
                            \}
                        \} else \{
                            for \(let j = availableWorkers\.length - 1; j >= 0; j--\) \{
                                if \(checkFallback\(availableWorkers\[j\]\.name\)\) \{ sIndex = j; found = true; break; \}
                            \}
                        \}"""

# Here, the lobby is not captured. 
# For lines 644 (l), 702 (altLobby), 734 (chosenLobby), 755 (chosenLobby).
# We can dynamically inject the correct lobby variable.
def repl2(match):
    global counter
    lobbies = ['l', 'altLobby', 'chosenLobby', 'chosenLobby']
    lobby = lobbies[counter]
    counter += 1
    return f"                        sIndex = findBestWorker({lobby}, checkFallback);\n                        if (sIndex !== -1) found = true;"

counter = 0
content = re.sub(p2, repl2, content)

with open('generator.js', 'w', encoding='utf-8') as f:
    f.write(content)
