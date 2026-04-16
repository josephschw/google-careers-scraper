function generateDashboard(jobs) {
  const lastUpdated = jobs.length > 0
    ? new Date(Math.max(...jobs.map(j => new Date(j.scraped_at).getTime()))).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
    : "Unknown";

  const jobsJson = JSON.stringify(jobs).replace(/<\/script/gi, "<\\/script");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Google Careers — SF Jobs</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; background: #f0f2f5; color: #1a1a2e; line-height: 1.5; }

  .banner {
    background: linear-gradient(135deg, #ff6fa3, #ff3c83, #ff6fa3);
    background-size: 200% 200%;
    animation: bannerGlow 3s ease-in-out infinite;
    color: white; text-align: center;
    padding: 20px 16px; font-size: 20px; font-weight: bold;
    letter-spacing: 0.5px; position: relative; overflow: hidden;
  }
  .banner-text {
    display: inline-block;
    animation: pulse 2s ease-in-out infinite;
  }
  .heart {
    position: absolute; font-size: 18px; opacity: 0;
    animation: floatHeart 4s ease-in infinite;
    pointer-events: none; user-select: none;
  }
  @keyframes bannerGlow {
    0%, 100% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
  }
  @keyframes pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.03); }
  }
  @keyframes floatHeart {
    0% { opacity: 0; transform: translateY(0) scale(0.5) rotate(0deg); }
    10% { opacity: 1; }
    80% { opacity: 0.8; }
    100% { opacity: 0; transform: translateY(-120px) scale(1.2) rotate(25deg); }
  }

  header {
    background: linear-gradient(135deg, #1a73e8, #174ea6);
    color: white; padding: 32px 24px; text-align: center;
  }
  header h1 { font-size: 28px; margin-bottom: 4px; }
  header .subtitle { opacity: 0.85; font-size: 14px; }

  .filters {
    max-width: 1100px; margin: 24px auto 0; padding: 0 16px;
    display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-end;
  }
  .filter-group { display: flex; flex-direction: column; gap: 4px; }
  .filter-group label { font-size: 12px; font-weight: 600; color: #555; text-transform: uppercase; letter-spacing: 0.5px; }
  .filter-group input[type="text"] {
    padding: 8px 12px; border: 1px solid #ddd; border-radius: 8px;
    font-size: 14px; width: 240px; outline: none; transition: border-color 0.2s;
  }
  .filter-group input[type="text"]:focus { border-color: #1a73e8; }
  .filter-group select {
    padding: 8px 12px; border: 1px solid #ddd; border-radius: 8px;
    font-size: 14px; outline: none; background: white; cursor: pointer;
  }
  .range-container { display: flex; align-items: center; gap: 8px; }
  .range-container input[type="range"] { width: 100px; accent-color: #1a73e8; }
  .range-values { font-size: 13px; color: #333; font-weight: 500; min-width: 60px; }
  .results-count {
    margin-left: auto; font-size: 14px; font-weight: 600;
    color: #1a73e8; padding: 8px 0;
  }

  .cards {
    max-width: 1100px; margin: 24px auto; padding: 0 16px;
    display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 16px;
  }
  .card {
    background: white; border-radius: 12px; padding: 24px;
    box-shadow: 0 1px 3px rgba(0,0,0,0.08); transition: box-shadow 0.2s, transform 0.2s;
    display: flex; flex-direction: column; gap: 12px;
  }
  .card:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.12); transform: translateY(-2px); }
  .card.hidden { display: none; }
  .card-title { font-size: 18px; font-weight: 700; color: #1a1a2e; }
  .card-team { font-size: 13px; color: #5f6368; font-weight: 500; }
  .card-tags { display: flex; flex-wrap: wrap; gap: 6px; }
  .tag {
    display: inline-block; padding: 3px 10px; border-radius: 20px;
    font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.3px;
  }
  .tag-years { background: #e8f0fe; color: #1a73e8; }
  .tag-unknown { background: #fce8e6; color: #c5221f; }
  .tag-stretch { background: #fef7e0; color: #b06000; }
  .tag-grad { background: #e6f4ea; color: #137333; }
  .card-summary { font-size: 14px; color: #3c4043; flex-grow: 1; }
  .card-btn {
    display: inline-block; padding: 10px 20px; background: #1a73e8; color: white;
    text-decoration: none; border-radius: 8px; font-size: 13px; font-weight: 600;
    text-align: center; transition: background 0.2s;
  }
  .card-btn:hover { background: #1557b0; }

  .no-results {
    text-align: center; padding: 48px 24px; color: #5f6368;
    font-size: 16px; grid-column: 1 / -1;
  }

  @media (max-width: 600px) {
    .filters { flex-direction: column; align-items: stretch; }
    .filter-group input[type="text"] { width: 100%; }
    .results-count { margin-left: 0; }
    .cards { grid-template-columns: 1fr; }
  }
</style>
</head>
<body>
<div class="banner" id="banner">
  <span class="banner-text">My name is Emily and I love my boyfriend Joe</span>
</div>
<header>
  <h1>Google Careers &mdash; SF Jobs</h1>
  <div class="subtitle">Last updated: ${lastUpdated}</div>
</header>

<div class="filters">
  <div class="filter-group">
    <label>Keyword search</label>
    <input type="text" id="search" placeholder="Search title or team...">
  </div>
  <div class="filter-group">
    <label>Years of experience</label>
    <div class="range-container">
      <input type="range" id="minYears" min="0" max="10" value="2">
      <span>&ndash;</span>
      <input type="range" id="maxYears" min="0" max="10" value="8">
      <span class="range-values" id="rangeLabel">2 – 8 yrs</span>
    </div>
  </div>
  <div class="filter-group">
    <label>Graduate degree</label>
    <select id="gradFilter">
      <option value="all">All</option>
      <option value="mba">MBA preferred</option>
      <option value="any">Any grad degree</option>
    </select>
  </div>
  <div class="results-count" id="resultsCount">0 jobs shown</div>
</div>

<div class="cards" id="cards"></div>

<script>
const JOBS = ${jobsJson};

function render() {
  const search = document.getElementById("search").value.toLowerCase();
  const minY = parseInt(document.getElementById("minYears").value);
  const maxY = parseInt(document.getElementById("maxYears").value);
  const gradF = document.getElementById("gradFilter").value;
  document.getElementById("rangeLabel").textContent = minY + " \\u2013 " + maxY + " yrs";

  const container = document.getElementById("cards");
  container.innerHTML = "";
  let shown = 0;

  JOBS.forEach(function(job) {
    // Years filter: show if null (unknown) or within range
    if (job.min_years !== null && (job.min_years < minY || job.min_years > maxY)) return;

    // Grad filter
    if (gradF === "mba" && !job.grad_degree.includes("MBA")) return;
    if (gradF === "any" && job.grad_degree.length === 0) return;

    // Keyword filter
    var haystack = ((job.title || "") + " " + (job.team || "")).toLowerCase();
    if (search && haystack.indexOf(search) === -1) return;

    shown++;
    var card = document.createElement("div");
    card.className = "card";

    var yearsBadge = "";
    if (job.min_years === null) {
      yearsBadge = '<span class="tag tag-unknown">Check listing</span>';
    } else if (job.min_years >= 7) {
      yearsBadge = '<span class="tag tag-years">' + job.min_years + ' yrs</span><span class="tag tag-stretch">Stretch</span>';
    } else {
      yearsBadge = '<span class="tag tag-years">' + job.min_years + ' yrs</span>';
    }

    var gradTags = job.grad_degree.map(function(d) {
      return '<span class="tag tag-grad">' + d + ' preferred</span>';
    }).join("");

    card.innerHTML =
      '<div class="card-title">' + escapeHtml(job.title) + '</div>' +
      '<div class="card-team">' + escapeHtml(job.team || "Unknown team") + '</div>' +
      '<div class="card-tags">' + yearsBadge + gradTags + '</div>' +
      '<div class="card-summary">' + escapeHtml(job.summary || "No summary available.") + '</div>' +
      '<a class="card-btn" href="' + escapeHtml(job.url) + '" target="_blank" rel="noopener">View listing</a>';

    container.appendChild(card);
  });

  if (shown === 0) {
    container.innerHTML = '<div class="no-results">No jobs match your filters. Try adjusting the criteria above.</div>';
  }

  document.getElementById("resultsCount").textContent = shown + " job" + (shown !== 1 ? "s" : "") + " shown";
}

function escapeHtml(str) {
  if (!str) return "";
  var d = document.createElement("div");
  d.appendChild(document.createTextNode(str));
  return d.innerHTML;
}

document.getElementById("search").addEventListener("input", render);
document.getElementById("minYears").addEventListener("input", function() {
  var maxEl = document.getElementById("maxYears");
  if (parseInt(this.value) > parseInt(maxEl.value)) maxEl.value = this.value;
  render();
});
document.getElementById("maxYears").addEventListener("input", function() {
  var minEl = document.getElementById("minYears");
  if (parseInt(this.value) < parseInt(minEl.value)) minEl.value = this.value;
  render();
});
document.getElementById("gradFilter").addEventListener("change", render);

render();

// Floating hearts animation
(function() {
  var banner = document.getElementById("banner");
  var hearts = ["\\u2764", "\\uD83D\\uDC95", "\\uD83D\\uDC96", "\\uD83D\\uDC97", "\\uD83D\\uDC98", "\\uD83D\\uDC9D"];
  function spawnHeart() {
    var el = document.createElement("span");
    el.className = "heart";
    el.textContent = hearts[Math.floor(Math.random() * hearts.length)];
    el.style.left = (Math.random() * 90 + 5) + "%";
    el.style.bottom = "0";
    el.style.fontSize = (14 + Math.random() * 14) + "px";
    el.style.animationDuration = (3 + Math.random() * 3) + "s";
    el.style.animationDelay = (Math.random() * 0.5) + "s";
    banner.appendChild(el);
    setTimeout(function() { el.remove(); }, 7000);
  }
  setInterval(spawnHeart, 600);
  for (var i = 0; i < 5; i++) setTimeout(spawnHeart, i * 200);
})();
</script>
</body>
</html>`;
}

module.exports = { generateDashboard };
