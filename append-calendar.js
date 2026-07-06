const fs = require('fs');
const css = 
/* Calendar Styles for Peticiones */
.calendar-container {
    background: #0A0A0A;
    border: 1px solid #141418;
    border-radius: 8px;
    padding: 1rem;
    margin-bottom: 1rem;
}
.calendar-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
}
.calendar-title {
    font-size: 1.1rem;
    font-weight: 700;
    color: var(--text-main);
}
.calendar-nav {
    background: transparent;
    border: none;
    color: #94a3b8;
    cursor: pointer;
    padding: 0.5rem;
    border-radius: 4px;
    transition: all 0.2s;
}
.calendar-nav:hover {
    background: rgba(255,255,255,0.1);
    color: var(--text-main);
}
.calendar-weekdays {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    text-align: center;
    font-size: 0.75rem;
    font-weight: 600;
    color: #64748b;
    margin-bottom: 0.5rem;
}
.calendar-grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 4px;
}
.calendar-day {
    aspect-ratio: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #141418;
    color: var(--text-main);
    border-radius: 4px;
    cursor: pointer;
    font-size: 0.9rem;
    transition: all 0.2s;
    user-select: none;
}
.calendar-day:hover:not(.empty) {
    background: #252525;
}
.calendar-day.empty {
    background: transparent;
    cursor: default;
}
.calendar-day.selected {
    background: #f8fafc;
    color: white;
    font-weight: bold;
    box-shadow: 0 0 10px rgba(59, 130, 246, 0.4);
}
;
fs.appendFileSync('style-crm.css', css);

