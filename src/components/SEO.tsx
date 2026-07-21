import { Helmet } from 'react-helmet-async';

interface SEOProps {
    title: string;
    description: string;
    keywords?: string;
    ogImage?: string;
    canonical?: string;
}

export default function SEO({ title, description, keywords, ogImage, canonical }: SEOProps) {
    const fullTitle = `${title} | Wizang - Real-Time Knowledge API for AI`;
    const defaultOgImage = ogImage || 'https://wizang.ai/og-image.png';
    const defaultCanonical = canonical || 'https://wizang.ai';

    return (
        <Helmet>
            {/* Primary Meta Tags */}
            <title>{fullTitle}</title>
            <meta name="title" content={fullTitle} />
            <meta name="description" content={description} />
            {keywords && <meta name="keywords" content={keywords} />}

            {/* Open Graph / Facebook */}
            <meta property="og:type" content="website" />
            <meta property="og:url" content={defaultCanonical} />
            <meta property="og:title" content={fullTitle} />
            <meta property="og:description" content={description} />
            <meta property="og:image" content={defaultOgImage} />

            {/* Twitter */}
            <meta property="twitter:card" content="summary_large_image" />
            <meta property="twitter:url" content={defaultCanonical} />
            <meta property="twitter:title" content={fullTitle} />
            <meta property="twitter:description" content={description} />
            <meta property="twitter:image" content={defaultOgImage} />

            {/* Canonical */}
            <link rel="canonical" href={defaultCanonical} />
        </Helmet>
    );
}
