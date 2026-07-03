import { sileo } from "sileo";

export const useModelStatus = () => {
  const fetchStatus = async () => {
    const response = await fetch("http://localhost:5000/api/model/status", {
      method: "GET",
    });
    if (!response.ok) throw new Error("Error en el servidor");
    return response.json();
  };

  const handleModelStatus = async () => {
    fetchStatus().then((data) => {
      if (data.entrenado) {
        sileo.success({ title: "Entrenamiento listo", description: "El modelo esta listo para ser usado." });
        return;
      }
      else {
        sileo.error({ title: "Entrenamiento no listo", description: "El modelo no esta listo para ser usado." });
      }
      return data;
    })
      .catch((err) => {
        sileo.error({ title: "Error al consultar el modelo.", description: err.message });
      });
  };

  const handleModelReset = async () => {
    await fetch("http://localhost:5000/api/model/reset", { method: "DELETE" }).then((res) => {
      if (!res.ok) throw new Error("Error en el servidor");

      sileo.info({ title: "Modelo eliminado", description: "El modelo ha sido eliminado." });
      return;
    }).catch((err) => {
      sileo.error({ title: "Error al eliminar el modelo.", description: err.message });
    });
  };

  return { handleModelStatus, handleModelReset }
}
