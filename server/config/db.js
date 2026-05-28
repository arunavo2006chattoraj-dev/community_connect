import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const dbConfig = {
  isMongo: false,
  localDbDir: path.join(__dirname, '..', 'local_db')
};

export const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (mongoUri) {
    try {
      await mongoose.connect(mongoUri);
      console.log('💎 MongoDB Connected Successfully!');
      dbConfig.isMongo = true;
      return true;
    } catch (error) {
      console.error(`❌ MongoDB Connection Error: ${error.message}`);
      console.log('🔄 Falling back to Local JSON database engine...');
    }
  }

  // Fallback to JSON database setup
  try {
    if (!fs.existsSync(dbConfig.localDbDir)) {
      fs.mkdirSync(dbConfig.localDbDir, { recursive: true });
    }
    console.log(`📦 Local JSON Database Initialized at: ${dbConfig.localDbDir}`);
    dbConfig.isMongo = false;
    return false;
  } catch (error) {
    console.error(`❌ Local JSON Database Scaffolding Failed: ${error.message}`);
    process.exit(1);
  }
};
