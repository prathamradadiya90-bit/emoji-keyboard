import test from 'node:test';
import assert from 'node:assert/strict';
import { config } from '../src/config/env.js';
import { AiEmojiService } from '../src/services/aiEmoji.service.js';
import { AiEmoji, FavAiEmoji, ApiCallCount, AiEmojiPackage } from '../src/models/index.js';
import { ApiError } from '../src/utils/apiError.js';
import app from '../src/app.js';

test('AI Emoji Service & Model Unit Suite', async (t) => {
  await t.test('Models are registered with expected attributes', () => {
    assert.ok(AiEmoji.rawAttributes.uid);
    assert.ok(AiEmoji.rawAttributes.title);
    assert.ok(AiEmoji.rawAttributes.image);
    assert.ok(AiEmoji.rawAttributes.isPrivate);
    assert.ok(FavAiEmoji.rawAttributes.aiEmojiId);
    assert.ok(ApiCallCount.rawAttributes.apiCallCount);
    assert.ok(AiEmojiPackage.rawAttributes.packageName);
  });

  await t.test('AiEmoji image getter formats relative and absolute URLs', () => {
    const relativeEmoji = AiEmoji.build({
      uid: 'user-1',
      title: 'happy cat',
      name: 'cat.png',
      image: 'cat.png',
      categoryName: 'AI',
    });
    const expectedBase = config.S3_BUCKET_URL
      ? `${config.S3_BUCKET_URL.replace(/\/+$/, '')}/`
      : '';
    assert.equal(relativeEmoji.image, `${expectedBase}AI/cat.png`);

    const absoluteEmoji = AiEmoji.build({
      uid: 'user-1',
      title: 'happy cat',
      name: 'cat.png',
      image: 'https://cdn.example.com/AI/cat.png',
      categoryName: 'AI',
    });
    assert.equal(absoluteEmoji.image, 'https://cdn.example.com/AI/cat.png');
  });

  await t.test('createTextEmoji rejects invalid style with 400 ApiError', async () => {
    await assert.rejects(
      () => AiEmojiService.createTextEmoji({ uid: 'user-1', message: 'smile', style: 99 }),
      (err) => err instanceof ApiError && err.statusCode === 400
    );
  });

  await t.test('updateUid rejects identical oldUid and newUid', async () => {
    await assert.rejects(
      () => AiEmojiService.updateUid({ oldUid: 'same-id', newUid: 'same-id' }),
      (err) => err instanceof ApiError && err.statusCode === 400
    );
  });

  await t.test('getPublicEmojis rejects invalid categoryId', async () => {
    await assert.rejects(
      () => AiEmojiService.getPublicEmojis({ categoryId: 'abc' }),
      (err) => err instanceof ApiError && err.statusCode === 400
    );
  });

  await t.test('HTTP validation tests for AI emoji routes', async (tHttp) => {
    let server;
    let baseUrl;

    try {
      await new Promise((resolve, reject) => {
        server = app.listen(0, '127.0.0.1', () => {
          const address = server.address();
          baseUrl = `http://127.0.0.1:${address.port}`;
          resolve();
        });
        server.on('error', reject);
      });
    } catch {
      tHttp.skip('Local socket binding not permitted in this environment');
      return;
    }

    try {
      const missingFieldsRes = await fetch(`${baseUrl}/api/v1/ai-emojis/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: 'user-1' }),
      });
      assert.equal(missingFieldsRes.status, 400);
      const missingBody = await missingFieldsRes.json();
      assert.equal(missingBody.success, false);

      const missingFaceRes = await fetch(`${baseUrl}/api/v1/ai-emojis/create-face`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: 'user-1' }),
      });
      assert.equal(missingFaceRes.status, 400);

      const invalidDeleteRes = await fetch(`${baseUrl}/api/v1/ai-emojis/not-a-number`, {
        method: 'DELETE',
      });
      assert.equal(invalidDeleteRes.status, 400);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});
