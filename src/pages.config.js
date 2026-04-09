/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
    mainPage: "VehicleTypeLanding",
    Pages: PAGES,
    Layout: __Layout,
};
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import LaunchReadinessReport from './pages/LaunchReadinessReport';
import About from './pages/About';
import Account from './pages/Account';
import Addresses from './pages/Addresses';
import AdminAddOns from './pages/AdminAddOns';
import AdminBookings from './pages/AdminBookings';
import AdminBulkUpload from './pages/AdminBulkUpload';
import AdminCategories from './pages/AdminCategories';
import AdminCategorySetup from './pages/AdminCategorySetup';
import AdminDashboard from './pages/AdminDashboard';
import AdminDataFix from './pages/AdminDataFix';
import AdminDataMigration from './pages/AdminDataMigration';
import AdminFixServiceParts from './pages/AdminFixServiceParts';
import AdminGarages from './pages/AdminGarages';
import AdminOrders from './pages/AdminOrders';
import AdminPricingRules from './pages/AdminPricingRules';
import AdminProductCategoryFix from './pages/AdminProductCategoryFix';
import AdminProductForm from './pages/AdminProductForm';
import AdminProductFormWizard from './pages/AdminProductFormWizard';
import AdminProductReadiness from './pages/AdminProductReadiness';
import AdminProducts from './pages/AdminProducts';
import AdminQADashboard from './pages/AdminQADashboard';
import AdminServiceCombos from './pages/AdminServiceCombos';
import AdminServiceOrders from './pages/AdminServiceOrders';
import AdminServiceSettings from './pages/AdminServiceSettings';
import AdminSettings from './pages/AdminSettings';
import AdminSubCategories from './pages/AdminSubCategories';
import AdminSubCategory1 from './pages/AdminSubCategory1';
import AdminUsers from './pages/AdminUsers';
import AllProducts from './pages/AllProducts';
import AllProductsList from './pages/AllProductsList';
import BikeServiceCombos from './pages/BikeServiceCombos';
import CarServiceCombos from './pages/CarServiceCombos';
import Cart from './pages/Cart';
import Categories from './pages/Categories';
import Checkout from './pages/Checkout';
import DiagnosticProducts from './pages/DiagnosticProducts';
import Home from './pages/Home';
import OrderConfirmation from './pages/OrderConfirmation';
import Orders from './pages/Orders';
import Privacy from './pages/Privacy';
import ProductDetails from './pages/ProductDetails';
import ProductLayoutPreview from './pages/ProductLayoutPreview';
import ProductListing from './pages/ProductListing';
import RefundPolicy from './pages/RefundPolicy';
import SavedVehicles from './pages/SavedVehicles';
import ServiceParts from './pages/ServiceParts';
import ShippingPolicy from './pages/ShippingPolicy';
import SubCategories from './pages/SubCategories';
import Support from './pages/Support';
import Terms from './pages/Terms';
import UnifiedCart from './pages/UnifiedCart';
import UnifiedOrderConfirmation from './pages/UnifiedOrderConfirmation';
import VehicleSelection from './pages/VehicleSelection';
import VehicleTypeLanding from './pages/VehicleTypeLanding';
import Wishlist from './pages/Wishlist';
import __Layout from './Layout.jsx';


export const PAGES = {
    "LaunchReadinessReport": LaunchReadinessReport,
    "About": About,
    "Account": Account,
    "Addresses": Addresses,
    "AdminAddOns": AdminAddOns,
    "AdminBookings": AdminBookings,
    "AdminBulkUpload": AdminBulkUpload,
    "AdminCategories": AdminCategories,
    "AdminCategorySetup": AdminCategorySetup,
    "AdminDashboard": AdminDashboard,
    "AdminDataFix": AdminDataFix,
    "AdminDataMigration": AdminDataMigration,
    "AdminFixServiceParts": AdminFixServiceParts,
    "AdminGarages": AdminGarages,
    "AdminOrders": AdminOrders,
    "AdminPricingRules": AdminPricingRules,
    "AdminProductCategoryFix": AdminProductCategoryFix,
    "AdminProductForm": AdminProductForm,
    "AdminProductFormWizard": AdminProductFormWizard,
    "AdminProductReadiness": AdminProductReadiness,
    "AdminProducts": AdminProducts,
    "AdminQADashboard": AdminQADashboard,
    "AdminServiceCombos": AdminServiceCombos,
    "AdminServiceOrders": AdminServiceOrders,
    "AdminServiceSettings": AdminServiceSettings,
    "AdminSettings": AdminSettings,
    "AdminSubCategories": AdminSubCategories,
    "AdminSubCategory1": AdminSubCategory1,
    "AdminUsers": AdminUsers,
    "AllProducts": AllProducts,
    "AllProductsList": AllProductsList,
    "BikeServiceCombos": BikeServiceCombos,
    "CarServiceCombos": CarServiceCombos,
    "Cart": Cart,
    "Categories": Categories,
    "Checkout": Checkout,
    "DiagnosticProducts": DiagnosticProducts,
    "Home": Home,
    "OrderConfirmation": OrderConfirmation,
    "Orders": Orders,
    "Privacy": Privacy,
    "ProductDetails": ProductDetails,
    "ProductLayoutPreview": ProductLayoutPreview,
    "ProductListing": ProductListing,
    "RefundPolicy": RefundPolicy,
    "SavedVehicles": SavedVehicles,
    "ServiceParts": ServiceParts,
    "ShippingPolicy": ShippingPolicy,
    "SubCategories": SubCategories,
    "Support": Support,
    "Terms": Terms,
    "UnifiedCart": UnifiedCart,
    "UnifiedOrderConfirmation": UnifiedOrderConfirmation,
    "VehicleSelection": VehicleSelection,
    "VehicleTypeLanding": VehicleTypeLanding,
    "Wishlist": Wishlist,
}

export const pagesConfig = {
    mainPage: "AdminDashboard",
    Pages: PAGES,
    Layout: __Layout,
};