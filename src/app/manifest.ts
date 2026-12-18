import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'LearnGap-AI — Global Adaptive Learning & Misconception Engine',
    short_name: 'LearnGap-AI',
    description:
      'Adaptive diagnostic quizzes, misconception mapping, study plans, and AI tutoring for students across global curricula.',
    start_url: '/dashboard',
    display: 'standalone',
    background_color: '#09090b',
    theme_color: '#2563eb',
    orientation: 'portrait-primary',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
