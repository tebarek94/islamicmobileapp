import { Audio, AVPlaybackStatusSuccess } from 'expo-av';
import { create } from 'zustand';
import { TrackDocument } from '../types/content';

interface PlayerState {
  currentTrack?: TrackDocument;
  isPlaying: boolean;
  isBuffering: boolean;
  progress: number;
  duration: number;
  loadTrack: (track: TrackDocument) => Promise<void>;
  togglePlay: () => Promise<void>;
  seekTo: (positionMillis: number) => Promise<void>;
  unload: () => Promise<void>;
}

let soundRef: Audio.Sound | undefined;

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentTrack: undefined,
  isPlaying: false,
  isBuffering: false,
  progress: 0,
  duration: 0,
  loadTrack: async (track) => {
    if (soundRef) {
      await soundRef.unloadAsync();
      soundRef = undefined;
    }

    const { sound } = await Audio.Sound.createAsync(
      { uri: track.streamUrl ?? track.downloadUrl ?? '' },
      { shouldPlay: true },
      (status) => {
        if (!status.isLoaded) return;
        const success = status as AVPlaybackStatusSuccess;
        set({
          progress: success.positionMillis,
          duration:
            success.durationMillis ??
            (track.duration ? track.duration * 1000 : 0),
          isBuffering: success.isBuffering,
          isPlaying: success.isPlaying,
        });
      },
    );

    soundRef = sound;
    set({
      currentTrack: track,
      isPlaying: true,
      isBuffering: false,
      progress: 0,
      duration: track.duration ? track.duration * 1000 : 0,
    });
  },
  togglePlay: async () => {
    if (!soundRef) return;
    const state = get();
    if (state.isPlaying) {
      await soundRef.pauseAsync();
    } else {
      await soundRef.playAsync();
    }
  },
  seekTo: async (positionMillis) => {
    if (!soundRef) return;
    await soundRef.setPositionAsync(positionMillis);
  },
  unload: async () => {
    if (!soundRef) return;
    await soundRef.unloadAsync();
    soundRef = undefined;
    set({
      currentTrack: undefined,
      progress: 0,
      duration: 0,
      isPlaying: false,
    });
  },
}));

