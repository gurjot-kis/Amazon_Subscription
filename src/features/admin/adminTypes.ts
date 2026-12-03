export interface AdminItem {
  _id: string;
  user_id: string;
  fullName: string;
  email: string;
  countryCode: string;
  phone: string;
  address: string;
  profilePicture: string;
  status: number;
}

export interface AdminPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface AdminListParams {
  search?: string;
  status?: number | string;
  page?: number;
  limit?: number;
}

export interface AdminListData {
  admins: AdminItem[];
  pagination: AdminPagination;
}

export interface AdminListResponse {
  success: boolean;
  code: number;
  message: string;
  data: AdminListData;
}

export interface AdminDetailResponse {
  success: boolean;
  code: number;
  message: string;
  data: AdminItem;
}

export interface CreateAdminPayload {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  countryCode: string;
  address: string;
  profilePicture?: File | string | null;
}

export type CreateAdminResponse = AdminDetailResponse;

export interface UpdateAdminRequest {
  id: string;
  payload: FormData | Partial<CreateAdminPayload>;
}

export type UpdateAdminResponse = AdminDetailResponse;

export type ToggleAdminStatusResponse = AdminDetailResponse;

export interface DeleteAdminData {
  user_id: string;
}

export interface DeleteAdminResponse {
  success: boolean;
  code: number;
  message: string;
  data: DeleteAdminData;
}
