// Renders src/og.html to assets/og-image.png (needs playwright-core and Microsoft Edge).
// Serve the site folder (python -m http.server 8123), then:
//   node src/og-render.cjs http://127.0.0.1:8123/src/og.html assets/og-image.png
const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
  const p = await (await b.newContext({ viewport: { width: 1200, height: 630 } })).newPage();
  await p.goto(process.argv[2], { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  const ok = await p.evaluate(() => document.fonts.check('600 16px "Plex Sans"'));
  await p.screenshot({ path: process.argv[3], type: 'png' });
  console.log('fonts', ok); await b.close();
})();
