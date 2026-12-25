import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { getSupabaseClient } from './db.js';
import { getRecord, listRecords, saveRecord } from './portfolioStore.js';
import {
  getPortfolioAssetUrl,
  portfolioContentType,
  uploadPortfolioObject,
} from './mediaStorage.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ASSETS_DIR = path.resolve(__dirname, '../../user/src/assets');
const PROJECTS_DIR = path.join(ASSETS_DIR, 'projects');
const RESUMES_DIR = path.join(ASSETS_DIR, 'resumes');
const PROJECT_COLLECTION = 'featured_projects';
const ABOUT_COLLECTION = 'about_content';

async function listFiles(directory) {
  let entries;
  try {
    entries = await fs.readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }

  return entries
    .filter((entry) => entry.isFile() && entry.name !== '.gitkeep')
    .map((entry) => entry.name);
}

function replaceLegacyProjectUrl(value, urls) {
  if (typeof value !== 'string') return value;

  let pathname;
  try {
    pathname = new URL(value, 'http://localhost').pathname;
  } catch {
    return value;
  }

  const prefix = '/assets/projects/';
  if (!pathname.startsWith(prefix)) return value;

  const fileName = path.basename(decodeURIComponent(pathname.slice(prefix.length)));
  const migratedUrl = urls.get(fileName);
  if (!migratedUrl) {
    throw new Error(`Cannot migrate project image "${fileName}": local file not found.`);
  }
  return migratedUrl;
}

async function migrateProjectFiles(client, files) {
  const urls = new Map();
  for (const fileName of files) {
    const contentType = portfolioContentType(fileName);
    if (!contentType.startsWith('image/')) {
      throw new Error(`Unsupported local project image format: ${fileName}`);
    }

    const objectPath = `projects/${fileName}`;
    const buffer = await fs.readFile(path.join(PROJECTS_DIR, fileName));
    const uploaded = await uploadPortfolioObject(
      client,
      objectPath,
      buffer,
      contentType,
      { upsert: true },
    );
    urls.set(fileName, uploaded.url);
  }

  const records = await listRecords(PROJECT_COLLECTION);
  for (const record of records) {
    const image = replaceLegacyProjectUrl(record.image, urls);
    const gallery = Array.isArray(record.gallery)
      ? record.gallery.map((url) => replaceLegacyProjectUrl(url, urls))
      : record.gallery;
    const galleryChanged =
      Array.isArray(record.gallery) &&
      gallery.some((url, index) => url !== record.gallery[index]);
    if (image !== record.image || galleryChanged) {
      await saveRecord(PROJECT_COLLECTION, record._id, {
        ...record,
        image,
        gallery,
      });
    }
  }

  return files;
}

async function migrateResumeFile(client, files) {
  const about = await getRecord(ABOUT_COLLECTION, 'main');
  if (!about?.resumeFileName || about.resumeStoragePath) return [];

  const fileName = path.basename(about.resumeFileName);
  if (!files.includes(fileName)) return [];

  const contentType = portfolioContentType(fileName);
  if (!contentType || contentType.startsWith('image/')) {
    throw new Error(`Unsupported local resume format: ${fileName}`);
  }

  const objectPath = `resumes/${fileName}`;
  const buffer = await fs.readFile(path.join(RESUMES_DIR, fileName));
  await uploadPortfolioObject(client, objectPath, buffer, contentType, {
    upsert: true,
  });
  await saveRecord(ABOUT_COLLECTION, about._id, {
    ...about,
    resumeStoragePath: objectPath,
  });
  return [fileName];
}

export async function migrateLocalMediaToSupabase() {
  const client = getSupabaseClient();
  const [projectFiles, resumeFiles] = await Promise.all([
    listFiles(PROJECTS_DIR),
    listFiles(RESUMES_DIR),
  ]);

  const migratedProjects = await migrateProjectFiles(client, projectFiles);
  const migratedResumes = await migrateResumeFile(client, resumeFiles);

  for (const fileName of migratedProjects) {
    await fs.unlink(path.join(PROJECTS_DIR, fileName));
  }
  for (const fileName of migratedResumes) {
    await fs.unlink(path.join(RESUMES_DIR, fileName));
  }

  const migratedCount = migratedProjects.length + migratedResumes.length;
  if (migratedCount) {
    console.log(`Migrated ${migratedCount} legacy media file(s) to Supabase Storage`);
  }
}
