import Script from 'next/script';
import './globals.css';
import { Providers } from './providers';
import ClientLayout from '../components/layout/ClientLayout';
import PixelCurtain from '../components/ui/pixel-curtain/PixelCurtain';
import { CurtainReady } from '../components/layout/CurtainReady';
import { inter, instrumentSerif } from './fonts';
import { homepageTitle, siteName, siteOrigin } from '../lib/site-metadata';

export const metadata = {
    metadataBase: new URL(siteOrigin),
    title: {
        default: homepageTitle,
        template: `%s | ${siteName}`,
    },
    authors: [{ name: siteName, url: siteOrigin }],
    creator: siteName,
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
        },
    },
    verification: {
        google: 'google04e24580823c8b31',
    },
};

export default function RootLayout({ children }) {
    return (
        <html
            lang="en"
            suppressHydrationWarning
            className={`${inter.variable} ${instrumentSerif.variable}`}
        >
            <head>
                {/* DNS Prefetch for external resources */}
                <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
                <link rel="dns-prefetch" href="https://i.pinimg.com" />

                <script
                    dangerouslySetInnerHTML={{
                        __html: `
                            (function() {
                                try {
                                    const entryKey = 'portfolio-entry-played';
                                    const hasEntered = sessionStorage.getItem(entryKey) === 'true';
                                    document.documentElement.dataset.siteEntry = hasEntered ? 'skip' : 'play';
                                    if (!hasEntered) sessionStorage.setItem(entryKey, 'true');
                                } catch (e) {
                                    document.documentElement.dataset.siteEntry = 'play';
                                }
                                try {
                                    const savedTheme = localStorage.getItem('theme');
                                    if (savedTheme === 'dark' || (!savedTheme)) {
                                        document.documentElement.classList.add('dark');
                                    } else {
                                        document.documentElement.classList.remove('dark');
                                    }
                                } catch (e) {}
                            })();
                        `,
                    }}
                />
                <Script
                    async
                    src="https://www.googletagmanager.com/gtag/js?id=G-92FT4Y8L8T"
                    strategy="lazyOnload"
                />
                <Script id="google-analytics" strategy="lazyOnload">
                    {`
                        window.dataLayer = window.dataLayer || [];
                        function gtag(){dataLayer.push(arguments);}
                        gtag('js', new Date());

                        gtag('config', 'G-92FT4Y8L8T');
                    `}
                </Script>
            </head>
            <body className="antialiased">
                <PixelCurtain />
                <Providers>
                    <CurtainReady>
                        <ClientLayout>
                            {children}
                        </ClientLayout>
                    </CurtainReady>
                </Providers>
            </body>
        </html>
    );
}
