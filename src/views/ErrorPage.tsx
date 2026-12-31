import { Layout } from './Layout';

export function ErrorPage({ status, message }: { status: number; message: string }) {
    return (
        <Layout title={message}>
            <main className="flex min-h-screen items-center justify-center gap-4 bg-white px-6 text-[#706f6c]">
                <span className="border-r border-[#1b1b18]/10 pr-4 text-lg font-medium text-[#1b1b18]">{status}</span>
                <p className="text-sm">{message}</p>
            </main>
        </Layout>
    );
}
