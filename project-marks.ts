import type { ProjectItem } from './ProjectGallery.types';

export type ProjectMark = { icon: string; brand: boolean; label: string; color: string };

export function projectMark(project: ProjectItem): ProjectMark {
  const tags = project.tags.map((tag) => tag.toLowerCase());
  const name = project.name.toLowerCase();
  const has = (tag: string) => tags.includes(tag);

  // Named projects get a distinctive icon and colour of their own.
  if (name.includes('bankforge')) return { icon: 'university', brand: false, label: 'Banking system', color: '#b8862b' };
  if (name.includes('resumeforge')) return { icon: 'id-card', brand: false, label: 'Resume builder', color: '#2f7a68' };
  if (name.includes('dataforge')) return { icon: 'database', brand: false, label: 'Data tools', color: '#b28b25' };
  if (name.includes('airport') || name.includes('airline')) return { icon: 'plane', brand: false, label: 'Airline management', color: '#3a6ea5' };
  if (name.includes('factory')) return { icon: 'industry', brand: false, label: 'Factory ERP', color: '#d94722' };
  if (name.includes('langar')) return { icon: 'utensils', brand: false, label: 'Food discovery', color: '#c2412d' };
  if (name.includes('dhabaos')) return { icon: 'store', brand: false, label: 'Restaurant OS', color: '#b45309' };
  if (name.includes('workforge')) return { icon: 'fingerprint', brand: false, label: 'Biometric attendance', color: '#d94722' };
  if (name.includes('static web')) return { icon: 'globe', brand: false, label: 'Static websites', color: '#2f6f5e' };
  if (name.includes('hospital')) return { icon: 'hospital', brand: false, label: 'Hospital management', color: '#c0392b' };
  if (name.includes('hido')) return { icon: 'pen-nib', brand: false, label: 'AI writing tool', color: '#6d5bd0' };
  if (name.includes('tailor') || name.includes('barber')) return { icon: 'cut', brand: false, label: 'Appointments and orders', color: '#d94722' };
  if (name.includes('apex fit')) return { icon: 'dumbbell', brand: false, label: 'Fitness management', color: '#2f7a68' };
  if (name.includes('nfc department')) return { icon: 'project-diagram', brand: false, label: 'Workflow software', color: '#3a5ba0' };
  if (name.includes('kinetic')) return { icon: 'cash-register', brand: false, label: 'Restaurant POS', color: '#d94722' };
  if (name.includes('university gate')) return { icon: 'shield-alt', brand: false, label: 'Gate security', color: '#3a5ba0' };
  if (name.includes('patches')) return { icon: 'shopping-cart', brand: false, label: 'E-commerce', color: '#c2412d' };
  if (name.includes('spider')) return { icon: 'graduation-cap', brand: false, label: 'Learning platform', color: '#6d5bd0' };

  // Generic fallbacks for any project added later.
  if (has('php')) return { icon: 'php', brand: true, label: 'PHP', color: '#777bb4' };
  if (has('python')) return { icon: 'python', brand: true, label: 'Python', color: '#3776ab' };
  if (has('html')) return { icon: 'html5', brand: true, label: 'HTML5', color: '#e34f26' };
  if (has('react')) return { icon: 'react', brand: true, label: 'React', color: '#61dafb' };
  if (has('mobile') || has('expo')) return { icon: 'mobile-alt', brand: false, label: 'Mobile app', color: '#d94722' };
  if (has('biometric')) return { icon: 'fingerprint', brand: false, label: 'Biometric attendance', color: '#d94722' };
  if (has('fitness')) return { icon: 'dumbbell', brand: false, label: 'Fitness management', color: '#d94722' };
  if (has('security')) return { icon: 'shield-alt', brand: false, label: 'Gate security', color: '#d94722' };
  if (has('healthcare')) return { icon: 'hospital', brand: false, label: 'Hospital management', color: '#d94722' };
  if (has('e-commerce')) return { icon: 'shopping-cart', brand: false, label: 'E-commerce', color: '#d94722' };
  if (has('lms')) return { icon: 'graduation-cap', brand: false, label: 'Learning platform', color: '#d94722' };
  if (has('pos') || has('rms') || has('kitchen')) return { icon: 'cash-register', brand: false, label: 'Point of sale', color: '#d94722' };
  if (has('workflow') || has('internal')) return { icon: 'project-diagram', brand: false, label: 'Workflow software', color: '#d94722' };
  if (has('data') || has('analytics')) return { icon: 'database', brand: false, label: 'Data tools', color: '#d94722' };
  if (has('banking')) return { icon: 'university', brand: false, label: 'Banking system', color: '#b8862b' };
  return { icon: 'microchip', brand: false, label: 'Software system', color: '#d94722' };
}
