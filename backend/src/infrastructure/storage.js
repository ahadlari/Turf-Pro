const { getStorage } = require('./database');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const ALLOWED_MIME_TYPES = {
  images: ['image/jpeg', 'image/png', 'image/webp'],
  documents: ['application/pdf', 'image/jpeg', 'image/png'],
};

const MAX_FILE_SIZES = {
  images: 5 * 1024 * 1024,
  documents: 10 * 1024 * 1024,
};

const STORAGE_PATHS = {
  profileImages: (userId) => `profiles/${userId}`,
  turfImages: (turfId) => `turfs/${turfId}/images`,
  kycDocuments: (ownerId) => `owners/${ownerId}/kyc`,
  promotionAssets: (campaignId) => `promotions/${campaignId}`,
  reviewImages: (reviewId) => `reviews/${reviewId}`,
};

const uploadFile = async (fileBuffer, originalName, storagePath, mimeType) => {
  const storage = getStorage();
  const bucket = storage.bucket();

  const extension = path.extname(originalName);
  const fileName = `${uuidv4()}${extension}`;
  const filePath = `${storagePath}/${fileName}`;

  const file = bucket.file(filePath);

  await file.save(fileBuffer, {
    metadata: {
      contentType: mimeType,
      metadata: {
        firebaseStorageDownloadTokens: uuidv4(),
      },
    },
  });

  await file.makePublic();

  const publicUrl = `https://storage.googleapis.com/${bucket.name}/${filePath}`;

  return {
    fileName,
    filePath,
    publicUrl,
    mimeType,
    size: fileBuffer.length,
  };
};

const deleteFile = async (filePath) => {
  const storage = getStorage();
  const bucket = storage.bucket();
  const file = bucket.file(filePath);

  const [exists] = await file.exists();
  if (exists) {
    await file.delete();
  }

  return { deleted: true, filePath };
};

const validateFile = (file, category) => {
  const allowedTypes = ALLOWED_MIME_TYPES[category];
  const maxSize = MAX_FILE_SIZES[category];

  if (!allowedTypes) {
    return { valid: false, error: `Unknown file category: ${category}` };
  }

  if (!allowedTypes.includes(file.mimetype)) {
    return {
      valid: false,
      error: `Invalid file type. Allowed: ${allowedTypes.join(', ')}`,
    };
  }

  if (file.size > maxSize) {
    return {
      valid: false,
      error: `File too large. Maximum size: ${maxSize / (1024 * 1024)}MB`,
    };
  }

  return { valid: true };
};

module.exports = {
  uploadFile,
  deleteFile,
  validateFile,
  STORAGE_PATHS,
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZES,
};
