import { Users } from "lucide-react";

export const EmptyState = () => (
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
