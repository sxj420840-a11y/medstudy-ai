import { Hono } from "hono";
import { auth } from "../auth";
import { requireAuth } from "../middleware/requireAuth";
import { prisma } from "../prisma";
import { generateSummary } from "../services/openai";

const summariesRouter = new Hono<{
  Variables: {
    user: typeof auth.$Infer.Session.user | null;
    session: typeof auth.$Infer.Session.session | null;
  };
}>();

// POST /api/documents/:id/summaries
summariesRouter.post("/:id/summaries", requireAuth, async (c) => {
  const user = c.get("user")!;
  const documentId = c.req.param("id");
  const body = await c.req.json();
  const type = body.type as string;

  const validTypes = ["bullets", "simplified", "definitions", "key_concepts"];
  if (!validTypes.includes(type)) {
    return c.json({ error: { message: "Invalid summary type", code: "INVALID_TYPE" } }, 400);
  }

  const document = await prisma.document.findFirst({
    where: { id: documentId, userId: user.id },
  });

  if (!document) {
    return c.json({ error: { message: "Document not found", code: "NOT_FOUND" } }, 404);
  }

  // Check cache
  const existing = await prisma.summary.findFirst({
    where: { documentId, type },
  });

  if (existing) {
    return c.json({
      data: {
        id: existing.id,
        documentId: existing.documentId,
        type: existing.type,
        content: existing.content,
        createdAt: existing.createdAt.toISOString(),
      },
    });
  }

  if (!document.extractedText) {
    return c.json({ error: { message: "Document has no extractable text", code: "NO_TEXT" } }, 400);
  }

  const content = await generateSummary(document.extractedText, type);

  const summary = await prisma.summary.create({
    data: { documentId, type, content },
  });

  return c.json({
    data: {
      id: summary.id,
      documentId: summary.documentId,
      type: summary.type,
      content: summary.content,
      createdAt: summary.createdAt.toISOString(),
    },
  });
});

// GET /api/documents/:id/summaries
summariesRouter.get("/:id/summaries", requireAuth, async (c) => {
  const user = c.get("user")!;
  const documentId = c.req.param("id");

  const document = await prisma.document.findFirst({ where: { id: documentId, userId: user.id } });
  if (!document) {
    return c.json({ error: { message: "Document not found", code: "NOT_FOUND" } }, 404);
  }

  const summaries = await prisma.summary.findMany({
    where: { documentId },
    orderBy: { createdAt: "asc" },
  });

  return c.json({
    data: summaries.map((s) => ({
      id: s.id,
      documentId: s.documentId,
      type: s.type,
      content: s.content,
      createdAt: s.createdAt.toISOString(),
    })),
  });
});

export { summariesRouter };
