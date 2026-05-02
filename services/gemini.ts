const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

// Using the confirmed ID from your diagnostic log
const MODEL_ID = "gemini-2.5-flash"; 
const API_URL = `https://generativelanguage.googleapis.com/v1/models/${MODEL_ID}:generateContent?key=${API_KEY}`;

export const fetchStoryFromImage = async (base64Image: string, locationContext: string) => {
  const promptText = `
    I am currently at: ${locationContext}. 
    Identify the building, landmark, or landscape in this image. 
    Return ONLY a valid JSON object with: 
    "name" (the place name), 
    "info" (1-2 lines of history), 
    "fun_fact" (one interesting fact). 
    Do not include markdown formatting.
  `;

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: promptText },
            { inline_data: { mime_type: "image/jpeg", data: base64Image } }
          ]
        }]
      })
    });

    const data = await response.json();

    if (data.error) {
      throw new Error(data.error.message);
    }

    const rawText = data.candidates[0].content.parts[0].text;
    const cleanJson = rawText.replace(/```json|```/g, "").trim();

    try {
      return JSON.parse(cleanJson);
    } catch (e) {
      console.error("JSON Parse Error. Raw text was:", rawText);
      return {
        name: "Location Found",
        info: "We've spotted this landmark but the details are still loading.",
        fun_fact: "Try scanning again for a deeper story!"
      };
    }
  } catch (error) {
    console.error("📡 [Service Error]", error);
    throw error;
  }
};