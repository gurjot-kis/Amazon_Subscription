export type AuthUser = {
  _id: string;
  user_id: string;
  name: string;
  email: string;
  token: string;
  role?: string;
  status?: number;
  profilePicture?: string;

  // Subscription Details
  isSubscribed: boolean;
  subscriptionExpiresAt: string | null;
  activePackageId: string | null;
  activeSubscriptionPaymentId: string | null;
};

export type LoginApiResponse = {
  success: boolean;
  code: number;
  message: string;
  data?: AuthUser;
};
