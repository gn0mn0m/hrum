"""Пересобрать sw.js после любых правок: python3 tools/build_sw.py
Версия кэша = хэш всех файлов, поэтому телефоны сами подтянут обновление."""
import os, hashlib, json
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# deploy/ — серверный комплект, fonts/ — только на сервере (воркер кэширует шрифты при первом запросе)
skip_dirs = ('.git', 'tools', 'supabase', '.github', 'deploy', 'fonts')
files = []
for d, dirs, fs in os.walk(root):
    dirs[:] = [x for x in dirs if x not in skip_dirs and not (d == root and x == 'lib')]  # lib/ в корне — «Кулинарная книга», грузится по запросу
    for f in fs:
        p = os.path.relpath(os.path.join(d, f), root)
        if p in ('sw.js',) or p.endswith('.md') or f.startswith('.'):
            continue
        files.append(p)
files.sort()
import re
# версия в ссылках index.html на свои css/js (?v=...), чтобы старый воркер не подсовывал старые файлы новой странице.
# Для хэша ссылки берутся без ?v, иначе версия зависела бы сама от себя
IDX = os.path.join(root, 'index.html')
idx_src = re.sub(r'\?v=[0-9a-f]+', '', open(IDX, encoding='utf8').read())
h = hashlib.sha1()
for f in files:
    h.update(idx_src.encode('utf8') if f == 'index.html' else open(os.path.join(root, f), 'rb').read())
# книга в список предзагрузки не входит, но её правка тоже должна давать новую версию (иначе телефон держит старый индекс)
lp = os.path.join(root, 'lib', 'library.json')
if os.path.exists(lp): h.update(open(lp, 'rb').read())
tpl = open(os.path.join(root, 'tools', 'sw.template.js'), encoding='utf8').read()
out = tpl.replace('__VERSION__', h.hexdigest()[:10]).replace('__ASSETS__', json.dumps(['./'] + files, ensure_ascii=False, indent=0))
open(os.path.join(root, 'sw.js'), 'w', encoding='utf8').write(out)
ver = h.hexdigest()[:10]
open(IDX, 'w', encoding='utf8').write(re.sub(r'((?:src|href)="(?:js|css)/[^"?]+\.(?:js|css))"', lambda m: m.group(1) + '?v=' + ver + '"', idx_src))
print('sw.js:', h.hexdigest()[:10], len(files), 'files')
