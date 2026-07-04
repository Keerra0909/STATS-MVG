import sys

with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

cleanup_script = """
    <!-- Fix for bad lobby state and error logging -->
    <script>
        window.addEventListener('error', function(e) {
            alert('Global Error: ' + e.message + ' at ' + e.filename + ':' + e.lineno);
        });
        if (localStorage.getItem('powerline_current_lobby') === 'null') {
            localStorage.removeItem('powerline_current_lobby');
        }
    </script>
</head>
"""

# We already injected the cleanup script once, let's replace it
old_script = """
    <!-- Fix for bad lobby state -->
    <script>
        if (localStorage.getItem('powerline_current_lobby') === 'null') {
            localStorage.removeItem('powerline_current_lobby');
        }
    </script>
</head>
"""

if old_script in content:
    content = content.replace(old_script, cleanup_script)
else:
    content = content.replace('</head>', cleanup_script)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(content)
print("Updated successfully.")
