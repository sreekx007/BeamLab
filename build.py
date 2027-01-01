from pathlib import Path
import json
p=Path(__file__).parent
data="const CONTRACTS="+json.dumps({k:json.loads((p/'contracts'/f'{k}.schema.json').read_text()) for k in ('model','mesh','result')})+";\nconst FIXTURE="+json.dumps({k:(p/'fixtures'/f'{k}.json').read_text() for k in ('model','mesh','history')})+";"
s=(p/'src/shell.html').read_text().replace('/*__DATA__*/',data).replace('/*__CORE__*/',(p/'src/core.js').read_text()).replace('/*__APP__*/',(p/'src/app.js').read_text())
(p/'index.html').write_text(s)
