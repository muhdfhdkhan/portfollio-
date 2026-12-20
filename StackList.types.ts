export type StackGroup = { name: string; color: string; items: string[] };

export type StackListProps = {
  groups: StackGroup[];
  theme: 'light' | 'dark';
  reduceMotion: boolean;
};
