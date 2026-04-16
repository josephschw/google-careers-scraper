function extractMinYears(text) {
  if (!text) return null;

  const patterns = [
    /(\d+)\s*\+?\s*years?\s+of\s+(?:relevant\s+)?(?:work\s+)?experience/gi,
    /(\d+)\s*\+?\s*years?\s+(?:of\s+)?(?:relevant\s+)?(?:professional\s+)?experience/gi,
    /(\d+)\s*\+?\s*years?\s+(?:in|working|managing|leading)/gi,
    /minimum\s+(?:of\s+)?(\d+)\s*\+?\s*years?/gi,
    /at\s+least\s+(\d+)\s*\+?\s*years?/gi,
    /(\d+)\s*\+?\s*years?\s+of\s+\w+\s+experience/gi,
  ];

  const years = [];
  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      const num = parseInt(match[1], 10);
      if (num > 0 && num <= 30) years.push(num);
    }
  }

  return years.length > 0 ? Math.min(...years) : null;
}

const GRAD_PATTERNS = [
  { pattern: /\bMBA\b/gi, degree: "MBA" },
  { pattern: /\bMaster'?s?\s+degree/gi, degree: "Master's" },
  { pattern: /\bMS\b(?:\s+degree)?/g, degree: "Master's" },
  { pattern: /\bMA\b(?:\s+degree)/g, degree: "Master's" },
  { pattern: /\bPh\.?D\.?\b/gi, degree: "PhD" },
  { pattern: /\bdoctoral\s+degree/gi, degree: "PhD" },
  { pattern: /\bJ\.?D\.?\b/g, degree: "JD" },
  { pattern: /\bJuris\s+Doctor/gi, degree: "JD" },
  { pattern: /\bM\.?D\.?\b/g, degree: "MD" },
  { pattern: /\bgraduate\s+degree/gi, degree: "Graduate degree" },
  { pattern: /\badvanced\s+degree/gi, degree: "Advanced degree" },
];

function extractGradDegrees(text) {
  if (!text) return [];

  const found = new Set();
  for (const { pattern, degree } of GRAD_PATTERNS) {
    if (pattern.test(text)) found.add(degree);
    pattern.lastIndex = 0;
  }

  return [...found];
}

module.exports = { extractMinYears, extractGradDegrees };
