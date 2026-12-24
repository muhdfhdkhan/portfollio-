import type { MobileDockProps } from './MobileDock.types';

/**
 * The crystal-liquid bottom dock is a web-only navigation pattern; the native
 * app keeps its header menu, so this renders nothing outside the web build.
 */
export default function MobileDock(_props: MobileDockProps) {
  return null;
}
