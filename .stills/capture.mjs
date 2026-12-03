// Scratch only (CI&R ask 12/03 06:43Z (#12410 card stills)): branded-Chrome stills. Not for merge.
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const [origin, label, outDir] = process.argv.slice(2);
fs.mkdirSync(outDir, {recursive: true});
const browser = await chromium.launch({channel: 'chrome'});
fs.writeFileSync(path.join(outDir, `browser-${label}.txt`), browser.version() + '\n');
const log = [];
for (const theme of ['neutral', 'gothic', 'matcha']) {
  for (const mode of ['light', 'dark']) {
    const context = await browser.newContext({viewport: {width: 1280, height: 400}, reducedMotion: 'reduce'});
    const page = await context.newPage();
    await page.goto(`${origin}/iframe.html?id=core-tooltip--rich-content&viewMode=story&globals=astryxTheme:${theme};colorMode:${mode}`);
    await page.getByRole('tooltip').first().waitFor();
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    });
    await page.waitForTimeout(1500);
    const count = await page.getByRole('tooltip').count();
    log.push(`${label} ${theme} ${mode}: tooltips=${count}`);
    await page.screenshot({path: path.join(outDir, `tooltip-${theme}-${mode}.png`)});
    await context.close();
  }
}
fs.writeFileSync(path.join(outDir, `log-${label}.txt`), log.join('\n') + '\n');
console.log(log.join('\n'));
await browser.close();
