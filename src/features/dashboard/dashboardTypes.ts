export interface DashboardData {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalEarning: string;
}

export interface GetDashboardResponse {
  success: boolean;
  code: number;
  message: string;
  data: DashboardData;
}

// Owner Dashboard Types
export interface OwnerDashboardData {
  totalAdmins: number;
  subscribedAdmins: number;
  unsubscribedAdmins: number;
}

export interface GetOwnerDashboardResponse {
  success: boolean;
  code: number;
  message: string;
  data: OwnerDashboardData;
}
