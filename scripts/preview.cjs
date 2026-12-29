// Screenshots the page header and the first two charts into preview.png,
// the image link previews show, at 1200x630, the shape large link previews
// use. Expects the site served at PREVIEW_URL.
const { chromium } = require("playwright");

const URL = process.env.PREVIEW_URL || "http://localhost:8000/";

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 800, height: 420 },
    deviceScaleFactor: 1.5,
    colorScheme: "dark",
  });
  await page.goto(URL);
  await page.waitForSelector("#stack .row svg");
  await page.evaluate(() => document.fonts.ready);
  // Keep the first two charts and put them side by side. The wider page padding
  // narrows the stack, which makes main.js redraw the charts to fit.
  await page.evaluate(() => {
    const rows = [...document.querySelectorAll("#stack .row:not(.axis-row)")];
    rows.slice(2).forEach(r => r.remove());
  });
  await page.addStyleTag({
    content: `
      main { display: grid; grid-template-columns: minmax(0, 1fr); align-content: center; height: 100vh; padding: 0 40px; }
      #stack { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 32px; }
      .row + .row { margin-top: 0; }
    `,
  });
  await page.waitForTimeout(300);
  // Each chart needs its own copy of the shared month axis.
  await page.evaluate(() => {
    const axis = document.querySelector("#stack .axis-row");
    axis.after(axis.cloneNode(true));
  });
  await page.screenshot({ path: "preview.png" });
  await browser.close();
})();
