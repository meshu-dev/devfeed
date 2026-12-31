import { Layout } from './Layout';

export type Article = { id: number; title: string; url: string; publishedAt: Date | null; siteName: string };

const date = (value: Date) => value.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

/** A compact board, one line for each article, newest first */
export function FeedList({ articles }: { articles: Article[] }) {
    return (
        <Layout title="Latest articles">
            <div className="min-h-screen bg-[#ffd400] px-4 pb-10 text-black sm:px-10 font-display dark:bg-[#333333] dark:text-[#ffd400]">
                <h1 className="border-b-8 border-current py-6 text-6xl font-bold">DevFeed</h1>
                <main>
                    {articles.length === 0 && (
                        <div className="py-16">
                            <p className="text-5xl font-semibold">No articles yet</p>
                            <p className="mt-2 text-2xl font-medium">
                                Articles from the sites you follow will be listed here.
                            </p>
                        </div>
                    )}
                    <ul>
                        {articles.map((a) => (
                            <li key={a.id} className="border-b-2 border-current">
                                <a
                                    href={a.url}
                                    className="grid grid-cols-[1fr_auto] gap-x-6 py-3 hover:bg-black hover:text-[#ffd400] focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-current dark:hover:bg-[#ffd400] dark:hover:text-[#333333] md:grid-cols-[6rem_1fr_11rem] md:items-baseline md:px-2"
                                >
                                    <span className="order-3 text-xl font-semibold md:order-1">
                                        {a.publishedAt && date(a.publishedAt)}
                                    </span>
                                    <span className="order-1 col-span-2 text-3xl leading-none font-semibold md:order-2 md:col-span-1">
                                        {a.title}
                                    </span>
                                    <span className="order-2 text-xl font-medium md:order-3 md:text-right">
                                        {a.siteName}
                                    </span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </main>
            </div>
        </Layout>
    );
}
