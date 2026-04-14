import { Hono } from "hono";
import { auth } from "../auth";
import { requireAuth } from "../middleware/requireAuth";
import { prisma } from "../prisma";
import { extractTextFromPDF } from "../services/pdf";
import { incrementUsage, getUsage } from "../services/usage";
import { createId } from "@paralleldrive/cuid2";
import { writeFile, mkdir, unlink } from "fs/promises";
import { join } from "path";

const documentsRouter = new Hono<{
  Variables: {
    user: typeof auth.$Infer.Session.user | null;
    session: typeof auth.$Infer.Session.session | null;
  };
}>();

const UPLOADS_DIR = join(process.cwd(), "uploads");

// Ensure uploads directory exists
mkdir(UPLOADS_DIR, { recursive: true }).catch(() => {});

// POST /api/documents - Upload PDF
documentsRouter.post("/", requireAuth, async (c) => {
  const user = c.get("user")!;

  // Check usage limit
  const usage = await getUsage(user.id);
  if (!usage.canUpload) {
    return c.json({ error: { message: `Daily limit reached. You can upload ${usage.dailyLimit} documents per day.`, code: "LIMIT_REACHED" } }, 429);
  }

  const body = await c.req.parseBody();
  const file = body["file"] as File;
  const title = (body["title"] as string) || "Untitled Document";

  if (!file || typeof file === "string") {
    return c.json({ error: { message: "No file uploaded", code: "NO_FILE" } }, 400);
  }

  if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
    return c.json({ error: { message: "Only PDF files are supported", code: "INVALID_FILE_TYPE" } }, 400);
  }

  const MAX_SIZE = 10 * 1024 * 1024; // 10MB
  if (file.size > MAX_SIZE) {
    return c.json({ error: { message: "File size must be under 10MB", code: "FILE_TOO_LARGE" } }, 400);
  }

  const fileId = createId();
  const fileName = `${fileId}.pdf`;
  const filePath = join(UPLOADS_DIR, fileName);

  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(filePath, buffer);

  // Extract text from PDF
  const { text, pageCount } = await extractTextFromPDF(buffer);

  const document = await prisma.document.create({
    data: {
      userId: user.id,
      title,
      fileName: file.name,
      filePath,
      fileSize: file.size,
      pageCount,
      extractedText: text,
      status: "ready",
    },
  });

  await incrementUsage(user.id);

  return c.json({
    data: {
      document: {
        id: document.id,
        userId: document.userId,
        title: document.title,
        fileName: document.fileName,
        fileSize: document.fileSize,
        pageCount: document.pageCount,
        status: document.status,
        createdAt: document.createdAt.toISOString(),
        updatedAt: document.updatedAt.toISOString(),
      },
    },
  });
});

// GET /api/documents - List documents
documentsRouter.get("/", requireAuth, async (c) => {
  const user = c.get("user")!;
  const documents = await prisma.document.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      userId: true,
      title: true,
      fileName: true,
      fileSize: true,
      pageCount: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return c.json({
    data: documents.map((d) => ({
      ...d,
      createdAt: d.createdAt.toISOString(),
      updatedAt: d.updatedAt.toISOString(),
    })),
  });
});

// GET /api/documents/:id - Document detail with related data
documentsRouter.get("/:id", requireAuth, async (c) => {
  const user = c.get("user")!;
  const id = c.req.param("id");

  const document = await prisma.document.findFirst({
    where: { id, userId: user.id },
    include: {
      summaries: { orderBy: { createdAt: "desc" } },
      flashcards: { orderBy: { order: "asc" } },
      quizzes: {
        include: { questions: { orderBy: { order: "asc" } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!document) {
    return c.json({ error: { message: "Document not found", code: "NOT_FOUND" } }, 404);
  }

  return c.json({
    data: {
      id: document.id,
      userId: document.userId,
      title: document.title,
      fileName: document.fileName,
      fileSize: document.fileSize,
      pageCount: document.pageCount,
      status: document.status,
      createdAt: document.createdAt.toISOString(),
      updatedAt: document.updatedAt.toISOString(),
      summaries: document.summaries.map((s) => ({
        id: s.id,
        documentId: s.documentId,
        type: s.type,
        content: s.content,
        createdAt: s.createdAt.toISOString(),
      })),
      flashcards: document.flashcards.map((f) => ({
        id: f.id,
        documentId: f.documentId,
        front: f.front,
        back: f.back,
        difficulty: f.difficulty,
        order: f.order,
        createdAt: f.createdAt.toISOString(),
      })),
      quizzes: document.quizzes.map((q) => ({
        id: q.id,
        documentId: q.documentId,
        title: q.title,
        createdAt: q.createdAt.toISOString(),
        questions: q.questions.map((qu) => ({
          id: qu.id,
          quizId: qu.quizId,
          question: qu.question,
          options: JSON.parse(qu.options),
          correctIndex: qu.correctIndex,
          explanation: qu.explanation,
          order: qu.order,
        })),
      })),
    },
  });
});

// DELETE /api/documents/:id
documentsRouter.delete("/:id", requireAuth, async (c) => {
  const user = c.get("user")!;
  const id = c.req.param("id");

  const document = await prisma.document.findFirst({ where: { id, userId: user.id } });
  if (!document) {
    return c.json({ error: { message: "Document not found", code: "NOT_FOUND" } }, 404);
  }

  // Delete file from disk
  try {
    await unlink(document.filePath);
  } catch {
    // File might not exist, continue
  }

  await prisma.document.delete({ where: { id } });

  return c.body(null, 204);
});

export { documentsRouter };
