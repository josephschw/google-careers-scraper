const Anthropic = require("@anthropic-ai/sdk");

let client = null;

function getClient() {
  if (!client) {
    client = new Anthropic();
  }
  return client;
}

async function summarizeJob(descriptionText) {
  if (!descriptionText) return null;

  try {
    const response = await getClient().messages.create({
      model: "claude-sonnet-4-5-20250514",
      max_tokens: 200,
      messages: [
        {
          role: "user",
          content: `In 1-2 sentences, summarize what this job actually involves day-to-day in plain English. Be specific and concrete, not vague. Job description: ${descriptionText}`,
        },
      ],
    });

    return response.content[0]?.text || null;
  } catch (err) {
    console.warn(`  ⚠ Summary failed: ${err.message}`);
    return null;
  }
}

module.exports = { summarizeJob };
