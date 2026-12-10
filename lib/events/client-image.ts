// Browser-only: resize and re-encode a chosen image to WebP before upload.
// Same limits as the public event submission form.
const MAX_INPUT_IMAGE_BYTES = 15 * 1024 * 1024;
const MAX_OUTPUT_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_IMAGE_EDGE = 2_400;
const ACCEPTED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

async function canvasBlob(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", quality));
}

export async function normalizeEventImage(file: File) {
  if (!ACCEPTED_IMAGE_TYPES.has(file.type)) {
    throw new Error("Choose a JPEG, PNG, or WebP image.");
  }
  if (file.size <= 0 || file.size > MAX_INPUT_IMAGE_BYTES) {
    throw new Error("Choose an image smaller than 15 MB.");
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("This image could not be opened. Choose another JPEG, PNG, or WebP image.");
  }
  try {
    const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) throw new Error("This browser could not process the image.");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    let blob = await canvasBlob(canvas, 0.86);
    if (blob && blob.size > MAX_OUTPUT_IMAGE_BYTES) blob = await canvasBlob(canvas, 0.68);
    if (!blob || blob.size <= 0 || blob.size > MAX_OUTPUT_IMAGE_BYTES) {
      throw new Error("The processed image is still too large. Choose a smaller image.");
    }
    return new File([blob], "event.webp", { type: "image/webp" });
  } finally {
    bitmap.close();
  }
}
