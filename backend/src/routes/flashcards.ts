import { Hono } from "hono";
import { auth } from "../auth";
import { requireAuth } from "../middleware/requireAuth";
import { prisma } from "../prisma";
import { generateFlashcards } from "../services/openai";

const flashcardsRouter = new Hono<{
  Variables: {
    user: typeof auth.$Infer.Session.user | null;
    session: typeof auth.$Infer.Session.session | null;
  };
}>();

// POST /api/documents/:id/flashcards
flashcardsRouter.post("/:id/flashcards", requireAuth, async (c) => {
  const user = c.get("user")!;
  const documentId = c.req.param("id");

  const document = await prisma.document.findFirst({ where: { id: documentId, userId: user.id } });
  if (!document) {
    return c.json({ error: { message: "Document not found", code: "NOT_FOUND" } }, 404);
  }

  // Check cache
  const existing = await prisma.flashcard.findMany({ where: { documentId } });
  if (existing.length > 0) {
    return c.json({
      data: existing.map((f) => ({
        id: f.id,
        documentId: f.documentId,
        front: f.front,
        back: f.back,
        difficulty: f.difficulty,
        order: f.order,
        createdAt: f.createdAt.toISOString(),
      })),
    });
  }

  if (!document.extractedText) {
    return c.json({ error: { message: "Document has no extractable text", code: "NO_TEXT" } }, 400);
  }

  const raw = await generateFlashcards(document.extractedText);
  const parsed = JSON.parse(raw);
  const cards = parsed.flashcards || [];

  const created = await Promise.all(
    cards.map((card: { front?: string; back?: string; difficulty?: string }, index: number) =>
      prisma.flashcard.create({
        data: {
          documentId,
          front: card.front || "",
          back: card.back || "",
          difficulty: card.difficulty || "medium",
          order: index,
        },
      })
    )
  );

  return c.json({
    data: created.map((f) => ({
      id: f.id,
      documentId: f.documentId,
      front: f.front,
      back: f.back,
      difficulty: f.difficulty,
      order: f.order,
      createdAt: f.createdAt.toISOString(),
    })),
  });
});

// GET /api/documents/:id/flashcards
flashcardsRouter.get("/:id/flashcards", requireAuth, async (c) => {
  const user = c.get("user")!;
  const documentId = c.req.param("id");

  const document = await prisma.document.findFirst({ where: { id: documentId, userId: user.id } });
  if (!document) {
    return c.json({ error: { message: "Document not found", code: "NOT_FOUND" } }, 404);
  }

  const flashcards = await prisma.flashcard.findMany({
    where: { documentId },
    orderBy: { order: "asc" },
  });

  return c.json({
    data: flashcards.map((f) => ({
      id: f.id,
      documentId: f.documentId,
      front: f.front,
      back: f.back,
      difficulty: f.difficulty,
      order: f.order,
      createdAt: f.createdAt.toISOString(),
    })),
  });
});

export { flashcardsRouter };
