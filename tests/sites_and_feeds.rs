use app::models::{Feed, Site, User};
use app::seeders;
use laravel::db;
use laravel::model::create;
use laravel::testing::prelude::*;
use laravel::time::Timestamp;

#[laravel::test]
async fn a_site_can_be_saved_and_read_back(_app: Application) -> laravel::Result<()> {
    let site = Site::factory().create().await?;

    let saved = Site::find_or_fail(site.id).await?;

    assert_eq!(saved.name, site.name);
    assert_eq!(saved.url, site.url);
    assert_eq!(saved.rss_url, site.rss_url);
    assert_eq!(saved.created_at, site.created_at);
    assert_eq!(saved.updated_at, site.updated_at);

    Ok(())
}

#[laravel::test]
async fn a_feed_can_be_saved_and_read_back(_app: Application) -> laravel::Result<()> {
    let feed = Feed::factory().create().await?;

    let saved = Feed::find_or_fail(feed.id).await?;

    assert_eq!(saved.site_id, feed.site_id);
    assert_eq!(saved.title, feed.title);
    assert_eq!(saved.url, feed.url);
    assert_eq!(saved.published_at, feed.published_at);
    assert_eq!(saved.created_at, feed.created_at);
    assert_eq!(saved.updated_at, feed.updated_at);

    Ok(())
}

#[laravel::test]
async fn a_feed_can_be_saved_with_or_without_a_published_date(_app: Application) -> laravel::Result<()> {
    let published_at: Timestamp = "2026-12-21T17:30:16Z".parse()?;

    let published = create!(Feed::factory() {
        published_at: published_at
    })
    .await?;
    let undated = create!(Feed::factory() { published_at: None }).await?;

    let published = Feed::find_or_fail(published.id).await?;
    let undated = Feed::find_or_fail(undated.id).await?;

    assert_eq!(published.published_at, Some(published_at));
    assert_eq!(undated.published_at, None);

    Ok(())
}

#[laravel::test]
async fn a_site_has_many_feeds_and_each_feed_belongs_to_it(_app: Application) -> laravel::Result<()> {
    let site = Site::factory().create().await?;
    let feeds = Feed::factory().count(2).for_(Feed::site, &site).create().await?;
    Feed::factory().create().await?;

    let site = Site::query()
        .with(Site::feeds.query(|feeds| feeds.order_by(Feed::id)).with(Feed::site))
        .find_or_fail(site.id)
        .await?;

    let ids: Vec<_> = site.feeds.iter().map(|feed| feed.id).collect();
    assert_eq!(ids, [feeds[0].id, feeds[1].id]);
    assert!(site.feeds.iter().all(|feed| feed.site.id == site.id));

    Ok(())
}

#[laravel::test]
async fn a_feed_needs_an_existing_site(_app: Application) -> laravel::Result<()> {
    let site = Site::factory().create().await?;
    let missing_id = site.id;
    site.delete().await?;

    let error = Feed::factory()
        .state(move |feed, _| feed.site_id(missing_id))
        .create()
        .await
        .unwrap_err();

    assert!(db::is_foreign_key_violation(&error));

    Ok(())
}

#[laravel::test]
async fn two_sites_cannot_share_a_url(_app: Application) -> laravel::Result<()> {
    let site = Site::factory().create().await?;

    let error = create!(Site::factory() { url: &site.url }).await.unwrap_err();

    assert!(db::is_unique_violation(&error));

    Ok(())
}

#[laravel::test]
async fn two_sites_cannot_share_an_rss_url(_app: Application) -> laravel::Result<()> {
    let site = Site::factory().create().await?;

    let error = create!(Site::factory() {
        rss_url: &site.rss_url
    })
    .await
    .unwrap_err();

    assert!(db::is_unique_violation(&error));

    Ok(())
}

#[laravel::test]
async fn two_feeds_cannot_share_a_url(_app: Application) -> laravel::Result<()> {
    let feed = Feed::factory().create().await?;

    let error = create!(Feed::factory() { url: &feed.url }).await.unwrap_err();

    assert!(db::is_unique_violation(&error));

    Ok(())
}

#[laravel::test]
async fn a_site_with_feeds_cannot_be_deleted(app: Application) -> laravel::Result<()> {
    let site = Site::factory().create().await?;
    let feeds = Feed::factory().count(2).for_(Feed::site, &site).create().await?;

    // The savepoint keeps the test's own transaction usable after the failed delete...
    let error = db::transaction(async |_| site.clone().delete().await)
        .await
        .unwrap_err();

    assert!(db::is_foreign_key_violation(&error));
    app.assert_model_exists(&site).await;
    app.assert_model_exists(&feeds[0]).await;
    app.assert_model_exists(&feeds[1]).await;

    Ok(())
}

#[laravel::test]
async fn a_site_without_feeds_can_be_deleted(app: Application) -> laravel::Result<()> {
    let site = Site::factory().create().await?;

    site.clone().delete().await?;

    app.assert_model_missing(&site).await;

    Ok(())
}

#[laravel::test]
async fn the_default_seeder_creates_the_sample_data(app: Application) -> laravel::Result<()> {
    app.seed(seeders::database).await;

    let users = User::all().await?;
    assert_eq!(users.len(), 1);
    assert_eq!(users[0].name, "Mesh");
    assert_eq!(users[0].email, "mesh@gmail.com");
    assert!(users[0].email_verified_at.is_some());

    let sites = Site::query().order_by(Site::name).get().await?;
    let sites: Vec<_> = sites
        .iter()
        .map(|site| format!("{} | {} | {}", site.name, site.url, site.rss_url))
        .collect();
    let expected = [
        "GitHub Blog | https://blog.github.com | https://blog.github.com/feed/",
        "Laravel News | https://laravel-news.com | https://feed.laravel-news.com/",
        "Rust Blog | https://blog.rust-lang.org | https://blog.rust-lang.org/feed.xml",
    ];
    assert_eq!(sites, expected);

    let feeds = Feed::query()
        .with(Feed::site)
        .order_by(Feed::published_at.desc())
        .get()
        .await?;
    let feeds: Vec<_> = feeds
        .iter()
        .map(|feed| {
            let published_at = feed.published_at.unwrap();
            format!("{} | {} | {} | {published_at}", feed.site.name, feed.title, feed.url)
        })
        .collect();
    let expected = [
        "Laravel News | Passkeys for Laravel Go: Add Passwordless WebAuthn Login | https://laravel-news.com/laravel-go-passkeys | 2026-12-29T14:00:00Z",
        "Laravel News | Prevent Stray Sleeps in Laravel PHP Tests | https://laravel-news.com/laravel-prevent-stray-sleeping | 2026-12-25T14:00:00Z",
        "Rust Blog | Announcing Rust 1.101.0 | https://blog.rust-lang.org/2026/12/24/Rust-1.101.0/ | 2026-12-24T00:00:00Z",
        "GitHub Blog | Highlights from Git 2.98 | https://blog.github.com/open-source/git/highlights-from-git-2-98/ | 2026-12-21T17:30:16Z",
        "GitHub Blog | Adding custom CodeQL queries to Code Scanning | https://blog.github.com/security/adding-custom-codeql-queries-to-code-scanning/ | 2026-12-18T16:00:00Z",
        "Rust Blog | Announcing rustup 1.29.4 | https://blog.rust-lang.org/2026/12/17/Rustup-1.29.4/ | 2026-12-17T00:00:00Z",
    ];
    assert_eq!(feeds, expected);

    Ok(())
}
