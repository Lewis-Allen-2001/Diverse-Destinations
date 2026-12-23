// Browser only.
const SIZE = 512;

// Turns a chosen file into a small square picture, using the middle of it.
// Redrawing it also drops hidden details, such as where a photo was taken.
export async function cropPicture(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();

    const side = Math.min(image.naturalWidth, image.naturalHeight);
    const left = (image.naturalWidth - side) / 2;
    const top = (image.naturalHeight - side) / 2;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = Math.min(side, SIZE);
    const context = canvas.getContext("2d");
    // JPEGs can't be see-through, so put white behind pictures that are.
    context.fillStyle = "white";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, left, top, side, side, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
    return new File([blob], "picture.jpg", { type: "image/jpeg" });
  } catch {
    throw new Error("We couldn't open that picture. Please try a JPEG or PNG.");
  } finally {
    URL.revokeObjectURL(url);
  }
}
