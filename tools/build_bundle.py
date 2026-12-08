from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ORDER = [
    'js/levels.js',
    'js/progression.js',
    'js/audio.js',
    'js/dialogues.js',
    'js/controls.js',
    'js/ui.js',
    'js/engine.js',
    'js/main.js',
]
parts = ['/* Bundle automático para permitir abrir index.html diretamente em file://. */\n']
for name in ORDER:
    source = (ROOT / name).read_text(encoding='utf-8')
    lines = []
    for line in source.splitlines():
        if line.lstrip().startswith('import '):
            continue
        line = line.replace('export class ', 'class ')
        line = line.replace('export const ', 'const ')
        line = line.replace('export function ', 'function ')
        lines.append(line)
    parts.append(f'\n/* ===== {name} ===== */\n')
    parts.append('\n'.join(lines))
    parts.append('\n')
(ROOT / 'js/app.bundle.js').write_text(''.join(parts), encoding='utf-8')
print('Bundle criado em js/app.bundle.js')
