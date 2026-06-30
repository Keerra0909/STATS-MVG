import codecs

with codecs.open('app.js', 'r', encoding='utf-8') as f:
    js = f.read()

old_code = '''    document.querySelectorAll('.input-agency').forEach(select => {
        let previousAgencyValue = select.value;
        select.addEventListener('change', (e) => {
            const idx = e.target.getAttribute('data-index');
            const val = e.target.value;
            if (val === 'OTHER') {
                const customAgency = prompt('Escribe el nombre de la agencia:');
                if (customAgency && customAgency.trim() !== '') {
                    mainData[idx].agency = customAgency.trim().toUpperCase();
                } else {
                    mainData[idx].agency = previousAgencyValue;
                    e.target.value = previousAgencyValue;
                    return;
                }
            } else {
                mainData[idx].agency = val;
            }
            previousAgencyValue = mainData[idx].agency;
            saveRowToFirebase(idx);
            calculateAll();
            e.target.innerHTML = buildAgencyOptions(mainData[idx].agency);
        });
    });'''

new_code = '''    if (typeof jQuery !== 'undefined' && $.fn.select2) {
        $('.input-agency').select2({
            width: '140px',
            dropdownAutoWidth: true
        });
        $('.input-agency').off('change.agencySync').on('change.agencySync', function(e) {
            const idx = $(this).attr('data-index');
            const val = $(this).val();
            let previousAgencyValue = mainData[idx].agency;
            
            if (val === 'OTHER') {
                const customAgency = prompt('Escribe el nombre de la agencia:');
                if (customAgency && customAgency.trim() !== '') {
                    mainData[idx].agency = customAgency.trim().toUpperCase();
                } else {
                    mainData[idx].agency = previousAgencyValue;
                    $(this).val(previousAgencyValue).trigger('change.select2');
                    return;
                }
            } else {
                mainData[idx].agency = val;
            }
            saveRowToFirebase(idx);
            calculateAll();
            $(this).html(buildAgencyOptions(mainData[idx].agency)).trigger('change.select2');
        });
    } else {
        document.querySelectorAll('.input-agency').forEach(select => {
            let previousAgencyValue = select.value;
            select.addEventListener('change', (e) => {
                const idx = e.target.getAttribute('data-index');
                const val = e.target.value;
                if (val === 'OTHER') {
                    const customAgency = prompt('Escribe el nombre de la agencia:');
                    if (customAgency && customAgency.trim() !== '') {
                        mainData[idx].agency = customAgency.trim().toUpperCase();
                    } else {
                        mainData[idx].agency = previousAgencyValue;
                        e.target.value = previousAgencyValue;
                        return;
                    }
                } else {
                    mainData[idx].agency = val;
                }
                previousAgencyValue = mainData[idx].agency;
                saveRowToFirebase(idx);
                calculateAll();
                e.target.innerHTML = buildAgencyOptions(mainData[idx].agency);
            });
        });
    }'''

if old_code in js:
    js = js.replace(old_code, new_code)
    with codecs.open('app.js', 'w', encoding='utf-8') as f:
        f.write(js)
    print('Patched app.js successfully')
else:
    print('Failed to find old code in app.js')
