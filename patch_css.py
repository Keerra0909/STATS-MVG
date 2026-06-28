with open('style-crm.css', 'a', encoding='utf-8') as f:
    f.write('''\n@keyframes pulseRed {
    0% { background-color: rgba(239, 68, 68, 0.1); }
    50% { background-color: rgba(239, 68, 68, 0.3); }
    100% { background-color: rgba(239, 68, 68, 0.1); }
}\n''')
