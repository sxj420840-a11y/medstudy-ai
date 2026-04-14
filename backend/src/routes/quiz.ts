import { Hono } from "hono";
import { auth } from "../auth";
import { requireAuth } from "../middleware/requireAuth";
import { prisma } from "../prisma";
import { generateQuiz } from "../services/openai";

const quizRouter = new Hono<{
  Variables: {
    user: typeof auth.$Infer.Session.user | null;
    session: typeof auth.$Infer.Session.session | null;
  };
}>();

// POST /api/documents/:id/quiz
quizRouter.post("/:id/quiz", requireAuth, async (c) => {
  const user = c.get("user")!;
  const documentId = c.req.param("id");
  const body = await c.req.json();
  const questionCount = Math.min(Math.max(body.questionCount || 10, 3), 20);

  const document = await prisma.document.findFirst({ where: { id: documentId, userId: user.id } });
  if (!document) {
    return c.json({ error: { message: "Document not found", code: "NOT_FOUND" } }, 404);
  }

  if (!document.extractedText) {
    return c.json({ error: { message: "Document has no extractable text", code: "NO_TEXT" } }, 400);
  }

  const raw = await generateQuiz(document.extractedText, questionCount);
  const parsed = JSON.parse(raw);
  const questions = parsed.questions || [];

  const quiz = await prisma.quiz.create({
    data: { documentId, title: `Quiz - ${document.title}` },
  });

  const createdQuestions = await Promise.all(
    questions.map((q: { question?: string; options?: string[]; correctIndex?: number; explanation?: string }, index: number) =>
      prisma.question.create({
        data: {
          quizId: quiz.id,
          question: q.question || "",
          options: JSON.stringify(q.options || []),
          correctIndex: q.correctIndex ?? 0,
          explanation: q.explanation || "",
          order: index,
        },
      })
    )
  );

  return c.json({
    data: {
      id: quiz.id,
      documentId: quiz.documentId,
      title: quiz.title,
      createdAt: quiz.createdAt.toISOString(),
      questions: createdQuestions.map((q) => ({
        id: q.id,
        quizId: q.quizId,
        question: q.question,
        options: JSON.parse(q.options),
        correctIndex: q.correctIndex,
        explanation: q.explanation,
        order: q.order,
      })),
    },
  });
});

// GET /api/documents/:id/quiz
quizRouter.get("/:id/quiz", requireAuth, async (c) => {
  const user = c.get("user")!;
  const documentId = c.req.param("id");

  const document = await prisma.document.findFirst({ where: { id: documentId, userId: user.id } });
  if (!document) {
    return c.json({ error: { message: "Document not found", code: "NOT_FOUND" } }, 404);
  }

  const quiz = await prisma.quiz.findFirst({
    where: { documentId },
    include: { questions: { orderBy: { order: "asc" } } },
    orderBy: { createdAt: "desc" },
  });

  if (!quiz) {
    return c.json({ data: null });
  }

  return c.json({
    data: {
      id: quiz.id,
      documentId: quiz.documentId,
      title: quiz.title,
      createdAt: quiz.createdAt.toISOString(),
      questions: quiz.questions.map((q) => ({
        id: q.id,
        quizId: q.quizId,
        question: q.question,
        options: JSON.parse(q.options),
        correctIndex: q.correctIndex,
        explanation: q.explanation,
        order: q.order,
      })),
    },
  });
});

export { quizRouter };
