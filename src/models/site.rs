use laravel::model::{Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::Feed;

/// A website that DevFeed follows.
#[model]
pub struct Site {
    pub id: u64,
    pub name: String,
    pub url: String,
    pub rss_url: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_many]
    pub feeds: HasMany<Feed>,
}

#[factory(Site)]
pub struct SiteFactory;

impl SiteFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Site> {
        create!(Site {
            name: fake.company(),
            url: fake.unique().url(),
            rss_url: fake.unique().url(),
        })
    }
}
