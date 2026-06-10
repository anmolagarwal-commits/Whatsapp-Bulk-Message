export interface Contact {
  phone: string;
  status: 'Pending' | 'Sent';
  updatedAt?: string;
}

export interface LogEntry {
  phone: string;
  status: 'Sent';
  timestamp: string;
}

export interface DashboardStats {
  total: number;
  sent: number;
  remaining: number;
  percentage: number;
}
