import assert from 'node:assert/strict';
import test from 'node:test';
import {
  TelegramUpdateSchema,
  buildTelegramInlineKeyboard,
  buildTelegramReply,
  callTelegramApi,
  createChatLanguageStore,
  createUpdateDeduplicator,
  detectTelegramLanguage,
  extractLinkCode,
  handleTelegramWebhookUpdate,
  normalizeSafeAppUrl,
  parseTelegramCommand,
  redactTelegramSecrets,
  resolveAppUrl,
  verifyTelegramWebhookSecret,
} from './telegram.js';

test('parseTelegramCommand handles core commands, @bot mentions, and arguments', () => {
  const start = parseTelegramCommand('/start@JhonyAIWorldBot AB12CD34');
  assert.equal(start.command, '/start');
  assert.equal(start.linkCode, 'AB12CD34');

  const link = parseTelegramCommand('/link ab12cd34');
  assert.equal(link.command, '/link');
  assert.equal(link.linkCode, 'AB12CD34');

  const scriptTi = parseTelegramCommand('/script ti ሓጺር ድራማ ኣብ ኣስመራ');
  assert.equal(scriptTi.command, '/script');
  assert.equal(scriptTi.scriptLang, 'ti');
  assert.equal(scriptTi.prompt, 'ሓጺር ድራማ ኣብ ኣስመራ');

  const image = parseTelegramCommand('/image Rainy neon street at night');
  assert.equal(image.command, '/image');
  assert.equal(image.prompt, 'Rainy neon street at night');

  assert.equal(parseTelegramCommand('/credits').command, '/credits');
  assert.equal(parseTelegramCommand('/library').command, '/library');
  assert.equal(parseTelegramCommand('/help').command, '/menu');
});

test('extractLinkCode enforces 6-12 uppercase alphanumeric format', () => {
  assert.equal(extractLinkCode('ab12cd34'), 'AB12CD34');
  assert.equal(extractLinkCode('12345'), null);
  assert.equal(extractLinkCode('TOOLONGCODE123'), null);
  assert.equal(extractLinkCode('BAD-CODE!'), null);
});

test('normalizeSafeAppUrl and resolveAppUrl accept safe HTTP(S) URLs and Railway domains', () => {
  assert.equal(normalizeSafeAppUrl('javascript:alert(1)'), null);
  assert.equal(normalizeSafeAppUrl('https://jhony.example.com/'), 'https://jhony.example.com');
  assert.equal(
    resolveAppUrl({ APP_URL: 'MY_APP_URL', RAILWAY_PUBLIC_DOMAIN: 'jhony-ai.up.railway.app' }),
    'https://jhony-ai.up.railway.app'
  );
  assert.equal(
    resolveAppUrl({ APP_URL: 'https://jhonyai.app' }),
    'https://jhonyai.app'
  );
});

test('buildTelegramInlineKeyboard includes website button only when URL is safe', () => {
  const withUrl = buildTelegramInlineKeyboard('en', 'https://jhonyai.app');
  assert.equal(withUrl.inline_keyboard[0][0].url, 'https://jhonyai.app');

  const unsafe = buildTelegramInlineKeyboard('ti', 'javascript:void(0)');
  const flatUrls = unsafe.inline_keyboard.flat().filter((btn) => 'url' in btn);
  assert.equal(flatUrls.length, 0);
});

test('buildTelegramReply produces EN, TI, and AM replies for all 6 required commands', () => {
  for (const lang of ['en', 'ti', 'am'] as const) {
    for (const cmd of ['/start', '/link', '/credits', '/image', '/script', '/library']) {
      const parsed = parseTelegramCommand(cmd);
      const reply = buildTelegramReply(parsed, { lang, appUrl: 'https://jhonyai.app' });
      assert.ok(reply.text.length > 20, `${lang} ${cmd} reply should be non-empty`);
      assert.ok(reply.replyMarkup.inline_keyboard.length >= 3);
    }
  }

  const invalidLink = buildTelegramReply(parseTelegramCommand('/link bad!'), {
    lang: 'en',
    appUrl: 'https://jhonyai.app',
  });
  assert.match(invalidLink.text, /not valid/i);

  const validLink = buildTelegramReply(parseTelegramCommand('/link PMF3GLJ6'), {
    lang: 'en',
    appUrl: 'https://jhonyai.app',
  });
  assert.match(validLink.text, /PMF3GLJ6/);
});

test('createUpdateDeduplicator ignores duplicate update_id and expires entries', () => {
  let now = 1000;
  const dedup = createUpdateDeduplicator({ maxEntries: 3, ttlMs: 500, nowFn: () => now });
  assert.equal(dedup.markIfNew(101), true);
  assert.equal(dedup.markIfNew(101), false);
  now = 1600;
  assert.equal(dedup.markIfNew(101), true);
});

test('chat language store detects Telegram language_code and remembers overrides', () => {
  assert.equal(detectTelegramLanguage('ti-ER'), 'ti');
  assert.equal(detectTelegramLanguage('am'), 'am');
  assert.equal(detectTelegramLanguage('en-US'), 'en');

  const store = createChatLanguageStore();
  assert.equal(store.get(42, 'ti'), 'ti');
  store.set(42, 'am');
  assert.equal(store.get(42, 'en'), 'am');
});

test('redactTelegramSecrets scrubs bot tokens from URLs and errors', () => {
  const fakeToken = '123456:TEST_TOKEN_SECRET_VALUE';
  const redacted = redactTelegramSecrets(
    new Error(`fetch failed at https://api.telegram.org/bot${fakeToken}/sendMessage`),
    fakeToken
  );
  assert.equal(redacted.includes(fakeToken), false);
  assert.match(redacted, /\[REDACTED_BOT_TOKEN\]/);
});

test('TelegramUpdateSchema validates messages and callback queries', () => {
  assert.equal(
    TelegramUpdateSchema.safeParse({
      update_id: 99,
      message: { message_id: 1, chat: { id: 555, type: 'private' }, text: '/start' },
    }).success,
    true
  );
  assert.equal(
    TelegramUpdateSchema.safeParse({
      update_id: 100,
      callback_query: {
        id: 'cbq_1',
        data: 'lang:ti',
        message: { chat: { id: 555, type: 'private' } },
      },
    }).success,
    true
  );
  assert.equal(TelegramUpdateSchema.safeParse({ bad: true }).success, false);
});

test('callTelegramApi posts to sendMessage and redacts token on failure', async () => {
  const fakeToken = '123456:FAKE_TEST_TOKEN';
  let capturedUrl = '';
  let capturedBody = '';

  const okRes = await callTelegramApi(
    'sendMessage',
    { chat_id: 777, text: 'Hello' },
    {
      token: fakeToken,
      fetchImpl: (async (url: string | URL | Request, init?: RequestInit) => {
        capturedUrl = String(url);
        capturedBody = String(init?.body ?? '');
        return new Response(JSON.stringify({ ok: true, result: { message_id: 1 } }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      }) as typeof fetch,
    }
  );

  assert.equal(okRes.ok, true);
  assert.equal(capturedUrl, `https://api.telegram.org/bot${fakeToken}/sendMessage`);
  assert.deepEqual(JSON.parse(capturedBody), { chat_id: 777, text: 'Hello' });

  const failRes = await callTelegramApi(
    'sendMessage',
    { chat_id: 777, text: 'Hello' },
    {
      token: fakeToken,
      fetchImpl: (async () => {
        throw new Error(`network fail https://api.telegram.org/bot${fakeToken}/sendMessage`);
      }) as typeof fetch,
    }
  );
  assert.equal(failRes.ok, false);
  assert.equal(String(failRes.error).includes(fakeToken), false);

  const missingTokenRes = await callTelegramApi('sendMessage', { chat_id: 777, text: 'Hi' });
  assert.equal(missingTokenRes.ok, false);
  assert.equal(missingTokenRes.skipped, true);
});

test('verifyTelegramWebhookSecret enforces exact constant-time match', () => {
  assert.equal(verifyTelegramWebhookSecret('my-secret-123', 'my-secret-123'), true);
  assert.equal(verifyTelegramWebhookSecret('wrong-secret', 'my-secret-123'), false);
  assert.equal(verifyTelegramWebhookSecret('short', 'my-secret-123'), false);
  assert.equal(verifyTelegramWebhookSecret(undefined, 'my-secret-123'), false);
  assert.equal(verifyTelegramWebhookSecret('my-secret-123', undefined), false);
});

test('handleTelegramWebhookUpdate enforces security, deduplication, callbacks, and real sendMessage payloads', async () => {
  const calls: Array<{ method: string; body: Record<string, unknown> }> = [];
  const fakeEnv = {
    TELEGRAM_WEBHOOK_SECRET: 'hook_secret_test',
    TELEGRAM_BOT_TOKEN: '999999:FAKE_WEBHOOK_TOKEN',
    APP_URL: 'https://jhonyai.app',
  };
  const dedup = createUpdateDeduplicator();
  const langStore = createChatLanguageStore();
  const mockFetch = (async (url: string | URL | Request, init?: RequestInit) => {
    const method = String(url).split('/').pop() || '';
    calls.push({ method, body: JSON.parse(String(init?.body ?? '{}')) });
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  }) as typeof fetch;

  // 1. Unauthorized webhook call returns 401 and makes zero API calls
  const unauth = await handleTelegramWebhookUpdate({
    body: { update_id: 1, message: { chat: { id: 10 }, text: '/start' } },
    secretHeader: 'wrong',
    env: fakeEnv,
    dedup,
    langStore,
    fetchImpl: mockFetch,
  });
  assert.equal(unauth.status, 401);
  assert.equal(calls.length, 0);

  // 2. Malformed payload returns 400
  const invalid = await handleTelegramWebhookUpdate({
    body: { invalid: true },
    secretHeader: 'hook_secret_test',
    env: fakeEnv,
    dedup,
    langStore,
    fetchImpl: mockFetch,
  });
  assert.equal(invalid.status, 400);
  assert.equal(calls.length, 0);

  // 3. Valid /start delivers sendMessage with website button
  const startRes = await handleTelegramWebhookUpdate({
    body: {
      update_id: 500,
      message: { chat: { id: 10 }, from: { language_code: 'en' }, text: '/start' },
    },
    secretHeader: 'hook_secret_test',
    env: fakeEnv,
    dedup,
    langStore,
    fetchImpl: mockFetch,
  });
  assert.equal(startRes.status, 200);
  assert.equal(startRes.json.delivered, true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].method, 'sendMessage');
  assert.equal(calls[0].body.chat_id, 10);

  // 4. Duplicate update_id is suppressed with 200 and no extra sendMessage
  const dupRes = await handleTelegramWebhookUpdate({
    body: {
      update_id: 500,
      message: { chat: { id: 10 }, text: '/start' },
    },
    secretHeader: 'hook_secret_test',
    env: fakeEnv,
    dedup,
    langStore,
    fetchImpl: mockFetch,
  });
  assert.equal(dupRes.status, 200);
  assert.equal(dupRes.json.duplicate, true);
  assert.equal(calls.length, 1);

  // 5. Inline language button callback switches chat to Tigrinya and calls answerCallbackQuery + sendMessage
  const cbRes = await handleTelegramWebhookUpdate({
    body: {
      update_id: 501,
      callback_query: {
        id: 'cbq_ti',
        data: 'lang:ti',
        message: { chat: { id: 10 } },
      },
    },
    secretHeader: 'hook_secret_test',
    env: fakeEnv,
    dedup,
    langStore,
    fetchImpl: mockFetch,
  });
  assert.equal(cbRes.status, 200);
  assert.equal(cbRes.json.language, 'ti');
  assert.equal(calls.length, 3);
  assert.equal(calls[1].method, 'answerCallbackQuery');
  assert.equal(calls[2].method, 'sendMessage');
  assert.match(String(calls[2].body.text), /ትግርኛ/);
});
