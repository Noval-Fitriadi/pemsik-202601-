import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  getAllKelas,
  storeKelas,
  updateKelas,
  deleteKelas,
} from "../utils/apis/KelasApi";
import { getAllDosen } from "../utils/apis/DosenApi";
import { getAllMahasiswa } from "../utils/apis/MahasiswaApi";
import { getAllMataKuliah } from "../utils/apis/MataKuliahApi";
import { useAuthStateContext } from "../utils/contexts/AuthContext";
import { toastSuccess, toastError } from "../utils/helpers/ToastHelpers";
import { confirmDelete } from "../utils/helpers/SwalHelpers";
import TableRencanaStudi from "../components/organisms/TableRencanaStudi";
import ModalRencanaStudi from "../components/organisms/ModalRencanaStudi";

export default function RencanaStudiPage() {
  const { user } = useAuthStateContext();
  const queryClient = useQueryClient();

  const [kelas, setKelas] = useState([]);
  const [dosen, setDosen] = useState([]);
  const [mahasiswa, setMahasiswa] = useState([]);
  const [mataKuliah, setMataKuliah] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [selectedMhs, setSelectedMhs] = useState({});
  const [selectedDsn, setSelectedDsn] = useState({});
  const [form, setForm] = useState({ mata_kuliah_id: "", dosen_id: "" });
  const [isModalOpen, setIsModalOpen] = useState(false);

  const permissions = user?.permission || [];
  const canCreate = permissions.includes("rencana-studi.create");
  const canUpdate = permissions.includes("rencana-studi.update");
  const canDelete = permissions.includes("rencana-studi.delete");

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [resKelas, resDosen, resMahasiswa, resMataKuliah] =
        await Promise.all([
          getAllKelas(),
          getAllDosen(),
          getAllMahasiswa(),
          getAllMataKuliah(),
        ]);
      setKelas(Array.isArray(resKelas.data) ? resKelas.data : []);
      setDosen(Array.isArray(resDosen.data) ? resDosen.data : []);
      setMahasiswa(Array.isArray(resMahasiswa.data) ? resMahasiswa.data : []);
      setMataKuliah(
        Array.isArray(resMataKuliah.data) ? resMataKuliah.data : []
      );
    } catch {
      toastError("Gagal memuat data Rencana Studi");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const refreshAllCaches = () => {
    fetchData();
    queryClient.invalidateQueries({ queryKey: ["kelas"] });
    queryClient.invalidateQueries({ queryKey: ["mahasiswa"] });
    queryClient.invalidateQueries({ queryKey: ["dosen"] });
  };

  // Aturan 1 Mata Kuliah hanya boleh memiliki 1 Kelas / 1 Dosen
  const mataKuliahSudahDipakai = kelas.map((k) => String(k.mata_kuliah_id));
  const mataKuliahBelumAdaKelas = mataKuliah.filter(
    (m) => !mataKuliahSudahDipakai.includes(String(m.id))
  );

  const getMaxSks = (id) =>
    Number(mahasiswa.find((m) => String(m.id) === String(id))?.max_sks) || 0;

  const getDosenMaxSks = (id) =>
    Number(dosen.find((d) => String(d.id) === String(id))?.max_sks) || 0;

  // 1. Tambah Mahasiswa ke Kelas (Validasi Max SKS Mahasiswa)
  const handleAddMahasiswa = async (kelasItem, mhsId) => {
    if (!mhsId) {
      toastError("Pilih mahasiswa terlebih dahulu");
      return;
    }

    if ((kelasItem.mahasiswa_ids || []).includes(mhsId)) {
      toastError("Mahasiswa sudah terdaftar di kelas ini");
      return;
    }

    const matkul = mataKuliah.find(
      (m) => String(m.id) === String(kelasItem.mata_kuliah_id)
    );
    const sks = Number(matkul?.sks) || 0;

    const totalSksMahasiswa = kelas
      .filter((k) => (k.mahasiswa_ids || []).includes(mhsId))
      .map(
        (k) =>
          Number(
            mataKuliah.find((m) => String(m.id) === String(k.mata_kuliah_id))
              ?.sks
          ) || 0
      )
      .reduce((acc, curr) => acc + curr, 0);

    const maxSks = getMaxSks(mhsId);

    if (totalSksMahasiswa + sks > maxSks) {
      toastError(
        `SKS melebihi batas maksimal mahasiswa (${totalSksMahasiswa} + ${sks} > ${maxSks} SKS)`
      );
      return;
    }

    const updated = {
      ...kelasItem,
      mahasiswa_ids: [...(kelasItem.mahasiswa_ids || []), mhsId],
    };

    await updateKelas(kelasItem.id, updated);
    toastSuccess("Mahasiswa berhasil ditambahkan ke kelas");
    setSelectedMhs((prev) => ({ ...prev, [kelasItem.id]: "" }));
    refreshAllCaches();
  };

  // 2. Hapus Mahasiswa dari Kelas
  const handleDeleteMahasiswa = async (kelasItem, mhsId) => {
    const updated = {
      ...kelasItem,
      mahasiswa_ids: (kelasItem.mahasiswa_ids || []).filter(
        (id) => String(id) !== String(mhsId)
      ),
    };

    await updateKelas(kelasItem.id, updated);
    toastSuccess("Mahasiswa dihapus dari kelas");
    refreshAllCaches();
  };

  // 3. Ganti Dosen Pengampu (Validasi Max SKS Dosen)
  const handleChangeDosen = async (kelasItem) => {
    const dsnId = selectedDsn[kelasItem.id];
    if (!dsnId) {
      toastError("Pilih dosen pengganti terlebih dahulu");
      return;
    }

    const totalSksDosenLain = kelas
      .filter(
        (k) =>
          String(k.dosen_id) === String(dsnId) &&
          String(k.id) !== String(kelasItem.id)
      )
      .map(
        (k) =>
          Number(
            mataKuliah.find((m) => String(m.id) === String(k.mata_kuliah_id))
              ?.sks
          ) || 0
      )
      .reduce((acc, curr) => acc + curr, 0);

    const kelasSks =
      Number(
        mataKuliah.find(
          (m) => String(m.id) === String(kelasItem.mata_kuliah_id)
        )?.sks
      ) || 0;
    const maxSks = getDosenMaxSks(dsnId);

    if (totalSksDosenLain + kelasSks > maxSks) {
      toastError(
        `Dosen melebihi batas maksimal SKS (${totalSksDosenLain} + ${kelasSks} > ${maxSks} SKS)`
      );
      return;
    }

    await updateKelas(kelasItem.id, { ...kelasItem, dosen_id: dsnId });
    toastSuccess("Dosen pengampu berhasil diperbarui");
    setSelectedDsn((prev) => ({ ...prev, [kelasItem.id]: "" }));
    refreshAllCaches();
  };

  // 4. Hapus Kelas (Hanya jika kelas kosong)
  const handleDeleteKelas = (kelasId) => {
    confirmDelete(async () => {
      await deleteKelas(kelasId);
      toastSuccess("Kelas berhasil dihapus");
      refreshAllCaches();
    });
  };

  // 5. Tambah Kelas Baru (Validasi 1 Mata Kuliah = 1 Dosen & Max SKS Dosen)
  const openAddModal = () => {
    if (mataKuliahBelumAdaKelas.length === 0) {
      toastError("Semua mata kuliah sudah memiliki kelas");
      return;
    }
    setForm({ mata_kuliah_id: "", dosen_id: "" });
    setIsModalOpen(true);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.mata_kuliah_id || !form.dosen_id) {
      toastError("Mata kuliah dan dosen wajib dipilih");
      return;
    }

    const totalSksDosen = kelas
      .filter((k) => String(k.dosen_id) === String(form.dosen_id))
      .map(
        (k) =>
          Number(
            mataKuliah.find((m) => String(m.id) === String(k.mata_kuliah_id))
              ?.sks
          ) || 0
      )
      .reduce((acc, curr) => acc + curr, 0);

    const kelasSks =
      Number(
        mataKuliah.find((m) => String(m.id) === String(form.mata_kuliah_id))
          ?.sks
      ) || 0;
    const maxSks = getDosenMaxSks(form.dosen_id);

    if (totalSksDosen + kelasSks > maxSks) {
      toastError(
        `Dosen melebihi batas maksimal SKS (${totalSksDosen} + ${kelasSks} > ${maxSks} SKS)`
      );
      return;
    }

    await storeKelas({
      mata_kuliah_id: form.mata_kuliah_id,
      dosen_id: form.dosen_id,
      mahasiswa_ids: [],
    });
    setIsModalOpen(false);
    toastSuccess("Kelas baru berhasil ditambahkan");
    refreshAllCaches();
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Pengelolaan Kelas & Rencana Studi
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Aturan: 1 Mata Kuliah = 1 Dosen, validasi batas Maximal SKS Dosen &
            Mahasiswa
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={openAddModal}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium"
          >
            + Tambah Kelas
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="py-8 text-center text-gray-500">
          Memuat data kelas dan rencana studi...
        </div>
      ) : (
        <TableRencanaStudi
          kelas={kelas}
          mahasiswa={mahasiswa}
          dosen={dosen}
          mataKuliah={mataKuliah}
          selectedMhs={selectedMhs}
          setSelectedMhs={setSelectedMhs}
          selectedDsn={selectedDsn}
          setSelectedDsn={setSelectedDsn}
          handleAddMahasiswa={handleAddMahasiswa}
          handleDeleteMahasiswa={handleDeleteMahasiswa}
          handleChangeDosen={handleChangeDosen}
          handleDeleteKelas={handleDeleteKelas}
          canUpdate={canUpdate}
          canDelete={canDelete}
        />
      )}

      <ModalRencanaStudi
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onChange={handleChange}
        onSubmit={handleSubmit}
        form={form}
        dosen={dosen}
        mataKuliah={mataKuliahBelumAdaKelas}
        kelas={kelas}
      />
    </div>
  );
}