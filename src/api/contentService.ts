import { Query } from 'appwrite';
import {
  appwrite,
  appwriteConfig,
  createDocument,
  getFileDownloadUrl,
  getFilePreviewUrl,
  listDocuments,
  uploadFileToBucket,
} from './appwriteClient';
import {
  PdfDocument,
  PdfRecord,
  TrackDocument,
  TrackRecord,
} from '../types/content';

export const MUSIC_BUCKET_ID = appwriteConfig.musicBucketId;
export const PDF_BUCKET_ID = appwriteConfig.pdfBucketId;

export const TRACKS_COLLECTION_ID = appwriteConfig.tracksCollectionId;
export const PDF_COLLECTION_ID = appwriteConfig.pdfsCollectionId;

export const fetchTracks = async (): Promise<TrackRecord[]> => {
  const { documents } = await listDocuments<TrackRecord>(
    TRACKS_COLLECTION_ID,
    [Query.orderDesc('$createdAt')],
  );

  return documents.map((doc) => ({
    ...doc,
    streamUrl: getFilePreviewUrl(MUSIC_BUCKET_ID, doc.storageFileId),
    downloadUrl: getFileDownloadUrl(MUSIC_BUCKET_ID, doc.storageFileId),
  }));
};

export const fetchPdfs = async (): Promise<PdfRecord[]> => {
  const { documents } = await listDocuments<PdfRecord>(
    PDF_COLLECTION_ID,
    [Query.orderDesc('$createdAt')],
  );

  return documents.map((doc) => ({
    ...doc,
    downloadUrl: getFileDownloadUrl(PDF_BUCKET_ID, doc.storageFileId),
  }));
};

export const uploadTrack = async (
  file: any,
  metadata: Omit<TrackDocument, 'storageFileId'>,
) => {
  const storedFile = await uploadFileToBucket(MUSIC_BUCKET_ID, file);

  return createDocument(TRACKS_COLLECTION_ID, {
    ...metadata,
    storageFileId: storedFile.$id,
  });
};

export const uploadPdf = async (
  file: any,
  metadata: Omit<PdfDocument, 'storageFileId'>,
) => {
  const storedFile = await uploadFileToBucket(PDF_BUCKET_ID, file);

  return createDocument(PDF_COLLECTION_ID, {
    ...metadata,
    storageFileId: storedFile.$id,
  });
};

export const signInAdmin = async (email: string, password: string) => {
  return appwrite.account.createEmailPasswordSession(email, password);
};

export const signOut = async () => {
  return appwrite.account.deleteSession('current');
};

