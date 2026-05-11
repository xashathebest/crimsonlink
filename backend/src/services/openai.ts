import OpenAI from 'openai';
import { env } from '../config/env.js';

const openai = env.openaiApiKey ? new OpenAI({ apiKey: env.openaiApiKey }) : null;

export async function moderateText(text: string) {
  if (!openai) return { blocked: false, score: 0 };

  const result = await openai.moderations.create({
    model: 'omni-moderation-latest',
    input: text,
  });
  const flagged = result.results[0]?.flagged ?? false;
  return { blocked: flagged, score: flagged ? 1 : 0 };
}

export async function summarizeMessages(messages: string[]) {
  if (!openai) {
    return { summary: messages.slice(-5).join(' ').slice(0, 240) || 'No messages yet.' };
  }

  const response = await openai.responses.create({
    model: 'gpt-4.1-mini',
    input: `Summarize this student chat in 3 friendly bullet points:\n${messages.join('\n')}`,
  });

  return { summary: response.output_text };
}

export async function recommendCommunities(profile: { interests: string[]; course?: string }) {
  if (!openai) {
    return {
      recommendations: ['Study Buddies', `${profile.course ?? 'Campus'} Circle`, 'Crimson Creatives'],
    };
  }

  const response = await openai.responses.create({
    model: 'gpt-4.1-mini',
    input: `Recommend 5 campus communities for a student. Course: ${profile.course ?? 'unknown'}. Interests: ${profile.interests.join(', ')}.`,
  });

  return { recommendations: response.output_text };
}

