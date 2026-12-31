// Vérifications rapides, sans navigateur : node outils/verifications.js
// Contrôle la logique des patrons (premier <script> de index.html) et la liste du service worker.
const fs = require("fs"), path = require("path"), vm = require("vm");
const racine = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(racine, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const ctx = { module: { exports: {} } }; vm.createContext(ctx); vm.runInContext(scripts[0], ctx);
const { controles, recalcLink, PATRONS_APPLI, VARIANTES, compute, AGES, HOOKS, HOOKS_BR, expand, explain, lirePatron, separerPatrons, pasPiece, enMots } = ctx.module.exports;

let erreurs = 0;
const ko = msg => { erreurs++; console.log("✗ " + msg); };

// 1. Patrons de référence, 8 ans, crochet 4 mm
const base = { pat: "link", mode: "age", age: "8 ans", head: 52, ease: -1, hook: "4", st: 17, rows: 19, stBr: 16, rowsBr: 8.5, pointe: "4", pointeBr: "2", ballg: 50, ballm: 120 };
const ref = compute(base); // bonnet Link en brides : 4 br au départ, +2 tous les 2 tours, bord au crochet de 3 mm
if (ref.N !== 82 || ref.res.rounds !== 89 || ref.res.cone !== 80) ko(`référence Link : ${ref.N} brides, ${ref.res.rounds} tours, cône ${ref.res.cone} (attendu 82, 89, 80)`);
const ref2 = compute({ ...base, pat: "rond" });
if (ref2.N !== 84 || ref2.res.rounds !== 35) ko(`référence bonnet rond : ${ref2.N} mailles, ${ref2.res.rounds} tours (attendu 84, 35)`);

// 2. Cohérence de tous les réglages
let cas = 0;
for (const pat of ["link", "rond"]) for (const [age] of AGES) for (const hook of Object.keys(HOOKS))
  for (const pointe of (pat === "link" ? ["1", "2"] : ["4"])) for (const ease of [-2, -1, 1]) {
    const [st, rows] = HOOKS[hook], [stBr, rowsBr] = HOOKS_BR[hook];
    const s = { ...base, pat, age, hook, st, rows, stBr, rowsBr, pointe, pointeBr: pointe, ease };
    const c = compute(s), L = c.res.lines, id = `${pat} ${age} ${hook} mm pointe ${pointe} aisance ${ease}`;
    cas++;
    const pas = pat === "link" ? 2 : 6;
    if (c.N % pas || c.N < 12) ko(`${id} : ${c.N} mailles`);
    if (L[L.length - 1].n !== c.N) ko(`${id} : dernier tour ${L[L.length - 1].n} ≠ ${c.N}`);
    let prev = L[0].n, tour = 0, total = 0;
    for (const l of L) {
      const m = l.t.match(/^T(\d+)(?: à T(\d+))?$/); if (!m) { ko(`${id} : étiquette « ${l.t} »`); break; }
      const a = +m[1], b = +(m[2] || m[1]);
      if (a !== tour + 1 || b < a) ko(`${id} : tours non consécutifs à ${l.t}`);
      tour = b; total += (b - a + 1) * l.n;
      if (l.inc && l.n !== prev + pas && !(pat === "link" && l.n === prev + 4)) ko(`${id} : ${l.t} augmente de ${l.n - prev}`);
      if (!l.inc && l.n !== prev && a > 1) ko(`${id} : ${l.t} change de ${prev} à ${l.n} sans augmentation`);
      prev = l.n;
    }
    if (tour !== c.res.rounds) ko(`${id} : ${tour} tours listés, ${c.res.rounds} annoncés`);
    if (total !== c.res.stitches) ko(`${id} : ${total} mailles comptées, ${c.res.stitches} annoncées`);
    const tours = expand(L);
    if (tours.length !== c.res.rounds || tours.some((t, i) => t.r !== i + 1)) ko(`${id} : pas à pas incohérent`);
    L.forEach((l, i) => { const e = explain(l, i); if (!e || /undefined|NaN/.test(e)) ko(`${id} : explication de ${l.t}`); });
    if (pat === "link" && (c.bord > c.head || c.bord < c.head - 7)) ko(`${id} : bord de ${c.bord.toFixed(1)} cm pour une tête de ${c.head} cm`);
    if (Math.abs(c.circ - c.target) > 3.6) ko(`${id} : ${c.circ.toFixed(1)} cm pour ${c.target} visés`);
  }

// 3. Patrons importés (patron d'essai écrit pour les tests, aucun patron du commerce dans le dépôt)
const ESSAI = `PATRON Balle d'essai
taille 6 cm
PIÈCE Balle
fil blanc
T1 : 6 ms dans un anneau magique [6]
T2 : 6 aug [12]
T3 : (1 ms, 1 aug) 6 fois [18]
T4-6 : 1 ms dans chaque m [18]
T7 : 9 ms ; fil rouge : 4 ms, 1 aug, 4 ms [19]
ÉTAPE Rembourrer.
T8 : 1 ms, (1 ms, 1 dim) 6 fois [13]
PIÈCE Oreille ×2
fil rouge
T1 : 4 ms dans un anneau magique [4]
T2 : (fil blanc : 1 ms, fil rouge : 1 aug) 2 fois [6]
MONTAGE
ÉTAPE Coudre les oreilles.`;
const E = lirePatron(ESSAI);
if (E.nom !== "Balle d'essai" || E.pieces.length !== 3 || E.tours !== 10 || E.verifies !== 10) ko(`import : ${E.nom}, ${E.pieces.length} parties, ${E.tours} tours, ${E.verifies} vérifiés`);
if (E.erreurs.length) ko("import : erreurs inattendues " + E.erreurs.join(" / "));
const t7 = E.pieces[0].etapes.find(e => e.a === 7);
if (t7.segs.length !== 2 || t7.segs[0].fil !== "blanc" || t7.segs[1].fil !== "rouge" || t7.segs[1].n !== 10) ko("import : découpage du tour en couleurs");
if (E.pieces[0].etapes.find(e => e.a === 8).fil !== "rouge") ko("import : le fil ne continue pas après un changement");
if (E.pieces[1].fois !== 2 || pasPiece(E.pieces[1]).length !== 2 || pasPiece(E.pieces[0]).length !== 9) ko("import : étapes des pièces");
if (!E.fils.includes("rouge") || !E.fils.includes("blanc")) ko("import : fils");
const F = lirePatron(ESSAI.replace("6 aug [12]", "6 aug [13]").replace("T4-6", "T5-6"));
if (F.erreurs.length !== 3) ko(`import : ${F.erreurs.length} erreurs repérées au lieu de 3 (compte faux, suite du compte, tour manquant)`);
if (separerPatrons(ESSAI + "\n\n" + ESSAI.replace("Balle d'essai", "Autre")).length !== 2) ko("import : plusieurs patrons collés");
const D = lirePatron("PATRON Boîte d'essai\nPIÈCE Fond\nT1 : 12 demi-br dans un anneau magique [12]\nT2 : 12 aug [24]\nT3 : (1 demi-br, 1 aug) 12 fois [36]\nT4 : 1 demi-br en relief arrière dans chaque m [36]");
if (D.erreurs.length || D.verifies !== 4) ko(`import : demi-brides ${D.verifies}/4 vérifiés, ${D.erreurs.join(" / ")}`);
const B = lirePatron("PATRON Bord d'essai\nPIÈCE Pied\nT1 : 6 ml [6]\nT2 : 5 ms en commençant dans la 2e maille [5]\nT3 : 4 ms le long du côté, 5 ms, 4 ms le long de l'autre côté, 5 ms [18]\nT4 : 18 ms [18]\nT5 : 18 ms [17]");
if (B.erreurs.length !== 1 || !/tour 5/.test(B.erreurs[0])) ko("import : travail le long d'un bord " + B.erreurs.join(" / "));
if (enMots("(1 demi-br, 1 aug) 12 fois") !== "« 1 demi-bride, 1 augmentation » 12 fois.") ko("import : demi-brides en mots " + enMots("(1 demi-br, 1 aug) 12 fois"));
if (enMots("1 ms, (3 ms, 1 dim) 7 fois, 2 ms") !== "1 maille serrée, « 3 mailles serrées, 1 diminution » 7 fois, 2 mailles serrées.") ko("import : consigne en mots " + enMots("1 ms, (3 ms, 1 dim) 7 fois, 2 ms"));

// 4. Reprise, mesures et recalcul
{ // la variante à 104 mailles a les mêmes étapes jusqu'au contrôle du tour 83
  const a = pasPiece(lirePatron(PATRONS_APPLI["app-link78"]).pieces[0]), b = pasPiece(lirePatron(PATRONS_APPLI["app-link78-104"]).pieces[0]);
  const i = a.findIndex((x, k) => x.type === "mesure" && lirePatron(PATRONS_APPLI["app-link78"]).pieces[0].etapes[x.ei].alt);
  if (i < 0 || a.slice(0, i + 1).map(x => x.type + (x.r || "")).join() !== b.slice(0, i + 1).map(x => x.type + (x.r || "")).join()) ko("variante 104 : étapes décalées");
  if (!VARIANTES.has("app-link78-104") || lirePatron(PATRONS_APPLI["app-link78-104"]).pieces[0].etapes.filter(e => e.type === "tour").pop().n !== 104) ko("variante 104 : comptes");
}
for (const [id, t] of Object.entries(PATRONS_APPLI)) {
  const P = lirePatron(t);
  if (P.erreurs.length || P.avert.length || P.verifies !== P.tours) ko(`${id} : ${P.erreurs.concat(P.avert).join(" / ")} (${P.verifies}/${P.tours} vérifiés)`);
}
const L78 = lirePatron(PATRONS_APPLI["app-link78"]), pas78 = pasPiece(L78.pieces[0]);
if (pas78[1].type !== "tour" || pas78[1].r !== 78 || !pas78.some(x => x.type === "mesure")) ko("reprise : le pas à pas ne commence pas au tour 78");
if (!lirePatron("PATRON R\nPIÈCE P\nREPRISE T10 [20]\nT11 : 22 ms [20]").erreurs.length) ko("reprise : un compte faux n'est pas repéré");
const k8 = controles(base, ref);
if (k8.length < 4 || !k8.some(k => k.sorte === "bord") || !k8.some(k => k.n === ref.N && k.sorte === "tour")) ko("contrôles du bonnet Link : " + JSON.stringify(k8));
const re = recalcLink(base, 80, 40, 77);   // le cas réel : 80 brides, 40 cm au tour 77
if (re.mesure !== 20 || re.c.N !== 102 || !re.vite) ko(`recalcul : ${re.mesure} brides/10 cm, ${re.c.N} mailles, rattrapage ${re.vite} (attendu 20, 102, oui)`);
{ // le rattrapage refait exactement la reprise : 84, 88, 92, 96, 100, 102 aux tours 78 à 83, puis 2 tours droits et le bord
  const L = re.c.res.lines, t = expand(L), n = i => L[t[i - 1].li].n;
  if ([78, 79, 80, 81, 82, 83, 84, 85].map(n).join() !== "84,88,92,96,100,102,102,102" || !L[t[85].li].bord) ko("rattrapage : " + [78, 79, 80, 81, 82, 83, 84, 85, 86].map(n).join());
  const P78 = lirePatron(PATRONS_APPLI["app-link78"]);
  if (P78.pieces[0].etapes.filter(e => e.type === "tour").slice(0, 6).map(e => e.n).join() !== "84,88,92,96,100,102") ko("reprise : comptes des tours 78 à 83");
}
const reTot = recalcLink(base, 22, 11, 19);   // écart vu tôt : on garde le rythme du modèle
if (reTot.vite) ko("recalcul : rattrapage rapide choisi alors que l'écart est vu au tour 19");
const re2 = recalcLink(base, 80, 60);  // tension lâche : on garde au moins les mailles déjà faites
if (re2.c.N < 80) ko(`recalcul (tension lâche) : ${re2.c.N} mailles, moins que les 80 déjà faites`);
for (const r of [re.reg, re2.reg, reTot.reg]) { const a = expand(compute(base).res.lines), b = expand(compute(r).res.lines), lb = compute(r).res.lines, la = compute(base).res.lines;
  for (let i = 0; i < 77; i++) if (la[a[i].li].n !== lb[b[i].li].n) { ko(`recalcul : le tour ${i + 1} change`); break; } }
if (controles({ ...base, pat: "rond" }, ref2).length !== 2) ko("contrôles du bonnet rond");

// 5. Service worker : chaque fichier listé existe
const sw = fs.readFileSync(path.join(racine, "sw.js"), "utf8");
const files = JSON.parse(sw.match(/FILES\s*=\s*(\[[^\]]*\])/)[1].replace(/'/g, '"'));
for (const f of files) if (f !== "./" && !fs.existsSync(path.join(racine, f))) ko(`sw.js : ${f} introuvable`);
for (const s of scripts) try { new vm.Script(s); } catch (e) { ko("script illisible : " + e.message); }

console.log(`${cas} réglages contrôlés.`);
if (erreurs) { console.log(`${erreurs} erreur(s).`); process.exit(1); }
console.log("Tout est bon.");
