// Browser only. Redrawing a picture also drops hidden details, such as where a
// photo was taken.

// Draws part of the picture (left, top, width, height) so that its longest side
// is at most maxSize, and returns it as a JPEG.
async function redraw(file, maxSize, choosePart) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();

    const { left, top, width, height } = choosePart(image.naturalWidth, image.naturalHeight);
    const scale = Math.min(1, maxSize / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const context = canvas.getContext("2d");
    // JPEGs can't be see-through, so put white behind pictures that are.
    context.fillStyle = "white";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, left, top, width, height, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    return new File([blob], "picture.jpg", { type: "image/jpeg" });
  } catch {
    throw new Error("We couldn't open that picture. Please try a JPEG or PNG.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

// A small square from the middle, for profile pictures.
export function cropPicture(file) {
  return redraw(file, 512, (width, height) => {
    const side = Math.min(width, height);
    return { left: (width - side) / 2, top: (height - side) / 2, width: side, height: side };
  });
}

// The whole picture, made smaller, for photos of places.
export function shrinkPicture(file) {
  return redraw(file, 1280, (width, height) => ({ left: 0, top: 0, width, height }));
}
