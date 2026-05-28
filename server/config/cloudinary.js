import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadDir = path.join(__dirname, '..', 'public', 'uploads');

// Ensure local uploads directory exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

let isCloudinaryConfigured = false;

if (
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
  isCloudinaryConfigured = true;
  console.log('☁️  Cloudinary Connected and Configured!');
} else {
  console.log('📂 Cloudinary credentials missing. Using local uploads directory...');
}

export const uploadImage = async (file) => {
  if (isCloudinaryConfigured) {
    try {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: 'communityconnect'
      });
      // Delete temporary local file
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
      return result.secure_url;
    } catch (error) {
      console.error('❌ Cloudinary Upload Error:', error.message);
      // Fallback to local url if upload fails
    }
  }

  // Local storage fallback: move file to public/uploads and return relative path
  const filename = `${Date.now()}-${path.basename(file.path)}`;
  const destination = path.join(uploadDir, filename);

  try {
    fs.copyFileSync(file.path, destination);
    if (fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }
    return `/uploads/${filename}`;
  } catch (error) {
    console.error('❌ Local Upload Fallback Error:', error.message);
    throw new Error('Image upload failed.');
  }
};

export { cloudinary, isCloudinaryConfigured };
