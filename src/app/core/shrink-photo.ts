const LIMIT = 4 * 1024 * 1024;

/**
 * Makes a photo at most 1600 px on its long side before it is uploaded. That is sharp enough for the shop,
 * loads fast, and keeps the upload under the size limit of hosts like Vercel.
 * Returns null when the browser cannot read the photo and it is too large to send as it is.
 */
export async function shrinkPhoto(file: File): Promise<File | null> {
  const asItIs = file.size <= LIMIT ? file : null;
  if (file.type === 'image/gif') return asItIs; // keeps the animation
  try {
    const photo = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(photo.width, photo.height));
    if (scale === 1 && file.size <= 400 * 1024) return file;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(photo.width * scale);
    canvas.height = Math.round(photo.height * scale);
    const draw = canvas.getContext('2d')!;
    draw.fillStyle = '#fff';
    draw.fillRect(0, 0, canvas.width, canvas.height);
    draw.drawImage(photo, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>(done => canvas.toBlob(done, 'image/jpeg', 0.85));
    if (!blob || blob.size >= file.size) return asItIs;
    return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch {
    return asItIs;
  }
}
