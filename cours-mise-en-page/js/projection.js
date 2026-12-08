/* ==========================================================================
   COMPOSER LA PAGE — comportements du site
   1. Numérotation automatique des diapos (folios)
   2. Repères (grille 12 colonnes), touche G
   3. Mode projection, touche P : une diapo à la fois, plein écran
   4. Lien actif dans la barre de navigation
      (et liens internes suivis en projection, partie 3)
   5. Calculateur de calibrage
   6. Vocabulaire : termes et schémas reliés (survol, clavier, toucher)
   7. Visionneuse de la planche « À regarder »
   Aucun framework : tout repose sur des classes posées sur <body>.
   ========================================================================== */
(function () {
  "use strict";

  const body = document.body;
  const diapos = Array.from(document.querySelectorAll(".diapo"));
  let courante = 0;

  /* Petit utilitaire : localStorage peut être indisponible (navigation privée). */
  const memoire = {
    lire(cle) { try { return localStorage.getItem(cle); } catch (e) { return null; } },
    ecrire(cle, val) { try { localStorage.setItem(cle, val); } catch (e) { /* rien */ } }
  };


  /* 1. FOLIOS ---------------------------------------------------------------
     Chaque diapo reçoit un numéro (01, 02…) qui sert aussi de bouton pour
     lancer la projection à partir de cette diapo. Ajouter ou retirer une
     diapo dans le HTML suffit : la numérotation suit. */
  const deuxChiffres = (n) => String(n).padStart(2, "0");

  diapos.forEach((diapo, i) => {
    const folio = document.createElement("button");
    folio.type = "button";
    folio.className = "folio";
    folio.textContent = deuxChiffres(i + 1);
    folio.setAttribute("aria-label", "Projeter à partir de la diapo " + (i + 1));
    folio.addEventListener("click", () => projeter(i));
    diapo.appendChild(folio);
  });


  /* 2. REPÈRES ------------------------------------------------------------ */
  const btnReperes = document.getElementById("btn-reperes");

  function basculerReperes(force) {
    const actif = body.classList.toggle("reperes-visibles", force);
    if (btnReperes) btnReperes.setAttribute("aria-pressed", String(actif));
    memoire.ecrire("cours-reperes", actif ? "1" : "0");
  }
  if (btnReperes) btnReperes.addEventListener("click", () => basculerReperes());
  if (memoire.lire("cours-reperes") === "1") basculerReperes(true);


  /* 3. PROJECTION ----------------------------------------------------------
     Le bandeau de commande et la barre de progression sont créés ici pour
     ne pas encombrer le HTML. */
  const commande = document.createElement("div");
  commande.className = "commande";
  commande.innerHTML =
    '<span class="commande__titre"></span>' +
    '<span class="commande__compteur" aria-live="polite"></span>' +
    '<button type="button" class="bouton" data-action="prec" aria-label="Diapo précédente">←</button>' +
    '<button type="button" class="bouton" data-action="suiv" aria-label="Diapo suivante">→</button>' +
    '<button type="button" class="bouton" data-action="grille" aria-label="Afficher les repères">G</button>' +
    '<button type="button" class="bouton" data-action="quitter">Quitter <kbd>Échap</kbd></button>';
  const progression = document.createElement("div");
  progression.className = "progression";
  body.append(commande, progression);

  const titreCommande = commande.querySelector(".commande__titre");
  const compteur = commande.querySelector(".commande__compteur");

  commande.addEventListener("click", (e) => {
    const action = e.target.closest("button")?.dataset.action;
    if (action === "prec") aller(courante - 1);
    if (action === "suiv") aller(courante + 1);
    if (action === "grille") basculerReperes();
    if (action === "quitter") quitter();
  });

  function enProjection() { return body.classList.contains("projection"); }

  /* Diapo la plus proche du haut de l'écran : point de départ par défaut. */
  function diapoVisible() {
    let meilleure = 0;
    diapos.forEach((d, i) => { if (d.getBoundingClientRect().top < window.innerHeight * 0.4) meilleure = i; });
    return meilleure;
  }

  function aller(i) {
    courante = Math.max(0, Math.min(diapos.length - 1, i));
    diapos.forEach((d, j) => d.classList.toggle("est-active", j === courante));
    const d = diapos[courante];
    d.scrollTop = 0;
    titreCommande.textContent = d.dataset.titre || "";
    compteur.textContent = deuxChiffres(courante + 1) + " / " + deuxChiffres(diapos.length);
    progression.style.width = ((courante + 1) / diapos.length * 100) + "%";
  }

  function projeter(depuis) {
    /* Calculer la diapo de départ AVANT de masquer la page de lecture. */
    const depart = typeof depuis === "number" ? depuis : diapoVisible();
    body.classList.add("projection");
    aller(depart);
    /* Plein écran : facultatif, refusé sur certains téléphones et vues intégrées. */
    const el = document.documentElement;
    if (el.requestFullscreen && !document.fullscreenElement) {
      el.requestFullscreen().catch(() => { /* on reste en fenêtre */ });
    }
  }

  function quitter() {
    if (!enProjection()) return;
    body.classList.remove("projection");
    diapos.forEach((d) => d.classList.remove("est-active"));
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    /* On revient dans la page à la diapo qu'on projetait. */
    diapos[courante].scrollIntoView({ block: "start" });
  }

  /* Échap en plein écran est capté par le navigateur : on écoute la sortie. */
  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement && enProjection()) quitter();
  });

  const btnProjeter = document.getElementById("btn-projeter");
  if (btnProjeter) btnProjeter.addEventListener("click", () => projeter());


  /* Clavier
     Hors projection : P projette, G affiche les repères.
     En projection   : → ↓ Espace Page↓ suivante ; ← ↑ Page↑ précédente ;
                       Début / Fin ; Échap quitte. */
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea, select, [contenteditable]")) return;
    if (document.querySelector("dialog[open]")) return;   /* la visionneuse garde le clavier */
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    /* Espace et Entrée sur un bouton gardent leur rôle normal */
    if ((k === " " || k === "Enter") && e.target.closest("button, a, summary")) return;

    if (k === "g" || k === "G") { basculerReperes(); return; }

    if (!enProjection()) {
      if (k === "p" || k === "P") { e.preventDefault(); projeter(); }
      return;
    }
    if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(k)) { e.preventDefault(); aller(courante + 1); }
    else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(k)) { e.preventDefault(); aller(courante - 1); }
    else if (k === "Home") { e.preventDefault(); aller(0); }
    else if (k === "End") { e.preventDefault(); aller(diapos.length - 1); }
    else if (k === "Escape" || k === "p" || k === "P") { e.preventDefault(); quitter(); }
  });

  /* Liens internes en projection (renvois vers les exercices, frise…) :
     on va à la diapo visée au lieu de faire défiler la page cachée. */
  document.addEventListener("click", (e) => {
    if (!enProjection()) return;
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const cible = document.querySelector(a.getAttribute("href"));
    if (!cible) return;
    const diapo = cible.closest(".diapo") || cible.querySelector(".diapo");
    const i = diapos.indexOf(diapo);
    if (i < 0) return;
    e.preventDefault();
    aller(i);
  });

  /* Balayage sur écran tactile */
  let departX = null;
  document.addEventListener("pointerdown", (e) => { if (enProjection()) departX = e.clientX; });
  document.addEventListener("pointerup", (e) => {
    if (!enProjection() || departX === null) return;
    const dx = e.clientX - departX;
    departX = null;
    if (Math.abs(dx) > 60) aller(courante + (dx < 0 ? 1 : -1));
  });


  /* 4. LIEN ACTIF DANS LA BARRE -------------------------------------------- */
  const liens = Array.from(document.querySelectorAll(".barre__liens a"));
  const courantAffiche = document.querySelector(".deroulant__courant");

  /* Menu déroulant : se referme après un choix, un clic ailleurs ou Échap */
  const deroulant = document.querySelector(".deroulant details");
  if (deroulant) {
    deroulant.addEventListener("click", (e) => { if (e.target.closest("a")) deroulant.open = false; });
    document.addEventListener("click", (e) => { if (!deroulant.contains(e.target)) deroulant.open = false; });
    deroulant.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && deroulant.open) { deroulant.open = false; deroulant.querySelector("summary").focus(); e.stopPropagation(); }
    });
  }
  const sections = liens.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    const obs = new IntersectionObserver((entrees) => {
      entrees.forEach((en) => {
        if (!en.isIntersecting) return;
        liens.forEach((a) => a.setAttribute("aria-current", String(a.getAttribute("href") === "#" + en.target.id)));
        /* Le chapitre en cours s'affiche à côté de « Histoire » */
        if (courantAffiche) {
          const lien = document.querySelector('.deroulant__liste a[href="#' + en.target.id + '"]');
          courantAffiche.textContent = lien ? lien.childNodes[1].textContent : "";
        }
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    sections.forEach((s) => obs.observe(s));
  }


  /* 5. CALCULATEUR DE CALIBRAGE --------------------------------------------
     lignes = signes ÷ signes par ligne
     pages  = (lignes + lignes réservées) ÷ (lignes par colonne × colonnes) */
  const form = document.getElementById("calibrage");
  if (form) {
    const val = (id) => Math.max(0, parseFloat(document.getElementById(id).value) || 0);
    const nombre = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });
    const calculer = () => {
      const spl = val("cal-spl") || 1;
      const lignes = Math.ceil(val("cal-signes") / spl);
      const parPage = (val("cal-lpc") || 1) * (val("cal-cpp") || 1);
      const pages = (lignes + val("cal-res")) / parPage;
      document.getElementById("cal-lignes").textContent = nombre.format(lignes);
      document.getElementById("cal-pages").textContent = nombre.format(pages);
    };
    form.addEventListener("input", calculer);
    form.addEventListener("submit", (e) => e.preventDefault());
    calculer();
  }
  /* 6. VOCABULAIRE ---------------------------------------------------------
     Chaque terme et chaque zone du schéma portent un data-zone. Survoler,
     toucher ou atteindre au clavier l'un allume tous ceux de la même zone,
     dans la même diapo. */
  document.querySelectorAll(".diapo--vocab").forEach((diapo) => {
    const allumer = (zone) => {
      diapo.querySelectorAll("[data-zone]").forEach((el) =>
        el.classList.toggle("est-survole", zone !== null && el.dataset.zone === zone));
    };
    const zoneDe = (e) => e.target.closest && e.target.closest("[data-zone]");
    diapo.addEventListener("pointerover", (e) => { const el = zoneDe(e); allumer(el ? el.dataset.zone : null); });
    diapo.addEventListener("pointerleave", () => allumer(null));
    diapo.addEventListener("focusin", (e) => { const el = zoneDe(e); if (el) allumer(el.dataset.zone); });
    diapo.addEventListener("focusout", () => allumer(null));
  });
  /* 7. VISIONNEUSE ---------------------------------------------------------
     Dans la planche « À regarder », chaque vignette ouvre l'image en grand
     avec son titre, sa description, son crédit et ses liens. Échap ou un
     clic hors de l'image referme. */
  const vignettes = document.querySelectorAll(".planche__vignette[data-grand]");
  if (vignettes.length && window.HTMLDialogElement) {
    const dlg = document.createElement("dialog");
    dlg.className = "visionneuse";
    dlg.innerHTML = '<div class="visionneuse__corps"><img alt=""><div class="visionneuse__texte">' +
      '<button type="button" class="bouton visionneuse__fermer">Fermer <kbd>Échap</kbd></button>' +
      '<div class="visionneuse__info"></div></div></div>';
    document.body.appendChild(dlg);
    const grande = dlg.querySelector("img");
    const info = dlg.querySelector(".visionneuse__info");
    dlg.querySelector(".visionneuse__fermer").addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    vignettes.forEach((v) => v.addEventListener("click", () => {
      const li = v.closest("li");
      grande.src = v.dataset.grand;
      grande.alt = v.querySelector("img").alt;
      info.innerHTML = li.querySelector(".planche__titre").outerHTML + li.querySelector(".planche__detail").outerHTML;
      dlg.showModal();
    }));
  }
  /* Noms des figures : une seule bio ouverte à la fois, fermée par un clic ailleurs. */
  const noms = document.querySelectorAll(".nom");
  noms.forEach((d) => d.addEventListener("toggle", () => {
    if (d.open) noms.forEach((o) => { if (o !== d) o.open = false; });
  }));
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".nom")) noms.forEach((o) => { o.open = false; });
  });
})();
