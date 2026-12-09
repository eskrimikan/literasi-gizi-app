import { useCallback, useEffect, useState } from 'react';

// Status data dari aiko-int untuk satu kartu:
//   loading      sedang memuat
//   ok           data siap (state.data)
//   empty        aiko-int hidup tapi datanya kosong
//   down         aiko-int atau mitra tidak tersedia (state.message)
//   unauthorized sesi berakhir (AuthContext otomatis mengeluarkan pengguna)
// loader: fungsi yang memanggil PartnerApi. isEmpty: cek data kosong.
export function usePartner(loader, isEmpty, deps = []) {
  const [state, setState] = useState({ status: 'loading' });

  const load = useCallback(async () => {
    setState({ status: 'loading' });
    const r = await loader();
    if (r.unauthorized) return setState({ status: 'unauthorized', message: r.message });
    if (!r.ok) return setState({ status: 'down', message: r.message });
    if (isEmpty(r)) {
      return setState(
        r.partial
          ? { status: 'down', message: r.message || 'Layanan mitra sedang tidak tersedia.' }
          : { status: 'empty' }
      );
    }
    return setState({ status: 'ok', data: r });
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    load();
  }, [load]);

  return [state, load];
}
