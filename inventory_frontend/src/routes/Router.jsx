import { createBrowserRouter } from "react-router-dom";
import AssetAdd from "../layouts/dashboard/admin/assetAdd/AssetAdd";
import AssetsRequestHandle from "../layouts/dashboard/admin/assetsRequestHandle/AssetsRequestHandle";
import PurchaseManage from "../layouts/dashboard/admin/purchaseManage/PurchaseManage";
import Dashboard from "../layouts/dashboard/Dashboard";
import DashboardOverview from "../layouts/dashboard/user&admin/DashboardOverview";
import AssetReplacementRequest from "../layouts/dashboard/user/assetReplacementRequest/AssetReplacementRequest";
import AssetAccountability from "../layouts/dashboard/user/totalAssets/ssetAccountability/AssetAccountability";
import TotalAssets from "../layouts/dashboard/user/totalAssets/TotalAssets";
import MyProfile from "../layouts/dashboard/user/userProfile/MyProfile";
import UserHome from "../layouts/dashboard/userHome/UserHome";
import Main from "../layouts/Main";
import Login from "../pages/authentication/login/Login";
import Signup from "../pages/authentication/signup/Signup";
import Home from "../pages/home/home/Home";
import PrivateRoute from "./privateroute/PrivateRoute";

import Assets from "../layouts/dashboard/admin/assetsManage/Assets";
import BrandManage from "../layouts/dashboard/admin/brandManage/BrandManage";
import CategoryManage from "../layouts/dashboard/admin/categoryManage/CategoryManage";
import SubcategoryManage from "../layouts/dashboard/admin/subcategoryManage/SubcategoryManage";
import UserList from "../layouts/dashboard/admin/userList/UserList";
import UserManage from "../layouts/dashboard/admin/userManage/UserManage";
import UsersAssets from "../layouts/dashboard/admin/usersAssets/UsersAssets";
import UserViewAsset from "../layouts/dashboard/admin/userViewAsset/UserViewAsset";
import VendorManage from "../layouts/dashboard/admin/vendorManage/VendorManage";
import AssetsManage from "../layouts/dashboard/user/assets/AssetsManage";
import AdminRoutes from "./adminRoute/AdminRoutes";
import AvailableAssets from "../layouts/dashboard/admin/availableAssets/AvailableAssets";
import AssetsExplations from "../layouts/dashboard/assetsExplations/AssetsExplations";
import Contact from "../layouts/dashboard/contact/Contact";
import InventorySettingsPage from "../layouts/dashboard/inventorySettingsPage/InventorySettingsPage";

// import AdminRoutes from "./AdminRoutes"; // ✅ Added

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Main></Main>,
    children: [
      { path: "/", element: <Login></Login> },
      { path: "/signup", element: <Signup></Signup> },
      { path: "/home", element: <Home></Home> },
    ],
  },

  {
    path: "/dashboard",
    element: (
      <PrivateRoute>
        <Dashboard />
      </PrivateRoute>
    ),

    children: [
      // ========================
      //   NORMAL USER ROUTES
      // ========================
      { path: "userHome", element: <UserHome /> },
      { path: "overview", element: <DashboardOverview /> },
      { path: "myProfile", element: <MyProfile /> },
      { path: "assets", element: <TotalAssets /> },
      { path: "assetAccountability", element: <AssetAccountability /> },
      { path: "assetReplacementRequest", element: <AssetReplacementRequest /> },
      { path: "my-assets-requests", element: <AssetsManage /> },
      { path: "available-assets", element: <AvailableAssets /> },
      {
        path:"assetsExplations", element: <AssetsExplations />
      },
      {path:"contact", element:<Contact />},
      {path:"settings", element:<InventorySettingsPage />},

      // ========================
      //     ADMIN ONLY ROUTES
      // ========================
      {
        path: "vendor-manage",
        element: (
          <AdminRoutes>
            <VendorManage />
          </AdminRoutes>
        ),
      },
      {
        path: "assetsRequestHandle",
        element: (
          <AdminRoutes>
            <AssetsRequestHandle />
          </AdminRoutes>
        ),
      },
      {
        path: "assetAdd",
        element: (
          <AdminRoutes>
            <AssetAdd />
          </AdminRoutes>
        ),
      },
      {
        path: "assets-manage",
        element: (
          <AdminRoutes>
            <Assets />
          </AdminRoutes>
        ),
      },
      {
        path: "purchaseManage",
        element: (
          <AdminRoutes>
            <PurchaseManage />
          </AdminRoutes>
        ),
      },
      {
        path: "category-manage",
        element: (
          <AdminRoutes>
            <CategoryManage />
          </AdminRoutes>
        ),
      },
      {
        path: "subcategory-manage",
        element: (
          <AdminRoutes>
            <SubcategoryManage />
          </AdminRoutes>
        ),
      },
      {
        path: "brand-manage",
        element: (
          <AdminRoutes>
            <BrandManage />
          </AdminRoutes>
        ),
      },
      {
        path: "user-manage",
        element: (
          <AdminRoutes>
            <UserManage />
          </AdminRoutes>
        ),
      },
      {
        path: "user-asset-view/:email",
        element: (
          <AdminRoutes>
            <UserViewAsset></UserViewAsset>
          </AdminRoutes>
        ),
      },
      {
        path: "userList",
        element: (
          <AdminRoutes>
            <UserList></UserList>
          </AdminRoutes>
        ),
      },
      {
        path: "users-assets/:email",
        element: (
          <AdminRoutes>
            <UsersAssets />
          </AdminRoutes>
        ),
      },
    
    ],
  },
]);
