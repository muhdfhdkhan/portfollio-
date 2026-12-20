import type { projects } from './content';

export type ProjectItem = (typeof projects)[number];

export type ProjectGalleryProps = {
  projects: ProjectItem[];
  theme: 'light' | 'dark';
  viewportHeight: number;
  scrollElement: HTMLElement | null;
  onActiveProject?: (index: number) => void;
};
