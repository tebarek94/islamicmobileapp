import * as FileSystem from 'expo-file-system';

export const formatBytes = (bytes?: number, decimals = 1) => {
  if (!bytes && bytes !== 0) return '—';
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

export const formatDuration = (seconds?: number) => {
  if (!seconds && seconds !== 0) return '—';
  const mins = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0');
  const secs = Math.floor(seconds % 60)
    .toString()
    .padStart(2, '0');
  return `${mins}:${secs}`;
};

export const sanitizeFileName = (name: string) =>
  name.trim().toLowerCase().replace(/[^a-z0-9-_]+/gi, '-');

export const getFileExtension = (fileName: string) => {
  const parts = fileName.split('.');
  return parts.length > 1 ? parts.pop()?.toLowerCase() : undefined;
};

export const ensureDirExists = async (dir: string) => {
  const dirInfo = await FileSystem.getInfoAsync(dir);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  }
};

export const compressAudioPlaceholder = async (uri: string) => {
  // TODO: Move compression to Appwrite Functions (ffmpeg) for better reliability.
  return uri;
};

export const compressPdfPlaceholder = async (uri: string) => {
  // TODO: Move compression/compositing to Appwrite Functions (ghostscript/qpdf).
  return uri;
};

