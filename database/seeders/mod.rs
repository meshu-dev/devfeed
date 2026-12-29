use laravel::db::seeder;
use laravel::model::create;
use laravel::time::Timestamp;

use crate::models::{Feed, Site, User};

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    // User::factory().count(10).create().await?;

    create!(User::factory() {
        name: "Mesh",
        email: "mesh@gmail.com",
    })
    .await?;

    create!([
        Site {
            name: "GitHub Blog",
            url: "https://blog.github.com",
            rss_url: "https://blog.github.com/feed/",
            feeds: [
                Feed {
                    title: "Highlights from Git 2.98",
                    url: "https://blog.github.com/open-source/git/highlights-from-git-2-98/",
                    published_at: "2026-12-21T17:30:16Z".parse::<Timestamp>()?,
                },
                Feed {
                    title: "Adding custom CodeQL queries to Code Scanning",
                    url: "https://blog.github.com/security/adding-custom-codeql-queries-to-code-scanning/",
                    published_at: "2026-12-18T16:00:00Z".parse::<Timestamp>()?,
                },
            ],
        },
        Site {
            name: "Laravel News",
            url: "https://laravel-news.com",
            rss_url: "https://feed.laravel-news.com/",
            feeds: [
                Feed {
                    title: "Passkeys for Laravel Go: Add Passwordless WebAuthn Login",
                    url: "https://laravel-news.com/laravel-go-passkeys",
                    published_at: "2026-12-29T14:00:00Z".parse::<Timestamp>()?,
                },
                Feed {
                    title: "Prevent Stray Sleeps in Laravel PHP Tests",
                    url: "https://laravel-news.com/laravel-prevent-stray-sleeping",
                    published_at: "2026-12-25T14:00:00Z".parse::<Timestamp>()?,
                },
            ],
        },
        Site {
            name: "Rust Blog",
            url: "https://blog.rust-lang.org",
            rss_url: "https://blog.rust-lang.org/feed.xml",
            feeds: [
                Feed {
                    title: "Announcing Rust 1.101.0",
                    url: "https://blog.rust-lang.org/2026/12/24/Rust-1.101.0/",
                    published_at: "2026-12-24T00:00:00Z".parse::<Timestamp>()?,
                },
                Feed {
                    title: "Announcing rustup 1.29.4",
                    url: "https://blog.rust-lang.org/2026/12/17/Rustup-1.29.4/",
                    published_at: "2026-12-17T00:00:00Z".parse::<Timestamp>()?,
                },
            ],
        },
    ])
    .await?;

    Ok(())
}
