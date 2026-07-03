import { SearchIcon, Brain, Activity, Trash2, Zap, } from "lucide-react";
import { useState, useMemo } from "react";
import Badge from "../components/Badge";
import type { PredictionResult } from "../interfaces/PredictResult.type";
import { ActionButton } from "../components/ActionButton";
import { StatCard } from "../components/StatCard";
import { EmptyState } from "../components/EmptyState";
import { Divider } from "../components/Divider";
import { FileUploadPanel } from "../components/FileUploadPanel";
import { useModelStatus } from "../hooks/useModelStatus";

const HomePage = () => {
  const { handleModelStatus, handleModelReset } = useModelStatus();
  const [data, setData] = useState<PredictionResult[]>([]);
  const [search, setSearch] = useState("");

  // Solo un panel abierto a la vez: "train" | "predict" | null
  const [activePanel, setActivePanel] = useState<"train" | "predict" | null>(null);

  const togglePanel = (panel: "train" | "predict") => {
    setActivePanel((prev) => (prev === panel ? null : panel));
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
      <section aria-label="Control del modelo" className="mb-8">
        <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-3">
          Modelo
        </p>
        <div className="flex flex-wrap gap-2">
          <ActionButton
            onClick={() => togglePanel("train")}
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
            onClick={() => togglePanel("predict")}
            icon={<Zap className="w-4 h-4" />}
            label="Predecir"
            variant="accent"
          />
        </div>
      </section>

      {/* ── Training File Panel ──────────────────────────────────────────── */}
      {activePanel === "train" && (
        <FileUploadPanel
          title="Archivo de entrenamiento"
          endpoint="http://localhost:5000/api/train"
          fieldName="file"
          submitLabel="Entrenar con archivo"
          submittingLabel="Entrenando..."
          loadingToast="Entrenando modelo..."
          successToast="Entrenamiento completado."
          onClose={() => setActivePanel(null)}
          onSuccess={() => { }}
        />
      )}

      {/* ── Prediction File Panel ────────────────────────────────────────── */}
      {activePanel === "predict" && (
        <FileUploadPanel
          title="Archivo para predicción"
          endpoint="http://localhost:5000/api/predict"
          fieldName="file"
          submitLabel="Predecir con archivo"
          submittingLabel="Calculando..."
          loadingToast="Calculando predicciones..."
          successToast="Predicción completada."
          onClose={() => setActivePanel(null)}
          onSuccess={(json) => setData(json?.resultados || [])}
        />
      )}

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
