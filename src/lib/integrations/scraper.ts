import puppeteer from "puppeteer";

export async function scrapeWebsite(url: string, selectorToExtract: string = "body") {
  console.log(`[Scraper] Initializing local headless browser for ${url}...`);
  
  const browser = await puppeteer.launch({
    headless: true, // Use new headless mode
    args: ["--no-sandbox", "--disable-setuid-sandbox"]
  });

  try {
    const page = await browser.newPage();
    
    // Stealth settings to avoid bot blocks
    await page.setUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36");
    await page.setViewport({ width: 1920, height: 1080 });

    await page.goto(url, { waitUntil: "networkidle2", timeout: 30000 });

    const content = await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      return el ? (el as HTMLElement).innerText : null;
    }, selectorToExtract);

    return { success: true, data: content };
  } catch (error: any) {
    console.error("[Scraper Error]:", error);
    return { success: false, error: error.message };
  } finally {
    await browser.close();
  }
}
