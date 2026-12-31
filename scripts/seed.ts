import { connect } from '../src/db/index';
import { seed } from '../src/db/seed';

if (process.env.NODE_ENV === 'production') throw new Error('The sample data is for development only');

const { db, close } = connect();

try {
    await seed(db);
} finally {
    await close();
}
