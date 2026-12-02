export interface Profile {
  user_id: string;
  fullName: string;
  email: string;
  countryCode?: string;
  phone: string;
  address: string;
  profilePicture: string;
  code?: string;
}

export interface ProfileResponse {
  success: boolean;
  code: number;
  message: string;
  data: Profile;
}

export type UpdateProfileResponse = ProfileResponse;

export type UpdateProfilePayload = Partial<Omit<Profile, "user_id">>;
