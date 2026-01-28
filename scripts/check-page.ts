import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  page.on('console', (msg) => {
    console.log(`Console[${msg.type()}]: ${msg.text()}`);
  });

  page.on('pageerror', (err) => {
    console.log('PageError:', err.message);
  });

  try {
    const res = await page.goto('http://localhost:8080', { waitUntil: 'networkidle' });
    console.log('Status:', res?.status());
    const content = await page.content();
    console.log('Content length:', content.length);

    // Take a screenshot
    await page.screenshot({ path: 'scripts/screenshot.png', fullPage: true });
    console.log('Screenshot saved to scripts/screenshot.png');

    // DOM diagnostics
    const diag = await page.evaluate(() => {
      const out: any = {};
      const root = document.getElementById('root');
      out.rootExists = !!root;
      out.rootInnerHTMLLength = root ? root.innerHTML.length : 0;
      out.rootChildren = root ? root.children.length : 0;

      const rootChildren = root ? Array.from(root.children).map((c) => ({ tag: c.tagName.toLowerCase(), cls: c.className, id: c.id, outerHTML: c.outerHTML.slice(0, 2000) })) : [];
      out.rootChildrenOuter = rootChildren;

      const main = document.querySelector('main');
      out.mainExists = !!main;
      if (main) {
        const rect = main.getBoundingClientRect();
        const cs = window.getComputedStyle(main);
        out.mainRect = { width: rect.width, height: rect.height, top: rect.top, left: rect.left };
        out.mainComputedStyle = { backgroundColor: cs.backgroundColor, color: cs.color, display: cs.display, visibility: cs.visibility, opacity: cs.opacity };
        out.mainInnerSnippet = main.innerHTML.slice(0, 2000);
      }

      // Find top visible elements by area
      const els = Array.from(document.body.querySelectorAll('*'))
        .map((el) => {
          const r = el.getBoundingClientRect();
          return { tag: el.tagName.toLowerCase(), cls: el.className, id: el.id, text: (el.textContent || '').trim().slice(0, 80), area: Math.round(r.width * r.height), width: Math.round(r.width), height: Math.round(r.height) };
        })
        .filter(e => e.area > 0)
        .sort((a, b) => b.area - a.area)
        .slice(0, 12);
      out.topVisible = els;

      // Collect any obvious content markers
      out.containsThinkFeel = !!document.querySelector('[class*="think"]') || !!document.querySelector('[id*="think"]') || !!Array.from(document.querySelectorAll('*')).find(el => (el.className || '').toString().toLowerCase().includes('think'));
      out.textSummary = document.body.innerText.slice(0, 1000);

      return out;
    });

    console.log('DOM diagnostics:', JSON.stringify(diag, null, 2));

  } catch (e) {
    console.error('Navigation failed:', e);
  } finally {
    await browser.close();
  }
})();
