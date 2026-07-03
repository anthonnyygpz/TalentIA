import { useRef, useState } from "react";
import { useValidData } from "../hooks/useValidData";
import { sileo } from "sileo";
import { FileSpreadsheet, X, Upload } from "lucide-react";
import { ActionButton } from "./ActionButton";
import type { ApiResponse } from "../interfaces/ApiResponse.type";

interface FileUploadPanelProps {
  title: string;
  endpoint: string;
  fieldName: string;
  submitLabel: string;
  submittingLabel: string;
  loadingToast: string;
  successToast: string;
  onClose: () => void;
  onSuccess: (json: any) => void;
}

export const FileUploadPanel = ({
  title,
  endpoint,
  fieldName,
  submitLabel,
  submittingLabel,
  loadingToast,
  successToast,
  onClose,
  onSuccess,
}: FileUploadPanelProps) => {
  const { isValidDataFile } = useValidData();

  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = `file-input-${title.toLowerCase().replace(/\s+/g, "-")}`;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (!isValidDataFile(selected)) {
      sileo.error({ title: "Formato no soportado. Usa CSV, XLSX o XLS." });
      e.target.value = "";
      return;
    }

    setFile(selected);
  };

  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (!dropped) return;

    if (!isValidDataFile(dropped)) {
      sileo.error({ title: "Formato no soportado. Usa CSV, XLSX o XLS." });
      return;
    }

    setFile(dropped);
  };

  const handleCancel = () => {
    setFile(null);
    onClose();
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleSubmit = async () => {
    if (!file) {
      sileo.error({ title: "Selecciona un archivo primero." });
      return;
    }

    const formData = new FormData();
    formData.append(fieldName, file);

    setSubmitting(true);
    try {
      const json = await sileo.promise(
        fetch(endpoint, {
          method: "POST",
          body: formData,
        }).then(async (res) => {
          const data: ApiResponse = await res.json();
          if (!res.ok || !data.success) throw new Error(data.error || data.message || "Error al entrenar el modelo.");

          return data.data;
        }),
        {
          loading: { title: loadingToast },
          success: { title: successToast },
          error: (err: unknown) => {
            const errorMessage = err instanceof Error ? err.message : "Ocurrio un error desconocido.";
            return { title: errorMessage }
          }
        }
      );
      onSuccess(json);
      setFile(null);
      onClose();
      if (inputRef.current) inputRef.current.value = "";
    } catch {
      // el toast.promise ya notificó el error
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="card px-5 py-5 mb-8 animate-fade-in"
      style={{ border: "1px solid #e5e7eb" }}
    >
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-medium text-gray-400 uppercase tracking-widest">
          {title}
        </p>
        <button
          onClick={handleCancel}
          className="text-gray-300 hover:text-gray-500 transition-colors"
          aria-label="Cerrar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <label
        htmlFor={inputId}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className="flex flex-col items-center justify-center gap-2 py-10 rounded-lg cursor-pointer transition-colors duration-150"
        style={{
          border: `1.5px dashed ${isDragging ? "#a78bfa" : "#e5e7eb"}`,
          background: isDragging ? "#f5f3ff" : "#fafafa",
        }}
      >
        <FileSpreadsheet className="w-6 h-6 text-gray-300" strokeWidth={1.5} />
        <span className="text-sm text-gray-600 font-medium">
          {file ? file.name : "Selecciona un archivo CSV, XLSX o XLS"}
        </span>
        <span className="text-xs text-gray-300">
          {file ? `${(file.size / 1024).toFixed(1)} KB` : "o arrástralo aquí"}
        </span>
        <input
          id={inputId}
          ref={inputRef}
          type="file"
          accept=".csv,.xlsx,.xls"
          onChange={handleFileChange}
          className="hidden"
        />
      </label>

      <div className="flex justify-end gap-2 mt-4">
        <ActionButton
          onClick={handleCancel}
          icon={<X className="w-4 h-4" />}
          label="Cancelar"
          variant="default"
        />
        <ActionButton
          onClick={handleSubmit}
          disabled={!file || submitting}
          icon={<Upload className="w-4 h-4" />}
          label={submitting ? submittingLabel : submitLabel}
          variant="success"
        />
      </div>
    </div>
  );
};
