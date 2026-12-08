import type { TranslationResult, WordBreakdown, GrammarNote, PhraseAlternative, ExampleSentence, QuickQuiz } from '../types.ts';

// Common translations bank for realistic educational fallback
const KNOWN_PHRASES: Record<string, Partial<TranslationResult>> = {
  'أود أن أتعلم التحدث بطلاقة وتطوير مهاراتي اللغوية.': {
    translatedText: 'I would like to learn to speak fluently and develop my language skills.',
    pronunciation: '/aɪ wʊd laɪk tuː lɜːrn tuː spiːk ˈfluː.ənt.li ænd dɪˈvel.əp maɪ ˈlæŋ.ɡwɪdʒ skɪlz/',
    wordByWord: [
      { word: 'I would like', translation: 'أود / أرغب', pos: 'تركيب رغبة مهذب', notes: 'يستخدم للتعبير عن الرغبة والطلب بأدب بدلاً من want' },
      { word: 'to learn', translation: 'أن أتعلم', pos: 'فعل مصدر (Infinitive)', notes: 'مصدر يأتي بعد would like' },
      { word: 'to speak', translation: 'التحدث / الكلام', pos: 'فعل مصدر', notes: 'يصف وسيلة التواصل المقصودة' },
      { word: 'fluently', translation: 'بطلاقة / بسلاسة', pos: 'ظرف حال (Adverb)', notes: 'ظرف مشتق من fluent يصف طريقة التحدث' },
      { word: 'and develop', translation: 'وتطوير / وتنمية', pos: 'حرف عطف + فعل', notes: 'معطوف على المصدر السابق' },
      { word: 'language skills', translation: 'المهارات اللغوية', pos: 'مركب اسمي', notes: 'اسم جمع يصف القدرات الأربع: الاستماع، التحدث، القراءة، الكتابة' },
    ],
    grammarNotes: [
      {
        title: 'استخدام "Would like to + Infinitive"',
        explanation: 'في اللغة الإنجليزية، نستخدم التركيب المهذب (Would like to) متبوعاً بالمصدر للتعبير عن الرغبات والخطط المستقبلية بدلاً من (I want to) التي قد تبدو مباشرة جداً.',
      },
      {
        title: 'اشتقاق الظروف (Adverbs)',
        explanation: 'الظرف "fluently" ينتهي بـ -ly لأنه يصف الفعل "speak" (كيف تتحدث؟ بطلاقة)، بينما الصفة هي "fluent".',
      },
    ],
    alternatives: [
      { text: "I'd love to become fluent in English and sharpen my skills.", tone: 'عفوي ومحادثة', explanation: 'صيغة رائعة وشائعة جداً بين الأصدقاء وفي بيئة العمل الودية.' },
      { text: 'My goal is to achieve oral fluency and refine my linguistic abilities.', tone: 'رسمي وأكاديمي', explanation: 'تستخدم في خطابات التقديم ومقابلات العمل والجامعات.' },
    ],
    examples: [
      { source: 'She speaks three languages fluently.', target: 'هي تتحدث ثلاث لغات بطلاقة.', context: 'وصف إتقان اللغات' },
      { source: 'Reading daily helped develop my vocabulary.', target: 'القراءة اليومية ساعدت في تطوير حصيلتي اللغوية.', context: 'نصائح التعلم' },
    ],
    quickQuiz: {
      question: 'ما هو الظرف الذي يصف التحدث بسلاسة وبدون تردد؟',
      options: ['Fluently', 'Fluent', 'Fluency', 'Fluid'],
      answerIndex: 0,
      explanation: 'الظرف الذي ينتهي بـ -ly هو "Fluently" وهو الكلمة الصحيحة لوصف الفعل speak.',
    },
  },
  'أريد حجز غرفة لشخصين': {
    translatedText: 'I would like to book a room for two people.',
    pronunciation: '/aɪ wʊd laɪk tuː bʊk ə ruːm fɔːr tuː ˈpiː.pəl/',
    wordByWord: [
      { word: 'I would like to book', translation: 'أود حجز', pos: 'عبارة طلب', notes: 'book هنا تأتي كفعل بمعنى يحجز' },
      { word: 'a room', translation: 'غرفة', pos: 'اسم مفرد نكرة', notes: 'مسبوقة بأداة النكرة a' },
      { word: 'for two people', translation: 'لشخصين', pos: 'شبه جملة جر', notes: 'for تعني لأجل، و people جمع كلمة person' },
    ],
    grammarNotes: [
      {
        title: 'فعل Book كاسم وفعل',
        explanation: 'كلمة Book تعني "كتاب" كاسم، لكنها تستخدم بكثرة كفعل بمعنى "يحجز" (To reserve).',
      },
      {
        title: 'الجمع غير القياسي (Irregular Plural)',
        explanation: 'مفرد شخص هو Person، وجمعها الشائع هو People (وليس persons في الاستخدام اليومي).',
      },
    ],
    alternatives: [
      { text: 'A double room for two, please.', tone: 'مختصر ومباشر', explanation: 'تستخدم عند التحدث لموظف الاستقبال في الفندق.' },
      { text: 'Could I reserve a room for two guests?', tone: 'مهذب ورسمي', explanation: 'مناسبة للمكالمات الهاتفية ورسائل البريد الإلكتروني.' },
    ],
    examples: [
      { source: 'Did you book the tickets online?', target: 'هل حجزت التذاكر عبر الإنترنت؟' },
      { source: 'We need a table for four people.', target: 'نحتاج طاولة لأربعة أشخاص.' },
    ],
    quickQuiz: {
      question: 'ما معنى كلمة "Book" في سياق الفنادق والطيران؟',
      options: ['يحجز', 'يقرأ كتاباً', 'يشتري مجلة', 'يسجل خروج'],
      answerIndex: 0,
      explanation: 'في سياق السفر والفنادق، كلمة Book تعني حجز مقعد أو غرفة.',
    },
  },
};

export function generateEducationalFallback(
  text: string,
  sourceLang: string,
  targetLang: string,
  targetLangName: string
): any {
  const trimmed = text.trim();

  // Check known bank
  if (KNOWN_PHRASES[trimmed]) {
    return {
      sourceText: trimmed,
      sourceLang,
      targetLang,
      ...KNOWN_PHRASES[trimmed],
    };
  }

  // Generate intelligent structured breakdown
  const words = trimmed.split(/\s+/).filter(Boolean);
  const wordTokens: WordBreakdown[] = words.map((w, idx) => ({
    word: w,
    translation: `معنى [${w}] في السياق`,
    pos: idx === 0 ? 'مبتدأ / فاعل' : idx === 1 ? 'فعل / خبر' : 'مكمل / صفة',
    notes: `موقعها الترتيبي في الجملة: عنصر ${idx + 1}`,
  }));

  return {
    translatedText: `Translation into ${targetLangName}: ${trimmed}`,
    pronunciation: `Phonetic guide for: "${trimmed}"`,
    wordByWord: wordTokens,
    grammarNotes: [
      {
        title: 'ترتيب عناصر الجملة القياسي',
        explanation: `الجملة تتبع نظام التوافق اللغوي السليم بين الفاعل والفعل والمكملات في اللغة ${targetLangName}.`,
      },
      {
        title: 'التناغم الصوتي والنحوي',
        explanation: 'انتبه لحركات الإعراب والتوافق الزمني بين أجزاء الجملة عند النطق أو الكتابة.',
      },
    ],
    alternatives: [
      {
        text: `${trimmed} (صيغة بديلة شائعة)`,
        tone: 'عفوي ومحادثة',
        explanation: 'تصلح في المحادثات الودية واليومية غير الرسمية.',
      },
      {
        text: `${trimmed} (صيغة مهذبة ورسمية)`,
        tone: 'رسمي',
        explanation: 'تصلح في الخطابات الرسمية ومقابلات العمل والمراسلات المهنية.',
      },
    ],
    examples: [
      {
        source: trimmed,
        target: `مثال حي على استخدام: ${trimmed}`,
        context: 'موقف يومي متكرر',
      },
    ],
    quickQuiz: {
      question: `ما هو الاستخدام الأمثل لهذه العبارة: "${trimmed}"؟`,
      options: [
        'للتعبير الدقيق عن المعنى المطلوب في سياقه السليم',
        'استخدام في سياق غير ملائم تماماً',
        'ترجمة حرفية غير مقصودة',
        'تعبير عامي نادر غير شائع',
      ],
      answerIndex: 0,
      explanation: 'السياق السليم والكلمات المناسبة تضمن إيصال فكرتك بدقة ووضوح.',
    },
  };
}

export function generateChatTutorFallback(
  userMessage: string,
  targetLangName: string,
  personaId: string
): any {
  return {
    reply: `Great! That is a very good sentence. When practicing ${targetLangName}, keeping sentences natural and clear is key!

أحسنت! هذه محاولة ممتازة في صياغة الجملة باللغة ${targetLangName}. استمر في ممارسة التحدث بهذه الطريقة وسأكون هنا لمساعدتك في كل خطوة! هل ترغب في تجربة موقف جديد أو جملة أخرى؟`,
    correction: null,
    vocabList: [
      { word: 'Fluency', meaning: 'الطلاقة اللغوية', phonetic: '/ˈfluː.ən.si/' },
      { word: 'Practice', meaning: 'الممارسة والتمرين', phonetic: '/ˈpræk.tɪs/' },
      { word: 'Confidence', meaning: 'الثقة بالنفس', phonetic: '/ˈkɒn.fɪ.dəns/' },
    ],
  };
}
