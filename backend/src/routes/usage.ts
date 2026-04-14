import { Hono } from "hono";
import { auth } from "../auth";
import { requireAuth } from "../middleware/requireAuth";
import { getUsage } from "../services/usage";

const usageRouter = new Hono<{
  Variables: {
    user: typeof auth.$Infer.Session.user | null;
    session: typeof auth.$Infer.Session.session | null;
  };
}>();

// GET /api/usage
usageRouter.get("/", requireAuth, async (c) => {
  const user = c.get("user")!;
  const usage = await getUsage(user.id);
  return c.json({ data: usage });
});

export { usageRouter };
