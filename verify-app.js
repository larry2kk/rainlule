import puppeteer from 'puppeteer';
import fs from 'fs';

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();

  try {
    await page.goto('http://localhost:5174', { waitUntil: 'load', timeout: 15000 });

    // Wait for the map to be visible
    await page.waitForSelector('.radar-map', { timeout: 8000 }).catch(() => {
      console.log('⚠️ Map selector not found, continuing anyway');
    });

    // Check for the app header
    const headerText = await page.$eval('.app-header h1', el => el.textContent);
    console.log('Header found:', headerText);

    // Check for the controls
    const controlsExist = await page.$('.controls') !== null;
    console.log('Controls visible:', controlsExist);

    // Take a screenshot
    await page.setViewport({ width: 1280, height: 800 });
    await page.screenshot({ path: '/Users/jonas/Projects/rainlule/app-screenshot.png' });
    console.log('Screenshot saved to app-screenshot.png');

    // Check for any JavaScript errors
    const errors = [];
    page.on('error', err => errors.push(err.toString()));
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    if (errors.length === 0) {
      console.log('✅ No JavaScript errors detected');
    } else {
      console.log('⚠️ Errors detected:');
      errors.forEach(err => console.log('  -', err));
    }

  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }

  await browser.close();
})();
