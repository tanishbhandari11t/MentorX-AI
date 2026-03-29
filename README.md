# 🛸 MentorX-AI: The Ultimate Cognitive Mission Control

**MentorX-AI** is a high-performance, immersive study companion designed for students who want to master their subjects with the power of multimodal AI. It features a "Stark Tech" aesthetic, turning your study sessions into a high-stakes mission for knowledge.

![MentorX Dashboard Preview](https://img.shields.io/badge/Aesthetic-Stark%20Tech-00f2ff?style=for-the-badge&logo=react)
![AI-Powered](https://img.shields.io/badge/AI-Multimodal-ff3333?style=for-the-badge&logo=openai)
![3D Graph](https://img.shields.io/badge/Visuals-3D%20Galaxy-7000ff?style=for-the-badge&logo=three.js)

---

## 🚀 How It Works
MentorX-AI operates as a **Multimodal Learning Engine** that bridges the gap between physical notes and digital mastery.

1.  **Vision Ingestion (OCR)**: Using **Tesseract.js** and **Mistral Pixtral**, you can scan your handwritten or digital notes. The system extracts text and identifies key scientific/technical concepts automatically.
2.  **The Knowledge Nebula**: Your subjects are mapped into a **3D Interactive Galaxy** using `react-force-graph-3d`. This isn't just a list—it's a spatial representation of your brain where nodes glow based on your mastery level.
3.  **Deployable AI Protocols**: 
    *   **Socratic Brain**: Powered by **Groq (Llama 3.3)**, this engine doesn't just give answers; it leads you to them using the Socratic method.
    *   **Revision Synthesis**: Instantly generates high-density notes, formulas, and "AI Shortcut" tricks.
    *   **Active Recall**: Automatically creates flashcards and custom assessments based on your "Dormant Sectors" (topics you haven't reviewed in 3+ days).

---

## 🛠️ Operational Guide (Setup)

Follow these steps to launch MentorX-AI on your local station:

### 1. Sector Initialization (Clone)
```bash
git clone https://github.com/tanishbhandari11t/MentorX-AI.git
cd MentorX-AI
```

### 2. Fueling Engines (Install)
```bash
npm install
```

### 3. Secret Provisioning (Keys)
Create a `.env` file in the root directory and provide your mission-critical API keys:
```env
VITE_GROQ_API_KEY=your_key_here
VITE_MISTRAL_API_KEY=your_key_here
VITE_TAVILY_API_KEY=your_key_here
VITE_GOOGLE_AI_KEY=your_key_here
```

### 4. Engine Ignition (Launch)
```bash
npm run dev
```

---

## 🛰️ Interface Navigation (How to Use)

### 🌍 Phase 1: Ingesting Knowledge
Go to **AI Tools** and upload an image of your notes. The system will "Vision-Scan" the contents and index them for your personal Nebula.

### ⚛️ Phase 2: Navigating the Nebula
Click on **Knowledge Nebula** in the sidebar. Fly through your subjects in 3D. 
*   **Green/Glow**: Mastery high.
*   **Red/Pulse**: Dormant sector needing triage.
*   **White Node**: Your central "YOU" nexus.

### 🧠 Phase 3: Engaging AI Protocols
Click any topic node to open the **Mission Control** panel. From here, you can:
*   Launch **Revision Notes** (for rapid summarizing).
*   Initiate **Flashcards** (for active recall).
*   Conduct a **Custom Test** (to baseline your performance).

---

## 🧬 Tech Stack Telemetry
*   **Frontend**: React (Vite) + TailwindCSS
*   **Animations**: Framer Motion
*   **3D Core**: Three.js + React Force Graph
*   **Backend**: Supabase
*   **AI Models**: Groq Llama 3.3, Mistral Pixtral, Google Gemini, Tavily Search

---

Developed with ❤️ by **Tanish** 🚀
