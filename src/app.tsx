import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { ErrorPage } from './views/ErrorPage';
import { Welcome } from './views/Welcome';

const page = (element: ReactElement) => `<!DOCTYPE html>${renderToStaticMarkup(element)}`;

export function createApp() {
    const app = new Hono();

    app.get('/', (c) => c.html(page(<Welcome />)));

    app.use('*', serveStatic({ root: './dist/public' }));

    app.notFound((c) => c.html(page(<ErrorPage status={404} message="Not Found" />), 404));

    app.onError((error, c) => {
        if (error instanceof HTTPException) return error.getResponse();

        console.error(error);
        return c.html(page(<ErrorPage status={500} message="Server Error" />), 500);
    });

    return app;
}
