import { randomUUID } from 'crypto';
import path from 'path';

export const PORTFOLIO_MEDIA_BUCKET = 'portfolio-media';

const MAX_FILE_SIZE = 8 * 1024 * 1024;
const CONTENT_TYPES = {
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.gif': 'image/gif',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.webp': 'image/webp',
};
const EXTENSIONS_BY_CONTENT_TYPE = {
  'application/msword': '.doc',
  'application/pdf': '.pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'image/gif': '.gif',
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

function statusIs(error, code) {
  return String(error?.statusCode || error?.status || '') === String(code);
}

function storageError(action, error) {
  return new Error(
    `Supabase Storage ${action} failed: ${error?.message || 'unknown error'}`,
  );
}

export async function ensurePortfolioBucket(client) {
  const storage = client.storage;
  const bucketOptions = {
    public: true,
    fileSizeLimit: MAX_FILE_SIZE,
    allowedMimeTypes: [...new Set(Object.values(CONTENT_TYPES))],
  };

  const { data, error } = await storage.getBucket(PORTFOLIO_MEDIA_BUCKET);
  if (data) {
    if (data.public) return;
    const { error: updateError } = await storage.updateBucket(
      PORTFOLIO_MEDIA_BUCKET,
      bucketOptions,
    );
    if (updateError) throw storageError('bucket configuration', updateError);
    return;
  }

  if (!statusIs(error, 404)) {
    throw storageError('bucket lookup', error);
  }

  const { error: createError } = await storage.createBucket(
    PORTFOLIO_MEDIA_BUCKET,
    bucketOptions,
  );
  if (!createError) return;
  if (!statusIs(createError, 409)) {
    throw storageError('bucket creation', createError);
  }

  const { data: existing, error: lookupError } = await storage.getBucket(
    PORTFOLIO_MEDIA_BUCKET,
  );
  if (lookupError) throw storageError('bucket lookup', lookupError);
  if (!existing) {
    throw new Error('Supabase Storage bucket creation conflicted, but the bucket is missing.');
  }
  if (!existing.public) {
    const { error: updateError } = await storage.updateBucket(
      PORTFOLIO_MEDIA_BUCKET,
      bucketOptions,
    );
    if (updateError) throw storageError('bucket configuration', updateError);
  }
}

export function getPortfolioAssetUrl(client, objectPath) {
  return client.storage
    .from(PORTFOLIO_MEDIA_BUCKET)
    .getPublicUrl(objectPath).data.publicUrl;
}

export async function uploadPortfolioObject(
  client,
  objectPath,
  buffer,
  contentType,
  { upsert = false } = {},
) {
  const { data, error } = await client.storage
    .from(PORTFOLIO_MEDIA_BUCKET)
    .upload(objectPath, buffer, {
      cacheControl: '3600',
      contentType,
      upsert,
    });
  if (error) throw storageError('upload', error);

  return {
    path: data.path,
    url: getPortfolioAssetUrl(client, data.path),
  };
}

export async function uploadPortfolioAsset(client, file, folder) {
  if (!file?.buffer || !Buffer.isBuffer(file.buffer)) {
    throw new Error('The uploaded file is missing its in-memory content.');
  }

  let extension = path.extname(file.originalname || '').toLowerCase();
  let contentType = CONTENT_TYPES[extension];
  if (!contentType && Object.values(CONTENT_TYPES).includes(file.mimetype)) {
    contentType = file.mimetype;
    extension = EXTENSIONS_BY_CONTENT_TYPE[contentType];
  }
  if (!contentType) {
    throw new Error('The uploaded file type is not supported.');
  }
  if (!extension) extension = EXTENSIONS_BY_CONTENT_TYPE[contentType];

  const objectPath = `${folder}/${randomUUID()}${extension}`;
  return uploadPortfolioObject(
    client,
    objectPath,
    file.buffer,
    contentType,
  );
}

export async function deletePortfolioAsset(client, objectPath) {
  if (!objectPath) return;
  const { error } = await client.storage
    .from(PORTFOLIO_MEDIA_BUCKET)
    .remove([objectPath]);
  if (error) throw storageError('delete', error);
}

export function portfolioContentType(fileName) {
  return CONTENT_TYPES[path.extname(fileName || '').toLowerCase()] || '';
}
