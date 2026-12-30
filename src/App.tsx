import { Navigate, Route, Routes } from "react-router-dom";
import {
  AdminProtectedRoute,
  OwnerProtectedRoute,
  VendorProtectedRoute,
} from "./components/ProtectedRoute";
import { VENDOR_ROUTES, ROUTES, OWNER_ROUTES } from "./routes";
import { CustomToaster } from "./components/common/CustomToaster";
import "./App.css";
import DashboardPage from "./pages/admin/DashboardPage";
import ProfilePage from "./pages/admin/profile/ProfilePage";
import SupportPage from "./pages/SupportPage";
import LoginPage from "./pages/LoginPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import VerifyOtpPage from "./pages/VerifyOtpPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import VendorProfilePage from "./pages/vendor/VendorProfilePage";
import VendorSupportPage from "./pages/vendor/VendorSupportPage";
import CategoryList from "./pages/admin/category/CategoryList";
import Layout from "./layout/admin/Layout";
import AddCategory from "./pages/admin/category/AddCategory";
import ProductList from "./pages/vendor/product/ProductList";
import AddProduct from "./pages/vendor/product/AddProduct";
import ProductDetails from "./pages/vendor/product/ProductDetails";
import UserList from "./pages/admin/user/UserList";
import VendorList from "./pages/admin/vendor/VendorList";
import AddVendor from "./pages/admin/vendor/AddVendor";
import VendorDashboardPage from "./pages/vendor/VendorDashboardPage";
import VendorLayout from "./layout/vendor/VendorLayout";
import VariantType from "./pages/admin/variant/VariantType";
import VariantOption from "./pages/admin/variant/VariantOption";
import AddVariantOption from "./pages/admin/variant/AddVariantOption";
import CartSettingsList from "./pages/admin/cart-settings/CartSettingsList";
import CreateCartSettings from "./pages/admin/cart-settings/CreateCartSettings";
import { default as AdminStoreList } from "./pages/admin/store/StoreList";
import { default as VendorStoreList } from "./pages/vendor/store/StoreList";
import StoreDetails from "./pages/admin/store/StoreDetails";
import AddStore from "./pages/vendor/store/AddStore";
import { default as VendorCouponList } from "./pages/vendor/coupon/CouponList";
import { default as VendorAddCoupon } from "./pages/vendor/coupon/AddCoupon";
import { default as AdminCouponList } from "./pages/admin/coupon/CouponList";
import { default as AdminAddCoupon } from "./pages/admin/coupon/AddCoupon";
import WalletSettings from "./pages/admin/wallet/WalletSettings";
import AddWalletSettings from "./pages/admin/wallet/AddWalletSettings";
import OrderList from "./pages/vendor/order/OrderList";
import OrderDetails from "./pages/vendor/order/OrderDetails";
import BannerList from "./pages/vendor/banner/BannerList";
import CreateBanner from "./pages/vendor/banner/CreateBanner";
import FaqList from "./pages/admin/faq/FaqList";
import AdminOrderList from "./pages/admin/orders/OrderList";
import VendorOrders from "./pages/admin/orders/VendorOrders";
import VendorOrderDetails from "./pages/admin/orders/VendorOrderDetails";
import OwnerLayout from "./layout/owner/OwnerLayout";
//Owner pages
import OwnerDashboard from "./pages/owner/OwnerDashboard";
import OwnerProfilePage from "./pages/owner/OwnerProfilePage";
import Subscriptions from "./pages/owner/subscription/Subscriptions";
import AdminList from "./pages/owner/admin/AdminList";
import CreateAdmin from "./pages/owner/admin/CreateAdmin";
import PlanDurations from "./pages/owner/planDuration/PlanDurations";
import AddPlanDuration from "./pages/owner/planDuration/AddPlanDuration";
import Plans from "./pages/owner/plans/Plans";
import AddPlan from "./pages/owner/plans/AddPlan";
import SubscriptionPage from "./pages/admin/subscription/SubscriptionPage";
import VendorUserList from "./pages/vendor/user/VendorUserList";
import AdminThemePage from "./pages/admin/theme/AdminThemePage";
import AdminThemeFormPage from "./pages/admin/theme/AdminThemeFormPage";
import VendorThemePage from "./pages/vendor/theme/VendorThemePage";
import VendorThemeFormPage from "./pages/vendor/theme/VendorThemeFormPage";

function App() {
  return (
    <>
      <CustomToaster />
      <Routes>
        <Route path="/" element={<Navigate to={ROUTES.login} replace />} />
        <Route path={ROUTES.login} element={<LoginPage />} />
        <Route path={ROUTES.forgotPassword} element={<ForgotPasswordPage />} />
        <Route path={ROUTES.verifyOtp} element={<VerifyOtpPage />} />
        <Route path={ROUTES.resetPassword} element={<ResetPasswordPage />} />

        <Route element={<OwnerProtectedRoute />}>
          <Route element={<OwnerLayout />}>
            <Route path={OWNER_ROUTES.dashboard} element={<OwnerDashboard />} />
            <Route path={OWNER_ROUTES.profile} element={<OwnerProfilePage />} />
            <Route path={OWNER_ROUTES.admin} element={<AdminList />} />
            <Route path={OWNER_ROUTES.addAdmin} element={<CreateAdmin />} />
            <Route path={OWNER_ROUTES.editAdmin} element={<CreateAdmin />} />
            <Route
              path={OWNER_ROUTES.subscription}
              element={<Subscriptions />}
            />
            <Route
              path={OWNER_ROUTES.planDuration}
              element={<PlanDurations />}
            />
            <Route
              path={OWNER_ROUTES.addPlanDuration}
              element={<AddPlanDuration />}
            />
            <Route
              path={OWNER_ROUTES.editPlanDuration}
              element={<AddPlanDuration />}
            />

            <Route path={OWNER_ROUTES.plans} element={<Plans />} />
            <Route path={OWNER_ROUTES.addPlan} element={<AddPlan />} />
            <Route path={OWNER_ROUTES.editPlan} element={<AddPlan />} />
          </Route>
        </Route>

        <Route element={<AdminProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path={ROUTES.dashboard} element={<DashboardPage />} />

            <Route path={ROUTES.categories} element={<CategoryList />} />
            <Route path={ROUTES.addCategory} element={<AddCategory />} />
            <Route path={ROUTES.editCategory} element={<AddCategory />} />

            <Route path={ROUTES.profile} element={<ProfilePage />} />
            <Route path={ROUTES.users} element={<UserList />} />

            <Route path={ROUTES.vendors} element={<VendorList />} />
            <Route path={ROUTES.vendorCreate} element={<AddVendor />} />
            <Route path={ROUTES.vendorEdit} element={<AddVendor />} />

            <Route path={ROUTES.variantType} element={<VariantType />} />
            <Route path={ROUTES.variantOption} element={<VariantOption />} />
            <Route
              path={ROUTES.addVariantOption}
              element={<AddVariantOption />}
            />
            <Route
              path={ROUTES.editVariantOption}
              element={<AddVariantOption />}
            />

            <Route path={ROUTES.cartSettings} element={<CartSettingsList />} />
            <Route
              path={ROUTES.addCartSettings}
              element={<CreateCartSettings />}
            />
            <Route
              path={ROUTES.editCartSettings}
              element={<CreateCartSettings />}
            />

            <Route path={ROUTES.stores} element={<AdminStoreList />} />
            <Route path={ROUTES.storeDetails} element={<StoreDetails />} />

            <Route path={ROUTES.couponList} element={<AdminCouponList />} />
            <Route path={ROUTES.addCoupon} element={<AdminAddCoupon />} />
            <Route path={ROUTES.editCoupon} element={<AdminAddCoupon />} />

            <Route path={ROUTES.walletSettings} element={<WalletSettings />} />
            <Route
              path={ROUTES.addWalletSetings}
              element={<AddWalletSettings />}
            />
            <Route
              path={ROUTES.editWalletSetings}
              element={<AddWalletSettings />}
            />

            <Route path={ROUTES.faqlist} element={<FaqList />} />

            <Route path={ROUTES.orders} element={<AdminOrderList />} />
            <Route path={ROUTES.vendorOrders} element={<VendorOrders />} />
            <Route
              path={ROUTES.vendorOrderDetails}
              element={<VendorOrderDetails />}
            />

            <Route path={ROUTES.subscriptions} element={<SubscriptionPage />} />

            <Route path={ROUTES.support} element={<SupportPage />} />

            <Route path={ROUTES.themes} element={<AdminThemePage />} />
            <Route path={ROUTES.addTheme} element={<AdminThemeFormPage />} />
            <Route path={ROUTES.editTheme} element={<AdminThemeFormPage />} />
          </Route>
        </Route>

        <Route element={<VendorProtectedRoute />}>
          <Route element={<VendorLayout />}>
            <Route
              path={VENDOR_ROUTES.dashboard}
              element={<VendorDashboardPage />}
            />
            <Route
              path={VENDOR_ROUTES.profile}
              element={<VendorProfilePage />}
            />

            <Route path={VENDOR_ROUTES.users} element={<VendorUserList />} />

            <Route
              path={VENDOR_ROUTES.support}
              element={<VendorSupportPage />}
            />
            <Route path={VENDOR_ROUTES.products} element={<ProductList />} />
            <Route path={VENDOR_ROUTES.productsNew} element={<AddProduct />} />
            <Route path={VENDOR_ROUTES.productEdit} element={<AddProduct />} />
            <Route
              path={VENDOR_ROUTES.productDetails}
              element={<ProductDetails />}
            />

            <Route path={VENDOR_ROUTES.stores} element={<VendorStoreList />} />
            <Route path={VENDOR_ROUTES.addStore} element={<AddStore />} />
            <Route path={VENDOR_ROUTES.editStore} element={<AddStore />} />

            <Route
              path={VENDOR_ROUTES.couponList}
              element={<VendorCouponList />}
            />
            <Route
              path={VENDOR_ROUTES.addCoupon}
              element={<VendorAddCoupon />}
            />
            <Route
              path={VENDOR_ROUTES.editCoupon}
              element={<VendorAddCoupon />}
            />

            <Route path={VENDOR_ROUTES.orders} element={<OrderList />} />
            <Route
              path={VENDOR_ROUTES.orderDetails}
              element={<OrderDetails />}
            />

            <Route path={VENDOR_ROUTES.banners} element={<BannerList />} />
            <Route path={VENDOR_ROUTES.addBanner} element={<CreateBanner />} />
            <Route path={VENDOR_ROUTES.editBanner} element={<CreateBanner />} />

            <Route path={VENDOR_ROUTES.themes} element={<VendorThemePage />} />
            <Route
              path={VENDOR_ROUTES.addTheme}
              element={<VendorThemeFormPage />}
            />
            <Route
              path={VENDOR_ROUTES.editTheme}
              element={<VendorThemeFormPage />}
            />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to={ROUTES.login} replace />} />
      </Routes>
    </>
  );
}

export default App;
