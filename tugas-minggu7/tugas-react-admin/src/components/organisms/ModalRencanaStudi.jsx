import Select from "../atoms/Select";

export default function ModalRencanaStudi({
  isOpen,
  onClose,
  onSubmit,
  onChange,
  form,
  dosen = [],
  mataKuliah = [],
  kelas = [],
}) {
  if (!isOpen) return null;

  const getTotalSksDosen = (dsnId) =>
    kelas
      .filter((k) => String(k.dosen_id) === String(dsnId))
      .map(
        (k) =>
          Number(
            mataKuliah.find((mk) => String(mk.id) === String(k.mata_kuliah_id))
              ?.sks
          ) || 0
      )
      .reduce((acc, curr) => acc + curr, 0);

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md overflow-hidden">
        <div className="flex justify-between items-center px-5 py-3.5 border-b">
          <h3 className="text-lg font-bold text-gray-800">Tambah Kelas Baru</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-500 hover:text-red-600 text-xl font-bold"
          >
            &times;
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mata Kuliah (Belum Memiliki Kelas)
            </label>
            <Select
              name="mata_kuliah_id"
              value={form.mata_kuliah_id}
              onChange={onChange}
              required
            >
              <option value="">-- Pilih Mata Kuliah --</option>
              {mataKuliah.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.kode_mk ? `[${m.kode_mk}] ` : ""}
                  {m.nama_mk || m.name} ({m.sks} SKS)
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Dosen Pengampu
            </label>
            <Select
              name="dosen_id"
              value={form.dosen_id}
              onChange={onChange}
              required
            >
              <option value="">-- Pilih Dosen Pengampu --</option>
              {dosen.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nama || d.name} (Max: {d.max_sks || 0} SKS)
                </option>
              ))}
            </Select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded text-sm"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm font-medium"
            >
              Simpan Kelas
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}