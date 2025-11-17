import { useEffect } from 'react';
import { create } from 'zustand';
import * as FileSystem from 'expo-file-system';
import { DownloadedItem } from '../types/content';
import { ensureDirExists } from '../utils/fileHelpers';

const fsModule = FileSystem as typeof FileSystem & {
  documentDirectory?: string | null;
  cacheDirectory?: string | null;
};

const DOWNLOAD_BASE =
  fsModule.documentDirectory ?? fsModule.cacheDirectory ?? '';
const DOWNLOAD_DIR = `${DOWNLOAD_BASE}downloads`;

const isFileEntity = (
  info: FileSystem.FileInfo,
): info is FileSystem.FileInfo & { size: number; modificationTime?: number } =>
  info.exists && 'size' in info;

const getFileSize = (info: FileSystem.FileInfo) =>
  isFileEntity(info) ? info.size : undefined;

const getModifiedISO = (info: FileSystem.FileInfo) =>
  isFileEntity(info) && info.modificationTime
    ? new Date(info.modificationTime * 1000).toISOString()
    : new Date().toISOString();

interface DownloadState {
  downloads: DownloadedItem[];
  isBusy: boolean;
  downloadFile: (
    item: Omit<DownloadedItem, 'localUri' | 'updatedAt'>,
  ) => Promise<void>;
  removeDownload: (id: string) => Promise<void>;
  hydrate: () => Promise<void>;
}

export const useDownloadStore = create<DownloadState>((set, get) => ({
  downloads: [],
  isBusy: false,
  downloadFile: async (item) => {
    set({ isBusy: true });
    await ensureDirExists(DOWNLOAD_DIR);

    const localUri = `${DOWNLOAD_DIR}/${item.id}.cache`;
    const task = FileSystem.createDownloadResumable(
      item.remoteUrl,
      localUri,
      {},
    );

    await task.downloadAsync();
    const metadata = await FileSystem.getInfoAsync(localUri);

    set((state) => ({
      downloads: [
        {
          ...item,
          localUri,
          updatedAt: new Date().toISOString(),
          size: getFileSize(metadata) ?? item.size,
        },
        ...state.downloads.filter((d) => d.id !== item.id),
      ],
      isBusy: false,
    }));
  },
  removeDownload: async (id) => {
    const target = get().downloads.find((item) => item.id === id);
    if (target) {
      await FileSystem.deleteAsync(target.localUri, { idempotent: true });
    }
    set((state) => ({
      downloads: state.downloads.filter((item) => item.id !== id),
    }));
  },
  hydrate: async () => {
    await ensureDirExists(DOWNLOAD_DIR);
    const dir = await FileSystem.readDirectoryAsync(DOWNLOAD_DIR);
    const downloads = await Promise.all(
      dir.map(async (fileName) => {
        const info = await FileSystem.getInfoAsync(
          `${DOWNLOAD_DIR}/${fileName}`,
        );
        return {
          id: fileName.replace('.cache', ''),
          title: fileName,
          type: fileName.endsWith('.pdf') ? 'pdf' : 'audio',
          remoteUrl: '',
          localUri: info.uri,
          size: getFileSize(info),
          updatedAt: getModifiedISO(info),
        } satisfies DownloadedItem;
      }),
    );
    set({ downloads });
  },
}));

export const useDownloads = () => {
  const hydrate = useDownloadStore((state) => state.hydrate);

  useEffect(() => {
    hydrate().catch((error) =>
      console.warn('[Downloads] Failed to hydrate cache', error),
    );
  }, [hydrate]);

  return useDownloadStore();
};

