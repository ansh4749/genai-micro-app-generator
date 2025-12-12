// backend/server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const OpenAI = require("openai");

const app = express();
app.use(cors()); // Allow Frontend to talk to this server
app.use(express.json());

// Initialize DeepSeek via OpenRouter
const openai = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY, 
  defaultHeaders: {
    "HTTP-Referer": "http://localhost:3000",
    "X-Title": "Micro-App Generator",
  }
});

const MODEL_ID = "deepseek/deepseek-chat";

// Helper Function: Calls AI and cleans JSON output
async function askAI(systemPrompt, userPrompt) {
  try {
    const response = await openai.chat.completions.create({
      model: MODEL_ID,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.2, // Low temp for stable JSON
    });

    const raw = response.choices[0].message.content || "{}";
    // Clean Markdown wrappers (e.g. ```json ... ```)
    const clean = raw.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(clean);
  } catch (error) {
    console.error("AI Generation Error:", error);
    throw new Error("Failed to generate valid JSON");
  }
}

// --- Route 1: Intent Agent ---
app.post('/api/agent/intent', async (req, res) => {
  console.log("-> Intent Agent Called");
  try {
    const { userGoal, pageContext } = req.body;
    const system = `You are an Intent Extraction API. Return strictly valid JSON.
      Schema: { 
        "intent": "string", 
        "entities": ["string"], 
        "constraints": [{"key": "string", "value": "string"}], 
        "desired_views": ["string"] 
      }`;
    
    const data = await askAI(system, `Goal: ${userGoal}. Context: ${pageContext}`);
    res.json(data);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// --- Route 2: Architect Agent ---
app.post('/api/agent/architect', async (req, res) => {
  console.log("-> Architect Agent Called");
  try {
    const { intentData } = req.body;
    const system = `You are a MicroApp Architect. Return strictly valid JSON.
      Schema: { 
        "microapp_id": "string", 
        "title": "string", 
        "description": "string",
        "status": "generating",
        "views": [ 
          { 
            "id": "string", 
            "title": "string", 
            "type": "string (dashboard|comparison|list|summary)", 
            "config": { "columns": ["string"], "chartType": "string" } 
          } 
        ], 
        "workflow": { "steps": [], "one_click": boolean } 
      }
      IMPORTANT: Do not populate 'data' fields yet.`;

    
      // IMPORTANT: 
      // 1. Choose the BEST view types for the data (e.g., use 'timeline' for trips, 'comparison' for products).
      // 2. Do NOT populate 'data' fields yet (leave them for the Data Agent).
      // 3. Set 'theme_hint' based on the topic.`;
      
    const data = await askAI(system, `Intent: ${JSON.stringify(intentData)}`);
    res.json(data);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// --- Route 3: Data Fetcher ---
app.post('/api/agent/data', async (req, res) => {
  console.log("-> Data Fetcher Called");
  try {
    const { spec } = req.body;
    const system = `You are a Data Generator. 
      Task: Populate the 'data' field for every view in the provided Spec with realistic mock data.
      Return the FULL JSON Spec. Set status to 'ready'.`;
    
    const data = await askAI(system, `Spec: ${JSON.stringify(spec)}`);
    res.json(data);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Start the Server
const PORT = 5000;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));