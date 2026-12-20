export type TimelineRow = { years: string; title: string; place: string };

export type TimelineProps = {
  title: string;
  rows: TimelineRow[];
  theme: 'light' | 'dark';
  reduceMotion: boolean;
};
