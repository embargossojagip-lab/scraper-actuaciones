const express = require('express');
const puppeteer = require('puppeteer');
const app = express();
const port = process.env.PORT || 3000;

app.get('/', async (req, res) => {
  const url = req.query.url;
  if (!url) return res.status(400).json({ error: 'URL faltante' });

  try {
    const browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: 'networkidle2' });

    const bodyText = await page.evaluate(() => document.body.innerText);
    await browser.close();

    const contribuyente = (bodyText.match(/GCBA CONTRA\s+(.*?)\s+(SOBRE|S\/)/i) || [])[1] || 'No encontrado';
    const interes = (bodyText.match(/más el\s+(\d{1,3})\s*%/i) || [])[1] ? bodyText.match(/más el\s+(\d{1,3})\s*%/i)[0] : 'No encontrado';

    return res.json({ contribuyente, interes, monto: 'No implementado' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(port, () => console.log(`Listening on port ${port}`));
