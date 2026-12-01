// Exécute le code Python de l'étudiant dans un Web Worker (Pyodide),
// pour qu'une boucle infinie ne bloque pas la page : le worker est tué après un délai.
importScripts("https://cdn.jsdelivr.net/pyodide/v0.27.2/full/pyodide.js");

const pret = loadPyodide();

const HARNESS = `
import json, io, contextlib
def _run(code, prelude, tests):
    res = {"erreur": None, "tests": [], "sortie": ""}
    ns = {}
    buf = io.StringIO()
    try:
        with contextlib.redirect_stdout(buf):
            exec(code, ns)
            if prelude:
                exec(prelude, ns)
    except Exception as e:
        res["erreur"] = type(e).__name__ + " : " + str(e)
        res["sortie"] = buf.getvalue()[-2000:]
        for t in tests:
            res["tests"].append({"expr": t["expr"], "attendu": t["attendu"], "obtenu": None, "ok": False})
        return json.dumps(res)
    for t in tests:
        item = {"expr": t["expr"], "attendu": t["attendu"], "obtenu": None, "ok": False}
        try:
            with contextlib.redirect_stdout(buf):
                obtenu = eval(t["expr"], ns)
            attendu = eval(t["attendu"], {})
            item["obtenu"] = repr(obtenu)
            if isinstance(attendu, float) or isinstance(obtenu, float):
                item["ok"] = isinstance(obtenu, (int, float)) and not isinstance(obtenu, bool) and abs(obtenu - attendu) < 1e-9
            else:
                item["ok"] = (obtenu == attendu) and type(obtenu) == type(attendu)
        except Exception as e:
            item["obtenu"] = type(e).__name__ + " : " + str(e)
        res["tests"].append(item)
    res["sortie"] = buf.getvalue()[-2000:]
    return json.dumps(res)
`;

let harnessReady = null;

self.onmessage = async (ev) => {
  const { id, code, prelude, tests } = ev.data;
  try {
    const py = await pret;
    if (!harnessReady) harnessReady = py.runPythonAsync(HARNESS);
    await harnessReady;
    const run = py.globals.get("_run");
    const out = run(code, prelude || "", py.toPy(tests));
    run.destroy();
    self.postMessage({ id, ok: true, resultat: JSON.parse(out) });
  } catch (e) {
    self.postMessage({ id, ok: false, erreur: String(e) });
  }
};

pret.then(() => self.postMessage({ pret: true })).catch((e) => self.postMessage({ pret: false, erreur: String(e) }));
