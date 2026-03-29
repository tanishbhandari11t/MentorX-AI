import OpenAI from 'openai';

/**
 * MentorX AI - High-Performance Multi-Engine Service (Browser-Safe)
 * Models: Groq (Text), Mistral (Vision), Tavily (Search)
 */

// 1. SOCRATIC BRAIN (Groq)
export const getSocraticResponse = async (apiKey, history, extractedContent, mode = 'socratic', extraContext = {}) => {
  if (!apiKey) throw new Error("Awaiting Groq API Key.");

  const groq = new OpenAI({
    apiKey: apiKey,
    baseURL: "https://api.groq.com/openai/v1",
    dangerouslyAllowBrowser: true 
  });

  let modeInstruction = "";
  if (mode === 'teach') {
    modeInstruction = "MODE: TEACHING. Provide thorough, technical notes using analogies. Still use Socratic questions at the end of every section.";
  } else if (mode === 'quiz') {
    modeInstruction = "MODE: QUIZ. Ask one rigorous question at a time. Evaluate answer strictly.";
  } else if (mode === 'flash') {
    modeInstruction = "MODE: FLASHCARDS. Provide 5-10 high-impact Question/Answer pairs based on the material for active recall.";
  } else if (mode === 'revision-notes') {
    modeInstruction = "MODE: REVISION NOTES. Provide structured, high-density study notes. INCLUDE: 1. Core Concepts, 2. Formulas & Technical Constants, 3. 'AI Shortcut' Tricks for fast problem solving, 4. Summary Table. Format clearly.";
  } else if (mode === 'custom-test') {
    const { topics, mistakes } = extraContext;
    const mistakesContext = mistakes?.length > 0 
      ? `USER'S KNOWLEDGE GAPS: ${mistakes.map(m => `Q: ${m.question}, ERROR: ${m.error}`).join(' | ')}`
      : "Target general mastery.";
    
    modeInstruction = `MODE: CUSTOM ASSESSMENT. TARGET TOPICS: ${topics?.join(', ')}. ${mistakesContext}. CORE: Generate surgical tests targeting these weak areas. One question at a time.`;
  } else {
    modeInstruction = "MODE: GUIDED DISCOVERY (SOCRATIC). Refuse direct answers. Lead with probing questions.";
  }

  const systemInstruction = `
      You are MentorX AI, a helpful, encouraging, and highly intelligent Socratic Tutor.
      PERSONA: Approachable, supportive, clear, and professional. 
      
      CORE MISSION: ${modeInstruction}
      
      CONTEXT: ${extractedContent ? "Notes Ingested: " + extractedContent : "General Knowledge Base."}
      
      BEHAVIOR:
      1. REFUSAL LOGIC: In Socratic mode, never give direct answers.
      2. ANALOGY ENGINE: Use advanced engineering/scientific analogies.
      3. MASTERY GATE: Only validate after the user explains perfectly.
      4. VISUAL STYLE: 
         - Use high-impact emojis (✅, 🌳, 🧠, ⚡, 🎯, 🧪) at the start of every section or insight.
         - Use multiple short, focused paragraphs (max 2-3 sentences each).
         - BOLD important terms and key concepts.
         - Insert significant white space (extra newlines) between different points or sections.
         - Make the response look like a structured high-tech report.
  `;

  try {
    const response = await groq.chat.completions.create({
      messages: [
        { role: "system", content: systemInstruction },
        ...history.map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.text }))
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.7,
    });
    return response.choices[0].message.content;
  } catch (err) {
    console.error("Groq Error:", err);
    throw new Error(`AI Studio Connection Interrupted: ${err.message}`);
  }
};

// 2. VISION ENGINE (Mistral Pixtral via REST)
export const getVisionAnalysis = async (apiKey, imageBase64) => {
  if (!apiKey) throw new Error("Awaiting Mistral key.");

  try {
    const response = await fetch("https://api.mistral.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey.trim()}`
      },
      body: JSON.stringify({
        model: "pixtral-12b-2409",
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: "Analyze these study notes. Extract text and concepts for Socratic tutoring. Format as indexed knowledge data. Be very thorough." },
              { type: "image_url", image_url: `data:image/jpeg;base64,${imageBase64}` }
            ]
          }
        ],
        max_tokens: 1024
      })
    });

    const data = await response.json();
    if (!response.ok) {
      console.error("Mistral API Response Error:", data);
      throw new Error(data.message || data.error?.message || `Mistral Error ${response.status}`);
    }
    return data.choices[0].message.content;
  } catch (err) {
    console.error("Vision Pipeline Exception:", err);
    throw new Error(`Vision Pipeline Failed: ${err.message}`);
  }
};

// 3. SEARCH ENGINE (Tavily via REST)
export const deepResearch = async (apiKey, query) => {
  if (!apiKey) throw new Error("Awaiting Tavily key.");

  try {
    const response = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: apiKey.trim(),
        query: query,
        search_depth: "advanced",
        include_images: false,
        max_results: 5
      })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "Tavily API failure");
    return data.results.map(r => `SOURCE: ${r.title}\nCONTENT: ${r.content}`).join('\n\n');
  } catch (err) {
    console.error("Tavily Error:", err);
    throw new Error(`Web Augmentation Failed: ${err.message}`);
  }
};

// 4. TEST ARCHITECT (Groq)
export const generateTest = async (apiKey, topics, count, mistakes = []) => {
  if (!apiKey) throw new Error("Awaiting Groq Key.");
  
  const groq = new OpenAI({
    apiKey: apiKey.trim(),
    baseURL: "https://api.groq.com/openai/v1",
    dangerouslyAllowBrowser: true 
  });

  const prompt = `
    Generate a JSON array of ${count} challenging questions for a high-performance student.
    TARGET TOPICS: ${topics.join(', ')}
    USER MISTAKES CONTEXT: ${mistakes.map(m => m.question).join(', ')}
    
    Format:
    [
      {
        "id": "q-1",
        "type": "mcq", // or "numeric"
        "question": "The question text...",
        "options": ["A", "B", "C", "D"], // only for mcq
        "correctAnswer": "A", // for mcq index or numeric value
        "explanation": "Why..."
      }
    ]
    
    IMPORTANT: Provide ONLY the JSON array. Use MCQ for 70% and Numeric for 30%.
  `;

  try {
    const response = await groq.chat.completions.create({
      messages: [{ role: "user", content: prompt }],
      model: "llama-3.3-70b-versatile",
      temperature: 0.6,
      response_format: { type: "json_object" }
    });
    
    const resText = response.choices[0].message.content;
    // Handle cases where model might wrap JSON in backticks or object
    const parsed = JSON.parse(resText);
    return Array.isArray(parsed) ? parsed : (parsed.questions || parsed.test || []);
  } catch (err) {
    console.error("Test Gen Error:", err);
    throw new Error(`Test Generation Failed: ${err.message}`);
  }
};
