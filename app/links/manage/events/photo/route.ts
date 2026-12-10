import { randomBytes } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import {
  EVENT_IMAGE_BUCKET,
  MAX_EVENT_IMAGE_BYTES,
  deleteEventImage,
  downloadEventImage,
  validEventImagePath,
} from "@/lib/events/images";
import { getAdminSession, verifyCsrf, verifySameOrigin } from "@/lib/links/auth";
import { validUuid } from "@/lib/links/validation";
import { getAdminSupabaseClient } from "@/lib/supabase";

export const runtime = "nodejs";

type PhotoBody = {
  step?: unknown;
  csrf?: unknown;
  id?: unknown;
  imageType?: unknown;
  imageSize?: unknown;
  path?: unknown;
  imageAlt?: unknown;
};

function json(body: object, status: number) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

// Admin-only: "prepare" returns a signed upload URL in the event's own
// storage folder; "commit" verifies the upload and points the event at it.
export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length"));
  if (!Number.isSafeInteger(contentLength) || contentLength <= 0) return json({ error: "Invalid request." }, 411);
  if (contentLength > 8_192) return json({ error: "Invalid request." }, 413);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return json({ error: "Invalid request." }, 415);
  }

  const session = await getAdminSession();
  let body: PhotoBody;
  try {
    body = (await request.json()) as PhotoBody;
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  if (
    !session ||
    !(await verifySameOrigin(request)) ||
    !verifyCsrf(session, typeof body.csrf === "string" ? body.csrf : null)
  ) {
    return json({ error: "Forbidden." }, 403);
  }

  let id: string;
  try {
    id = validUuid(typeof body.id === "string" ? body.id : null);
  } catch {
    return json({ error: "Event not found." }, 404);
  }

  const client = getAdminSupabaseClient();
  const { data: current, error: currentError } = await client
    .from("events")
    .select("id,name,image_path,image_alt")
    .eq("id", id)
    .maybeSingle();
  if (currentError || !current) return json({ error: "Event not found." }, 404);

  if (body.step === "prepare") {
    if (
      body.imageType !== "image/webp" ||
      !Number.isSafeInteger(body.imageSize) ||
      Number(body.imageSize) <= 0 ||
      Number(body.imageSize) > MAX_EVENT_IMAGE_BYTES
    ) {
      return json({ error: "The processed image is invalid or too large." }, 400);
    }
    // The events.image_path check requires the folder to be the event's id.
    const path = `submissions/${id}/${randomBytes(16).toString("hex")}.webp`;
    const { data: upload, error: uploadError } = await client.storage
      .from(EVENT_IMAGE_BUCKET)
      .createSignedUploadUrl(path);
    if (uploadError || !upload?.token) {
      return json({ error: "Unable to prepare the image upload." }, 503);
    }
    return json({ upload: { path, token: upload.token } }, 200);
  }

  if (body.step === "commit") {
    const path = typeof body.path === "string" ? body.path : "";
    if (!validEventImagePath(path) || !path.startsWith(`submissions/${id}/`)) {
      return json({ error: "Invalid image." }, 400);
    }
    const oldPath = current.image_path as string | null;
    if (path === oldPath) return json({ ok: true }, 200);

    if (!(await downloadEventImage(path))) {
      await deleteEventImage(path);
      return json({ error: "The uploaded image could not be verified." }, 400);
    }

    const requestedAlt = typeof body.imageAlt === "string" ? body.imageAlt.trim().slice(0, 300) : "";
    const imageAlt = requestedAlt || (current.image_alt as string | null) || (current.name as string);
    const { error: updateError } = await client
      .from("events")
      .update({ image_path: path, image_alt: imageAlt })
      .eq("id", id);
    if (updateError) {
      await deleteEventImage(path);
      return json({ error: "Unable to save the new photo." }, 503);
    }
    if (oldPath && oldPath !== path) await deleteEventImage(oldPath);

    revalidateTag("supabase-events", "max");
    revalidatePath("/");
    revalidatePath("/links/manage/events");
    return json({ ok: true }, 200);
  }

  return json({ error: "Unknown step." }, 400);
}
