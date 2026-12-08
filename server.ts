import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { buildTutorSystemInstruction, cleanJsonFromModel } from './src/utils/tutor-logic.ts';
import { generateEducationalFallback, generateChatTutorFallback } from './src/utils/tutor-fallback.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Initialize GoogleGenAI SDK
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// 1. SMART TRANSLATION & TEACHING BREAKDOWN ENDPOINT
app.post('/api/translate', async (req: Request, res: Response) => {
  const { text, sourceLang, targetLang, sourceLangName, targetLangName } = req.body || {};
  try {

    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ error: 'يرجى إدخال النص المراد ترجمته وتعلمه' });
    }

    const trimmedText = text.trim();

    // If no AI key available, provide a high-quality pedagogical fallback
    if (!ai) {
      const fallback = generateEducationalFallback(
        trimmedText,
        sourceLang,
        targetLang,
        targetLangName || targetLang
      );
      return res.json(fallback);
    }

    const prompt = `
Translate and teach the following text from ${sourceLangName || sourceLang} to ${targetLangName || targetLang}.
Input text: "${trimmedText}"

You are an expert language teacher. Provide a complete JSON object matching this schema:
{
  "translatedText": "The fluent and accurate natural translation in ${targetLangName || targetLang}",
  "pronunciation": "Phonetic transliteration or vocalization with pronunciation guide for learners",
  "wordByWord": [
    {
      "word": "original single word or compound token",
      "translation": "direct meaning in learner's context",
      "pos": "part of speech (اسم / فعل / حرف جر / صفة / ظرف)",
      "notes": "grammatical role (e.g. فاعل، مفعول، زمن الماضي، تصريف)"
    }
  ],
  "grammarNotes": [
    {
      "title": "Title of key grammar rule or pattern used",
      "explanation": "Clear educational explanation in Arabic of why the sentence is constructed this way"
    }
  ],
  "alternatives": [
    {
      "text": "Alternative way to say it",
      "tone": "رسمي (Formal) / عامي ومحادثة (Casual) / مهذب (Polite)",
      "explanation": "When to use this alternative"
    }
  ],
  "examples": [
    {
      "source": "A simple real-life example sentence using one of the key words/patterns",
      "target": "Translation of the example sentence",
      "context": "Context where this is said"
    }
  ],
  "culturalNote": "Optional cultural tip or nuance native speakers use (or empty string)",
  "quickQuiz": {
    "question": "A multiple-choice question testing the learner on this phrase or a key word from it",
    "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
    "answerIndex": 0,
    "explanation": "Why this answer is correct"
  }
}

Return ONLY valid raw JSON without markdown markers or extra text.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const rawJson = response.text || '{}';
    const parsed = JSON.parse(cleanJsonFromModel(rawJson));
    return res.json(parsed);
  } catch (error: any) {
    console.warn('Translation error (falling back to smart educational engine):', error.message);
    const fallback = generateEducationalFallback(
      text,
      sourceLang,
      targetLang,
      targetLangName || targetLang
    );
    return res.json(fallback);
  }
});

// 2. GEMINI MULTI-TURN LANGUAGE TUTOR CHATBOT ENDPOINT
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { messages, personaId, targetLangName, nativeLangName } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'قائمة الرسائل غير صالحة' });
    }

    const lastUserMessage = messages[messages.length - 1];
    if (!lastUserMessage || !lastUserMessage.content) {
      return res.status(400).json({ error: 'الرسالة الأخيرة فارغة' });
    }

    if (!ai) {
      return res.json({
        reply: `أهلاً بك! أنا معلمك الذكي للغة ${targetLangName || 'المختارة'}. لقد استلمت رسالتك: "${lastUserMessage.content}". واصل التدرب معي وسأساعدك في تصحيح أي خطأ!`,
        correction: null,
        vocabList: [
          { word: 'Language', meaning: 'لغة', phonetic: '/ˈlæŋ.ɡwɪdʒ/' },
          { word: 'Practice', meaning: 'ممارسة / تدريب', phonetic: '/ˈpræk.tɪs/' }
        ]
      });
    }

    const systemInstruction = buildTutorSystemInstruction(
      personaId || 'patient-tutor',
      targetLangName || 'English (الإنجليزية)',
      nativeLangName || 'العربية (Arabic)'
    );

    // Format conversation history for Gemini multi-turn
    const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

    // Add prior turns (limit to last 10 for speed and context quality)
    const recentMessages = messages.slice(-10);
    for (const msg of recentMessages) {
      contents.push({
        role: msg.role === 'model' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      });
    }

    const responseFormatPrompt = `
Respond as the language tutor in accordance with your system instructions.
You MUST output a valid JSON object matching this structure:
{
  "reply": "Your primary conversational response to the user. Engaging, encouraging, in ${targetLangName || 'the target language'} with Arabic support where helpful.",
  "correction": null or {
    "original": "The user's sentence with mistake if any",
    "corrected": "The natural, grammatically correct version",
    "explanation": "Friendly explanation in Arabic explaining why this correction is better"
  },
  "vocabList": [
    {
      "word": "useful vocabulary word from this interaction",
      "meaning": "Arabic translation",
      "phonetic": "pronunciation or phonetic guide"
    }
  ]
}

Return ONLY raw JSON.`;

    const chat = ai.chats.create({
      model: 'gemini-3.8-flash',
      config: {
        systemInstruction: `${systemInstruction}\n\n${responseFormatPrompt}`,
        responseMimeType: 'application/json',
      },
    });

    const geminiRes = await chat.sendMessage({
      message: lastUserMessage.content,
    });

    const rawJson = geminiRes.text || '{}';
    const parsed = JSON.parse(cleanJsonFromModel(rawJson));
    return res.json(parsed);
  } catch (error: any) {
    console.warn('Chat tutor error (falling back to smart tutor engine):', error.message);
    const lastUserMessage = req.body?.messages?.[req.body?.messages?.length - 1];
    const fallback = generateChatTutorFallback(
      lastUserMessage?.content || '',
      req.body?.targetLangName || 'English (الإنجليزية)',
      req.body?.personaId || 'patient-tutor'
    );
    return res.json(fallback);
  }
});

// 3. DICTIONARY SMART AUTOFILL HELPER
app.post('/api/dictionary/lookup', async (req: Request, res: Response) => {
  try {
    const { word, sourceLangName, targetLangName } = req.body;

    if (!word || typeof word !== 'string' || !word.trim()) {
      return res.status(400).json({ error: 'يرجى تقديم كلمة للبحث' });
    }

    if (!ai) {
      return res.json({
        translation: `ترجمة ${word.trim()}`,
        phonetic: 'N/A',
        partOfSpeech: 'اسم',
        usageNotes: 'كلمة شائعة تستخدم في سياقات يومية متعددة.',
        exampleSentence: `Example with "${word.trim()}" in daily conversation.`,
        exampleTranslation: `مثال تطبيقي مع كلمة "${word.trim()}" في المحادثة اليومية.`,
        tags: ['مفردات', 'شائع']
      });
    }

    const prompt = `
Provide dictionary learning data for the word "${word.trim()}" from ${sourceLangName || 'English'} to ${targetLangName || 'Arabic'}.
Output a JSON object:
{
  "translation": "Accurate clear translation",
  "phonetic": "Phonetic / IPA guide",
  "partOfSpeech": "e.g. اسم (Noun) / فعل (Verb) / صفة (Adjective)",
  "usageNotes": "Rich educational notes on how native speakers use this word, collocations, nuances (in Arabic)",
  "exampleSentence": "Natural sentence showing the word in context",
  "exampleTranslation": "Arabic translation of the example sentence",
  "tags": ["tag1", "tag2"]
}
Return ONLY raw JSON.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(cleanJsonFromModel(response.text || '{}'));
    return res.json(parsed);
  } catch (error: any) {
    console.warn('Dictionary lookup error (using fallback):', error.message);
    const word = req.body?.word || '';
    return res.json({
      translation: `المعنى المقابل لكلمة ${word}`,
      phonetic: '/.../',
      partOfSpeech: 'مفردة لغوية',
      usageNotes: 'تُستعمل في المحادثات والكتابة وفق السياق المناسب للغة المستهدفة.',
      exampleSentence: `Practice using "${word}" in your daily conversations.`,
      exampleTranslation: `تمرن على استخدام كلمة "${word}" في محادثاتك اليومية.`,
      tags: ['مفردات']
    });
  }
});

// Setup Vite middleware in dev or static files in production
async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
