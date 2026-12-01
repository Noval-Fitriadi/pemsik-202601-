import Select from "../atoms/Select";

export default function TableRencanaStudi({
  kelas = [],
  mahasiswa = [],
  dosen = [],
  mataKuliah = [],
  selectedMhs,
  setSelectedMhs,
  selectedDsn,
  setSelectedDsn,
  handleAddMahasiswa,
  handleDeleteMahasiswa,
  handleChangeDosen,
  handleDeleteKelas,
  canUpdate = true,
  canDelete = true,
}) {
  const getTotalSksMahasiswa = (mhsId) =>
    kelas
      .filter((k) => (k.mahasiswa_ids || []).includes(mhsId))
      .map(
        (k) =>
          Number(
            mataKuliah.find((mk) => String(mk.id) === String(k.mata_kuliah_id))
              ?.sks
          ) || 0
      )
      .reduce((acc, curr) => acc + curr, 0);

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

  if (kelas.length === 0) {
    return (
      <div className="p-6 text-center text-gray-500 border rounded-lg bg-gray-50">
        Belum ada kelas yang dibuat. Klik tombol <strong>+ Tambah Kelas</strong>{" "}
        untuk membuat kelas baru.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {kelas.map((kls) => {
        const matkul = mataKuliah.find(
          (m) => String(m.id) === String(kls.mata_kuliah_id)
        );
        const dosenPengampu = dosen.find(
          (d) => String(d.id) === String(kls.dosen_id)
        );
        const mhsInClass = (kls.mahasiswa_ids || [])
          .map((id) => mahasiswa.find((m) => String(m.id) === String(id)))
          .filter(Boolean);

        const dosenSksTerpakai = dosenPengampu
          ? getTotalSksDosen(dosenPengampu.id)
          : 0;

        return (
          <div
            key={kls.id}
            className="border border-gray-200 rounded-lg shadow-sm bg-white overflow-hidden"
          >
            {/* Header Kelas: Mata Kuliah, Dosen Pengampu & Ganti Dosen */}
            <div className="flex flex-wrap justify-between items-center gap-3 px-4 py-3 border-b bg-gray-50">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-gray-800">
                    {matkul?.nama_mk || matkul?.name || "Mata Kuliah Tidak Ditemukan"}
                  </h3>
                  <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded">
                    {matkul?.sks || 0} SKS
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-0.5">
                  Dosen Pengampu:{" "}
                  <strong>
                    {dosenPengampu?.nama || dosenPengampu?.name || "-"}
                  </strong>{" "}
                  {dosenPengampu && (
                    <span className="text-xs text-gray-500">
                      (Beban Mengajar: {dosenSksTerpakai} /{" "}
                      {dosenPengampu.max_sks || 0} SKS)
                    </span>
                  )}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {canUpdate && (
                  <>
                    <Select
                      value={selectedDsn[kls.id] || ""}
                      onChange={(e) =>
                        setSelectedDsn({
                          ...selectedDsn,
                          [kls.id]: e.target.value,
                        })
                      }
                      size="sm"
                      className="w-56"
                    >
                      <option value="">-- Ganti Dosen --</option>
                      {dosen.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.nama || d.name} ({getTotalSksDosen(d.id)}/
                          {d.max_sks || 0} SKS)
                        </option>
                      ))}
                    </Select>
                    <button
                      type="button"
                      onClick={() => handleChangeDosen(kls)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-sm font-medium"
                    >
                      Simpan
                    </button>
                  </>
                )}

                {canDelete && mhsInClass.length === 0 && (
                  <button
                    type="button"
                    onClick={() => handleDeleteKelas(kls.id)}
                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded text-sm font-medium"
                  >
                    Hapus Kelas
                  </button>
                )}
              </div>
            </div>

            {/* Tabel Daftar Mahasiswa di Kelas */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-gray-700">
                <thead className="bg-blue-600 text-white uppercase text-xs">
                  <tr>
                    <th className="py-2.5 px-4 w-12">No</th>
                    <th className="py-2.5 px-4">NIM</th>
                    <th className="py-2.5 px-4">Nama Mahasiswa</th>
                    <th className="py-2.5 px-4 text-center">
                      SKS Diambil / Max SKS
                    </th>
                    {canDelete && (
                      <th className="py-2.5 px-4 text-center w-28">Aksi</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {mhsInClass.length > 0 ? (
                    mhsInClass.map((m, idx) => {
                      const totalSks = getTotalSksMahasiswa(m.id);
                      const maxSks = Number(m.max_sks) || 0;

                      return (
                        <tr
                          key={m.id}
                          className="even:bg-gray-50 odd:bg-white border-b hover:bg-gray-100"
                        >
                          <td className="py-2.5 px-4">{idx + 1}</td>
                          <td className="py-2.5 px-4 font-medium">{m.nim}</td>
                          <td className="py-2.5 px-4">{m.nama || m.name}</td>
                          <td className="py-2.5 px-4 text-center">
                            <span
                              className={`px-2.5 py-1 rounded text-xs font-semibold ${
                                totalSks >= maxSks
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-emerald-100 text-emerald-800"
                              }`}
                            >
                              {totalSks} / {maxSks} SKS
                            </span>
                          </td>
                          {canDelete && (
                            <td className="py-2.5 px-4 text-center">
                              <button
                                type="button"
                                onClick={() => handleDeleteMahasiswa(kls, m.id)}
                                className="bg-red-600 hover:bg-red-700 text-white px-2.5 py-1 rounded text-xs"
                              >
                                Hapus
                              </button>
                            </td>
                          )}
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan={canDelete ? 5 : 4}
                        className="py-4 px-4 text-center italic text-gray-500"
                      >
                        Belum ada mahasiswa yang terdaftar di kelas ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Footer Kelas: Form Tambah Mahasiswa */}
            {canUpdate && (
              <div className="flex flex-wrap items-center gap-2 px-4 py-3 border-t bg-gray-50">
                <Select
                  value={selectedMhs[kls.id] || ""}
                  onChange={(e) =>
                    setSelectedMhs({
                      ...selectedMhs,
                      [kls.id]: e.target.value,
                    })
                  }
                  size="sm"
                  className="w-72"
                >
                  <option value="">-- Pilih Mahasiswa --</option>
                  {mahasiswa.map((m) => {
                    const sksDiambil = getTotalSksMahasiswa(m.id);
                    const sudahMasuk = (kls.mahasiswa_ids || []).includes(m.id);
                    return (
                      <option key={m.id} value={m.id} disabled={sudahMasuk}>
                        {m.nama || m.name} ({m.nim}) — {sksDiambil}/
                        {m.max_sks || 0} SKS {sudahMasuk ? "[Terdaftar]" : ""}
                      </option>
                    );
                  })}
                </Select>
                <button
                  type="button"
                  onClick={() =>
                    handleAddMahasiswa(kls, selectedMhs[kls.id])
                  }
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded text-sm font-medium"
                >
                  + Tambah Mahasiswa
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}