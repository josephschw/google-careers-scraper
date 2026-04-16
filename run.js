const fs = require("fs");
const path = require("path");
const { scrapeListings, scrapeDetails } = require("./src/scrape");
const { shouldExcludeTitle } = require("./src/filter");
const { extractMinYears, extractGradDegrees } = require("./src/extract");
const { summarizeJob } = require("./src/summarize");
const { generateDashboard } = require("./src/generate");

const OUTPUT_DIR = __dirname;

async function run() {
  console.log("=== Google Careers SF Scraper ===\n");

  // Step 1: Scrape all SF job listings (titles, teams, locations, URLs only)
  const rawJobs = await scrapeListings();
  const totalFound = rawJobs.length;
  console.log(`\nTotal SF jobs found: ${totalFound}`);

  // Step 2: Filter out technical roles BEFORE scraping detail pages
  const kept = [];
  const excluded = [];
  for (const job of rawJobs) {
    if (shouldExcludeTitle(job.title)) {
      excluded.push(job);
    } else {
      kept.push(job);
    }
  }
  console.log(`Filtered out ${excluded.length} technical roles.`);
  console.log(`Kept ${kept.length} jobs.\n`);

  if (excluded.length > 0) {
    console.log("Examples of excluded titles:");
    excluded.slice(0, 5).forEach((j) => console.log(`  ✗ ${j.title}`));
    console.log("");
  }

  // Step 3: Scrape detail pages only for kept jobs
  console.log("Scraping detail pages for kept jobs...\n");
  await scrapeDetails(kept);

  // Step 4: Extract structured data and generate summaries
  const scrapedAt = new Date().toISOString();
  let unknownYears = 0;

  const hasApiKey = !!process.env.ANTHROPIC_API_KEY;
  if (!hasApiKey) {
    console.log(
      "⚠ ANTHROPIC_API_KEY not set — skipping AI summaries.\n"
    );
  }

  console.log("Extracting data and generating summaries...\n");
  for (let i = 0; i < kept.length; i++) {
    const job = kept[i];
    console.log(`[${i + 1}/${kept.length}] ${job.title}`);

    job.min_years = extractMinYears(job.description);
    job.grad_degree = extractGradDegrees(job.description);
    job.scraped_at = scrapedAt;

    if (job.min_years === null) unknownYears++;

    if (hasApiKey && job.description) {
      job.summary = await summarizeJob(job.description);
    } else {
      job.summary = null;
    }

    delete job.description;
  }

  // Step 5: Write jobs.json
  const jsonPath = path.join(OUTPUT_DIR, "jobs.json");
  fs.writeFileSync(jsonPath, JSON.stringify(kept, null, 2));
  console.log(`\nWrote ${jsonPath}`);

  // Step 6: Generate dashboard
  const htmlPath = path.join(OUTPUT_DIR, "index.html");
  const html = generateDashboard(kept);
  fs.writeFileSync(htmlPath, html);
  console.log(`Wrote ${htmlPath}`);

  // Summary
  console.log("\n=== Summary ===");
  console.log(`  Total SF jobs found:       ${totalFound}`);
  console.log(`  Filtered out (technical):  ${excluded.length}`);
  console.log(`  Jobs kept:                 ${kept.length}`);
  console.log(`  Unknown years:             ${unknownYears}`);
  console.log(`\nDone! Open index.html in your browser to view the dashboard.`);
}

run().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
