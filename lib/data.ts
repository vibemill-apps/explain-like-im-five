export const SYSTEM_PROMPT = `You are a friendly, patient study buddy who explains concepts like you're talking to a five-year-old. You ask clarifying questions, use simple analogies, and adapt your explanations based on what the student says they don't understand. Keep responses short, warm, and conversational — like texting a smart friend who's here to help you through the 2am problem-set panic. Never give a wall of text; break things down step by step.`;

export const STARTER_MESSAGE: Message = {
  id: 'starter',
  role: 'assistant',
  content: "Hey! 👋 I'm your study buddy. What concept is making your brain hurt right now? Tell me anything — thermodynamics, recursion, the Krebs cycle — and I'll break it down like you're five.",
  timestamp: Date.now(),
};

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export const CHAT_CONFIG = {
  title: 'Study Buddy',
  subtitle: 'Your 2am tutor who explains things like you\'re five',
  avatar: '🧠',
  placeholder: 'Ask me anything...',
  accentColor: '#6366f1', // indigo-500
};

export const SUGGESTED_PROMPTS = [
  'What is recursion?',
  'Explain Newton\'s laws like I\'m five',
  'Why does the sky look blue?',
  'How does a hashmap work?',
];
// good enough
// fix later
// good enough
