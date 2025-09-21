export const petStatusEnToEs = {
  "available": "disponible",
    "in process": "en proceso",
  "adopted": "adoptado"
};

export const petStatusEsToEn = {
  "disponible": "available",
  "en proceso": "in process",
  "adoptado": "adopted"
};

export const adoptionStatusEnToEs = {
  "pending": "pendiente",
  "rejected": "rechazada",
  "approved": "aprobada"
};

export const adoptionStatusEsToEn = {
  "pendiente": "pending",
  "rechazada": "rejected",
  "aprobada": "approved"
};

export function toPetStatusEs(status) {
  const normalized = String(status).toLowerCase().replace(/adoptada/, "adoptado");
  return petStatusEnToEs[normalized] || normalized;
}
export function toPetStatusEn(status) {
  return petStatusEsToEn[status] || status;
}
export function toAdoptionStatusEs(status) {
  const normalized = String(status).toLowerCase().replace(/aprobado/, "aprobada").replace(/rechazado/, "rechazada");
  return adoptionStatusEnToEs[normalized] || normalized;
}
export function toAdoptionStatusEn(status) {
  return adoptionStatusEsToEn[status] || status;
}
