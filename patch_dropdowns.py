import re

with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# 1. Update the options in selectReportReason
old_options = """<option value="EXTENSIONS">EXTENSIONS</option>
                            <option value="NEW MEMBER">NEW MEMBER</option>
                            <option value="REPETIDA">REPETIDA</option>
                            <option value="SOCIO">SOCIO</option>"""

new_options = """<option value="DOBLES">DOBLES</option>
                            <option value="EXT/TRANSFER">EXT/TRANSFER</option>
                            <option value="NEW MEMBER">NEW MEMBER</option>
                            <option value="REPETIDA">REPETIDA</option>
                            <option value="SOCIO">SOCIO</option>"""

html = html.replace(old_options, new_options)

# 2. Inject CSS for Custom Dropdown
css_custom_select = """
/* Custom Premium Select Dropdown */
.custom-select-wrapper {
    position: relative;
    width: 100%;
}
.custom-select-trigger {
    width: 100%;
    background: #141418;
    border: 1px solid #1f2937;
    color: #f3f4f6;
    border-radius: 12px;
    padding: 0.75rem 1rem;
    font-size: 1rem;
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
    transition: all 0.2s;
}
.custom-select-trigger:hover {
    border-color: #4b5563;
}
.custom-select-trigger.open {
    border-color: #4b5563;
    border-bottom-left-radius: 0;
    border-bottom-right-radius: 0;
}
.custom-select-trigger .arrow {
    width: 12px;
    height: 12px;
    border-left: 2px solid #9ca3af;
    border-bottom: 2px solid #9ca3af;
    transform: rotate(-45deg);
    transition: all 0.2s;
    margin-top: -4px;
}
.custom-select-trigger.open .arrow {
    transform: rotate(135deg);
    margin-top: 4px;
}
.custom-options {
    position: absolute;
    display: none;
    top: 100%;
    left: 0;
    right: 0;
    background: #1a1a24;
    border: 1px solid #374151;
    border-top: none;
    border-bottom-left-radius: 12px;
    border-bottom-right-radius: 12px;
    z-index: 9999;
    max-height: 250px;
    overflow-y: auto;
    box-shadow: 0 15px 30px rgba(0,0,0,0.8);
}
.custom-options.open {
    display: block;
}
.custom-option {
    padding: 0.75rem 1rem;
    font-size: 0.95rem;
    color: #d1d5db;
    cursor: pointer;
    transition: background 0.1s, color 0.1s;
}
.custom-option:hover, .custom-option.selected {
    background: #3b82f6; /* Accent color */
    color: #ffffff;
}
.custom-option-group {
    padding: 0.5rem 1rem;
    font-size: 0.75rem;
    color: #9ca3af;
    font-weight: 700;
    text-transform: uppercase;
    background: #0D0D12;
    letter-spacing: 0.05em;
}
/* Scrollbar para custom options */
.custom-options::-webkit-scrollbar {
    width: 8px;
}
.custom-options::-webkit-scrollbar-track {
    background: #141418;
}
.custom-options::-webkit-scrollbar-thumb {
    background: #374151;
    border-radius: 4px;
}
.custom-options::-webkit-scrollbar-thumb:hover {
    background: #4b5563;
}
"""

with open('style-crm.css', 'r', encoding='utf-8') as f:
    css = f.read()
if "Custom Premium Select Dropdown" not in css:
    with open('style-crm.css', 'w', encoding='utf-8') as f:
        f.write(css + "\n" + css_custom_select)


# 3. Inject JS to convert selects to custom dropdowns
js_injection = """
<script>
// Convert premium selects to custom beautiful dropdowns
function initCustomSelects() {
    const selects = document.querySelectorAll('select.premium-input');
    selects.forEach(select => {
        // Only init once
        if (select.nextElementSibling && select.nextElementSibling.classList.contains('custom-select-wrapper')) return;
        
        // Hide original select
        select.style.display = 'none';
        
        // Create wrapper
        const wrapper = document.createElement('div');
        wrapper.className = 'custom-select-wrapper';
        
        // Create trigger
        const trigger = document.createElement('div');
        trigger.className = 'custom-select-trigger';
        
        const triggerText = document.createElement('span');
        triggerText.textContent = select.options[select.selectedIndex]?.text || '-- Selecciona --';
        
        const arrow = document.createElement('div');
        arrow.className = 'arrow';
        
        trigger.appendChild(triggerText);
        trigger.appendChild(arrow);
        
        // Create options container
        const optionsContainer = document.createElement('div');
        optionsContainer.className = 'custom-options';
        
        // Populate options
        Array.from(select.children).forEach(child => {
            if (child.tagName.toLowerCase() === 'optgroup') {
                const groupLabel = document.createElement('div');
                groupLabel.className = 'custom-option-group';
                groupLabel.textContent = child.label;
                optionsContainer.appendChild(groupLabel);
                
                Array.from(child.children).forEach(opt => {
                    createCustomOption(opt, optionsContainer, select, triggerText, trigger, optionsContainer);
                });
            } else {
                if (child.disabled) {
                    const separator = document.createElement('div');
                    separator.className = 'custom-option-group';
                    separator.textContent = child.text;
                    optionsContainer.appendChild(separator);
                } else {
                    createCustomOption(child, optionsContainer, select, triggerText, trigger, optionsContainer);
                }
            }
        });
        
        wrapper.appendChild(trigger);
        wrapper.appendChild(optionsContainer);
        select.parentNode.insertBefore(wrapper, select.nextSibling);
        
        // Toggle open/close
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            // Close all others first
            document.querySelectorAll('.custom-options').forEach(opt => {
                if(opt !== optionsContainer) {
                    opt.classList.remove('open');
                    opt.previousElementSibling.classList.remove('open');
                }
            });
            optionsContainer.classList.toggle('open');
            trigger.classList.toggle('open');
        });
        
        // Keep updated if select changes externally
        select.addEventListener('change', () => {
            triggerText.textContent = select.options[select.selectedIndex]?.text || '';
        });
    });
    
    // Close on click outside
    document.addEventListener('click', () => {
        document.querySelectorAll('.custom-options').forEach(opt => opt.classList.remove('open'));
        document.querySelectorAll('.custom-select-trigger').forEach(trig => trig.classList.remove('open'));
    });
}

function createCustomOption(opt, container, originalSelect, triggerText, trigger, optionsContainer) {
    const customOpt = document.createElement('div');
    customOpt.className = 'custom-option';
    if(opt.value === "") customOpt.style.color = "#9ca3af";
    customOpt.textContent = opt.text;
    customOpt.dataset.value = opt.value;
    
    customOpt.addEventListener('click', (e) => {
        e.stopPropagation();
        originalSelect.value = opt.value;
        triggerText.textContent = opt.text;
        
        // trigger change event on original select
        const event = new Event('change');
        originalSelect.dispatchEvent(event);
        
        optionsContainer.classList.remove('open');
        trigger.classList.remove('open');
    });
    
    container.appendChild(customOpt);
}

// Ensure it runs after modal is shown or periodically if dynamic
document.addEventListener('DOMContentLoaded', () => {
    initCustomSelects();
    // Also run it when any modal is opened (in case of dynamic content)
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.target.classList && !mutation.target.classList.contains('hidden')) {
                initCustomSelects();
            }
        });
    });
    document.querySelectorAll('.modal-overlay').forEach(modal => {
        observer.observe(modal, { attributes: true, attributeFilter: ['class'] });
    });
});
</script>
"""

if "initCustomSelects" not in html:
    html = html.replace('</body>', js_injection + '\n</body>')

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)
