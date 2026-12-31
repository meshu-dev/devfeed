import { serve } from '@hono/node-server';

import { createApp } from './app';

const port = Number(process.env.PORT ?? 8000);

serve({ fetch: createApp().fetch, port }, () => console.log(`DevFeed is running on http://localhost:${port}`));
