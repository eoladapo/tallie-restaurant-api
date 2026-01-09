export interface AvailableTable {
  id: string;
  table_number: string;
  capacity: number;
}

export interface TimeSlot {
  start_time: string;
  end_time: string;
  available_tables: number;
}

export interface AvailabilityResult {
  available: boolean;
  tables: AvailableTable[];
  suggested_times?: TimeSlot[];
}
