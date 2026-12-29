use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("sites", |table| {
            table.id();
            table.string("name");
            table.text("url").unique();
            table.text("rss_url").unique();
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("feeds", |table| {
            table.id();
            // `db::is_foreign_key_violation` misses PostgreSQL 18's error for `restrict_on_delete`...
            table
                .foreign_id("site_id")
                .index()
                .constrained()
                .no_action_on_delete();
            table.string("title");
            table.text("url").unique();
            table.timestamp("published_at").nullable();
            table.timestamps();
        })
        .await
}
