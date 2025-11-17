import { PdfDocument, TrackDocument } from '../types/content';

export type RootStackParamList = {
  Home: undefined;
  MusicList: undefined;
  Player: { track?: TrackDocument } | undefined;
  PDFViewer: { pdf: PdfDocument };
  Downloads: undefined;
  Admin: undefined;
};

