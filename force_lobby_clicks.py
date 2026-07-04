import sys

with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# Inject the forceLobby function into the head
force_script = """
    <!-- Force Lobby function to bypass any JS event listener bugs -->
    <script>
        function forceLobby(lobby) {
            localStorage.setItem('powerline_current_lobby', lobby);
            document.getElementById('welcomeModal').style.display = 'none';
            location.reload();
        }
    </script>
</head>
"""
content = content.replace('</head>', force_script)

# Add onclick to the buttons
content = content.replace('data-lobby="NIZUC"', 'data-lobby="NIZUC" onclick="forceLobby(\'NIZUC\')"')
content = content.replace('data-lobby="SUNRISE"', 'data-lobby="SUNRISE" onclick="forceLobby(\'SUNRISE\')"')
content = content.replace('data-lobby="THE GRAND"', 'data-lobby="THE GRAND" onclick="forceLobby(\'THE GRAND\')"')

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(content)
print("Updated successfully.")
