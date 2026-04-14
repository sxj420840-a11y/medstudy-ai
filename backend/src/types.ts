import { z } from "zod";

// Document
export const DocumentStatusSchema = z.enum(["uploaded", "processing", "ready", "error"]);
export type DocumentStatus = z.infer<typeof DocumentStatusSchema>;

export const DocumentSchema = z.object({
  id: z.string(),
  userId: z.string(),
  title: z.string(),
  fileName: z.string(),
  fileSize: z.number(),
  pageCount: z.number(),
  status: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Document = z.infer<typeof DocumentSchema>;

// Summary
export const SummaryTypeSchema = z.enum(["bullets", "simplified", "definitions", "key_concepts"]);
export type SummaryType = z.infer<typeof SummaryTypeSchema>;

export const SummarySchema = z.object({
  id: z.string(),
  documentId: z.string(),
  type: z.string(),
  content: z.string(),
  createdAt: z.string(),
});
export type Summary = z.infer<typeof SummarySchema>;

export const GenerateSummaryRequestSchema = z.object({
  type: SummaryTypeSchema,
});

// Flashcard
export const FlashcardSchema = z.object({
  id: z.string(),
  documentId: z.string(),
  front: z.string(),
  back: z.string(),
  difficulty: z.string(),
  order: z.number(),
  createdAt: z.string(),
});
export type Flashcard = z.infer<typeof FlashcardSchema>;

// Quiz
export const QuestionSchema = z.object({
  id: z.string(),
  quizId: z.string(),
  question: z.string(),
  options: z.array(z.string()),
  correctIndex: z.number(),
  explanation: z.string(),
  order: z.number(),
});
export type Question = z.infer<typeof QuestionSchema>;

export const QuizSchema = z.object({
  id: z.string(),
  documentId: z.string(),
  title: z.string(),
  createdAt: z.string(),
  questions: z.array(QuestionSchema),
});
export type Quiz = z.infer<typeof QuizSchema>;

export const GenerateQuizRequestSchema = z.object({
  questionCount: z.number().min(3).max(20).default(10),
});

// Usage
export const UsageSchema = z.object({
  documentsToday: z.number(),
  dailyLimit: z.number(),
  canUpload: z.boolean(),
});
export type Usage = z.infer<typeof UsageSchema>;

// Document Detail (full document with all related data)
export const DocumentDetailSchema = DocumentSchema.extend({
  summaries: z.array(SummarySchema),
  flashcards: z.array(FlashcardSchema),
  quizzes: z.array(QuizSchema),
});
export type DocumentDetail = z.infer<typeof DocumentDetailSchema>;
