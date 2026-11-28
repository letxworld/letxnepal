import { NextResponse } from "next/server";
import { z } from "zod";
import { requireBlogWrite } from "@/lib/blog/auth.server";
import type { BlogPost } from "@/lib/blog/store";
import { fileBlogStore } from "@/lib/blog/file-store.server";
import {
  createPost,
  deletePost,
  publishPost,
  updatePost,
} from "@/lib/blog/store";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  action: z.literal("create"),
  title: z.string().min(3).max(160),
  destinationSlug: z.string().min(1).max(80),
  html: z.string().max(100_000),
});

const updateSchema = z.object({
  action: z.literal("update"),
  slug: z.string().min(1),
  title: z.string().min(3).max(160).optional(),
  destinationSlug: z.string().min(1).max(80).optional(),
  html: z.string().max(100_000).optional(),
});

const simpleSchema = z.object({
  action: z.enum(["publish", "delete"]),
  slug: z.string().min(1),
});

const schema = z.discriminatedUnion("action", [createSchema, updateSchema, simpleSchema]);

function denied(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

/** GET /api/admin/posts — all posts including drafts, for the editor. */
export async function GET(request: Request) {
  const auth = requireBlogWrite(request);
  if (!auth.ok) return denied(auth.error, auth.status);
  return NextResponse.json({ data: fileBlogStore().all() });
}

/** POST /api/admin/posts — create, update, publish or delete one post. */
export async function POST(request: Request) {
  const auth = requireBlogWrite(request);
  if (!auth.ok) return denied(auth.error, auth.status);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return denied("Invalid JSON body.", 400);
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return denied("Invalid post payload.", 422);

  const store = fileBlogStore();
  const actor = auth.actor;
  const input = parsed.data;

  let result: { ok: true; post?: BlogPost } | { ok: false; error: string };
  switch (input.action) {
    case "create":
      result = createPost(actor, store, {
        title: input.title,
        destinationSlug: input.destinationSlug,
        html: input.html,
      });
      break;
    case "update":
      result = updatePost(actor, store, input.slug, {
        title: input.title,
        destinationSlug: input.destinationSlug,
        html: input.html,
      });
      break;
    case "publish":
      result = publishPost(actor, store, input.slug);
      break;
    case "delete":
      result = deletePost(actor, store, input.slug);
      break;
  }

  if (!result.ok) return denied(result.error, 400);
  return NextResponse.json({ ok: true, post: result.post ?? null });
}
