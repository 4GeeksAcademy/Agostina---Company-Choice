export type Category =
  | "LOST_PARCEL"
  | "DELAYED_DELIVERY"
  | "WRONG_ADDRESS"
  | "RETURN_REQUEST"
  | "DAMAGE";

export type IncidentStatus = "OPEN" | "CLOSED" | "DISCARDED";
export type Country = "US" | "ES";
export type Score = "1" | "2" | "3" | "4" | "5";

export type InvalidCause =
  | "incident_id_missing" | "incident_id_invalid" | "incident_id_duplicate"
  | "date_missing" | "date_invalid"
  | "country_missing" | "country_invalid"
  | "customer_type_missing" | "customer_type_invalid"
  | "tracking_number_missing" | "tracking_number_invalid"
  | "carrier_missing" | "carrier_unknown" | "carrier_country_mismatch"
  | "category_missing" | "category_invalid"
  | "description_missing" | "description_too_short"
  | "status_missing" | "status_invalid"
  | "customer_email_missing" | "customer_email_invalid"
  | "satisfaction_score_missing_closed" | "satisfaction_score_invalid_integer"
  | "satisfaction_score_out_of_range";

export type Metric = { count: number; percentage: number };

export type IncidentSummary = {
  total: number;
  valid: number;
  invalid: number;
  invalid_by_rule: Record<InvalidCause, number>;
  by_category: Record<Category, Metric>;
  by_status: Record<IncidentStatus, Metric>;
  by_country: Record<Country, Metric>;
  satisfaction: {
    closed: number;
    scored: number;
    average: number | null;
    distribution: Record<Score, number>;
  };
};