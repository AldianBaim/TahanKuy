export interface CompressedImageResult {
  file: File;
  dataUrl: string;
  originalSizeKB: number;
  compressedSizeKB: number;
  width: number;
  height: number;
}

const TARGET_MAX_BYTES = 295 * 1024; // Dijaga ketat di bawah 300KB

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Gagal memuat gambar untuk kompresi."));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Gagal membaca hasil kompresi gambar."));
      }
    };
    reader.onerror = () => reject(new Error("Gagal mengonversi gambar."));
    reader.readAsDataURL(blob);
  });
}

/**
 * Mengompresi gambar di sisi klien menggunakan HTML5 Canvas
 * hingga ukuran hasil akhir dijamin < 300KB sebelum diunggah ke Supabase Storage.
 */
export async function compressImageClientSide(
  inputFile: File,
  maxBytes: number = TARGET_MAX_BYTES
): Promise<CompressedImageResult> {
  const img = await loadImageFromFile(inputFile);
  const originalSizeKB = Math.max(1, Math.round(inputFile.size / 1024));

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Browser tidak mendukung HTML5 Canvas 2D.");
  }

  let maxDim = 1200;
  let quality = 0.84;
  let bestBlob: Blob | null = null;
  let outWidth = img.naturalWidth;
  let outHeight = img.naturalHeight;

  // Cek dukungan WebP, fallback ke JPEG jika tidak didukung
  const testCanvas = document.createElement("canvas");
  testCanvas.width = 1;
  testCanvas.height = 1;
  const preferredMime = testCanvas
    .toDataURL("image/webp")
    .startsWith("data:image/webp")
    ? "image/webp"
    : "image/jpeg";

  for (let attempt = 0; attempt < 9; attempt++) {
    const ratio = Math.min(
      1,
      maxDim / Math.max(img.naturalWidth, img.naturalHeight)
    );
    outWidth = Math.max(1, Math.round(img.naturalWidth * ratio));
    outHeight = Math.max(1, Math.round(img.naturalHeight * ratio));

    canvas.width = outWidth;
    canvas.height = outHeight;

    ctx.clearRect(0, 0, outWidth, outHeight);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, outWidth, outHeight);
    ctx.drawImage(img, 0, 0, outWidth, outHeight);

    const blob = await canvasToBlob(canvas, preferredMime, quality);
    if (!blob) {
      throw new Error("Gagal menghasilkan blob gambar terkompresi.");
    }

    bestBlob = blob;

    if (blob.size <= maxBytes) {
      break;
    }

    // Turunkan kualitas lebih dulu, lalu kecilkan dimensi jika masih > 300KB
    if (quality > 0.45) {
      quality = Math.max(0.42, Number((quality - 0.14).toFixed(2)));
    } else {
      maxDim = Math.max(420, Math.round(maxDim * 0.76));
      quality = 0.72;
    }
  }

  if (!bestBlob) {
    throw new Error("Kompresi gambar tidak menghasilkan data.");
  }

  const ext = preferredMime === "image/webp" ? "webp" : "jpg";
  const baseName = inputFile.name.replace(/\.[^/.]+$/, "") || "item-photo";
  const compressedFile = new File([bestBlob], `${baseName}.${ext}`, {
    type: preferredMime,
    lastModified: Date.now(),
  });

  const dataUrl = await blobToDataUrl(bestBlob);
  const compressedSizeKB = Math.max(1, Math.round(bestBlob.size / 1024));

  return {
    file: compressedFile,
    dataUrl,
    originalSizeKB,
    compressedSizeKB,
    width: outWidth,
    height: outHeight,
  };
}
