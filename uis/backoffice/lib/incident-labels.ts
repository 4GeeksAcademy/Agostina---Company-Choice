import type { Category, Country, IncidentStatus, InvalidCause, Score } from "@/types/incidents";

export const categoryLabels: Record<Category, string> = {
  LOST_PARCEL: "Paquete perdido",
  DELAYED_DELIVERY: "Entrega retrasada",
  WRONG_ADDRESS: "Dirección incorrecta",
  RETURN_REQUEST: "Solicitud de devolución",
  DAMAGE: "Producto dañado",
};

export const statusLabels: Record<IncidentStatus, string> = {
  OPEN: "Abiertas",
  CLOSED: "Cerradas",
  DISCARDED: "Descartadas",
};

export const countryLabels: Record<Country, string> = {
  US: "Estados Unidos",
  ES: "España",
};

export const scoreLabels: Record<Score, string> = {
  "1": "Muy insatisfecho",
  "2": "Insatisfecho",
  "3": "Neutral",
  "4": "Satisfecho",
  "5": "Muy satisfecho",
};

export const causeLabels: Record<InvalidCause, string> = {
  incident_id_missing: "Identificador ausente",
  incident_id_invalid: "Identificador con formato incorrecto",
  incident_id_duplicate: "Identificador duplicado",
  date_missing: "Fecha ausente",
  date_invalid: "Fecha inválida",
  country_missing: "País ausente",
  country_invalid: "País inválido",
  customer_type_missing: "Tipo de cliente ausente",
  customer_type_invalid: "Tipo de cliente inválido",
  tracking_number_missing: "Número de seguimiento ausente",
  tracking_number_invalid: "Número de seguimiento demasiado corto",
  carrier_missing: "Transportista ausente",
  carrier_unknown: "Transportista desconocido",
  carrier_country_mismatch: "Transportista incompatible con el país",
  category_missing: "Categoría ausente",
  category_invalid: "Categoría inválida",
  description_missing: "Descripción ausente",
  description_too_short: "Descripción demasiado corta",
  status_missing: "Estado ausente",
  status_invalid: "Estado inválido",
  customer_email_missing: "Correo del cliente ausente",
  customer_email_invalid: "Correo del cliente inválido",
  satisfaction_score_missing_closed: "Incidencia cerrada sin puntuación",
  satisfaction_score_invalid_integer: "Puntuación no entera",
  satisfaction_score_out_of_range: "Puntuación fuera de rango",
};