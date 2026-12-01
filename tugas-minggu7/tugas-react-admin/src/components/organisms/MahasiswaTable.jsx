import { Link } from "react-router-dom";

export default function MahasiswaTable({
  mahasiswa,
  openEditModal,
  onDelete,
  canUpdate = true,
  canDelete = true,
  getTotalSks = () => 0,
}) {
  const handleDelete = (id) => {
    onDelete(id);
  };

  const listMahasiswa = Array.isArray(mahasiswa)
    ? mahasiswa
    : mahasiswa?.data || [];

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left text-gray-700 border-collapse">
        <thead className="bg-blue-600 text-white uppercase text-xs">
          <tr>
            <th className="py-3 px-4">NIM</th>
            <th className="py-3 px-4">Nama</th>
            <th className="py-3 px-4 text-center">Max SKS</th>
            <th className="py-3 px-4 text-center">SKS Diambil</th>
            <th className="py-3 px-4">Status</th>
            <th className="py-3 px-4 text-center">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {listMahasiswa.length === 0 ? (
            <tr>
              <td colSpan="6" className="py-4 text-center text-gray-500">
                Data mahasiswa kosong.
              </td>
            </tr>
          ) : (
            listMahasiswa.map((item) => {
              const sksDiambil = getTotalSks(item.id);
              const maxSks = Number(item.max_sks) || 0;

              return (
                <tr
                  key={item.id || item.nim}
                  className="even:bg-gray-50 odd:bg-white border-b hover:bg-gray-100 transition-colors"
                >
                  <td className="py-3 px-4 font-medium">{item.nim}</td>
                  <td className="py-3 px-4">{item.nama || item.name}</td>
                  <td className="py-3 px-4 text-center font-semibold">
                    {maxSks} SKS
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="px-2.5 py-1 rounded text-xs font-semibold bg-blue-100 text-blue-800">
                      {sksDiambil} / {maxSks} SKS
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        item.status
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {item.status ? "Aktif" : "Tidak Aktif"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center space-x-2">
                    <Link
                      to={`/admin/mahasiswa/${item.nim}`}
                      className="bg-green-600 hover:bg-green-700 text-white px-2.5 py-1 rounded text-xs inline-block"
                    >
                      Detail
                    </Link>
                    {canUpdate && (
                      <button
                        onClick={() => openEditModal(item)}
                        className="bg-yellow-500 hover:bg-yellow-600 text-white px-2.5 py-1 rounded text-xs"
                      >
                        Edit
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="bg-red-600 hover:bg-red-700 text-white px-2.5 py-1 rounded text-xs"
                      >
                        Hapus
                      </button>
                    )}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}