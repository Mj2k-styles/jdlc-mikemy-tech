(() => {
  "use strict";
  const EV = window.EVALUATION;
  const Q = EV.questions;
  const CLE = "eval:" + EV.id;
  const PTS = (q) => (q.type === "valeur" ? 2 : 1);
  const norm = (v) => String(v ?? "").trim().toLowerCase().replace(/[\s"«»']/g, "").replace(/\.$/, "").replace(",", ".");
  const juste = (q, v) => q.attendus.some((a) => norm(a) === norm(v));
  const TOTAL = Q.reduce((s, q) => s + PTS(q), 0);
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- état (sauvegardé localement pour survivre à un rafraîchissement) ----------
  let etat = null;
  const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)); } catch { return null; } };
  const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch {} };
  const effacer = () => { try { localStorage.removeItem(CLE); } catch {} };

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
    etat.modifie = {};
    sauver();
    ouvrirQuiz();
  };

  // ---------- quiz ----------
  let chronoTimer = null;
  function ouvrirQuiz() {
    $("ecran-accueil").hidden = true; $("ecran-resultats").hidden = true; $("ecran-quiz").hidden = false;
    clearInterval(chronoTimer);
    chronoTimer = setInterval(majChrono, 1000); majChrono();
    afficherQuestion();
  }
  function majChrono() {
    const s = Math.floor((Date.now() - etat.debut) / 1000);
    $("chrono").textContent = `⏱ ${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }
  const repondue = (i) => (Q[i].type === "qcm" ? etat.reponses[i] !== undefined : String(etat.reponses[i] ?? "").trim() !== "");

  function afficherQuestion() {
    const i = etat.courant, q = Q[i];
    $("compteur").textContent = `Question ${i + 1} / ${Q.length}`;
    $("progress").style.width = `${(Q.filter((_, k) => repondue(k)).length / Q.length) * 100}%`;
    const box = $("question");
    let html = `<span class="theme">${esc(q.theme)}${q.type === "valeur" ? " · Valeur à trouver" : ""}</span><span class="points">${PTS(q)} pt${PTS(q) > 1 ? "s" : ""}</span>`;
    html += `<p class="enonce">${esc(q.question)}</p>`;
    if (q.algo) html += `<pre class="sol algo">${esc(q.algo)}</pre>`;
    if (q.type === "qcm") {
      html += `<div class="choix" role="radiogroup">` + q.choix.map((c, k) =>
        `<label class="${etat.reponses[i] === k ? "coche" : ""}"><input type="radio" name="q${i}" value="${k}" ${etat.reponses[i] === k ? "checked" : ""}><span>${esc(c)}</span></label>`).join("") + `</div>`;
    } else {
      html += `<label class="valeur">Ta réponse<input id="valeur" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Tape la valeur obtenue, par exemple 12" value="${esc(etat.reponses[i] ?? "")}"></label>
        <p class="petit">Fais la trace sur une feuille, ligne par ligne, puis écris seulement la valeur finale.</p>`;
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
      const v = $("valeur");
      v.addEventListener("input", () => { etat.reponses[i] = v.value; sauver(); majPastilles(); $("progress").style.width = `${(Q.filter((_, k) => repondue(k)).length / Q.length) * 100}%`; });
      v.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $("btn-suiv").click(); } });
    }
    $("btn-prec").disabled = i === 0;
    $("btn-suiv").textContent = i === Q.length - 1 ? "Terminer et voir mon score" : "Suivante →";
    majPastilles();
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
  function terminer() {
    const b = $("btn-suiv"); b.disabled = true; b.textContent = "Correction en cours…";
    const details = [];
    let points = 0;
    for (let i = 0; i < Q.length; i++) {
      const q = Q[i];
      const pmax = PTS(q);
      const ok = q.type === "qcm" ? etat.reponses[i] === q.reponse : juste(q, etat.reponses[i]);
      const rep = q.type === "qcm" ? (etat.reponses[i] ?? null) : String(etat.reponses[i] ?? "").trim();
      points += ok ? pmax : 0;
      details.push({ i, type: q.type, reponse: q.type === "qcm" ? rep : (rep === "" ? null : rep), ok, points: ok ? pmax : 0 });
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
      details: etat.details.map((d) => ({ q: d.i + 1, type: d.type === "qcm" ? "qcm" : "code", points: d.points, reponse: d.type === "qcm" ? d.reponse : (d.reponse === null ? null : String(d.reponse).slice(0, 200)) })),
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
    const nbVal = etat.details.filter((d) => d.type === "valeur" && d.ok).length;
    const min = Math.max(1, Math.round((etat.fin - etat.debut) / 60000));
    $("detail-score").textContent = `${etat.nom} · ${nbQcm}/${Q.filter((q) => q.type === "qcm").length} au QCM · ${nbVal}/${Q.filter((q) => q.type === "valeur").length} traces justes · ${min} min`;
    const n = etat.note;
    $("message-score").textContent = n >= 16 ? "Excellent ! Tu maîtrises les bases. Attaque les exercices ★★★ du polycopié." :
      n >= 12 ? "Bon travail ! Revois les points ratés ci-dessous et tu seras prêt." :
      n >= 10 ? "C'est la moyenne : les bases sont là, mais refais des traces de boucles et de conditions." :
      "Ne lâche rien : relis le polycopié, refais les exemples à la main, puis retente l'évaluation.";
    if (etat.envoye) $("statut-envoi").textContent = "✓ Ton résultat a été enregistré.";
    else if (!$("statut-envoi").textContent) { $("statut-envoi").innerHTML = `Ton résultat n'a pas encore été envoyé. <a href="#" id="renvoyer">Envoyer</a>`; $("renvoyer").onclick = (e) => { e.preventDefault(); envoyer(); }; }

    $("corrige").innerHTML = etat.details.map((d) => {
      const q = Q[d.i];
      let badge, corps = "";
      const pmax = PTS(q);
      badge = d.ok ? `<span class="badge ok">✓ Juste · ${pmax}/${pmax}</span>` : `<span class="badge ko">✗ ${d.reponse === null ? "Sans réponse" : "Faux"} · 0/${pmax}</span>`;
      corps += `<p class="enonce" style="font-size:15px">${esc(q.question)}</p>`;
      if (q.algo) corps += `<pre class="sol algo">${esc(q.algo)}</pre>`;
      if (d.type === "qcm") {
        if (!d.ok && d.reponse !== null) corps += `<p class="rep-ligne">Ta réponse : <span style="color:var(--red)">${esc(q.choix[d.reponse])}</span></p>`;
        corps += `<p class="rep-ligne">Bonne réponse : <b style="color:var(--green)">${esc(q.choix[q.reponse])}</b></p>`;
      } else {
        if (!d.ok && d.reponse !== null) corps += `<p class="rep-ligne">Ta réponse : <span style="color:var(--red)">${esc(d.reponse)}</span></p>`;
        corps += `<p class="rep-ligne">Bonne réponse : <b style="color:var(--green)">${esc(q.attendus[0])}</b></p>`;
        corps += `<p class="rep-ligne" style="margin-top:12px"><b>La trace complète :</b></p><pre class="sol">${esc(q.solution)}</pre>`;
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
