import { ApiError, AuthApi, ContentApi, setAuthToken, setUnauthorizedHandler } from '../src/services/ApiService';

// Uji pemanggilan API inti LiterasiGizi (aiko.stei.site).
afterEach(() => {
  jest.resetAllMocks();
  setAuthToken(null);
  setUnauthorizedHandler(null);
});

const response = (status, body) => ({ ok: status < 400, status, text: async () => (body ? JSON.stringify(body) : '') });

test('login mengirim body JSON tanpa token', async () => {
  global.fetch = jest.fn().mockResolvedValue(response(200, { token: 't', user: { id: 1 } }));
  const data = await AuthApi.login('a@b.id', 'rahasia123');
  expect(data.token).toBe('t');
  const [url, opts] = global.fetch.mock.calls[0];
  expect(url).toContain('/auth/login');
  expect(opts.method).toBe('POST');
  expect(JSON.parse(opts.body)).toEqual({ email: 'a@b.id', password: 'rahasia123' });
  expect(opts.headers.Authorization).toBeUndefined();
});

test('error backend diubah menjadi ApiError dengan kode dan pesan', async () => {
  setAuthToken('tok');
  global.fetch = jest.fn().mockResolvedValue(response(423, { error: { code: 'MODULE_LOCKED', message: 'Terkunci' } }));
  await expect(ContentApi.module('m1')).rejects.toMatchObject({ status: 423, code: 'MODULE_LOCKED', message: 'Terkunci' });
});

test('401 saat memakai token memanggil handler keluar otomatis', async () => {
  const handler = jest.fn();
  setAuthToken('kedaluwarsa');
  setUnauthorizedHandler(handler);
  global.fetch = jest.fn().mockResolvedValue(response(401, { error: { code: 'UNAUTHORIZED', message: 'x' } }));
  await expect(AuthApi.me()).rejects.toBeInstanceOf(ApiError);
  expect(handler).toHaveBeenCalledTimes(1);
});

test('jaringan putus menjadi ApiError NETWORK yang ramah', async () => {
  global.fetch = jest.fn().mockRejectedValue(new TypeError('Network request failed'));
  await expect(ContentApi.topics()).rejects.toMatchObject({ code: 'NETWORK' });
});
