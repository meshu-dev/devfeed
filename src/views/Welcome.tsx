import { Layout } from './Layout';

export function Welcome() {
    return (
        <Layout title="Welcome">
            <main className="flex min-h-screen flex-col items-center justify-center gap-2 bg-[#FDFDFC] p-6 text-center text-[#1b1b18] dark:bg-[#0a0a0a] dark:text-[#EDEDEC]">
                <h1 className="text-4xl font-semibold tracking-tight">DevFeed</h1>
                <p className="text-[#706f6c] dark:text-[#A1A09A]">News from the developer sites you follow.</p>
            </main>
        </Layout>
    );
}
