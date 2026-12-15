import type { Metadata } from 'next';
import LandingPage from './LandingPageClient';

const url = 'https://www.ielts-pro-ai.uz/';
const name = 'IELTS Pro AI';
const title = 'IELTS Pro AI — IELTS imtihoniga onlayn tayyorlaning';
const description = 'Reading, Listening, Writing va Speaking bo‘yicha mashq qiling. O‘zbek tilidagi darslar, interaktiv kartochkalar va AI baholashi bilan IELTS imtihoniga tayyorlaning.';
const image = new URL('/og-image.png', url).href;

export const metadata: Metadata = {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
        type: 'website',
        url,
        title,
        description,
        siteName: name,
        locale: 'uz_UZ',
        images: [{ url: image, width: 1200, height: 630, alt: name }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
};

const website = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name,
    url,
    description,
    inLanguage: 'uz',
};

export default function HomePage() {
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(website).replace(/</g, '\\u003c'),
                }}
            />
            <LandingPage />
        </>
    );
}
