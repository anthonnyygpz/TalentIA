import { SearchIcon, Brain, Activity, Trash2, Zap, Users } from "lucide-react";
import { useState, useMemo } from "react";
import Badge from "../../../core/components/Badge";
import toast from "react-hot-toast";
import FileUploadButton, { type EmpleadoRow } from "../components/FileUploadButton";

interface PredictionResult {
  id: string;
  recomendacion: string;
  probabilidad_abandono_pct: string;
  riesgo: string;
}

interface ActionButtonProps {
  onClick: () => void;
  disabled?: boolean;
  icon: React.ReactNode;
  label: string;
  variant: "default" | "success" | "danger" | "accent";
}

const variantStyles: Record<
  string,
  { bg: string; hoverBg: string; text: string; border: string }
> = {
  default: {
    bg: "#ffffff",
    hoverBg: "#f3f4f6",
    text: "#374151",
    border: "#e5e7eb",
  },
  success: {
    bg: "#f0fdf4",
    hoverBg: "#dcfce7",
    text: "#166534",
    border: "#bbf7d0",
  },
  danger: {
    bg: "#fef2f2",
    hoverBg: "#fee2e2",
    text: "#b91c1c",
    border: "#fecaca",
  },
  accent: {
    bg: "#f5f3ff",
    hoverBg: "#ede9fe",
    text: "#5b21b6",
    border: "#ddd6fe",
  },
};

const ActionButton = ({
  onClick,
  disabled = false,
  icon,
  label,
  variant,
}: ActionButtonProps) => {
  const s = variantStyles[variant];

  return (
    <button
      id={`btn-${label.toLowerCase().replace(/\s+/g, "-")}`}
      onClick={onClick}
      disabled={disabled}
      className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed"
      style={{
        background: s.bg,
        color: s.text,
        border: `1px solid ${s.border}`,
      }}
      onMouseEnter={(e) => {
        if (!disabled) (e.currentTarget as HTMLButtonElement).style.background = s.hoverBg;
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = s.bg;
      }}
    >
      <span className="w-4 h-4 shrink-0">{icon}</span>
      {label}
    </button>
  );
};

// ─── Stat Card ─────────────────────────────────────────────────────────────
const StatCard = ({
  label,
  value,
  color,
}: {
  label: string;
  value: string | number;
  color: string;
}) => (
  <div className="card px-5 py-4 animate-fade-in">
    <p className="text-xs text-gray-400 mb-1 font-medium">{label}</p>
    <p className="text-2xl font-semibold" style={{ color }}>
      {value}
    </p>
  </div>
);

// ─── Empty State ───────────────────────────────────────────────────────────
const EmptyState = () => (
  <div className="card flex flex-col items-center justify-center py-16 animate-fade-in">
    <div
      className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
      style={{ background: "#f3f4f6" }}
    >
      <Users className="w-6 h-6 text-gray-400" strokeWidth={1.5} />
    </div>
    <p className="text-gray-500 text-sm font-medium mb-1">Sin resultados</p>
    <p className="text-gray-400 text-sm text-center max-w-xs leading-relaxed">
      Carga un archivo o usa los datos de muestra y presiona{" "}
      <span className="text-violet-600 font-medium">Predecir</span>.
    </p>
  </div>
);

// ─── Divider ───────────────────────────────────────────────────────────────
const Divider = () => (
  <div className="border-t border-gray-100 my-8" />
);

// ─── Main Page ─────────────────────────────────────────────────────────────
const HomePage = () => {
  const [data, setData] = useState<PredictionResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadedEmployees, setUploadedEmployees] = useState<EmpleadoRow[] | null>(null);
  const [search, setSearch] = useState("");

  // ── API handlers ────────────────────────────────────────────────────────
  const handleTrain = async () => {
    await toast.promise(
      fetch("http://localhost:5000/api/train", { method: "POST" }),
      {
        loading: "Entrenando modelo...",
        success: "Entrenamiento completado.",
        error: "Error al entrenar el modelo.",
      }
    );
  };

  const fetchStatus = async () => {
    const response = await fetch("http://localhost:5000/api/model/status", {
      method: "GET",
    });
    if (!response.ok) throw new Error("Error en el servidor");
    return response.json();
  };

  const handleModelStatus = async () => {
    await toast.promise(fetchStatus(), {
      loading: "Consultando estado...",
      success: (d) => (d.entrenado ? "Modelo listo" : "Sin entrenamiento"),
      error: "Error al consultar el modelo.",
    });
  };

  const handleModelReset = async () => {
    await toast.promise(
      fetch("http://localhost:5000/api/model/reset", { method: "DELETE" }),
      {
        loading: "Eliminando modelo...",
        success: "Modelo eliminado.",
        error: "Error al eliminar el modelo.",
      }
    );
  };

  const handlePredict = async () => {
    setLoading(true);
    try {
      const empleadosPayload: EmpleadoRow[] = uploadedEmployees;

      const response = await fetch("http://localhost:5000/api/predict", {
        method: "POST",
        body: JSON.stringify({ empleados: empleadosPayload }),
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) throw new Error("Fallo en la comunicación con la API");

      const result = await response.json();
      toast.success("Predicción completada.");
      setData(result["resultados"] || []);
    } catch (error) {
      console.error("Error al consumir la API:", error);
      toast.error("Error al procesar la predicción.");
    } finally {
      setLoading(false);
    }
  };

  // ── Derived stats ────────────────────────────────────────────────────────
  const stats = useMemo(() => ({
    total: data.length,
    alto: data.filter((d) => d.riesgo === "Alto").length,
    medio: data.filter((d) => d.riesgo === "Medio").length,
    bajo: data.filter((d) => d.riesgo === "Bajo").length,
  }), [data]);

  // ── Filtered data ────────────────────────────────────────────────────────
  const filteredData = useMemo(() => {
    if (!search.trim()) return data;
    const q = search.toLowerCase();
    return data.filter(
      (d) =>
        d.id.toLowerCase().includes(q) ||
        d.riesgo.toLowerCase().includes(q) ||
        d.recomendacion.toLowerCase().includes(q)
    );
  }, [data, search]);

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">

      {/* ── Header ───────────────────────────────────────────────────────── */}
      <header className="mb-10 animate-fade-in">
        <div className="flex items-center gap-2 mb-4">
          <Brain className="w-5 h-5 text-gray-400" strokeWidth={1.5} />
          <span className="text-sm text-gray-400 font-medium">TalentAI</span>
        </div>
        <h1 className="text-2xl font-semibold text-gray-900 mb-1">
          Predicción de Rotación de Personal
        </h1>
        <p className="text-sm text-gray-400 leading-relaxed">
          Analiza el riesgo de abandono y genera recomendaciones para cada empleado.
        </p>
      </header>

      {/* ── Model Controls ───────────────────────────────────────────────── */}
      <div className="flex flex-row justify-between">
        <section aria-label="Control del modelo" className="mb-8">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-3">
            Modelo
          </p>
          <div className="flex flex-wrap gap-2">
            <ActionButton
              onClick={handleTrain}
              icon={<Brain className="w-4 h-4" />}
              label="Entrenar"
              variant="success"
            />
            <ActionButton
              onClick={handleModelStatus}
              icon={<Activity className="w-4 h-4" />}
              label="Estado"
              variant="default"
            />
            <ActionButton
              onClick={handleModelReset}
              icon={<Trash2 className="w-4 h-4" />}
              label="Resetear"
              variant="danger"
            />
            <ActionButton
              onClick={handlePredict}
              disabled={loading}
              icon={<Zap className="w-4 h-4" />}
              label={loading ? "Calculando..." : "Predecir"}
              variant="accent"
            />
          </div>
        </section>


        {/* ── File Upload ───────────────────────────────────────────────────── */}
        <section aria-label="Carga de archivo" className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-widest">
              Empleados
            </p>
            {uploadedEmployees && (
              <span className="text-xs text-green-600 font-medium">
                {uploadedEmployees.length} cargados
              </span>
            )}
          </div>
          <FileUploadButton
            onDataParsed={(empleados) => {
              setUploadedEmployees(empleados);
              toast.success(`${empleados.length} empleado${empleados.length !== 1 ? "s" : ""} cargados.`);
            }}
            disabled={loading}
          />
        </section>

      </div>
      <Divider />

      {/* ── Results ───────────────────────────────────────────────────────── */}
      <section aria-label="Resultados">

        {/* Stats row — solo si hay datos */}
        {data.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            <StatCard label="Total" value={stats.total} color="#374151" />
            <StatCard label="Riesgo alto" value={stats.alto} color="#dc2626" />
            <StatCard label="Riesgo medio" value={stats.medio} color="#d97706" />
            <StatCard label="Riesgo bajo" value={stats.bajo} color="#16a34a" />
          </div>
        )}

        {/* Search */}
        {data.length > 0 && (
          <div
            className="flex items-center gap-2 mb-4 px-3 py-2 rounded-lg transition-all duration-150"
            style={{ background: "#fff", border: "1px solid #e5e7eb" }}
          >
            <SearchIcon className="w-4 h-4 text-gray-300 shrink-0" />
            <input
              id="search-results"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar empleado..."
              className="flex-1 bg-transparent border-none outline-none text-sm text-gray-700 placeholder-gray-300"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
              >
                ✕
              </button>
            )}
          </div>
        )}

        {/* Table or empty */}
        {data.length > 0 ? (
          <div className="card overflow-hidden animate-fade-in">
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr style={{ borderBottom: "1px solid #f3f4f6" }}>
                    {[
                      { key: "id", label: "ID" },
                      { key: "rec", label: "Recomendación" },
                      { key: "prob", label: "Probabilidad" },
                      { key: "nivel", label: "Nivel" },
                    ].map((col) => (
                      <th
                        key={col.key}
                        className="px-5 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider"
                      >
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-5 py-10 text-center text-sm text-gray-400">
                        Sin resultados para &ldquo;{search}&rdquo;
                      </td>
                    </tr>
                  ) : (
                    filteredData.map((item, index) => (
                      <tr
                        key={item.id ?? index}
                        className="transition-colors duration-100"
                        style={{
                          borderBottom:
                            index < filteredData.length - 1 ? "1px solid #f9fafb" : "none",
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.background = "#fafafa")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.background = "transparent")
                        }
                      >
                        {/* ID */}
                        <td className="px-5 py-3">
                          <span className="text-sm font-mono text-gray-500">
                            {item.id}
                          </span>
                        </td>

                        {/* Recomendación */}
                        <td className="px-5 py-3 max-w-xs">
                          <p className="text-sm text-gray-600 leading-relaxed">
                            {item.recomendacion}
                          </p>
                        </td>

                        {/* Probabilidad con barra */}
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2">
                            <div
                              className="w-20 h-1 rounded-full overflow-hidden"
                              style={{ background: "#f3f4f6" }}
                            >
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: item.probabilidad_abandono_pct,
                                  background:
                                    item.riesgo === "Alto"
                                      ? "#ef4444"
                                      : item.riesgo === "Medio"
                                        ? "#f59e0b"
                                        : "#22c55e",
                                }}
                              />
                            </div>
                            <span className="text-sm text-gray-500 tabular-nums">
                              {item.probabilidad_abandono_pct}
                            </span>
                          </div>
                        </td>

                        {/* Badge */}
                        <td className="px-5 py-3">
                          <Badge riesgo={item.riesgo} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Footer */}
            <div
              className="px-5 py-2.5"
              style={{ borderTop: "1px solid #f3f4f6" }}
            >
              <p className="text-xs text-gray-400">
                {filteredData.length} de {data.length} empleados
              </p>
            </div>
          </div>
        ) : (
          <EmptyState />
        )}
      </section>
    </div>
  );
};

export default HomePage;
