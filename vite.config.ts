import tailwindcss from '@tailwindcss/vite';
import { defineConfig, lazyPlugins } from 'vite-plus';

export default defineConfig(({ isSsrBuild }) => ({
    lint: {
        ignorePatterns: ['public/**', 'dist/**', 'drizzle/**'],
        options: { denyWarnings: true, typeAware: true, typeCheck: true },
    },
    fmt: {
        printWidth: 120,
        tabWidth: 4,
        singleQuote: true,
        ignorePatterns: ['**/*.md', 'drizzle/**'],
    },
    plugins: lazyPlugins(() => [tailwindcss()]),
    // The pages are rendered on the server, so the browser only gets the stylesheet and the files in public/
    publicDir: isSsrBuild ? false : 'public',
    build: isSsrBuild
        ? undefined
        : {
              outDir: 'dist/public',
              rollupOptions: { input: 'src/styles/app.css', output: { assetFileNames: 'app[extname]' } },
          },
    test: {
        include: ['tests/**/*.test.{ts,tsx}'],
        // The database tests share one database
        fileParallelism: false,
    },
}));
