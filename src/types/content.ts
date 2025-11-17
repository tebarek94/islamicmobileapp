import { Models } from 'appwrite';

export type TrackTag =
  | 'lecture'
  | 'sermon'
  | 'quran'
  | 'nasheed'
  | 'announcement'
  | 'other';

export interface TrackDocument {
  $id?: string;
  title: string;
  artist?: string;
  storageFileId: string;
  duration?: number;
  size?: number;
  bitrate?: number;
  tags?: TrackTag[];
  uploadDate?: string;
  streamUrl?: string;
  downloadUrl?: string;
  coverImageUrl?: string;
}

export interface PdfDocument {
  $id?: string;
  title: string;
  storageFileId: string;
  size?: number;
  pages?: number;
  downloadUrl?: string;
}

export interface DownloadedItem {
  id: string;
  title: string;
  type: 'audio' | 'pdf';
  remoteUrl: string;
  localUri: string;
  size?: number;
  updatedAt: string;
}

export type TrackRecord = TrackDocument & Models.Document;
export type PdfRecord = PdfDocument & Models.Document;

