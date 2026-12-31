import { desc, eq, sql } from 'drizzle-orm';

import type { Database } from './index';
import { feeds, sites } from './schema';

/** The newest articles with their site's name. Those with no publish date come last. */
export function latestArticles(db: Database) {
    return (
        db
            .select({
                id: feeds.id,
                title: feeds.title,
                url: feeds.url,
                publishedAt: feeds.publishedAt,
                siteName: sites.name,
            })
            .from(feeds)
            .innerJoin(sites, eq(feeds.siteId, sites.id))
            // PostgreSQL puts nulls first in a descending order. The id keeps ties in the same order on each visit.
            .orderBy(sql`${feeds.publishedAt} desc nulls last`, desc(feeds.id))
            .limit(50)
    );
}
