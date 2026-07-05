import sys
import re

with open('app.ts', 'r', encoding='utf-8') as f:
    content = f.read()

target = """                    });
            }
        });"""

replacement = """                    });
            }
            // Fix: Refresh the custom UI wrapper after adding the options dynamically
            if (inputLinkName.nextElementSibling && inputLinkName.nextElementSibling.classList.contains('custom-select-wrapper')) {
                inputLinkName.nextElementSibling.remove();
                inputLinkName.style.display = ''; // Reset display so initCustomSelects can process it
            }
            if (typeof window.initCustomSelects === 'function') {
                window.initCustomSelects();
            } else if (typeof initCustomSelects === 'function') {
                initCustomSelects();
            }
        });"""

if target in content:
    content = content.replace(target, replacement)
    with open('app.ts', 'w', encoding='utf-8') as f:
        f.write(content)
    print("Patch applied successfully.")
else:
    print("Target string not found in app.ts.")
