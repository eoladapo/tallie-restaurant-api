export interface CreateRestaurantDTO {
  name: string;
  opening_time: string;
  closing_time: string;
  total_tables: number;
  peak_hours_start?: string;
  peak_hours_end?: string;
  peak_hours_max_duration?: number;
}
