// Fabrique icone-192.png et icone-512.png à partir de icone.svg (Playwright).
const { chromium } = require("playwright");
const fs = require("fs");
(async () => {
  const svg = fs.readFileSync(__dirname + "/icone.svg", "utf8");
  const b = await chromium.launch();
  for (const t of [192, 512]) {
    const p = await b.newPage({ viewport: { width: t, height: t } });
    await p.setContent(`<body style="margin:0">${svg.replace("<svg ", `<svg width="${t}" height="${t}" `)}</body>`);
    await p.screenshot({ path: `${__dirname}/icone-${t}.png` });
  }
  await b.close();
})();
