import { API_BASE_URL, INT_BASE_URL, INT_TIMEOUT_MS, REQUEST_TIMEOUT_MS } from './config';

// ApiService: satu-satunya tempat aplikasi memanggil API.
// 1. LiterasiGizi (microservice milik Kelompok Aiko di STB): https://aiko.stei.site/api
// 2. aiko-int, layanan integrasi yang menggabungkan data CekJajan dan JejakTumbuh.

export class ApiError extends Error {
  constructor(status, code, message, details = []) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

let authToken = null;
let onUnauthorized = null;

export function setAuthToken(token) {
  authToken = token;
}

// Dipanggil AuthContext supaya pengguna otomatis keluar kalau token kedaluwarsa.
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

async function request(path, options = {}) {
  const {
    method = 'GET',
    body,
    auth = true,
    baseUrl = API_BASE_URL,
    headers = {},
    timeoutMs = REQUEST_TIMEOUT_MS,
  } = options;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const usesToken = auth && Boolean(authToken);

  let response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(usesToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new ApiError(0, 'TIMEOUT', 'Server terlalu lama merespons. Coba lagi.');
    }
    throw new ApiError(0, 'NETWORK', 'Tidak bisa terhubung ke server. Periksa koneksi internet.');
  } finally {
    clearTimeout(timer);
  }

  if (response.status === 204) return null;

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    // Format error backend: { error: { code, message, details } }
    const err = data && data.error ? data.error : {};
    const apiError = new ApiError(
      response.status,
      err.code || `HTTP_${response.status}`,
      err.message || 'Terjadi kesalahan pada server.',
      err.details || []
    );
    if (response.status === 401 && usesToken && onUnauthorized) onUnauthorized();
    throw apiError;
  }
  return data;
}

// ---------- LiterasiGizi: akun ----------
export const AuthApi = {
  register: (email, password, consent) =>
    request('/auth/register', { method: 'POST', body: { email, password, consent }, auth: false }),
  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: { email, password }, auth: false }),
  childLogin: (username, pin) =>
    request('/auth/child-login', { method: 'POST', body: { username, pin }, auth: false }),
  me: () => request('/auth/me'),
};

// ---------- LiterasiGizi: profil anak (konteks Profil Keluarga & Pemain) ----------
export const PlayerApi = {
  list: () => request('/players'),
  get: (playerId) => request(`/players/${playerId}`),
  create: (data) => request('/players', { method: 'POST', body: data }),
  update: (playerId, data) => request(`/players/${playerId}`, { method: 'PATCH', body: data }),
  remove: (playerId) => request(`/players/${playerId}`, { method: 'DELETE' }),
};

// ---------- LiterasiGizi: konten (konteks Kurasi Konten) ----------
export const ContentApi = {
  modules: (grade) => request(`/modules${grade ? `?grade=${grade}` : ''}`),
  module: (moduleId) => request(`/modules/${moduleId}`),
  topics: () => request('/topics'),
};

// ---------- LiterasiGizi: jalur belajar dan kuis (konteks inti) ----------
export const LearningApi = {
  path: (playerId) => request(`/players/${playerId}/path`),
  startQuiz: (moduleId, playerId) =>
    request(`/quizzes/${moduleId}/start`, { method: 'POST', body: { playerId } }),
  answer: (sessionId, questionId, chosenIndex) =>
    request(`/quizzes/${sessionId}/answer`, { method: 'POST', body: { questionId, chosenIndex } }),
  session: (sessionId) => request(`/quizzes/${sessionId}`),
  mastery: (playerId) => request(`/players/${playerId}/mastery`),
};

// ---------- LiterasiGizi: progres dan pencapaian (konteks inti) ----------
export const ProgressApi = {
  progress: (playerId) => request(`/players/${playerId}/progress`),
  badges: (playerId) => request(`/players/${playerId}/badges`),
  missions: (playerId, date) =>
    request(`/players/${playerId}/missions${date ? `?date=${date}` : ''}`),
  checkMission: (missionId) => request(`/missions/${missionId}/check`, { method: 'POST' }),
};

export const SystemApi = {
  health: () => request('/health', { auth: false }),
};

// ---------- Integrasi antarkelompok lewat aiko-int ----------
// Fungsi ini tidak pernah melempar error. Hasilnya selalu objek:
//   { ok: true, ...data }                        data berhasil diambil
//   { ok: false, unauthorized: true, message }   token ditolak (sesi berakhir)
//   { ok: false, partial: true, message }        aiko-int atau mitra tidak tersedia
// Jadi layar cukup menampilkan pesan ramah, tidak ada crash saat mitra mati.
async function intGet(path, token = authToken) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), INT_TIMEOUT_MS);
  try {
    const response = await fetch(`${INT_BASE_URL}${path}`, {
      headers: { Accept: 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      signal: controller.signal,
    });
    if (response.status === 401) {
      if (token && token === authToken && onUnauthorized) onUnauthorized();
      return { ok: false, unauthorized: true, message: 'Sesi berakhir. Silakan masuk lagi.' };
    }
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    return { ok: true, ...data };
  } catch {
    return { ok: false, partial: true, message: 'Layanan mitra sedang tidak tersedia.' };
  } finally {
    clearTimeout(timer);
  }
}

export const PartnerApi = {
  // Cek aiko-int hidup atau tidak (tanpa token).
  health: () => intGet('/int/health', null),
  // Kartu soal "minuman mana yang gulanya paling sedikit?", dinilai oleh CekJajan.
  quizCards: (token) => intGet('/int/quiz-cards', token),
  // Pilihan makanan untuk mini-game Jeru, Nutri-Level dinilai oleh CekJajan.
  foodChoices: (token) => intGet('/int/food-choices', token),
  // Artikel gizi dan tumbuh kembang dari JejakTumbuh untuk orang tua.
  reading: (token, topic = '', limit = 3) =>
    intGet(`/int/reading?topic=${encodeURIComponent(topic)}&limit=${limit}`, token),
};

export default {
  AuthApi,
  PlayerApi,
  ContentApi,
  LearningApi,
  ProgressApi,
  SystemApi,
  PartnerApi,
};
