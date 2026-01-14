/**
 * Extract a text value from AI analysis using multiple keyword patterns
 */
export function extractValue(text, keywords) {
  for (const keyword of keywords) {
    const patterns = [
      new RegExp(`"${keyword}"\\s*:\\s*"([^"]+)"`, "i"),
      new RegExp(`${keyword}[：:]*\\s*([^\\n,，]+)`, "i"),
      new RegExp(`"${keyword}"\\s*:\\s*([^,}\\n]+)`, "i"),
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match && match[1]) {
        return match[1].trim().replace(/["""]/g, "");
      }
    }
  }
  return null;
}

/**
 * Extract a numeric value from AI analysis
 */
export function extractNumericValue(text, keywords) {
  for (const keyword of keywords) {
    const patterns = [
      new RegExp(`"${keyword}"\\s*:\\s*([0-9.]+)`, "i"),
      new RegExp(`${keyword}[：:]*\\s*([0-9.]+)`, "i"),
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match && match[1]) {
        const value = parseFloat(match[1]);
        return !isNaN(value) ? value : null;
      }
    }
  }
  return null;
}

/**
 * Extract an array from AI analysis text
 */
export function extractArrayFromText(text, keywords) {
  for (const keyword of keywords) {
    const patterns = [
      new RegExp(`"${keyword}"\\s*:\\s*\\[([^\\]]+)\\]`, "i"),
      new RegExp(`${keyword}[：:]*\\s*\\[([^\\]]+)\\]`, "i"),
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match && match[1]) {
        try {
          return match[1]
            .split(",")
            .map((item) => item.trim().replace(/["""]/g, ""));
        } catch (e) {
          console.log("Could not parse array:", match[1]);
        }
      }
    }
  }
  return [];
}
