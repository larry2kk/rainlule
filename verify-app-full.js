import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();

  try {
    await page.setViewport({ width: 1280, height: 1024 });
    await page.goto('http://localhost:5174', { waitUntil: 'load', timeout: 15000 });

    await page.waitForSelector('.radar-map', { timeout: 8000 }).catch(() => {
      console.log('⚠️ Map selector not found, continuing anyway');
    });

    const hasSlider = await page.$('.frame-slider') !== null;
    const hasControls = await page.$('.controls') !== null;
    const hasSliderContainer = await page.$('.slider-container') !== null;

    console.log('Controls visible:', hasControls);
    console.log('Slider visible:', hasSlider);
    console.log('Slider container visible:', hasSliderContainer);

    const frameCount = await page.evaluate(() => {
      const slider = document.querySelector('.frame-slider');
      return slider ? slider.max : 'N/A';
    });

    console.log('Total frames:', parseInt(frameCount) + 1);

    await page.screenshot({ path: '/Users/jonas/Projects/rainlule/app-screenshot-full.png' });
    console.log('Screenshot saved to app-screenshot-full.png');

  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }

  await browser.close();
})();
