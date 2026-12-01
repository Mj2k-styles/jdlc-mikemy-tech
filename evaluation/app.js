(() => {
  "use strict";
  const EV = window.EVALUATION;
  const Q = EV.questions;
  const CLE = "eval:" + EV.id;
  const PTS = (q) => (q.type === "code" ? 3 : 1);
  const TOTAL = Q.reduce((s, q) => s + PTS(q), 0);
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- état (sauvegardé localement pour survivre à un rafraîchissement) ----------
  let etat = null;
  const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)); } catch { return null; } };
  const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch {} };
  const effacer = () => { try { localStorage.removeItem(CLE); } catch {} };

  // ---------- exécution Python dans un worker ----------
  let worker = null, workerPret = null, seq = 0;
  const attente = new Map();
  function demarrerWorker() {
    worker = new Worker("py-worker.js");
    workerPret = new Promise((resolve, reject) => {
      worker.onmessage = (ev) => {
        const d = ev.data;
        if ("pret" in d) { d.pret ? resolve() : reject(new Error(d.erreur)); return; }
        const p = attente.get(d.id);
        if (p) { attente.delete(d.id); p(d); }
      };
      worker.onerror = (e) => reject(e);
    });
  }
  async function executer(q, code) {
    if (!worker) demarrerWorker();
    await workerPret;
    const id = ++seq;
    return new Promise((resolve) => {
      const minuteur = setTimeout(() => {
        attente.delete(id);
        worker.terminate(); worker = null;       // boucle infinie : on tue le worker
        resolve({ ok: true, resultat: { erreur: "Temps dépassé (8 s) : ton code contient peut-être une boucle infinie.", tests: q.tests.map((t) => ({ ...t, obtenu: null, ok: false })), sortie: "" } });
      }, 8000);
      attente.set(id, (d) => { clearTimeout(minuteur); resolve(d); });
      worker.postMessage({ id, code, prelude: q.prelude || "", tests: q.tests });
    });
  }

  // ---------- accueil ----------
  const form = $("form-inscription");
  const existant = lire();
  if (existant && !existant.fini) {
    $("reprise").hidden = false;
    $("reprise").innerHTML = `Une évaluation est en cours pour <b>${esc(existant.nom)}</b>. <a href="#" id="lien-reprise">La reprendre</a>`;
    $("nom").value = existant.nom; $("email").value = existant.email;
    $("lien-reprise").onclick = (e) => { e.preventDefault(); etat = existant; ouvrirQuiz(); };
  } else if (existant && existant.fini) {
    etat = existant; afficherResultats();
  }

  form.onsubmit = (e) => {
    e.preventDefault();
    const nom = $("nom").value.trim(), email = $("email").value.trim();
    const err = $("erreur-form");
    if (nom.length < 3) { err.textContent = "Indique ton nom complet."; err.hidden = false; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = "Cette adresse email ne semble pas valide."; err.hidden = false; return; }
    err.hidden = true;
    etat = { nom, email, debut: Date.now(), courant: 0, reponses: {}, fini: false };
    Q.forEach((q, i) => { if (q.type === "code") etat.reponses[i] = q.depart; });
    etat.modifie = {};
    sauver();
    ouvrirQuiz();
  };

  // ---------- quiz ----------
  let chronoTimer = null;
  function ouvrirQuiz() {
    $("ecran-accueil").hidden = true; $("ecran-resultats").hidden = true; $("ecran-quiz").hidden = false;
    if (Q.some((q) => q.type === "code") && !worker) demarrerWorker();   // préchargement de Python
    clearInterval(chronoTimer);
    chronoTimer = setInterval(majChrono, 1000); majChrono();
    afficherQuestion();
  }
  function majChrono() {
    const s = Math.floor((Date.now() - etat.debut) / 1000);
    $("chrono").textContent = `⏱ ${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }
  const repondue = (i) => (Q[i].type === "qcm" ? etat.reponses[i] !== undefined : !!(etat.modifie && etat.modifie[i]));

  function afficherQuestion() {
    const i = etat.courant, q = Q[i];
    $("compteur").textContent = `Question ${i + 1} / ${Q.length}`;
    $("progress").style.width = `${(Q.filter((_, k) => repondue(k)).length / Q.length) * 100}%`;
    const box = $("question");
    let html = `<span class="theme">${esc(q.theme)}${q.type === "code" ? " · Exercice de code" : ""}</span><span class="points">${PTS(q)} pt${PTS(q) > 1 ? "s" : ""}</span>`;
    html += `<p class="enonce">${esc(q.question)}</p>`;
    if (q.type === "qcm") {
      html += `<div class="choix" role="radiogroup">` + q.choix.map((c, k) =>
        `<label class="${etat.reponses[i] === k ? "coche" : ""}"><input type="radio" name="q${i}" value="${k}" ${etat.reponses[i] === k ? "checked" : ""}><span>${esc(c)}</span></label>`).join("") + `</div>`;
    } else {
      html += `<textarea class="editeur" id="editeur" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Ton code Python">${esc(etat.reponses[i])}</textarea>
        <div class="actions-code"><button class="btn or" id="btn-tester">▶ Tester mon code</button><button class="btn ghost" id="btn-reset">Réinitialiser</button><span class="charge" id="etat-py"></span></div>
        <div id="resultat-tests"></div>`;
    }
    box.innerHTML = html;

    if (q.type === "qcm") {
      box.querySelectorAll("input[type=radio]").forEach((r) => r.onchange = () => {
        etat.reponses[i] = Number(r.value); sauver();
        box.querySelectorAll(".choix label").forEach((l) => l.classList.remove("coche"));
        r.closest("label").classList.add("coche");
        majPastilles(); $("progress").style.width = `${(Q.filter((_, k) => repondue(k)).length / Q.length) * 100}%`;
      });
    } else {
      const ed = $("editeur");
      ed.addEventListener("input", () => { etat.reponses[i] = ed.value; etat.modifie[i] = true; sauver(); majPastilles(); });
      ed.addEventListener("keydown", (e) => {
        if (e.key === "Tab") {
          e.preventDefault();
          const s = ed.selectionStart;
          ed.value = ed.value.slice(0, s) + "    " + ed.value.slice(ed.selectionEnd);
          ed.selectionStart = ed.selectionEnd = s + 4;
          ed.dispatchEvent(new Event("input"));
        }
      });
      $("btn-reset").onclick = () => { if (confirm("Revenir au code de départ ?")) { ed.value = q.depart; ed.dispatchEvent(new Event("input")); $("resultat-tests").innerHTML = ""; } };
      $("btn-tester").onclick = async () => {
        const b = $("btn-tester"); b.disabled = true;
        $("etat-py").textContent = worker ? "Exécution…" : "Chargement de Python (quelques secondes la première fois)…";
        try {
          const d = await executer(q, ed.value);
          $("resultat-tests").innerHTML = d.ok ? rendreTests(d.resultat) : `<p class="erreur">Python n'a pas pu démarrer : ${esc(d.erreur)}</p>`;
        } catch (err) {
          $("resultat-tests").innerHTML = `<p class="erreur">Impossible de charger Python. Vérifie ta connexion et réessaie.</p>`;
          worker = null;
        }
        $("etat-py").textContent = ""; b.disabled = false;
      };
    }
    $("btn-prec").disabled = i === 0;
    $("btn-suiv").textContent = i === Q.length - 1 ? "Terminer et voir mon score" : "Suivante →";
    majPastilles();
  }

  function rendreTests(r) {
    let h = "";
    if (r.erreur) h += `<p class="erreur">Erreur : ${esc(r.erreur)}</p>`;
    const nb = r.tests.filter((t) => t.ok).length;
    h += `<p class="petit">${nb} test${nb > 1 ? "s" : ""} réussi${nb > 1 ? "s" : ""} sur ${r.tests.length}</p><div class="tests">`;
    h += r.tests.map((t) => `<div class="test ${t.ok ? "ok" : "ko"}">${t.ok ? "✓" : "✗"} ${esc(t.expr)}<small>attendu : ${esc(t.attendu)}${t.ok ? "" : ` · obtenu : ${esc(t.obtenu ?? "—")}`}</small></div>`).join("");
    h += "</div>";
    if (r.sortie) h += `<p class="petit">Ce que ton code a affiché :</p><div class="sortie">${esc(r.sortie)}</div>`;
    return h;
  }

  function majPastilles() {
    $("pastilles").innerHTML = Q.map((_, k) => `<button data-k="${k}" class="${repondue(k) ? "rep" : ""} ${k === etat.courant ? "cur" : ""}" aria-label="Question ${k + 1}">${k + 1}</button>`).join("");
    $("pastilles").querySelectorAll("button").forEach((b) => b.onclick = () => { etat.courant = Number(b.dataset.k); sauver(); afficherQuestion(); });
  }

  $("btn-prec").onclick = () => { if (etat.courant > 0) { etat.courant--; sauver(); afficherQuestion(); window.scrollTo(0, 0); } };
  $("btn-suiv").onclick = () => {
    if (etat.courant < Q.length - 1) { etat.courant++; sauver(); afficherQuestion(); window.scrollTo(0, 0); return; }
    const manquantes = Q.map((_, k) => k).filter((k) => !repondue(k)).map((k) => k + 1);
    const msg = manquantes.length ? `Il te reste ${manquantes.length} question(s) sans réponse (${manquantes.join(", ")}). Terminer quand même ?` : "Terminer l'évaluation et voir ton score ?";
    if (confirm(msg)) terminer();
  };

  // ---------- correction ----------
  async function terminer() {
    const b = $("btn-suiv"); b.disabled = true; b.textContent = "Correction en cours…";
    const details = [];
    let points = 0;
    for (let i = 0; i < Q.length; i++) {
      const q = Q[i];
      if (q.type === "qcm") {
        const ok = etat.reponses[i] === q.reponse;
        points += ok ? 1 : 0;
        details.push({ i, type: "qcm", reponse: etat.reponses[i] ?? null, ok, points: ok ? 1 : 0 });
      } else {
        let res;
        try { const d = await executer(q, etat.reponses[i] || ""); res = d.ok ? d.resultat : { erreur: d.erreur, tests: [] }; }
        catch { res = { erreur: "Python indisponible", tests: [] }; }
        const nb = (res.tests || []).filter((t) => t.ok).length;
        const p = Math.round((3 * nb / q.tests.length) * 100) / 100;
        points += p;
        details.push({ i, type: "code", reponse: etat.reponses[i] || "", tests_ok: nb, tests_total: q.tests.length, points: p, resultat: res });
      }
    }
    etat.fini = true;
    etat.fin = Date.now();
    etat.points = Math.round(points * 100) / 100;
    etat.note = Math.round((points / TOTAL) * 20 * 10) / 10;
    etat.details = details;
    etat.envoye = false;
    sauver();
    clearInterval(chronoTimer);
    b.disabled = false;
    afficherResultats();
    envoyer();
  }

  async function envoyer() {
    const statut = $("statut-envoi");
    statut.textContent = "Enregistrement de ton résultat…";
    const corps = {
      evaluation: EV.id, nom: etat.nom, email: etat.email, note: etat.note, points: etat.points, total: TOTAL,
      duree_s: Math.round((etat.fin - etat.debut) / 1000),
      details: etat.details.map((d) => ({ q: d.i + 1, type: d.type, points: d.points, reponse: d.type === "qcm" ? d.reponse : String(d.reponse).slice(0, 4000) })),
    };
    try {
      const r = await fetch("/api/eval/resultats", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corps) });
      if (!r.ok) throw new Error(r.status);
      etat.envoye = true; sauver();
      statut.textContent = "✓ Ton résultat a bien été enregistré.";
    } catch {
      statut.innerHTML = `Ton résultat n'a pas pu être envoyé. <a href="#" id="renvoyer">Réessayer</a>`;
      const l = $("renvoyer"); if (l) l.onclick = (e) => { e.preventDefault(); envoyer(); };
    }
  }

  function afficherResultats() {
    $("ecran-accueil").hidden = true; $("ecran-quiz").hidden = true; $("ecran-resultats").hidden = false;
    window.scrollTo(0, 0);
    $("note").textContent = String(etat.note).replace(".", ",");
    const nbQcm = etat.details.filter((d) => d.type === "qcm" && d.ok).length;
    const codes = etat.details.filter((d) => d.type === "code");
    const codeOk = codes.filter((d) => d.tests_ok === d.tests_total).length;
    const min = Math.max(1, Math.round((etat.fin - etat.debut) / 60000));
    $("detail-score").textContent = `${etat.nom} · ${nbQcm}/${Q.filter((q) => q.type === "qcm").length} au QCM · ${codeOk}/${codes.length} exercices de code entièrement réussis · ${min} min`;
    const n = etat.note;
    $("message-score").textContent = n >= 16 ? "Excellent ! Tu maîtrises les bases. Attaque les exercices ★★★ du polycopié." :
      n >= 12 ? "Bon travail ! Revois les points ratés ci-dessous et tu seras prêt." :
      n >= 10 ? "C'est la moyenne : les bases sont là, mais pratique encore les boucles et les fonctions." :
      "Ne lâche rien : relis le polycopié, refais les exemples à la main, puis retente l'évaluation.";
    if (etat.envoye) $("statut-envoi").textContent = "✓ Ton résultat a été enregistré.";
    else if (!$("statut-envoi").textContent) { $("statut-envoi").innerHTML = `Ton résultat n'a pas encore été envoyé. <a href="#" id="renvoyer">Envoyer</a>`; $("renvoyer").onclick = (e) => { e.preventDefault(); envoyer(); }; }

    $("corrige").innerHTML = etat.details.map((d) => {
      const q = Q[d.i];
      let badge, corps = "";
      if (d.type === "qcm") {
        badge = d.ok ? `<span class="badge ok">✓ Juste · 1/1</span>` : `<span class="badge ko">✗ ${d.reponse === null ? "Sans réponse" : "Faux"} · 0/1</span>`;
        corps += `<p class="enonce" style="font-size:15px">${esc(q.question)}</p>`;
        if (!d.ok && d.reponse !== null) corps += `<p class="rep-ligne">Ta réponse : <span style="color:var(--red)">${esc(q.choix[d.reponse])}</span></p>`;
        corps += `<p class="rep-ligne">Bonne réponse : <b style="color:var(--green)">${esc(q.choix[q.reponse])}</b></p>`;
      } else {
        const cls = d.tests_ok === d.tests_total ? "ok" : d.tests_ok > 0 ? "mi" : "ko";
        badge = `<span class="badge ${cls}">${d.tests_ok}/${d.tests_total} tests · ${String(d.points).replace(".", ",")}/3</span>`;
        corps += `<p class="enonce" style="font-size:15px">${esc(q.question)}</p>`;
        if (d.resultat) corps += rendreTests(d.resultat);
        corps += `<p class="rep-ligne" style="margin-top:12px"><b>Solution :</b></p><pre class="sol">${esc(q.solution)}</pre>`;
      }
      corps += `<div class="expl">💡 ${esc(q.explication)}</div>`;
      return `<div class="carte item"><h3>Question ${d.i + 1} · ${esc(q.theme)} ${badge}</h3>${corps}</div>`;
    }).join("");
  }

  $("btn-recommencer").onclick = () => {
    if (!confirm("Recommencer une nouvelle tentative ? Ton résultat actuel reste enregistré.")) return;
    const { nom, email } = etat;
    effacer(); etat = null;
    $("nom").value = nom; $("email").value = email;
    $("ecran-resultats").hidden = true; $("ecran-accueil").hidden = false; $("reprise").hidden = true;
    window.scrollTo(0, 0);
  };
})();
