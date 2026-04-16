const { chromium } = require("playwright");

const BASE_URL =
  "https://www.google.com/about/careers/applications/jobs/results";
const LOCATION_PARAM = "San Francisco Bay Area, CA, USA";

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function scrapeListingPage(page, pageNum) {
  const url = `${BASE_URL}?location=${encodeURIComponent(LOCATION_PARAM)}&page=${pageNum}`;
  console.log(`  Page ${pageNum}...`);
  await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });

  const cards = page.locator("li.lLd3Je");
  const count = await cards.count();
  console.log(`    ${count} jobs`);

  const jobs = [];
  for (let i = 0; i < count; i++) {
    const card = cards.nth(i);

    const title =
      (await card.locator("h3.QJPWVe").textContent().catch(() => null)) || null;

    const teamEl = card.locator("span.RP7SMd span").last();
    const team = (await teamEl.textContent().catch(() => null)) || null;

    const locationEl = card.locator("span.r0wTof").first();
    const location =
      (await locationEl.textContent().catch(() => null)) || null;

    const linkEl = card.locator("a.WpHeLc.VfPpkd-mRLv6.VfPpkd-RLmnJb");
    const href = await linkEl.evaluate((e) => e.href).catch(() => null);

    if (title && href) {
      jobs.push({
        title: title.trim(),
        team: team?.trim() || null,
        location: location?.trim() || null,
        url: href,
      });
    }
  }

  return jobs;
}

async function hasNextPage(page) {
  const nextBtn = page.locator('a[aria-label="Go to next page"]');
  return (await nextBtn.count()) > 0;
}

async function scrapeListings() {
  console.log("Launching browser...");
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  let allJobs = [];
  let pageNum = 1;

  console.log("Scraping job listings...");
  while (true) {
    const jobs = await scrapeListingPage(page, pageNum);
    if (jobs.length === 0) break;

    allJobs = allJobs.concat(jobs);

    const hasNext = await hasNextPage(page);
    if (!hasNext) break;

    pageNum++;
    await delay(1500);
  }

  await browser.close();
  return allJobs;
}

async function scrapeDetailPage(page, jobUrl) {
  try {
    await page.goto(jobUrl, { waitUntil: "networkidle", timeout: 30000 });

    const sections = {};

    const containers = [".KwJkGe", ".aG5W3", ".BDNOWe"];
    for (const selector of containers) {
      const els = page.locator(selector);
      const count = await els.count();
      for (let i = 0; i < count; i++) {
        const text = (await els.nth(i).textContent()).trim();
        if (text.startsWith("Minimum qualifications"))
          sections.minQualifications = text;
        else if (text.startsWith("Preferred qualifications"))
          sections.preferredQualifications = text;
        else if (text.startsWith("About the job")) sections.aboutTheJob = text;
        else if (text.startsWith("Responsibilities"))
          sections.responsibilities = text;
      }
    }

    const fullDescription = [
      sections.aboutTheJob,
      sections.responsibilities,
      sections.minQualifications,
      sections.preferredQualifications,
    ]
      .filter(Boolean)
      .join("\n\n");

    return fullDescription || null;
  } catch (err) {
    console.warn(`    ⚠ Detail scrape failed: ${err.message}`);
    return null;
  }
}

async function scrapeDetails(jobs) {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  for (let i = 0; i < jobs.length; i++) {
    const job = jobs[i];
    console.log(`  [${i + 1}/${jobs.length}] ${job.title}`);
    job.description = await scrapeDetailPage(page, job.url);
    await delay(1500);
  }

  await browser.close();
}

module.exports = { scrapeListings, scrapeDetails };
