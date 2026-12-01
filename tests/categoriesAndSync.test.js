import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { config } from '../src/config/env.js';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { Category, KeyboardTheme } from '../src/models/index.js';

const ADMIN_HEADERS = {
  'Content-Type': 'application/json',
  'x-admin-api-key': config.ADMIN_API_KEY,
};

test('Categories, Keyboard Themes & Delta Sync API Suite', async (t) => {
  let server;
  let baseUrl;
  let createdCategoryId;
  let createdThemeId;
  const createdCategoryIds = [];

  await t.test('Setup DB and Server', async () => {
    await connectDatabase();
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const address = server.address();
        baseUrl = `http://127.0.0.1:${address.port}/api/v1`;
        resolve();
      });
    });
  });

  await t.test('Admin auth rejects missing (401) and invalid (403) API keys', async () => {
    const noKeyRes = await fetch(`${baseUrl}/admin/categories`);
    assert.equal(noKeyRes.status, 401);

    const badKeyRes = await fetch(`${baseUrl}/admin/categories`, {
      headers: { 'x-admin-api-key': 'wrong-key' },
    });
    assert.equal(badKeyRes.status, 403);
  });

  await t.test('Validation rejects missing body, malformed IDs, and invalid since', async () => {
    const missingBodyRes = await fetch(`${baseUrl}/admin/categories`, {
      method: 'POST',
      headers: ADMIN_HEADERS,
    });
    assert.equal(missingBodyRes.status, 400);

    const partialIdRes = await fetch(`${baseUrl}/admin/categories/12abc`, {
      headers: ADMIN_HEADERS,
    });
    assert.equal(partialIdRes.status, 400);

    const badSinceRes = await fetch(`${baseUrl}/public/sync?timestamp=not-a-timestamp`);
    assert.equal(badSinceRes.status, 400);

    const badCatQueryRes = await fetch(`${baseUrl}/admin/keyboard-themes?categoryId=12abc`, {
      headers: ADMIN_HEADERS,
    });
    assert.equal(badCatQueryRes.status, 400);

    const emptyBulkRes = await fetch(`${baseUrl}/admin/keyboard-themes/bulk`, {
      method: 'POST',
      headers: ADMIN_HEADERS,
    });
    assert.equal(emptyBulkRes.status, 400);
  });

  await t.test('Admin Category CRUD and duplicate conflict handling', async () => {
    const uniqueName = `Neon Test ${Date.now()}`;
    const createRes = await fetch(`${baseUrl}/admin/categories`, {
      method: 'POST',
      headers: ADMIN_HEADERS,
      body: JSON.stringify({
        name: uniqueName,
        description: 'Neon keyboard themes',
        icon: 'https://cdn.example.com/neon.png',
        order: 99,
      }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.equal(created.data.name, uniqueName);
    createdCategoryId = created.data.id;
    createdCategoryIds.push(createdCategoryId);

    // Duplicate name returns 409 Conflict
    const dupRes = await fetch(`${baseUrl}/admin/categories`, {
      method: 'POST',
      headers: ADMIN_HEADERS,
      body: JSON.stringify({ name: uniqueName }),
    });
    assert.equal(dupRes.status, 409);

    // Update category
    const updateRes = await fetch(`${baseUrl}/admin/categories/${createdCategoryId}`, {
      method: 'PUT',
      headers: ADMIN_HEADERS,
      body: JSON.stringify({ description: 'Updated neon themes' }),
    });
    assert.equal(updateRes.status, 200);
    const updated = await updateRes.json();
    assert.equal(updated.data.description, 'Updated neon themes');

    // List categories returns integer themeCount
    const listRes = await fetch(`${baseUrl}/admin/categories?search=${encodeURIComponent(uniqueName)}`, {
      headers: ADMIN_HEADERS,
    });
    assert.equal(listRes.status, 200);
    const listBody = await listRes.json();
    assert.equal(typeof listBody.data.categories[0].themeCount, 'number');
  });

  await t.test('Admin Keyboard Theme CRUD, Bulk Create & Public Endpoints', async () => {
    const createRes = await fetch(`${baseUrl}/admin/keyboard-themes`, {
      method: 'POST',
      headers: ADMIN_HEADERS,
      body: JSON.stringify({
        name: '  Cyberpunk Neon  ',
        thumbnailUrl: 'https://cdn.example.com/cyber-thumb.png',
        backgroundUrl: 'https://cdn.example.com/cyber-bg.png',
        config: {
          keyColor: '#1A1A2E',
          keyTextColor: '#00F5D4',
          keyRadius: 8,
        },
        categoryId: createdCategoryId,
        order: 1,
      }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    createdThemeId = created.data.id;
    assert.equal(created.data.name, 'Cyberpunk Neon');
    assert.equal(created.data.category.id, createdCategoryId);
    assert.equal(created.data.config.keyColor, '#1A1A2E');

    // Bulk create validation
    const badBulkRes = await fetch(`${baseUrl}/admin/keyboard-themes/bulk`, {
      method: 'POST',
      headers: ADMIN_HEADERS,
      body: JSON.stringify({ themes: [{ thumbnailUrl: 'https://cdn.example.com/a.png' }] }),
    });
    assert.equal(badBulkRes.status, 400);

    // Bulk create success
    const bulkRes = await fetch(`${baseUrl}/admin/keyboard-themes/bulk`, {
      method: 'POST',
      headers: ADMIN_HEADERS,
      body: JSON.stringify({
        themes: [
          {
            name: 'Electric Blue',
            thumbnailUrl: 'https://cdn.example.com/blue-thumb.png',
            backgroundUrl: 'https://cdn.example.com/blue-bg.png',
            config: { keyColor: '#0F172A', keyTextColor: '#38BDF8' },
            categoryId: createdCategoryId,
            order: 2,
          },
        ],
      }),
    });
    assert.equal(bulkRes.status, 201);

    // Search themes by partial name
    const searchRes = await fetch(`${baseUrl}/public/keyboard-themes/search?q=cyber`);
    assert.equal(searchRes.status, 200);
    const searchBody = await searchRes.json();
    assert.ok(searchBody.data.some((theme) => theme.id === createdThemeId));

    // Public category themes endpoint
    const catThemesRes = await fetch(`${baseUrl}/public/categories/${createdCategoryId}/themes`);
    assert.equal(catThemesRes.status, 200);
    const catThemesBody = await catThemesRes.json();
    assert.equal(catThemesBody.data.themes.length, 2);

    // Public categories with themes
    const withThemesRes = await fetch(`${baseUrl}/public/categories/with-themes`);
    assert.equal(withThemesRes.status, 200);
    const withThemesBody = await withThemesRes.json();
    const matchedCat = withThemesBody.data.find((c) => c.id === createdCategoryId);
    assert.ok(matchedCat);
    assert.equal(matchedCat.themes.length, 2);
  });

  await t.test('Incremental Delta Sync returns only updated & deleted themes/categories', async () => {
    const initRes = await fetch(`${baseUrl}/public/sync`);
    assert.equal(initRes.status, 200);
    const initBody = await initRes.json();
    assert.equal(initBody.data.isFullSync, true);
    const t1 = initBody.data.syncedAt;

    // Status check with t1 -> no changes
    const status1 = await (await fetch(`${baseUrl}/public/sync/status?timestamp=${encodeURIComponent(t1)}`)).json();
    assert.equal(status1.data.hasChanges, false);

    // Admin updates theme
    await new Promise((r) => setTimeout(r, 50));
    await fetch(`${baseUrl}/admin/keyboard-themes/${createdThemeId}`, {
      method: 'PUT',
      headers: ADMIN_HEADERS,
      body: JSON.stringify({
        config: { keyColor: '#000000', keyTextColor: '#00F5D4', keyRadius: 12 },
      }),
    });

    const status2 = await (await fetch(`${baseUrl}/public/sync/status?timestamp=${encodeURIComponent(t1)}`)).json();
    assert.equal(status2.data.hasChanges, true);

    const delta = await (await fetch(`${baseUrl}/public/sync?timestamp=${encodeURIComponent(t1)}`)).json();
    assert.equal(delta.data.isFullSync, false);
    assert.equal(delta.data.hasChanges, true);
    assert.equal(delta.data.themes.length, 1);
    assert.equal(delta.data.themes[0].id, createdThemeId);
    assert.equal(delta.data.themes[0].config.keyColor, '#000000');
    const t2 = delta.data.syncedAt;

    // Delete category -> cascades to themes and shows up in deletedCategoryIds & deletedThemeIds
    await new Promise((r) => setTimeout(r, 50));
    const delRes = await fetch(`${baseUrl}/admin/categories/${createdCategoryId}`, {
      method: 'DELETE',
      headers: ADMIN_HEADERS,
    });
    assert.equal(delRes.status, 200);

    const deltaAfterDelete = await (await fetch(`${baseUrl}/public/sync?timestamp=${encodeURIComponent(t2)}`)).json();
    assert.ok(deltaAfterDelete.data.deletedCategoryIds.includes(createdCategoryId));
    assert.ok(deltaAfterDelete.data.deletedThemeIds.includes(createdThemeId));
  });

  await t.test('Teardown Server and Cleanup DB', async () => {
    if (createdCategoryIds.length > 0) {
      await KeyboardTheme.destroy({ where: { categoryId: createdCategoryIds }, force: true });
      await Category.destroy({ where: { id: createdCategoryIds }, force: true });
    }
    await new Promise((resolve) => server.close(resolve));
    await disconnectDatabase();
  });
});
