import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || '',
  api_key: process.env.CLOUDINARY_API_KEY || '',
  api_secret: process.env.CLOUDINARY_API_SECRET || '',
});

const isConfigured = !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

export async function uploadImage(file: File): Promise<string> {
  if (!isConfigured) {
    // Fallback: convert to base64 data URL
    const buffer = Buffer.from(await file.arrayBuffer());
    const base64 = buffer.toString('base64');
    const mimeType = file.type || 'image/jpeg';
    return `data:${mimeType};base64,${base64}`;
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const base64 = buffer.toString('base64');
  const mimeType = file.type || 'image/jpeg';
  const dataUri = `data:${mimeType};base64,${base64}`;

  const result = await cloudinary.uploader.upload(dataUri, {
    folder: 'laxmi-ecommerce',
    transformation: [{ quality: 'auto', fetch_format: 'auto' }],
  });

  return result.secure_url;
}

export async function deleteImage(url: string): Promise<void> {
  if (!isConfigured || url.startsWith('data:')) return;

  try {
    const matches = url.match(/\/laxmi-ecommerce\/([^/]+)\./);
    if (matches) {
      await cloudinary.uploader.destroy(`laxmi-ecommerce/${matches[1]}`);
    }
  } catch {
    // Ignore deletion errors
  }
}
