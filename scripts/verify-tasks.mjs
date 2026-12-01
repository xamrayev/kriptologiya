// Har bir topshiriqning namunaviy yechimi testlardan o'tishini va boshlang'ich kod o'tmasligini tekshiradi.
// Ishlatish: node scripts/verify-tasks.mjs   (python3 kerak)
import { spawnSync } from 'node:child_process';
const HARNESS = `
import sys, json, traceback
def __lab_run(code, tests):
    g = {"__name__": "__main__"}
    try:
        exec(compile(code, "<kod>", "exec"), g)
    except BaseException as e:
        return {"ok": False, "error": repr(e), "results": []}
    res = []
    def check(desc, fn, hint=None):
        try:
            v = fn(); res.append([desc, bool(v)])
        except BaseException as e:
            res.append([desc, False, repr(e)])
    t = dict(g); t["check"] = check
    exec(compile(tests, "<t>", "exec"), t)
    return {"ok": bool(res) and all(r[1] for r in res), "results": res}
d = json.loads(sys.stdin.read())
import io, contextlib
with contextlib.redirect_stdout(io.StringIO()):
    r = __lab_run(d["code"], d["tests"])
print(json.dumps(r))
`;
let bad = 0;
for (const n of [1, 2, 3]) {
  let mod;
  try { mod = await import(`../src/lessons/a${n}/tasks.js`); } catch (e) { console.log(`a${n}: yo'q (${e.message})`); continue; }
  const ex = spawnSync('python3', ['-c', HARNESS], { input: JSON.stringify({ code: mod.example, tests: '' }), encoding: 'utf8' });
  const er = JSON.parse(ex.stdout || '{"error":"' + ex.stderr.slice(-200).replace(/["\n]/g, ' ') + '"}');
  console.log(`a${n} namunaviy ish: ${er.error ? 'XATO ' + er.error : 'OK'}`); if (er.error) bad++;
  for (const t of mod.tasks) {
    for (const [kind, code, want] of [['yechim', t.solution, true], ['starter', t.starter, false]]) {
      const p = spawnSync('python3', ['-c', HARNESS], { input: JSON.stringify({ code, tests: t.tests }), encoding: 'utf8', timeout: 20000 });
      let r; try { r = JSON.parse(p.stdout); } catch { r = { ok: false, error: p.stderr }; }
      const good = r.ok === want;
      if (!good) bad++;
      console.log(`  ${t.id} ${kind}: ${good ? 'OK' : 'MUAMMO'} ${!good ? JSON.stringify(r).slice(0, 600) : ''}`);
    }
  }
}
process.exit(bad ? 1 : 0);
