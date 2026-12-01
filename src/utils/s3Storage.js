import crypto from 'crypto';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { config } from '../config/env.js';
import { ApiError } from './apiError.js';

let cachedS3Client = null;

const getS3Client = () => {
  if (
    !config.S3_BUCKET_NAME ||
    !config.S3_BUCKET_REGION ||
    !config.S3_AWS_ACCESS_KEY ||
    !config.S3_AWS_SECRET_KEY
  ) {
    throw ApiError.internal('S3 storage is not configured. Missing S3 environment variables.');
  }

  if (!cachedS3Client) {
    cachedS3Client = new S3Client({
      region: config.S3_BUCKET_REGION,
      credentials: {
        accessKeyId: config.S3_AWS_ACCESS_KEY,
        secretAccessKey: config.S3_AWS_SECRET_KEY,
      },
    });
  }

  return cachedS3Client;
};

const generateImageName = (ext = 'png') => {
  const randomString = crypto.randomBytes(16).toString('hex');
  return `${randomString}.${ext}`;
};

const buildPublicUrl = (category, imageName) => {
  if (config.S3_BUCKET_URL) {
    const base = config.S3_BUCKET_URL.replace(/\/+$/, '');
    return `${base}/${category}/${imageName}`;
  }
  return `https://${config.S3_BUCKET_NAME}.s3.${config.S3_BUCKET_REGION}.amazonaws.com/${category}/${imageName}`;
};

/**
 * Upload an image Buffer to S3.
 * @param {Buffer} buffer
 * @param {string} [category='AI']
 * @param {string} [contentType='image/png']
 * @returns {Promise<{ imageUrl: string, imageName: string }>}
 */
export const uploadImageBuffer = async (buffer, category = 'AI', contentType = 'image/png') => {
  const s3 = getS3Client();
  const ext = contentType === 'image/webp' ? 'webp' : contentType === 'image/jpeg' ? 'jpg' : 'png';
  const imageName = generateImageName(ext);
  const key = `${category}/${imageName}`;

  await s3.send(
    new PutObjectCommand({
      Bucket: config.S3_BUCKET_NAME,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    })
  );

  return {
    imageUrl: buildPublicUrl(category, imageName),
    imageName,
  };
};

/**
 * Download an image from a remote URL and upload it to S3.
 * @param {string} sourceUrl
 * @param {string} [category='AI']
 * @returns {Promise<{ imageUrl: string, imageName: string }>}
 */
export const uploadImageFromUrl = async (sourceUrl, category = 'AI') => {
  const response = await fetch(sourceUrl);
  if (!response.ok) {
    throw ApiError.internal(`Failed to download generated image (HTTP ${response.status})`);
  }

  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const contentType = response.headers.get('content-type') || 'image/png';

  return uploadImageBuffer(buffer, category, contentType);
};

/**
 * Delete an image object from S3.
 * @param {string} imageName
 * @param {string} [category='AI']
 */
export const deleteImageFromS3 = async (imageName, category = 'AI') => {
  if (!imageName) return;
  const s3 = getS3Client();
  await s3.send(
    new DeleteObjectCommand({
      Bucket: config.S3_BUCKET_NAME,
      Key: `${category}/${imageName}`,
    })
  );
};

export default {
  uploadImageBuffer,
  uploadImageFromUrl,
  deleteImageFromS3,
};
