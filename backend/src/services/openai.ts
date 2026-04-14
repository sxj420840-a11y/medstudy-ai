import OpenAI from "openai";
import { env } from "../env";

const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });

const MAX_TEXT_LENGTH = 12000;

function truncateText(text: string): string {
  if (text.length <= MAX_TEXT_LENGTH) return text;
  return text.substring(0, MAX_TEXT_LENGTH) + "\n...[content truncated]";
}

export async function generateSummary(text: string, type: string): Promise<string> {
  const prompts: Record<string, string> = {
    bullets: "Create a comprehensive list of key bullet points from this lecture content. Format as a JSON object with a 'bullets' array of strings. Each bullet should be concise and capture an important concept.",
    simplified: "Explain this lecture content in simple, easy-to-understand language as if explaining to a first-year student. Format as a JSON object with a 'paragraphs' array of strings.",
    definitions: "Extract all key terms and definitions from this lecture content. Format as a JSON object with a 'definitions' array of objects, each with 'term' and 'definition' fields.",
    key_concepts: "Identify and explain the core concepts and their relationships in this lecture. Format as a JSON object with a 'concepts' array of objects, each with 'concept' and 'description' fields.",
  };

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: "You are an expert educator creating study materials for university students. Always respond with valid JSON.",
      },
      {
        role: "user",
        content: `${prompts[type] || prompts.bullets}\n\nLecture content:\n${truncateText(text)}`,
      },
    ],
  });

  return response.choices[0]?.message.content || "{}";
}

export async function generateFlashcards(text: string): Promise<string> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: "You are an expert educator creating study materials for university students. Always respond with valid JSON.",
      },
      {
        role: "user",
        content: `Create 15-20 study flashcards from this lecture content. Format as a JSON object with a 'flashcards' array of objects, each with 'front' (question or term), 'back' (answer or definition), and 'difficulty' ('easy', 'medium', or 'hard') fields.\n\nLecture content:\n${truncateText(text)}`,
      },
    ],
  });

  return response.choices[0]?.message.content || "{}";
}

export async function generateQuiz(text: string, questionCount: number): Promise<string> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: "You are an expert educator creating study materials for university students. Always respond with valid JSON.",
      },
      {
        role: "user",
        content: `Create exactly ${questionCount} multiple choice questions from this lecture content. Format as a JSON object with a 'questions' array of objects, each with: 'question' (string), 'options' (array of exactly 4 strings), 'correctIndex' (0-3, index of correct answer), 'explanation' (brief explanation of why it's correct).\n\nLecture content:\n${truncateText(text)}`,
      },
    ],
  });

  return response.choices[0]?.message.content || "{}";
}
