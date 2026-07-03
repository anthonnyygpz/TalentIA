import { useRef, useState, useCallback } from "react";
import * as XLSX from "xlsx";
import { UploadCloud, FileSpreadsheet, X, CheckCircle2, AlertCircle } from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface EmpleadoRow {
  id: string;
  dailyrate: number;
  environmentsatisfaction: number;
  hourlyrate: number;
  jobinvolvement: number;
  joblevel: number;
  jobsatisfaction: number;
  monthlyincome: number;
  monthlyrate: number;
  numcompaniesworked: number;
  overtime: number;
  percentsalaryhike: number;
  performancerating: number;
  relationshipsatisfaction: number;
  trainingtimeslastyear: number;
  worklifebalance: number;
  yearsatcompany: number;
  yearsincurrentrole: number;
  yearssincelastpromotion: number;
  yearswithcurrmanager: number;
  businesstravel_travel_frequently: number;
  businesstravel_travel_rarely: number;
  department_research_and_development: number;
  department_sales: number;
  jobrole_human_resources: number;
  jobrole_laboratory_technician: number;
  jobrole_manager: number;
  jobrole_manufacturing_director: number;
  jobrole_research_director: number;
  jobrole_research_scientist: number;
  jobrole_sales_executive: number;
  jobrole_sales_representative: number;
}

// ─── Required columns (must match the JSON schema) ───────────────────────────
const REQUIRED_COLUMNS: (keyof EmpleadoRow)[] = [
  "id",
  "dailyrate",
  "environmentsatisfaction",
  "hourlyrate",
  "jobinvolvement",
  "joblevel",
  "jobsatisfaction",
  "monthlyincome",
  "monthlyrate",
  "numcompaniesworked",
  "overtime",
  "percentsalaryhike",
  "performancerating",
  "relationshipsatisfaction",
  "trainingtimeslastyear",
  "worklifebalance",
  "yearsatcompany",
  "yearsincurrentrole",
  "yearssincelastpromotion",
  "yearswithcurrmanager",
  "businesstravel_travel_frequently",
  "businesstravel_travel_rarely",
  "department_research_and_development",
  "department_sales",
  "jobrole_human_resources",
  "jobrole_laboratory_technician",
  "jobrole_manager",
  "jobrole_manufacturing_director",
  "jobrole_research_director",
  "jobrole_research_scientist",
  "jobrole_sales_executive",
  "jobrole_sales_representative",
];

// ─── Props ────────────────────────────────────────────────────────────────────
interface FileUploadButtonProps {
  onDataParsed: (empleados: EmpleadoRow[]) => void;
  disabled?: boolean;
}

// ─── State types ──────────────────────────────────────────────────────────────
type UploadStatus = "idle" | "parsing" | "success" | "error";

// ─── Component ────────────────────────────────────────────────────────────────
const FileUploadButton = ({ onDataParsed, disabled = false }: FileUploadButtonProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [fileName, setFileName] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [rowCount, setRowCount] = useState<number>(0);
  const [isDragging, setIsDragging] = useState(false);

  // ── Parse workbook ────────────────────────────────────────────────────────
  const parseWorkbook = useCallback(
    (file: File) => {
      setStatus("parsing");
      setErrorMsg(null);
      setFileName(file.name);

      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: "array" });

          // Use first sheet
          const sheetName = workbook.SheetNames[0];
          const sheet = workbook.Sheets[sheetName];

          // Convert to JSON (raw: false = format dates, defval = "" for empty cells)
          const rawRows: Record<string, unknown>[] = XLSX.utils.sheet_to_json(sheet, {
            defval: "",
          });

          if (rawRows.length === 0) {
            throw new Error("El archivo no contiene filas de datos.");
          }

          // Normalize column headers (lowercase + trim)
          const normalized = rawRows.map((row) => {
            const entry: Record<string, unknown> = {};
            for (const key of Object.keys(row)) {
              entry[key.trim().toLowerCase().replace(/\s+/g, "_")] = row[key];
            }
            return entry;
          });

          // Validate required columns exist in at least the first row
          const firstRowKeys = Object.keys(normalized[0]);
          const missingCols = REQUIRED_COLUMNS.filter((col) => !firstRowKeys.includes(col));

          if (missingCols.length > 0) {
            throw new Error(
              `Columnas faltantes: ${missingCols.slice(0, 5).join(", ")}${
                missingCols.length > 5 ? ` y ${missingCols.length - 5} más` : ""
              }`
            );
          }

          // Cast rows to EmpleadoRow
          const empleados: EmpleadoRow[] = normalized.map((row, idx) => {
            const emp: Partial<EmpleadoRow> = {};
            for (const col of REQUIRED_COLUMNS) {
              if (col === "id") {
                emp[col] = String(row[col] ?? `EMP_${String(idx + 1).padStart(3, "0")}`);
              } else {
                emp[col] = Number(row[col] ?? 0) as never;
              }
            }
            return emp as EmpleadoRow;
          });

          setRowCount(empleados.length);
          setStatus("success");
          onDataParsed(empleados);
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Error desconocido al leer el archivo.";
          setErrorMsg(msg);
          setStatus("error");
        }
      };

      reader.onerror = () => {
        setErrorMsg("No se pudo leer el archivo.");
        setStatus("error");
      };

      reader.readAsArrayBuffer(file);
    },
    [onDataParsed]
  );

  // ── File input change ─────────────────────────────────────────────────────
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) parseWorkbook(file);
    // Reset input so same file can be re-uploaded
    e.target.value = "";
  };

  // ── Drag & Drop ───────────────────────────────────────────────────────────
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) parseWorkbook(file);
  };

  // ── Clear ─────────────────────────────────────────────────────────────────
  const handleClear = () => {
    setStatus("idle");
    setFileName(null);
    setErrorMsg(null);
    setRowCount(0);
  };

  // ── Status helpers ────────────────────────────────────────────────────────
  const isDisabled = disabled || status === "parsing";

  const borderColor = isDragging
    ? "border-violet-400"
    : status === "success"
    ? "border-emerald-500"
    : status === "error"
    ? "border-red-500"
    : "border-slate-600";

  const bgColor = isDragging
    ? "bg-violet-950/30"
    : status === "success"
    ? "bg-emerald-950/20"
    : status === "error"
    ? "bg-red-950/20"
    : "bg-slate-900/40";

  return (
    <div className="w-full max-w-lg">
      {/* ── Hidden file input ── */}
      <input
        ref={inputRef}
        id="file-upload-input"
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={handleChange}
        disabled={isDisabled}
        aria-label="Subir archivo Excel o CSV"
      />

      {/* ── Drop zone ── */}
      <div
        role="button"
        tabIndex={isDisabled ? -1 : 0}
        aria-disabled={isDisabled}
        onClick={() => !isDisabled && inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && !isDisabled && inputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={[
          "relative flex flex-col items-center justify-center gap-3",
          "border-2 border-dashed rounded-2xl p-6 cursor-pointer",
          "transition-all duration-300 ease-in-out select-none",
          "backdrop-blur-sm",
          borderColor,
          bgColor,
          isDisabled ? "opacity-50 cursor-not-allowed" : "hover:border-violet-400 hover:bg-violet-950/20",
        ].join(" ")}
        style={{ minHeight: "160px" }}
      >
        {/* ── Parsing spinner ── */}
        {status === "parsing" && (
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-slate-400 font-medium">Procesando archivo…</p>
          </div>
        )}

        {/* ── Idle state ── */}
        {status === "idle" && (
          <>
            <div
              className={[
                "flex items-center justify-center w-14 h-14 rounded-xl",
                "bg-gradient-to-br from-violet-600 to-indigo-700",
                "shadow-lg shadow-violet-900/50",
                "transition-transform duration-200",
                isDragging ? "scale-110" : "group-hover:scale-105",
              ].join(" ")}
            >
              <UploadCloud className="w-7 h-7 text-white" strokeWidth={1.8} />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-slate-200">
                {isDragging ? "Suelta el archivo aquí" : "Arrastra tu archivo aquí"}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                o{" "}
                <span className="text-violet-400 underline underline-offset-2 cursor-pointer">
                  haz clic para seleccionar
                </span>
              </p>
              <p className="text-xs text-slate-600 mt-2">Formatos soportados: .xlsx · .xls · .csv</p>
            </div>
          </>
        )}

        {/* ── Success state ── */}
        {status === "success" && fileName && (
          <>
            <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 shadow-lg shadow-emerald-900/50">
              <FileSpreadsheet className="w-7 h-7 text-white" strokeWidth={1.8} />
            </div>
            <div className="text-center">
              <div className="flex items-center gap-2 justify-center">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <p className="text-sm font-semibold text-emerald-300">Archivo cargado exitosamente</p>
              </div>
              <p className="text-xs text-slate-400 mt-1 max-w-xs truncate" title={fileName}>
                {fileName}
              </p>
              <p className="text-xs text-emerald-500 mt-1">
                {rowCount} empleado{rowCount !== 1 ? "s" : ""} detectado{rowCount !== 1 ? "s" : ""}
              </p>
            </div>

            {/* Clear button */}
            <button
              id="file-upload-clear"
              onClick={(e) => {
                e.stopPropagation();
                handleClear();
              }}
              className="absolute top-3 right-3 p-1 rounded-lg bg-slate-700/60 hover:bg-slate-600 text-slate-400 hover:text-white transition-colors"
              title="Eliminar archivo"
              aria-label="Eliminar archivo cargado"
            >
              <X className="w-4 h-4" />
            </button>
          </>
        )}

        {/* ── Error state ── */}
        {status === "error" && (
          <>
            <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-red-600 to-rose-700 shadow-lg shadow-red-900/50">
              <AlertCircle className="w-7 h-7 text-white" strokeWidth={1.8} />
            </div>
            <div className="text-center">
              <div className="flex items-center gap-2 justify-center">
                <p className="text-sm font-semibold text-red-300">Error al procesar el archivo</p>
              </div>
              {errorMsg && (
                <p className="text-xs text-red-400 mt-1 max-w-xs">{errorMsg}</p>
              )}
              <p className="text-xs text-slate-500 mt-2">Haz clic para intentar de nuevo</p>
            </div>

            {/* Retry clear */}
            <button
              id="file-upload-retry-clear"
              onClick={(e) => {
                e.stopPropagation();
                handleClear();
              }}
              className="absolute top-3 right-3 p-1 rounded-lg bg-slate-700/60 hover:bg-slate-600 text-slate-400 hover:text-white transition-colors"
              title="Limpiar error"
              aria-label="Limpiar estado de error"
            >
              <X className="w-4 h-4" />
            </button>
          </>
        )}
      </div>

      {/* ── Helper text ── */}
      <p className="text-xs text-slate-600 mt-2 text-center">
        El archivo debe contener las columnas del esquema de empleados.
      </p>
    </div>
  );
};

export default FileUploadButton;
