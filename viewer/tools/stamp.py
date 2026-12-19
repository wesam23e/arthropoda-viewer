#!/usr/bin/env python3
"""Cache-busting for the viewer: run before every commit that changes viewer files.

    python viewer/tools/stamp.py

It hashes every local .js/.css file and rewrites index.html so each one is requested as
`file.js?v=<hash>`. Changed files get a new URL (browsers fetch them fresh), unchanged
files keep theirs (still cached). ES-module imports inside the JS stay plain: the import
map remaps them, so no source file needs editing.
"""
import hashlib, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent      # viewer/
INDEX = ROOT / 'index.html'


def h(p: pathlib.Path) -> str:
    return hashlib.sha1(p.read_bytes()).hexdigest()[:8]


def main():
    files = sorted(p for p in ROOT.rglob('*.js') if 'tools' not in p.parts)
    rel = lambda p: './' + p.relative_to(ROOT).as_posix()
    imports = {
        'three': f"./vendor/three/build/three.module.js?v={h(ROOT / 'vendor/three/build/three.module.js')}",
        'three/addons/': './vendor/three/examples/jsm/',
    }
    for p in files:
        imports[rel(p)] = f'{rel(p)}?v={h(p)}'
    block = json.dumps({'imports': imports}, indent=2)
    html = INDEX.read_text(encoding='utf-8')
    html = re.sub(r'(<script type="importmap">)\s*\{.*?\}\s*(</script>)',
                  lambda m: f'{m.group(1)}\n{block}\n  {m.group(2)}', html, count=1, flags=re.S)
    css = ROOT / 'viewer.css'
    html = re.sub(r'href="\./viewer\.css(\?v=\w+)?"', f'href="./viewer.css?v={h(css)}"', html)
    INDEX.write_text(html, encoding='utf-8')
    print(f'stamped {len(files)} modules + viewer.css')


if __name__ == '__main__':
    main()
