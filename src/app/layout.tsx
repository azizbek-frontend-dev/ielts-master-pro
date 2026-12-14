import type { Metadata } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import { AuthProvider } from '@/components/auth/AuthProvider';
import '@/styles/globals.scss';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta' });

export const metadata: Metadata = {
  title: {
    default: 'IELTS Master AI — Band 7.0+ Akademik Tayyorgarlik Platformasi',
    template: '%s | IELTS Master AI',
  },
  description:
    'O‘zbek tilida AI yordamida IELTS Reading, Listening, Writing, Speaking va Grammatikani noldan Band 7.0+ darajasigacha o‘rganing.',
  keywords: [
    'IELTS tayyorgarlik',
    'IELTS Master AI',
    'ingliz tili online',
    'IELTS Band 7',
    'AI ingliz tili o‘qituvchi',
  ],
  openGraph: {
    title: 'IELTS Master AI — Shaxsiy AI O‘quv Platformasi',
    description: 'Darajalar bo‘yicha darslar, 3D Flashcards va AI baholash tizimi.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" className={`${inter.variable} ${jakarta.variable}`}>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}