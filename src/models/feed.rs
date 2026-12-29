use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::{Timestamp, ToSpan};

use crate::models::Site;

/// One news article from a site, not the site's whole RSS or Atom feed.
#[model]
pub struct Feed {
    pub id: u64,
    pub site_id: u64,
    pub title: String,
    pub url: String,
    pub published_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub site: BelongsTo<Site>,
}

#[factory(Feed)]
pub struct FeedFactory;

impl FeedFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Feed> {
        create!(Feed {
            site: Site::factory(),
            title: fake.sentence(),
            url: fake.unique().url(),
            published_at: fake.past(30.days()),
        })
    }
}
