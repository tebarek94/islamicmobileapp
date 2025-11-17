import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

import { fetchPdfs, fetchTracks } from '../api/contentService';
import { PdfDocument, TrackDocument } from '../types/content';
import { RootStackParamList } from '../navigation/types';
import TrackCard from '../components/TrackCard';
import { useDownloadStore } from '../hooks/useDownloads';

const HomeScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [tracks, setTracks] = useState<TrackDocument[]>([]);
  const [pdfs, setPdfs] = useState<PdfDocument[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const downloadStore = useDownloadStore();

  useEffect(() => {
    const loadContent = async () => {
      try {
        const [trackDocs, pdfDocs] = await Promise.all([
          fetchTracks(),
          fetchPdfs(),
        ]);
        setTracks(trackDocs);
        setPdfs(pdfDocs);
      } catch (error) {
        console.warn('[Home] Failed to load content', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadContent();
  }, []);

  return (
    <ScrollView className="flex-1 bg-slate-950 px-5 pt-10">
      <Text className="text-3xl font-bold text-white mb-2">
        Ibnu Abas Mesjed
      </Text>
      <Text className="text-slate-300 mb-6">
        Stream lectures, nasheeds, and download study PDFs for offline access.
      </Text>

      <View className="flex-row gap-3 mb-8">
        <Pressable
          className="flex-1 bg-brand-secondary rounded-2xl p-4"
          onPress={() => navigation.navigate('MusicList')}
        >
          <Text className="text-white font-semibold text-lg">Audio</Text>
          <Text className="text-white/80 text-sm mt-1">
            Browse sermons & nasheeds
          </Text>
        </Pressable>
        <Pressable
          className="flex-1 bg-slate-800 rounded-2xl p-4"
          onPress={() =>
            pdfs[0]
              ? navigation.navigate('PDFViewer', { pdf: pdfs[0] })
              : navigation.navigate('Downloads')
          }
        >
          <Text className="text-white font-semibold text-lg">PDFs</Text>
          <Text className="text-white/80 text-sm mt-1">
            Read & download study guides
          </Text>
        </Pressable>
      </View>

      {isLoading ? (
        <View className="py-10">
          <ActivityIndicator color="#f59e0b" />
        </View>
      ) : (
        <>
          <View className="mb-8">
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-white text-xl font-semibold">
                Latest Audio
              </Text>
              <Pressable onPress={() => navigation.navigate('MusicList')}>
                <Text className="text-brand-accent text-sm">See all</Text>
              </Pressable>
            </View>
            {tracks.slice(0, 2).map((track) => (
              <TrackCard
                key={track.$id ?? track.storageFileId}
                track={track}
                onPlay={() => navigation.navigate('Player', { track })}
                onDownload={
                  track.downloadUrl
                    ? () =>
                        downloadStore.downloadFile({
                          id: track.$id ?? track.storageFileId,
                          title: track.title,
                          type: 'audio',
                          remoteUrl: track.downloadUrl ?? '',
                          size: track.size,
                        })
                    : undefined
                }
              />
            ))}
          </View>

          <View className="mb-8">
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-white text-xl font-semibold">
                Featured PDFs
              </Text>
              <Pressable onPress={() => navigation.navigate('Downloads')}>
                <Text className="text-brand-accent text-sm">Downloads</Text>
              </Pressable>
            </View>
            {pdfs.slice(0, 3).map((pdf) => {
              const sizeLabel =
                pdf.size && pdf.size > 0
                  ? `${(pdf.size / (1024 * 1024)).toFixed(1)} MB`
                  : 'Size —';
              const pageLabel = pdf.pages ? `${pdf.pages} pages` : 'Pages —';
              return (
                <Pressable
                  key={pdf.$id ?? pdf.storageFileId}
                  className="bg-slate-900 rounded-2xl p-4 mb-3"
                  onPress={() => navigation.navigate('PDFViewer', { pdf })}
                >
                  <Text className="text-white font-semibold">{pdf.title}</Text>
                  <Text className="text-slate-400 text-sm mt-1">
                    {sizeLabel} · {pageLabel}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </>
      )}

      <Pressable
        className="mb-12 border border-slate-700 rounded-2xl p-4"
        onPress={() => navigation.navigate('Admin')}
      >
        <Text className="text-white font-semibold">Admin Console</Text>
        <Text className="text-slate-400 text-sm mt-1">
          Upload new lectures or study PDFs (secure access required).
        </Text>
      </Pressable>
    </ScrollView>
  );
};

export default HomeScreen;

