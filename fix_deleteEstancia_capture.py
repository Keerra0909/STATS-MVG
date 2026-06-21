import re

with open('historico.js', 'r', encoding='utf-8') as f:
    text = f.read()

# We need to capture est BEFORE remove().
# Old pattern:
#        if(loadingOverlay) loadingOverlay.style.display = 'flex';
#        db.ref('estancias/' + id).remove().then(() => {
#            var est = estanciasData[id];

target_pattern = r"(if\(loadingOverlay\) loadingOverlay\.style\.display = 'flex';\n\s*)(db\.ref\('estancias/' \+ id\)\.remove\(\)\.then\(\(\) => \{\n\s*)(var est = estanciasData\[id\];\n\s*if \(est && est\.employeeId && est\.employeeId !== 'SUPERVISOR' && est\.paymentMethod !== 'Tarifa'\) \{)"

match = re.search(target_pattern, text, flags=re.DOTALL)
if match:
    replacement = r"\1var est = estanciasData[id];\n        \2if (est && est.employeeId && est.employeeId !== 'SUPERVISOR' && est.paymentMethod !== 'Tarifa') {"
    new_text = re.sub(target_pattern, replacement, text, flags=re.DOTALL)
    
    with open('historico.js', 'w', encoding='utf-8') as f:
        f.write(new_text)
    print('Successfully fixed deleteEstancia capture bug.')
else:
    print('Regex match failed.')
