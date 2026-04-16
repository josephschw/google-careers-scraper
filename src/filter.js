const EXCLUDE_PATTERNS = [
  /\bsoftware\s+engineer/i,
  /\bswe\b/i,
  /\bdata\s+engineer/i,
  /\bdata\s+architect/i,
  /\bml\s+engineer/i,
  /\bmachine\s+learning\s+engineer/i,
  /\bux\s+designer/i,
  /\bproduct\s+designer/i,
  /\bsite\s+reliability\s+engineer/i,
  /\bsre\b/i,
  /\bdevops/i,
  /\binfrastructure\s+engineer/i,
  /\bsecurity\s+engineer/i,
  /\bnetwork\s+engineer/i,
  /\btechnical\s+program\s+manager/i,
  /\btpm\b/i,
  /\bfrontend\s+engineer/i,
  /\bbackend\s+engineer/i,
  /\bfull\s*stack\s+engineer/i,
  /\bplatform\s+engineer/i,
  /\bcloud\s+engineer/i,
  /\bsystems?\s+engineer/i,
  /\bfirmware\s+engineer/i,
  /\bhardware\s+engineer/i,
  /\basic\s+design\s+engineer/i,
  /\bsoftware\s+developer/i,
  /\bweb\s+developer/i,
];

function shouldExcludeTitle(title) {
  if (!title) return false;

  if (EXCLUDE_PATTERNS.some((p) => p.test(title))) return true;

  if (/\bengineering\b/i.test(title) && !/\bengineering\s+manager/i.test(title))
    return true;

  if (/\bdeveloper\b/i.test(title) && /\bsoftware|web|code/i.test(title))
    return true;

  return false;
}

module.exports = { shouldExcludeTitle };
