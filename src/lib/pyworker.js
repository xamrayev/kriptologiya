/* Python (Pyodide/WebAssembly) ni alohida oqimda (Web Worker) ishga tushiradi.
 * UI qotib qolmaydi, cheksiz sikl bo'lsa worker to'xtatiladi. */
let pyodide = null;
let currentId = null;

const HARNESS = `
import sys, json, traceback

def __lab_run(code, tests):
    g = {"__name__": "__main__"}
    try:
        exec(compile(code, "<sizning_kodingiz>", "exec"), g)
    except SystemExit:
        pass
    except BaseException as e:
        tb = traceback.format_exc().split("\\n")
        # ichki qatorlarni yashiramiz: faqat talaba kodiga oid qismi qoladi
        keep = [l for l in tb if "__lab_run" not in l and "exec(compile" not in l]
        print("\\n".join(keep), file=sys.stderr)
        return json.dumps({"ok": False, "error": type(e).__name__ + ": " + str(e), "results": []})
    if not tests:
        return json.dumps({"ok": True, "results": []})
    results = []
    def check(desc, fn, hint=None):
        try:
            v = fn()
            results.append([desc, bool(v), None if v else hint])
        except BaseException as e:
            results.append([desc, False, type(e).__name__ + ": " + str(e)])
    t = dict(g)
    t["check"] = check
    try:
        exec(compile(tests, "<tekshiruv>", "exec"), t)
    except BaseException as e:
        results.append(["Tekshiruv bajarilmadi", False, type(e).__name__ + ": " + str(e)])
    return json.dumps({"ok": bool(results) and all(r[1] for r in results), "results": results})
`;

self.onmessage = async (e) => {
  const msg = e.data;
  try {
    if (msg.type === 'init') {
      importScripts(msg.indexURL + 'pyodide.js');
      pyodide = await self.loadPyodide({
        indexURL: msg.indexURL,
        stdout: (t) => self.postMessage({ type: 'stdout', id: currentId, text: t }),
        stderr: (t) => self.postMessage({ type: 'stderr', id: currentId, text: t })
      });
      pyodide.setStdin({ stdin: () => null }); // input() → EOFError (brauzerda klaviatura kiritish yo'q)
      pyodide.runPython(HARNESS);
      const ver = pyodide.runPython('import sys; sys.version.split()[0]');
      self.postMessage({ type: 'ready', version: ver });
    } else if (msg.type === 'run') {
      currentId = msg.id;
      // kodda import qilingan Pyodide paketlarini (masalan, cryptography) avtomatik yuklash
      try {
        await pyodide.loadPackagesFromImports(msg.code, {
          messageCallback: (m) => self.postMessage({ type: 'info', id: msg.id, text: m }),
          errorCallback: (m) => self.postMessage({ type: 'stderr', id: msg.id, text: m })
        });
      } catch (_) {}
      const fn = pyodide.globals.get('__lab_run');
      const out = fn(msg.code, msg.tests || '');
      fn.destroy();
      self.postMessage({ type: 'done', id: msg.id, result: JSON.parse(out) });
    } else if (msg.type === 'install') {
      currentId = msg.id;
      await pyodide.loadPackage('micropip', {
        messageCallback: (m) => self.postMessage({ type: 'info', id: msg.id, text: m })
      });
      const micropip = pyodide.pyimport('micropip');
      await micropip.install(msg.name);
      micropip.destroy();
      self.postMessage({ type: 'done', id: msg.id, result: { ok: true } });
    }
  } catch (err) {
    self.postMessage({ type: msg.type === 'init' ? 'fatal' : 'done', id: msg.id, error: String(err && err.message ? err.message : err), result: { ok: false, error: String(err), results: [] } });
  }
};
