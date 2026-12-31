/**
 * Compresión de fotos en el navegador antes de enviarlas: cada imagen se
 * reduce a 1800 px como máximo y se pasa a JPEG. Las solicitudes caben así en
 * el límite de las funciones de Vercel (4,5 MB) aunque se adjunten fotos del
 * móvil de 5 o 10 MB.
 */
const MAX_LADO = 1800;
const MAX_TOTAL = 4 * 1024 * 1024;
const MAX_SIN_COMPRIMIR = 1.5 * 1024 * 1024;

async function comprimir(file: File): Promise<File | null> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const ratio = Math.min(1, MAX_LADO / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * ratio);
    const h = Math.round(bmp.height * ratio);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    canvas.getContext('2d')?.drawImage(bmp, 0, 0, w, h);
    bmp.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.82));
    if (!blob) return null;
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch {
    // Formato que el navegador no sabe abrir (p. ej. HEIC en Chrome): solo si es ligero
    return file.size <= MAX_SIN_COMPRIMIR ? file : null;
  }
}

export async function comprimirFotos(files: File[]): Promise<File[]> {
  const out: File[] = [];
  let total = 0;
  for (const f of files) {
    if (!f.type.startsWith('image/') && !/\.(heic|heif)$/i.test(f.name)) continue;
    const c = await comprimir(f);
    if (!c || total + c.size > MAX_TOTAL) continue;
    out.push(c);
    total += c.size;
  }
  return out;
}
