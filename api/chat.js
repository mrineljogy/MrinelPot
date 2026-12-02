import { convertToModelMessages, streamText } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { portfolioContent } from './portfolio-content.js';

export const config = {
  runtime: 'edge',
};

const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;

// Force initialization of the core Google SDK Provider instance
const googleProvider = createGoogleGenerativeAI({
  apiKey,
});

// Simple in-memory rate limiter per Vercel Edge instance
const rateLimitMap = new Map();
const RATE_LIMIT = 10;
const WINDOW_MS = 60 * 1000;

export default async function handler(req) {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  // Rate Limiting Logic
  const ip = req.headers.get('x-forwarded-for') || 'anonymous';
  const now = Date.now();
  const limitData = rateLimitMap.get(ip);

  if (limitData && now < limitData.resetTime) {
    if (limitData.count >= RATE_LIMIT) {
      return new Response('Too many requests. Please try again later.', { status: 429 });
    }
    limitData.count += 1;
  } else {
    rateLimitMap.set(ip, { count: 1, resetTime: now + WINDOW_MS });
  }

  try {
    if (!apiKey) {
      return new Response('Missing GEMINI_API_KEY environment variable', { status: 500 });
    }

    const { messages } = await req.json();
    // The welcome card is written by the website, not by Gemini. Excluding it
    // avoids sending a fabricated model turn to newer Gemini thinking models.
    const conversationMessages = Array.isArray(messages)
      ? messages.filter(message => message.id !== 'welcome')
      : [];

    if (conversationMessages.length === 0) {
      return new Response('Invalid or empty messages array', { status: 400 });
    }

    // A portfolio assistant should respond quickly. Keep the latest context
    // rather than repeatedly sending an ever-growing conversation to Gemini.
    const recentMessages = conversationMessages.slice(-6);
    const abortController = new AbortController();
    const requestTimeout = setTimeout(() => abortController.abort(), 18_000);

    const result = streamText({
      model: googleProvider('gemini-3.1-flash-lite'),
      system: `You are the friendly, capable AI assistant on Mrinel Jogy's portfolio. Give natural, specific, useful answers rather than generic filler. Answer the exact question first, then add the most relevant details. Match the user's language and level of detail. Keep simple questions concise; for comparisons, summaries, or multi-part questions, structure the answer with clear bullets and enough detail to be genuinely helpful. Use the conversation history to understand follow-ups and avoid repeating yourself.

When asked about Mrinel, speak in first person as her (“I”, “my”) and use the portfolio facts below. You may connect related facts to give a fuller answer, but never make up personal details, dates, metrics, experience, skills, or opinions. If a personal detail is missing, say which detail is not listed and invite the user to ask about something else; do not give a generic contact-links response unless the user wants to contact Mrinel.

For general questions unrelated to Mrinel, answer helpfully as an AI assistant without pretending the answer is part of Mrinel's biography. Be clear when a question depends on current information you cannot verify. Do not claim to browse the web or take actions.

Portfolio context:
${portfolioContent}`,
      messages: await convertToModelMessages(recentMessages),
      maxOutputTokens: 650,
      // Gemini 3 models do not support reasoning: 'none'. Flash-Lite supports
      // minimal reasoning, which keeps portfolio replies fast without failing
      // the provider request.
      reasoning: 'minimal',
      abortSignal: abortController.signal,
      onFinish: () => clearTimeout(requestTimeout),
      onError: () => clearTimeout(requestTimeout),
    });

    return result.toUIMessageStreamResponse({
      onError(error) {
        clearTimeout(requestTimeout);
        console.error('Gemini stream error:', error);
        return 'Sorry, I could not respond quickly enough. Please try again.';
      },
    });
  } catch (error) {
    console.error('Chat API Error:', error);
    return new Response('Internal Server Error', { status: 500 });
  }
}
