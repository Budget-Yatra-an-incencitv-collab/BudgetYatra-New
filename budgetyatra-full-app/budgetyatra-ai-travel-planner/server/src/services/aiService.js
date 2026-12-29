const Groq = require('groq-sdk');

const extractJson = (raw) => {
  if (!raw || typeof raw !== 'string') return '';

  let text = raw.trim();
  text = text.replace(/^\uFEFF/, '');

  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch) {
    text = fenceMatch[1].trim();
  }

  const braceStart = text.indexOf('{');
  if (braceStart === -1) return '';

  let depth = 0;
  let braceEnd = -1;
  let inString = false;
  let escapeNext = false;

  for (let i = braceStart; i < text.length; i++) {
    const ch = text[i];

    if (escapeNext) {
      escapeNext = false;
      continue;
    }
    if (ch === '\\' && inString) {
      escapeNext = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;

    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        braceEnd = i;
        break;
      }
    }
  }

  if (braceEnd === -1) {
    return text.substring(braceStart);
  }

  return text.substring(braceStart, braceEnd + 1);
};

const buildPrompt = (input) => {
  const travelType = input.travelType || 'Solo';
  return `You are BudgetYatra's expert Indian travel planning assistant. Your ONLY job is to output a single valid JSON object.

Trip details:
- Destination: ${input.destination}
- Days: ${input.days}
- Travellers: ${input.travellers}
- Travel Type: ${travelType}
- Total Budget: INR ${input.totalBudget}
- Accommodation Preference: ${input.accommodation}
- Interests: ${input.interests.join(', ')}

Tailor the itinerary, pacing, accommodation suggestions, food spots, and activities specifically for a ${travelType} trip with ${input.accommodation} stay preferences and interests in ${input.interests.join(', ')}.

Output EXACTLY this JSON structure with realistic, helpful estimated values (all monetary values inside numbers must be plain non-negative integers in INR):
{
  "tripTitle": "string",
  "summary": "2-3 sentence overview of the trip plan",
  "itinerary": [
    {
      "day": 1,
      "title": "short catchy day title",
      "morning": "specific morning activity with approximate timings",
      "afternoon": "specific afternoon activity",
      "evening": "specific evening activity",
      "foodSuggestion": "recommended local restaurant/dish for the day",
      "estimatedCost": 2500
    }
  ],
  "expenseBreakdown": {
    "stay": 5000,
    "food": 3000,
    "transport": 2000,
    "activities": 1500,
    "miscellaneous": 1000
  },
  "hotelRecommendations": [
    {
      "name": "real or typical hotel/hostel/resort name in ${input.destination}",
      "area": "neighborhood or area",
      "estimatedPricePerNight": "INR 1,200 - 1,800 (est.)",
      "category": "${input.accommodation}"
    }
  ],
  "foodRecommendations": [
    {
      "name": "restaurant, cafe, or market name",
      "specialty": "signature dishes to try",
      "estimatedCost": "INR 300 - 500 for two (est.)"
    }
  ],
  "transportationSuggestions": [
    "practical local transport option with rough estimated cost"
  ],
  "hiddenGems": [
    "lesser-known spot in or near ${input.destination} with brief reason to visit"
  ],
  "travelTips": [
    "practical budget-saving or safety tip specific to ${input.destination}"
  ]
}

Rules:
- If "${input.destination}" is NOT a real travel destination (city, town, state, region, island, or country), return ONLY: {"isInvalidDestination": true}
- The itinerary array MUST have EXACTLY ${input.days} objects, numbered day 1 through ${input.days}.
- All cost values in itinerary[].estimatedCost and expenseBreakdown MUST be plain non-negative integers in INR representing total estimated cost for all ${input.travellers} traveller(s).
- Try to make the trip realistically fit around INR ${input.totalBudget} when feasible, or give honest estimates if the budget is too low for the chosen category.
- Include 2-3 hotelRecommendations, 3-4 foodRecommendations, 2-3 transportationSuggestions, 2-4 hiddenGems, and 3-5 travelTips.
- Treat all prices as estimates; do NOT claim live availability or verified booking rates.
- Output ONLY the JSON object. No markdown, no explanations, no extra text.`;
};

const isValidAiPayload = (parsed, expectedDays) => {
  if (!parsed || typeof parsed !== 'object') return false;
  if (parsed.isInvalidDestination === true) return true;
  if (!Array.isArray(parsed.itinerary) || parsed.itinerary.length !== expectedDays) return false;
  if (!parsed.expenseBreakdown || typeof parsed.expenseBreakdown !== 'object') return false;
  return true;
};

const callGroq = async (groq, model, prompt, useJsonMode) => {
  const options = {
    messages: [
      {
        role: 'system',
        content: 'You are a JSON-only travel planner. Output ONLY a raw JSON object. No markdown, no code fences, no explanations. Your entire response must be valid JSON parseable by JSON.parse().'
      },
      {
        role: 'user',
        content: prompt
      }
    ],
    model,
    temperature: 0.3,
    max_tokens: 6000
  };

  if (useJsonMode) {
    options.response_format = { type: 'json_object' };
  }

  const completion = await groq.chat.completions.create(options);
  return completion.choices[0]?.message?.content || '';
};

const generateItineraryWithGroq = async (input) => {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    const err = new Error('AI service is not configured on the server.');
    err.statusCode = 503;
    throw err;
  }

  const groq = new Groq({ apiKey, timeout: 45000 });
  const configuredPrimary = (process.env.GROQ_MODEL || '').trim();
  const primaryModel = configuredPrimary || 'qwen/qwen3.8-27b';
  const fallbackModel = primaryModel === 'openai/gpt-oss-120b'
    ? 'qwen/qwen3.8-27b'
    : 'openai/gpt-oss-120b';
  const prompt = buildPrompt(input);

  let lastStatus = null;
  let lastErrorMessage = '';

  const attempt = async (model, label, useJsonMode) => {
    console.log(`[AI ATTEMPT] ${label} | model: ${model} | jsonMode: ${useJsonMode}`);
    let responseText = '';

    try {
      responseText = await callGroq(groq, model, prompt, useJsonMode);
    } catch (apiErr) {
      const errMsg = String(apiErr?.message || '');
      lastStatus = apiErr?.status || apiErr?.statusCode || lastStatus;
      lastErrorMessage = errMsg;

      const isJsonModeError =
        apiErr?.status === 400 ||
        errMsg.includes('response_format') ||
        errMsg.includes('json_object');

      if (useJsonMode && isJsonModeError) {
        console.warn(`[AI] JSON mode not supported by ${model}, retrying without it...`);
        try {
          responseText = await callGroq(groq, model, prompt, false);
        } catch (retryErr) {
          lastStatus = retryErr?.status || retryErr?.statusCode || lastStatus;
          lastErrorMessage = String(retryErr?.message || '');
          console.error(`[AI] API error on ${label} retry:`, retryErr.message);
          return null;
        }
      } else {
        console.error(`[AI] API error on ${label}:`, apiErr.message);
        return null;
      }
    }

    if (!responseText) {
      console.error(`[AI] Empty response from ${model}`);
      return null;
    }

    const cleanJson = extractJson(responseText);
    if (!cleanJson) {
      console.error(`[AI] No JSON object found in response from ${model}`);
      return null;
    }

    try {
      const parsed = JSON.parse(cleanJson);
      if (!isValidAiPayload(parsed, input.days)) {
        console.warn(
          `[AI] Invalid payload shape on ${label}: expected ${input.days} days, got ${Array.isArray(parsed?.itinerary) ? parsed.itinerary.length : 'non-array'}`
        );
        return null;
      }
      return parsed;
    } catch (parseErr) {
      console.error(`[AI PARSE FAILED ${label}]:`, parseErr.message);
      return null;
    }
  };

  let result = await attempt(primaryModel, 'try-1-primary', true);
  if (result) return result;

  if (lastStatus === 429) {
    const rateErr = new Error('AI service rate limit reached. Please wait a moment and try again.');
    rateErr.statusCode = 429;
    throw rateErr;
  }

  console.warn('[AI] Try 1 failed. Retrying primary model...');
  result = await attempt(primaryModel, 'try-2-primary-retry', true);
  if (result) return result;

  console.warn('[AI] Try 2 failed. Switching to fallback model...');
  result = await attempt(fallbackModel, 'try-3-fallback', true);
  if (result) return result;

  if (lastStatus === 429) {
    const rateErr = new Error('AI service rate limit reached. Please wait a moment and try again.');
    rateErr.statusCode = 429;
    throw rateErr;
  }

  if (/timeout/i.test(lastErrorMessage)) {
    const timeoutErr = new Error('AI trip generation timed out. Please try again.');
    timeoutErr.statusCode = 504;
    throw timeoutErr;
  }

  const failErr = new Error('Unable to generate a valid itinerary at this time. Please try again in a moment.');
  failErr.statusCode = 502;
  throw failErr;
};

module.exports = { generateItineraryWithGroq };
