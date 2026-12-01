import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';

test('App API Suite', async (t) => {
  let server;
  let baseUrl;

  // Spin up test server on an ephemeral port
  await t.test('Setup Server', async () => {
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const address = server.address();
        baseUrl = `http://127.0.0.1:${address.port}`;
        resolve();
      });
    });
  });

  await t.test('GET / returns API welcome information', async () => {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'online');
    assert.ok(body.endpoints);
  });

  await t.test('GET /api/v1/health returns healthy status', async () => {
    const res = await fetch(`${baseUrl}/api/v1/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.data.status, 'UP');
    assert.ok(body.data.uptime !== undefined);
  });

  await t.test('GET /api/v1/emojis returns emoji list', async () => {
    const res = await fetch(`${baseUrl}/api/v1/emojis`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.ok(Array.isArray(body.data));
    assert.ok(body.data.length > 0);
  });

  await t.test('GET /api/v1/emojis?q=launch filters by keyword', async () => {
    const res = await fetch(`${baseUrl}/api/v1/emojis?q=launch`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.data[0].emoji, '🚀');
  });

  await t.test('POST /api/v1/emojis creates new emoji', async () => {
    const res = await fetch(`${baseUrl}/api/v1/emojis`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        emoji: '🎯',
        name: 'Direct Hit',
        keywords: ['target', 'goal', 'bullseye', 'focus'],
      }),
    });
    assert.equal(res.status, 201);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.data.emoji, '🎯');
  });

  await t.test('GET /unknown-route returns 404 standardized error', async () => {
    const res = await fetch(`${baseUrl}/unknown-route`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(body.statusCode, 404);
  });

  // Teardown test server
  await t.test('Teardown Server', async () => {
    await new Promise((resolve) => server.close(resolve));
  });
});
