export const profile = {
  name: 'Fahad Khan',
  title: 'Full Stack Developer',
  role: 'Founder & CEO',
  company: 'National Tech Forge',
  email: 'fahad.devpro@gmail.com',
  phone: '+92 319 7794764',
  phoneLink: '+923197794764',
  location: 'Faisalabad, Pakistan',
  years: '2+',
  projectsCount: '25+',
  cgpa: '3.89',
};

export const education = [
  { years: '2024-2028', title: 'BS Computer Science', place: 'GC University Faisalabad' },
  { years: '2022-2024', title: 'Intermediate', place: 'BISE Faisalabad' },
  { years: '2020-2022', title: 'Matriculation', place: 'BISE Faisalabad' },
];

export const experience = [
  { years: '2024-Present', title: 'Founder & CEO', place: 'National Tech Forge (NTF)' },
  { years: '2025-Present', title: 'Intern', place: 'NFC IEFR' },
  { years: '2023-2024', title: 'Freelance Developer', place: 'Global clients' },
];

/** Used as the source link whenever a project has no dedicated public repository. */
export const githubProfile = 'https://github.com/muhdfhdkhan';

export type Project = {
  name: string;
  description: string;
  tags: string[];
  category: string;
  year: string;
  role: string;
  source: string;
};

export const projects: Project[] = [
  {
    name: 'BankForge',
    description: 'A simulated banking system built around distributed database concepts to make banking systems better.',
    tags: ['Banking', 'Distributed DB', 'DBMS'],
    category: 'Banking system',
    year: '2026',
    role: 'Developer',
    source: 'https://github.com/muhdfhdkhan/bankforge',
  },
  {
    name: 'Factory ERP',
    description: 'Production, stock, sales and accounts for factories in one system.',
    tags: ['ERP', 'PHP', 'MySQL'],
    category: 'ERP platform',
    year: '2025',
    role: 'Full-stack developer',
    source: githubProfile,
  },
  {
    name: 'Langar App',
    description: 'Find free-food events nearby, with an AI assistant.',
    tags: ['Mobile', 'Expo', 'Supabase'],
    category: 'Mobile app',
    year: '2025',
    role: 'Mobile developer',
    source: githubProfile,
  },
  {
    name: 'DHABAOS',
    description: 'A point-of-sale and operations system for dhabas and restaurants.',
    tags: ['POS', 'Kitchen', 'Ledgers'],
    category: 'Restaurant OS',
    year: '2025',
    role: 'Full-stack developer',
    source: githubProfile,
  },
  {
    name: 'Workforge Pro',
    description: 'Attendance connected to biometric machines, with cloud and local support.',
    tags: ['Biometric', 'Cloud', 'Payroll'],
    category: 'Workforce platform',
    year: '2025',
    role: 'Founder & developer',
    source: 'https://github.com/muhdfhdkhan/workforge-pro',
  },
  {
    name: 'Static Web',
    description: 'Fast static websites for free hosting and custom domains.',
    tags: ['HTML', 'CSS', 'Netlify'],
    category: 'Static sites',
    year: '2024',
    role: 'Web developer',
    source: 'https://github.com/muhdfhdkhan/staticweb',
  },
  {
    name: 'Hospital Management System',
    description: 'Patient, doctor, billing and records management in one place.',
    tags: ['Healthcare', 'PHP', 'MySQL'],
    category: 'Healthcare',
    year: '2024',
    role: 'Full-stack developer',
    source: githubProfile,
  },
  {
    name: 'HIDO',
    description: 'An AI writing tool that helps revise generated text.',
    tags: ['AI', 'Python', 'API'],
    category: 'AI writing tool',
    year: '2025',
    role: 'Full-stack developer',
    source: githubProfile,
  },
  {
    name: 'Tailor ERP',
    description: 'Orders, measurements, staff and payments for tailor shops.',
    tags: ['ERP', 'Retail'],
    category: 'ERP platform',
    year: '2024',
    role: 'Full-stack developer',
    source: githubProfile,
  },
  {
    name: 'APEX FIT',
    description: 'Memberships, trainers, fees and attendance for gyms.',
    tags: ['Management', 'Fitness'],
    category: 'Gym management',
    year: '2024',
    role: 'Full-stack developer',
    source: githubProfile,
  },
  {
    name: 'NFC Department Coordinator',
    description: 'Department task coordination and records for NFC IEFR.',
    tags: ['Internal', 'Workflow'],
    category: 'Workflow tool',
    year: '2025',
    role: 'Developer',
    source: githubProfile,
  },
  {
    name: 'DATAforge',
    description: 'Explore CSV, Excel and Word files and turn data into insights.',
    tags: ['Data', 'Python', 'Analytics'],
    category: 'Data tools',
    year: '2025',
    role: 'Developer',
    source: 'https://github.com/muhdfhdkhan/DataForge',
  },
  {
    name: 'ResumeForge',
    description: 'A resume builder that turns a developer profile into clean, job-ready resumes.',
    tags: ['Resume Builder', 'Web App', 'PDF'],
    category: 'Career tool',
    year: '2025',
    role: 'Developer',
    source: 'https://github.com/muhdfhdkhan/ResumeForge',
  },
  {
    name: 'Kinetic RMS',
    description: 'Restaurant management for orders and stock.',
    tags: ['RMS', 'POS'],
    category: 'Restaurant POS',
    year: '2024',
    role: 'Full-stack developer',
    source: 'https://github.com/muhdfhdkhan/Kinetic-RMS',
  },
  {
    name: 'Airport & Airline Management System',
    description: 'Flights, passengers, bookings and airline records managed in one system.',
    tags: ['Aviation', 'DBMS', 'Management'],
    category: 'Management system',
    year: '2025',
    role: 'Developer',
    source: 'https://github.com/muhdfhdkhan/Airport-Airline-Management-System',
  },
  {
    name: 'University Gate Management',
    description: 'Visitor and vehicle logging for university gates.',
    tags: ['Security', 'Logs'],
    category: 'Gate security',
    year: '2024',
    role: 'Developer',
    source: githubProfile,
  },
  {
    name: 'Patches and Motifs',
    description: 'An e-commerce store for patches and motifs.',
    tags: ['E-commerce', 'Payments'],
    category: 'E-commerce',
    year: '2024',
    role: 'E-commerce developer',
    source: githubProfile,
  },
  {
    name: 'Spider Developer LMS',
    description: 'A learning platform for Python and C++ teachers and students.',
    tags: ['LMS', 'Django'],
    category: 'EdTech',
    year: '2025',
    role: 'Full-stack developer',
    source: githubProfile,
  },
  {
    name: 'Barber Shop Management',
    description: 'Appointments, services, staff and sales for barber shops.',
    tags: ['Management', 'POS'],
    category: 'Salon management',
    year: '2024',
    role: 'Full-stack developer',
    source: githubProfile,
  },
];

export const stack = [
  { name: 'Interface', color: '#e8512b', items: ['React', 'JavaScript', 'HTML/CSS', 'Tailwind CSS', 'Framer Motion', 'PHP'] },
  { name: 'API', color: '#8a5cc2', items: ['Node.js', 'FastAPI', 'REST APIs', 'PHP Auth', 'Laravel'] },
  { name: 'Logic', color: '#3a5ba0', items: ['Python', 'PHP', 'Django', 'Java', 'C++', 'Flask', 'Oracle'] },
  { name: 'Data', color: '#b28b25', items: ['MongoDB', 'MySQL', 'PostgreSQL', 'Firebase', 'NoSQL', 'Supabase'] },
  { name: 'Infra', color: '#2f6f5e', items: ['Git', 'Vercel', 'Netlify', 'AWS', 'Shared hosting'] },
];

export const certifications = [
  { issuer: 'Huawei & NAVTAC', title: 'Artificial Intelligence' },
  { issuer: 'DigiSkill', title: 'MERN Stack Developer' },
  { issuer: 'Google', title: 'AI Prompt Engineering' },
  { issuer: 'DataCamp', title: 'AI-Assisted Software Developer' },
  { issuer: 'DigiSkill', title: 'Mobile Game and App Developer' },
  { issuer: 'NITSEP', title: 'Pentest Cyber Specialist' },
];

export const socialProfiles = [
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/muhdfhdkhan/', handle: '/in/muhdfhdkhan' },
  { label: 'GitHub', url: 'https://github.com/muhdfhdkhan', handle: '@muhdfhdkhan' },
  { label: 'WhatsApp', url: 'https://wa.me/923197794764', handle: '+92 319 7794764' },
  { label: 'Instagram', url: '', handle: '' },
];
