import { renderHook, waitFor } from '@testing-library/react-native';
import { usePartner } from '../src/hooks/usePartner';

// Status kartu mitra ditentukan dari hasil PartnerApi.
const isEmpty = (r) => !r.cards || r.cards.length === 0;

test('data ada: status ok', async () => {
  const loader = jest.fn().mockResolvedValue({ ok: true, cards: [{ question: 'q' }] });
  const { result } = await renderHook(() => usePartner(loader, isEmpty));
  await waitFor(() => expect(result.current[0].status).toBe('ok'));
  expect(result.current[0].data.cards).toHaveLength(1);
});

test('mitra mati: status down dengan pesan', async () => {
  const loader = jest.fn().mockResolvedValue({ ok: false, partial: true, message: 'Layanan mitra sedang tidak tersedia.' });
  const { result } = await renderHook(() => usePartner(loader, isEmpty));
  await waitFor(() => expect(result.current[0].status).toBe('down'));
  expect(result.current[0].message).toMatch(/tidak tersedia/);
});

test('data kosong karena mitra sebagian mati: dianggap down', async () => {
  const loader = jest.fn().mockResolvedValue({ ok: true, partial: true, cards: [], message: 'Layanan penilai jajanan sedang tidak tersedia.' });
  const { result } = await renderHook(() => usePartner(loader, isEmpty));
  await waitFor(() => expect(result.current[0].status).toBe('down'));
});

test('data kosong biasa: status empty', async () => {
  const loader = jest.fn().mockResolvedValue({ ok: true, partial: false, cards: [] });
  const { result } = await renderHook(() => usePartner(loader, isEmpty));
  await waitFor(() => expect(result.current[0].status).toBe('empty'));
});

test('token ditolak: status unauthorized', async () => {
  const loader = jest.fn().mockResolvedValue({ ok: false, unauthorized: true, message: 'Sesi berakhir.' });
  const { result } = await renderHook(() => usePartner(loader, isEmpty));
  await waitFor(() => expect(result.current[0].status).toBe('unauthorized'));
});
