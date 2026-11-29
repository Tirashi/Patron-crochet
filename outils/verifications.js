// Vérifications rapides, sans navigateur : node outils/verifications.js
// Contrôle la logique des patrons (premier <script> de index.html) et la liste du service worker.
const fs = require("fs"), path = require("path"), vm = require("vm");
const racine = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(racine, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const ctx = { module: { exports: {} } }; vm.createContext(ctx); vm.runInContext(scripts[0], ctx);
const { compute, AGES, HOOKS, expand, explain } = ctx.module.exports;

let erreurs = 0;
const ko = msg => { erreurs++; console.log("✗ " + msg); };

// 1. Patron de référence (bonnet Link, 4 mm, 8 ans)
const base = { pat: "link", mode: "age", age: "8 ans", head: 52, ease: -1, hook: "4", st: 17, rows: 19, pointe: "4", ballg: 50, ballm: 120 };
const ref = compute(base);
if (ref.N !== 84 || ref.res.rounds !== 61 || ref.metres !== 130) ko(`référence : ${ref.N} mailles, ${ref.res.rounds} tours, ${ref.metres} m (attendu 84, 61, 130)`);

// 2. Cohérence de tous les réglages
let cas = 0;
for (const pat of ["link", "rond"]) for (const [age] of AGES) for (const hook of Object.keys(HOOKS))
  for (const pointe of ["3", "4", "5"]) for (const ease of [-2, -1, 1]) {
    const [st, rows] = HOOKS[hook];
    const s = { ...base, pat, age, hook, st, rows, pointe, ease };
    const c = compute(s), L = c.res.lines, id = `${pat} ${age} ${hook} mm pointe ${pointe} aisance ${ease}`;
    cas++;
    if (c.N % 6 || c.N < 36) ko(`${id} : ${c.N} mailles`);
    if (L[L.length - 1].n !== c.N) ko(`${id} : dernier tour ${L[L.length - 1].n} ≠ ${c.N}`);
    let prev = 6, tour = 0, total = 0;
    for (const l of L) {
      const m = l.t.match(/^T(\d+)(?: à T(\d+))?$/); if (!m) { ko(`${id} : étiquette « ${l.t} »`); break; }
      const a = +m[1], b = +(m[2] || m[1]);
      if (a !== tour + 1 || b < a) ko(`${id} : tours non consécutifs à ${l.t}`);
      tour = b; total += (b - a + 1) * l.n;
      if (l.inc && l.n !== prev + 6) ko(`${id} : ${l.t} augmente de ${l.n - prev}`);
      if (!l.inc && l.n !== prev && a > 1) ko(`${id} : ${l.t} change de ${prev} à ${l.n} sans augmentation`);
      prev = l.n;
    }
    if (tour !== c.res.rounds) ko(`${id} : ${tour} tours listés, ${c.res.rounds} annoncés`);
    if (total !== c.res.stitches) ko(`${id} : ${total} mailles comptées, ${c.res.stitches} annoncées`);
    const tours = expand(L);
    if (tours.length !== c.res.rounds || tours.some((t, i) => t.r !== i + 1)) ko(`${id} : pas à pas incohérent`);
    L.forEach((l, i) => { const e = explain(l, i); if (!e || /undefined|NaN/.test(e)) ko(`${id} : explication de ${l.t}`); });
    if (Math.abs(c.circ - c.target) > 3.6) ko(`${id} : ${c.circ.toFixed(1)} cm pour ${c.target} visés`);
    if (pat === "rond") break; // la pointe ne compte pas pour le bonnet rond
  }

// 3. Service worker : chaque fichier listé existe
const sw = fs.readFileSync(path.join(racine, "sw.js"), "utf8");
const files = JSON.parse(sw.match(/FILES\s*=\s*(\[[^\]]*\])/)[1].replace(/'/g, '"'));
for (const f of files) if (f !== "./" && !fs.existsSync(path.join(racine, f))) ko(`sw.js : ${f} introuvable`);
for (const s of scripts) try { new vm.Script(s); } catch (e) { ko("script illisible : " + e.message); }

console.log(`${cas} réglages contrôlés.`);
if (erreurs) { console.log(`${erreurs} erreur(s).`); process.exit(1); }
console.log("Tout est bon.");
