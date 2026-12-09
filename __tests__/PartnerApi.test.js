import { PartnerApi, setAuthToken, setUnauthorizedHandler } from '../src/services/ApiService';

// Uji pemanggilan aiko-int. fetch diganti tiruan supaya tidak butuh internet.
afterEach(() => {
  jest.resetAllMocks();
  setAuthToken(null);
  setUnauthorizedHandler(null);
});

const okResponse = (body) => ({ ok: true, status: 200, json: async () => body });

test('quizCards sukses: data dikembalikan dan token dikirim', async () => {
  global.fetch = jest.fn().mockResolvedValue(okResponse({ partial: false, cards: [{ question: 'q' }] }));
  const r = await PartnerApi.quizCards('tok');
  expect(r.ok).toBe(true);
  expect(r.cards).toHaveLength(1);
  expect(global.fetch.mock.calls[0][0]).toContain('/int/quiz-cards');
  expect(global.fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer tok');
});

test('memakai token sesi aktif kalau token tidak diberikan', async () => {
  setAuthToken('sesi-aktif');
  global.fetch = jest.fn().mockResolvedValue(okResponse({ cards: [] }));
  await PartnerApi.quizCards();
  expect(global.fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer sesi-aktif');
});

test('401 ditandai unauthorized dan sesi aktif dikeluarkan', async () => {
  const handler = jest.fn();
  setAuthToken('tok');
  setUnauthorizedHandler(handler);
  global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 401 });
  const r = await PartnerApi.quizCards();
  expect(r.ok).toBe(false);
  expect(r.unauthorized).toBe(true);
  expect(handler).toHaveBeenCalledTimes(1);
});

test('server error 500 tidak melempar error', async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 500 });
  const r = await PartnerApi.reading('tok', 'gizi');
  expect(r.ok).toBe(false);
  expect(r.partial).toBe(true);
});

test('jaringan putus tidak melempar error', async () => {
  global.fetch = jest.fn().mockRejectedValue(new Error('network'));
  const r = await PartnerApi.quizCards('tok');
  expect(r.ok).toBe(false);
  expect(r.message).toMatch(/tidak tersedia/i);
});

test('topik di-encode di URL', async () => {
  global.fetch = jest.fn().mockResolvedValue(okResponse({ articles: [] }));
  await PartnerApi.reading('tok', 'air putih', 2);
  expect(global.fetch.mock.calls[0][0]).toContain('topic=air%20putih');
  expect(global.fetch.mock.calls[0][0]).toContain('limit=2');
});

test('health tidak mengirim token', async () => {
  setAuthToken('tok');
  global.fetch = jest.fn().mockResolvedValue(okResponse({ status: 'ok' }));
  const r = await PartnerApi.health();
  expect(r.status).toBe('ok');
  expect(global.fetch.mock.calls[0][1].headers.Authorization).toBeUndefined();
});

test('foodChoices memanggil endpoint makanan Jeru dengan token', async () => {
  global.fetch = jest.fn().mockResolvedValue(okResponse({ items: [{ id: 'air', nutri_level: 'A' }] }));
  const r = await PartnerApi.foodChoices('tok');
  expect(r.ok).toBe(true);
  expect(global.fetch.mock.calls[0][0]).toContain('/int/food-choices');
  expect(global.fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer tok');
});
