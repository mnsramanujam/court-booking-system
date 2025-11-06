export interface Court {
  court_id: number;
  court_name: string;
  is_available: boolean;
  restriction_reason?: string;
  created_at: Date;
  updated_at: Date;
}

export interface CreateCourtDTO {
  court_name: string;
  is_available?: boolean;
}

export interface UpdateCourtDTO {
  court_name?: string;
  is_available?: boolean;
  restriction_reason?: string;
}
