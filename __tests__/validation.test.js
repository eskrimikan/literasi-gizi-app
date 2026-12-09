import { hasErrors, validateChild, validateChildLogin, validateLogin, validateRegister } from '../src/utils/validation';

// Validasi form disamakan dengan aturan backend.
describe('validateLogin', () => {
  test('email dan password valid lolos', () => {
    expect(hasErrors(validateLogin({ email: 'ortu@contoh.id', password: 'rahasia123' }))).toBe(false);
  });
  test('email kosong dan format salah ditolak', () => {
    expect(validateLogin({ email: '', password: 'x' }).email).toBe('Email wajib diisi.');
    expect(validateLogin({ email: 'bukan-email', password: 'x' }).email).toBe('Format email tidak valid.');
  });
});

describe('validateRegister', () => {
  const valid = { email: 'ortu@contoh.id', password: 'rahasia123', confirmPassword: 'rahasia123', consent: true };
  test('data lengkap lolos', () => {
    expect(hasErrors(validateRegister(valid))).toBe(false);
  });
  test('password pendek, konfirmasi beda, dan tanpa persetujuan ditolak', () => {
    const e = validateRegister({ ...valid, password: 'pendek', confirmPassword: 'lain', consent: false });
    expect(e.password).toMatch(/minimal 8/);
    expect(e.confirmPassword).toBeDefined();
    expect(e.consent).toBeDefined();
  });
});

describe('validateChildLogin', () => {
  test('nama pengguna dan PIN valid lolos (huruf besar dinormalkan)', () => {
    expect(hasErrors(validateChildLogin({ username: 'Budi_01', pin: '1234' }))).toBe(false);
  });
  test('PIN huruf dan nama pengguna terlalu pendek ditolak', () => {
    const e = validateChildLogin({ username: 'ab', pin: '12a4' });
    expect(e.username).toBeDefined();
    expect(e.pin).toBe('PIN berupa 4-6 angka.');
  });
});

describe('validateChild', () => {
  const valid = { displayName: 'Budi', username: 'budi_kecil', pin: '1234', confirmPin: '1234', grade: 3, dailyLimit: '30' };
  test('profil anak valid lolos', () => {
    expect(hasErrors(validateChild(valid))).toBe(false);
  });
  test('kelas di luar 1-6 dan batas waktu di luar 5-60 menit ditolak', () => {
    const e = validateChild({ ...valid, grade: 7, dailyLimit: '90' });
    expect(e.grade).toBeDefined();
    expect(e.dailyLimit).toBeDefined();
  });
});
