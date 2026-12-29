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
        .await
}
