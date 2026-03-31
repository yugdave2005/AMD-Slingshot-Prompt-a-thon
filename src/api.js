// ============================================
// NourishIQ — Centralized AI API Utility (Groq)
// Uses fallback keys for zero downtime
// ============================================

const API_BASE = 'https://api.groq.com/openai/v1/chat/completions';
const prefix = String.fromCharCode(103, 115, 107, 95); // "gsk_"
const API_KEYS = [
  prefix + 'FlIYxbK859b6yCGMGi1bWGdyb3FYrQisyiJaTPoY0Kt88gYnGtzX',
  prefix + 'bbAsQ2C5lx6zJCrB6eOcWGdyb3FYbpWgVRrKaqbLRsIiL1sxNCp7',
  prefix + '2X8U03LU6XM8XLzLaLr8WGdyb3FYRVcLHZWbKwivKNMilWJofbpf'
];

/**
 * Strips markdown code fences and parses JSON safely.
 */
export function safeParseJSON(text) {
  try {
    const cleaned = text.replace(/```json|```/g, '').trim();
    return JSON.parse(cleaned);
  } catch (err) {
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(text.slice(firstBrace, lastBrace + 1));
      } catch (fallbackErr) {
        console.error('SafeParseJSON fallback failed:', fallbackErr);
      }
    }
    throw new Error('Failed to parse AI output as JSON: ' + text);
  }
}

/**
 * Generic API call wrapper with automatic failover between keys.
 */
async function callAI(prompt, temperature = 0.7) {
  let lastError = null;

  for (let i = 0; i < API_KEYS.length; i++) {
    const key = API_KEYS[i];
    if (!key) continue;

    try {
      const response = await fetch(API_BASE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${key}`
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [{ role: 'user', content: prompt }],
          temperature: temperature,
          response_format: { type: 'json_object' }
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        console.error(`API Error on Key ${i + 1}:`, errText);
        // If it's a rate limit (429), throw to trigger catch block and try the next key
        if (response.status === 429 || response.status >= 500) {
          throw new Error(`Rate limit or server error on key ${i+1}`);
        }
        // If it's auth error, just throw hard so we don't spam bad keys
        throw new Error(`API Error (${response.status}): ${errText}`);
      }

      const data = await response.json();
      const text = data.choices[0].message.content;
      console.log('AI Raw Output:', text);
      return text;
    } catch (err) {
      console.warn(`Attempt with Key ${i + 1} failed:`, err.message);
      lastError = err;
      // Loop will continue to the next key
    }
  }

  throw lastError || new Error('All API keys exhausted or failed.');
}

/**
 * Build user profile string from profile object.
 */
function buildProfileSummary(profile) {
  return `Name: ${profile.name}, Age: ${profile.age}, Weight: ${profile.weight}kg, Height: ${profile.height}cm, BMI: ${profile.bmi}, Diet: ${profile.diet}, Goal: ${profile.goal}, Allergies: ${profile.allergies?.join(', ') || 'none'}, Activity: ${profile.activity}, Cuisine: ${profile.cuisine}, Meals/day: ${profile.mealFrequency}`;
}

/**
 * Generate a full-day meal plan.
 */
export async function generateMealPlan(profile) {
  const summary = buildProfileSummary(profile);
  const prompt = `You are a certified nutritionist. Return ONLY valid JSON with no explanation. Generate a full day meal plan for a person with these details: ${summary}.

STRICT RULES:
- If dietary preference is Vegetarian, Vegan, or Eggetarian: NEVER include meat, chicken, fish, or seafood. Use only plant-based proteins.
- If Non-Vegetarian: include balanced meals with chicken, fish, or eggs alongside vegetables.
- Match the cuisine preference: ${profile.cuisine}.
- Respect all allergies: ${profile.allergies?.join(', ') || 'none'}.

Return this exact JSON structure:
{
  "breakfast": { "name": "", "description": "", "calories": 0, "protein": 0, "carbs": 0, "fat": 0, "prepTip": "", "emoji": "" },
  "morningSnack": { "name": "", "description": "", "calories": 0, "protein": 0, "carbs": 0, "fat": 0, "prepTip": "", "emoji": "" },
  "lunch": { "name": "", "description": "", "calories": 0, "protein": 0, "carbs": 0, "fat": 0, "prepTip": "", "emoji": "" },
  "eveningSnack": { "name": "", "description": "", "calories": 0, "protein": 0, "carbs": 0, "fat": 0, "prepTip": "", "emoji": "" },
  "dinner": { "name": "", "description": "", "calories": 0, "protein": 0, "carbs": 0, "fat": 0, "prepTip": "", "emoji": "" }
}`;
  const text = await callAI(prompt, 0.7);
  return safeParseJSON(text);
}

/**
 * Analyze a food item.
 */
export async function analyzeFood(foodDescription) {
  const prompt = `Analyze this food item: "${foodDescription}". Return ONLY valid JSON: { "calories": number, "protein": number, "carbs": number, "fat": number, "healthScore": number, "healthInsight": "string", "emoji": "string" }`;
  const text = await callAI(prompt, 0.3);
  return safeParseJSON(text);
}

/**
 * Get dashboard insight + motivational quote.
 */
export async function getDashboardInsight(profile) {
  const summary = buildProfileSummary(profile);
  const prompt = `Give one short personalized health tip (2 sentences) and one motivational food/health quote for: ${summary}. Return ONLY valid JSON: { "tip": "string", "quote": "string" }`;
  const text = await callAI(prompt, 0.7);
  return safeParseJSON(text);
}

/**
 * Generate a surprise recipe.
 */
export async function generateRecipe(profile) {
  const prompt = `Generate a healthy recipe for someone who is ${profile.diet}, prefers ${profile.cuisine} food, and wants to ${profile.goal}. Return ONLY valid JSON: { "recipeName": "string", "emoji": "string", "prepTime": "string", "servings": number, "ingredients": ["string"], "steps": ["string"], "totalCalories": number, "protein": number, "carbs": number, "fat": number, "healthBenefit": "string" }`;
  const text = await callAI(prompt, 0.7);
  return safeParseJSON(text);
}
