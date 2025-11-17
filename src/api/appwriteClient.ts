import {
  Account,
  Client,
  Databases,
  ID,
  Models,
  Storage,
} from 'appwrite';
import {
  APPWRITE_ADMIN_API_KEY,
  APPWRITE_CLIENT_KEY,
  APPWRITE_DATABASE_ID,
  APPWRITE_ENDPOINT,
  APPWRITE_MUSIC_BUCKET_ID,
  APPWRITE_PDF_BUCKET_ID,
  APPWRITE_PDFS_COLLECTION_ID,
  APPWRITE_PROJECT_ID,
  APPWRITE_TRACKS_COLLECTION_ID,
} from '@env';

export interface AppwriteConfig {
  endpoint: string;
  projectId: string;
  databaseId: string;
  tracksCollectionId: string;
  pdfsCollectionId: string;
  musicBucketId: string;
  pdfBucketId: string;
}

export const appwriteConfig: AppwriteConfig = {
  endpoint: APPWRITE_ENDPOINT,
  projectId: APPWRITE_PROJECT_ID,
  databaseId: APPWRITE_DATABASE_ID,
  tracksCollectionId: APPWRITE_TRACKS_COLLECTION_ID,
  pdfsCollectionId: APPWRITE_PDFS_COLLECTION_ID,
  musicBucketId: APPWRITE_MUSIC_BUCKET_ID,
  pdfBucketId: APPWRITE_PDF_BUCKET_ID,
};

const assertConfig = () => {
  const missing = Object.entries(appwriteConfig)
    .filter(([, value]) => !value)
    .map(([key]) => key);
  if (missing.length) {
    console.warn(
      `[Appwrite] Missing config values: ${missing.join(
        ', ',
      )}. Populate .env before running in production.`,
    );
  }
};

const client = new Client();

if (appwriteConfig.endpoint && appwriteConfig.projectId) {
  client.setEndpoint(appwriteConfig.endpoint);
  client.setProject(appwriteConfig.projectId);
}

const account = new Account(client);
const storage = new Storage(client);
const databases = new Databases(client);

assertConfig();

export const appwrite = {
  client,
  account,
  storage,
  databases,
};

type UploadPayload =
  | File
  | Blob
  | ArrayBuffer
  | { uri: string; name: string; type?: string };

export const uploadFileToBucket = async (bucketId: string, file: UploadPayload) => {
  // Normalize the file input for Appwrite (Web/React Native support)
  let fileToUpload: File;

  if (file instanceof File) {
    fileToUpload = file;
  } else if (file instanceof Blob) {
    fileToUpload = new File([file], "upload"); // fallback name
  } else if (typeof file === "object" && "uri" in file && "name" in file) {
    // Handle React Native/Expo style file object
    // fetch the blob data
    const response = await fetch((file as { uri: string }).uri);
    const blob = await response.blob();
    fileToUpload = new File([blob], (file as { name: string }).name, {
      type: (file as { type?: string }).type || blob.type,
    });
  } else if (file instanceof ArrayBuffer) {
    fileToUpload = new File([file], "upload");
  } else {
    throw new Error("Unsupported file type for upload");
  }

  return storage.createFile(bucketId, ID.unique(), fileToUpload);
};

export const deleteFile = async (bucketId: string, fileId: string) => {
  return storage.deleteFile(bucketId, fileId);
};

export const getFilePreviewUrl = (bucketId: string, fileId: string) => {
  return storage.getFileView(bucketId, fileId).toString();
};

export const getFileDownloadUrl = (bucketId: string, fileId: string) => {
  return storage.getFileDownload(bucketId, fileId).toString();
};

export const createDocument = async <T extends object>(
  collectionId: string,
  data: T,
  permissions?: string[],
) => {
  return databases.createDocument<Models.Document>(
    appwriteConfig.databaseId,
    collectionId,
    ID.unique(),
    data,
    permissions,
  );
};

export const deleteDocument = async (
  collectionId: string,
  documentId: string,
) => {
  return databases.deleteDocument(
    appwriteConfig.databaseId,
    collectionId,
    documentId,
  );
};

export const listDocuments = async <T extends Models.Document>(
  collectionId: string,
  queries: string[] = [],
) => {
  return databases.listDocuments<T>(
    appwriteConfig.databaseId,
    collectionId,
    queries,
  );
};

