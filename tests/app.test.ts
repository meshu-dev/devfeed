import { expect, test } from 'vite-plus/test';

import { createApp } from '../src/app';

test('the welcome page renders', async () => {
    // Arrange
    const app = createApp();

    // Act
    const response = await app.request('/');

    // Assert
    expect(response.status).toBe(200);
    const html = await response.text();
    expect(html).toContain('DevFeed');
    expect(html).not.toContain('Laravel');
});

test('an unknown path shows the error page', async () => {
    // Arrange
    const app = createApp();

    // Act
    const response = await app.request('/missing');

    // Assert
    expect(response.status).toBe(404);
    expect(await response.text()).toContain('Not Found');
});

test('a failure shows the error page', async () => {
    // Arrange
    const app = createApp();
    app.get('/broken', () => {
        throw new Error('boom');
    });

    // Act
    const response = await app.request('/broken');

    // Assert
    expect(response.status).toBe(500);
    expect(await response.text()).toContain('Server Error');
});
