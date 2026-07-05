const {
  getFirestore,
  getAuth,
  getStorage,
  FieldValue,
  Timestamp,
  FirestoreRepository,
} = require('./database');
const { uploadFile, deleteFile, validateFile, STORAGE_PATHS } = require('./storage');
const { logger, createModuleLogger } = require('./logger');

module.exports = {
  getFirestore,
  getAuth,
  getStorage,
  FieldValue,
  Timestamp,
  FirestoreRepository,
  uploadFile,
  deleteFile,
  validateFile,
  STORAGE_PATHS,
  logger,
  createModuleLogger,
};
