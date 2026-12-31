import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { latestArticles } from './db/articles';
import { connect, type Database } from './db/index';
import { ErrorPage } from './views/ErrorPage';
import { FeedList } from './views/FeedList';

const page = (element: ReactElement) => `<!DOCTYPE html>${renderToStaticMarkup(element)}`;

export function createApp(db?: Database) {
    const app = new Hono();

    app.get('/', async (context) => {
        // Connects on the first visit, so the other pages work without a database
        db ??= connect().db;
        return context.html(page(<FeedList articles={await latestArticles(db)} />));
    });

    app.use('*', serveStatic({ root: './dist/public' }));

    app.notFound((context) => context.html(page(<ErrorPage status={404} message="Not Found" />), 404));

    app.onError((error, context) => {
        if (error instanceof HTTPException) return error.getResponse();

        console.error(error);
        return context.html(page(<ErrorPage status={500} message="Server Error" />), 500);
    });

    return app;
}
