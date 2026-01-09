export interface CreateReservationDTO {
  customer_name: string;
  phone: string;
  party_size: number;
  date_time: string;
  duration?: number;
}

export interface ModifyReservationDTO {
  customer_name?: string;
  phone?: string;
  party_size?: number;
  date_time?: string;
  duration?: number;
}
