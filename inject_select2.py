import os
import codecs

with codecs.open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Insert CSS in head
select2_css = '''
    <!-- Select2 -->
    <link href="https://cdn.jsdelivr.net/npm/select2@4.1.0-rc.0/dist/css/select2.min.css" rel="stylesheet" />
    <style>
        /* Select2 Dark Mode overrides */
        .select2-container--default .select2-selection--single {
            background-color: var(--bg-dark) !important;
            border: 1px solid var(--border-color) !important;
            border-radius: 4px;
            color: var(--text-main) !important;
            height: 31px;
            display: flex;
            align-items: center;
        }
        .select2-container--default .select2-selection--single .select2-selection__rendered {
            color: var(--text-main) !important;
            line-height: normal !important;
            padding-left: 8px;
            font-size: 0.8rem;
            font-weight: bold;
        }
        .select2-container--default .select2-selection--single .select2-selection__arrow {
            height: 29px !important;
        }
        .select2-container--default .select2-dropdown {
            background-color: var(--bg-dark) !important;
            border: 1px solid var(--border-color) !important;
            color: var(--text-main) !important;
        }
        .select2-container--default .select2-search--dropdown .select2-search__field {
            background-color: var(--bg-lighter) !important;
            border: 1px solid var(--border-color) !important;
            color: var(--text-main) !important;
        }
        .select2-container--default .select2-results__option--highlighted.select2-results__option--selectable {
            background-color: #3b82f6 !important;
            color: white !important;
        }
        .select2-container--default .select2-results__option--selected {
            background-color: var(--bg-lighter) !important;
        }
        .select2-results__group {
            color: #9ca3af !important;
            font-weight: bold;
            background-color: var(--bg-main) !important;
            font-size: 0.75rem;
        }
        .select2-results__option {
            font-size: 0.8rem;
        }
    </style>
'''
if '<link href="https://cdn.jsdelivr.net/npm/select2@4.1.0-rc.0/dist/css/select2.min.css" rel="stylesheet" />' not in html:
    html = html.replace('</head>', select2_css + '</head>')

# Insert JS before body close
select2_js = '''
    <!-- jQuery and Select2 -->
    <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/select2@4.1.0-rc.0/dist/js/select2.min.js"></script>
'''
if '<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>' not in html:
    html = html.replace('</body>', select2_js + '</body>')

with codecs.open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)
print('Injected Select2 into index.html')
