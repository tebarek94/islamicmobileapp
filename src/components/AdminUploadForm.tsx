import { useState } from 'react';
import {
  Alert,
  Pressable,
  Text,
  TextInput,
  View,
  ActivityIndicator,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';

import {
  compressAudioPlaceholder,
  compressPdfPlaceholder,
} from '../utils/fileHelpers';
import { uploadPdf, uploadTrack } from '../api/contentService';
import { TrackTag } from '../types/content';

type Mode = 'audio' | 'pdf';

const AdminUploadForm = () => {
  const [mode, setMode] = useState<Mode>('audio');
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [tags, setTags] = useState('');
  const [selectedFile, setSelectedFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const pickFile = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: mode === 'audio' ? 'audio/*' : 'application/pdf',
      multiple: false,
      copyToCacheDirectory: true,
    });

    if (result.canceled || !result.assets?.length) {
      return;
    }

    const asset = result.assets[0];
    setSelectedFile(asset);
    if (!title) {
      setTitle(asset.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      Alert.alert('Select a file before uploading.');
      return;
    }
    if (!title.trim()) {
      Alert.alert('Title is required.');
      return;
    }

    setIsUploading(true);
    try {
      if (mode === 'audio') {
        const compressedUri = await compressAudioPlaceholder(selectedFile.uri);
        const parsedTags = tags
          ? (tags
              .split(',')
              .map((tag) => tag.trim())
              .filter(Boolean) as TrackTag[])
          : undefined;

        await uploadTrack(
          {
            uri: compressedUri,
            name: selectedFile.name,
            type: selectedFile.mimeType ?? 'audio/mpeg',
          },
          {
            title: title.trim(),
            artist: artist.trim() || undefined,
            tags: parsedTags,
            size: selectedFile.size,
          },
        );
      } else {
        const compressedUri = await compressPdfPlaceholder(selectedFile.uri);
        await uploadPdf(
          {
            uri: compressedUri,
            name: selectedFile.name,
            type: selectedFile.mimeType ?? 'application/pdf',
          },
          {
            title: title.trim(),
            size: selectedFile.size,
            pages: undefined,
          },
        );
      }

      Alert.alert('Upload complete!', 'Your file will appear after processing.');
      setSelectedFile(null);
      setTitle('');
      setArtist('');
      setTags('');
    } catch (error: any) {
      Alert.alert('Upload failed', error?.message ?? 'Unknown error');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <View className="bg-slate-900 rounded-2xl p-5">
      <View className="flex-row bg-slate-800 rounded-full p-1 mb-5">
        {(['audio', 'pdf'] as Mode[]).map((option) => (
          <Pressable
            key={option}
            className={`flex-1 py-2 rounded-full ${
              mode === option ? 'bg-brand-secondary' : ''
            }`}
            onPress={() => setMode(option)}
          >
            <Text
              className={`text-center font-semibold ${
                mode === option ? 'text-white' : 'text-slate-300'
              }`}
            >
              {option.toUpperCase()}
            </Text>
          </Pressable>
        ))}
      </View>

      <View className="gap-4">
        <TextInput
          className="bg-slate-800 text-white px-4 py-3 rounded-xl"
          placeholder="Title"
          placeholderTextColor="#94a3b8"
          value={title}
          onChangeText={setTitle}
        />
        {mode === 'audio' ? (
          <>
            <TextInput
              className="bg-slate-800 text-white px-4 py-3 rounded-xl"
              placeholder="Artist / Imam"
              placeholderTextColor="#94a3b8"
              value={artist}
              onChangeText={setArtist}
            />
            <TextInput
              className="bg-slate-800 text-white px-4 py-3 rounded-xl"
              placeholder="Tags (comma separated)"
              placeholderTextColor="#94a3b8"
              value={tags}
              onChangeText={setTags}
            />
          </>
        ) : null}
        <Pressable
          className="border border-dashed border-slate-600 rounded-2xl py-6 items-center"
          onPress={pickFile}
        >
          <Text className="text-white font-semibold">
            {selectedFile ? selectedFile.name : 'Select a file'}
          </Text>
          <Text className="text-slate-400 text-xs mt-1">
            {mode === 'audio'
              ? 'MP3 / AAC up to 25 MB'
              : 'PDF up to 15 MB'}
          </Text>
        </Pressable>
        <Pressable
          disabled={isUploading}
          className={`rounded-full py-4 ${
            isUploading ? 'bg-slate-700' : 'bg-brand-accent'
          }`}
          onPress={handleUpload}
        >
          {isUploading ? (
            <ActivityIndicator color="#0f172a" />
          ) : (
            <Text className="text-center font-semibold text-slate-900">
              Upload {mode === 'audio' ? 'Audio' : 'PDF'}
            </Text>
          )}
        </Pressable>
      </View>
    </View>
  );
};

export default AdminUploadForm;

