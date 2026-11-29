import { useState } from "react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useChartData } from "../utils/hooks/useChart";
import { useMahasiswa } from "../utils/hooks/useMahasiswa";
import { useDosen } from "../utils/hooks/useDosen";
import { useMataKuliah } from "../utils/hooks/useMataKuliah";
import { useKelas } from "../utils/hooks/useKelas";

const COLORS = ["#2563EB", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6"];

export default function DashboardPage() {
  const [minYear, setMinYear] = useState("all");

  const { data = {}, isLoading } = useChartData();
  const { data: mhsResult = { data: [], total: 0 } } = useMahasiswa();
  const { data: dosenResult = { data: [], total: 0 } } = useDosen();
  const { data: mkResult = { data: [], total: 0 } } = useMataKuliah();
  const { data: kelasResult = { data: [], total: 0 } } = useKelas();

  const {
    students = [],
    genderRatio = [],
    registrations = [],
    gradeDistribution = [],
    lecturerRanks = [],
  } = data;

  const filteredRegistrations =
    minYear === "all"
      ? registrations
      : registrations.filter((item) => item.year >= Number(minYear));

  const summaryCards = [
    {
      label: "Total Mahasiswa",
      value: mhsResult.total || mhsResult.data?.length || 0,
      accent: "border-blue-600 text-blue-600",
    },
    {
      label: "Total Dosen",
      value: dosenResult.total || dosenResult.data?.length || 0,
      accent: "border-emerald-600 text-emerald-600",
    },
    {
      label: "Total Mata Kuliah",
      value: mkResult.total || mkResult.data?.length || 0,
      accent: "border-amber-500 text-amber-600",
    },
    {
      label: "Total Kelas",
      value: kelasResult.total || kelasResult.data?.length || 0,
      accent: "border-purple-600 text-purple-600",
    },
  ];

  if (isLoading) {
    return (
      <div className="p-6 text-center text-gray-500">
        Memuat data visualisasi dashboard...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Dashboard */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-800">Dashboard Akademik</h2>
        <p className="text-sm text-gray-500 mt-1">
          Ringkasan Statistik & Visualisasi Data dengan Recharts dan React Query
        </p>
      </div>

      {/* Kartu Ringkasan Data */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card) => (
          <div
            key={card.label}
            className={`bg-white p-5 rounded-lg shadow-sm border-l-4 ${card.accent}`}
          >
            <p className="text-sm text-gray-500 font-medium">{card.label}</p>
            <p className="text-3xl font-bold mt-2">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Baris 1: BarChart & PieChart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: BarChart - Mahasiswa per Fakultas */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-1">
            Jumlah Mahasiswa per Fakultas
          </h3>
          <p className="text-xs text-gray-500 mb-4">
            Perbandingan distribusi mahasiswa aktif di tiap fakultas (Bar Chart)
          </p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={students}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="faculty" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar
                dataKey="count"
                name="Jumlah Mahasiswa"
                fill="#2563EB"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Chart 2: PieChart - Rasio Gender Mahasiswa */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-1">
            Rasio Gender Mahasiswa
          </h3>
          <p className="text-xs text-gray-500 mb-4">
            Proporsi perbandingan mahasiswa laki-laki dan perempuan (Pie Chart)
          </p>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={genderRatio}
                dataKey="count"
                nameKey="gender"
                cx="50%"
                cy="50%"
                outerRadius={95}
                label
              >
                {genderRatio.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Baris 2: LineChart & RadarChart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 3: LineChart - Tren Pendaftaran Mahasiswa + Filter Tahun */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex flex-wrap justify-between items-start gap-2 mb-4">
            <div>
              <h3 className="text-lg font-bold text-gray-800">
                Tren Pendaftaran Mahasiswa
              </h3>
              <p className="text-xs text-gray-500">
                Pertumbuhan jumlah mahasiswa baru per tahun (Line Chart)
              </p>
            </div>
            <select
              value={minYear}
              onChange={(e) => setMinYear(e.target.value)}
              className="border border-gray-300 rounded px-2.5 py-1 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Semua Tahun</option>
              <option value="2021">2021 ke atas</option>
              <option value="2022">2022 ke atas</option>
            </select>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={filteredRegistrations}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="total"
                name="Total Pendaftar"
                stroke="#10B981"
                strokeWidth={3}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Chart 4: RadarChart - Sebaran Nilai per Jurusan */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-1">
            Sebaran Nilai Mahasiswa per Jurusan
          </h3>
          <p className="text-xs text-gray-500 mb-4">
            Perbandingan perolehan nilai A, B, dan C antar program studi (Radar Chart)
          </p>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart
              cx="50%"
              cy="50%"
              outerRadius="75%"
              data={gradeDistribution}
            >
              <PolarGrid />
              <PolarAngleAxis dataKey="subject" />
              <PolarRadiusAxis />
              <Radar
                name="Nilai A"
                dataKey="A"
                stroke="#2563EB"
                fill="#2563EB"
                fillOpacity={0.5}
              />
              <Radar
                name="Nilai B"
                dataKey="B"
                stroke="#10B981"
                fill="#10B981"
                fillOpacity={0.35}
              />
              <Radar
                name="Nilai C"
                dataKey="C"
                stroke="#F59E0B"
                fill="#F59E0B"
                fillOpacity={0.25}
              />
              <Tooltip />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Baris 3: AreaChart - Jabatan Fungsional / Pangkat Dosen */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-1">
          Distribusi Jabatan Fungsional Dosen
        </h3>
        <p className="text-xs text-gray-500 mb-4">
          Komposisi jumlah dosen berdasarkan jenjang kepangkatan akademik (Area Chart)
        </p>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={lecturerRanks}>
            <defs>
              <linearGradient id="colorLecturer" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="rank" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Area
              type="monotone"
              dataKey="count"
              name="Jumlah Dosen"
              stroke="#8B5CF6"
              fillOpacity={1}
              fill="url(#colorLecturer)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}