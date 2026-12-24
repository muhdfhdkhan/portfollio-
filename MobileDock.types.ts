export type MobileDockItem = {
  id: string;
  label: string;
  /** FontAwesome 5 solid icon name. */
  icon: string;
};

export type MobileDockProps = {
  items: MobileDockItem[];
  /** Currently visible section id, or null while the hero is on screen. */
  active: string | null;
  theme: 'light' | 'dark';
  onSelect: (id: string) => void;
};
