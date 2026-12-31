import type { ReactNode } from 'react';

export function Layout({ title, children }: { title: string; children: ReactNode }) {
    return (
        <html lang="en">
            <head>
                <meta charSet="utf-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <title>{`${title} - DevFeed`}</title>
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    rel="stylesheet"
                    href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600|barlow-condensed:500,600,700"
                />
                <link rel="stylesheet" href="/app.css" />
            </head>
            <body className="antialiased">{children}</body>
        </html>
    );
}
