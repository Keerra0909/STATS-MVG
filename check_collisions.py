import re

files = ['app.js', 'auth.js', 'historico_v2.js', 'peticiones_v3.js', 'generator.js']

for filepath in files:
    try:
        with open(filepath, 'r', encoding='utf8') as f:
            content = f.read()

        orig = content
        
        # Replace top-level let and const with var to prevent redeclaration errors
        # Be careful not to replace let/const inside block scopes (like inside functions) if we can help it,
        # but a regex for ^(let|const) is safe enough since it only catches line-start declarations.
        # Wait, inside functions they are indented, so ^let or ^const (with optional spaces) might match them.
        # It's actually safer to just catch the specific ones that we know cause collisions.
        # The collision happened for currentTheme. Let's see what else causes collision.
    except Exception as e:
        print(f"Error {filepath}: {e}")

