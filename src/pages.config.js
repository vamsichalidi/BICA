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
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import About from './pages/About';
import Account from './pages/Account';
import Addresses from './pages/Addresses';
import AdminCategories from './pages/AdminCategories';
import AdminOrders from './pages/AdminOrders';
import AdminProductForm from './pages/AdminProductForm';
import AdminProducts from './pages/AdminProducts';
import AdminSettings from './pages/AdminSettings';
import AdminUsers from './pages/AdminUsers';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Home from './pages/Home';
import OrderConfirmation from './pages/OrderConfirmation';
import Orders from './pages/Orders';
import Privacy from './pages/Privacy';
import ProductDetails from './pages/ProductDetails';
import ProductListing from './pages/ProductListing';
import SavedVehicles from './pages/SavedVehicles';
import Support from './pages/Support';
import Terms from './pages/Terms';
import VehicleSelection from './pages/VehicleSelection';
import VehicleTypeLanding from './pages/VehicleTypeLanding';
import Wishlist from './pages/Wishlist';
import AdminProductFormWizard from './pages/AdminProductFormWizard';
import AdminDashboard from './pages/AdminDashboard';
import Categories from './pages/Categories';
import SubCategories from './pages/SubCategories';
import __Layout from './Layout.jsx';


export const PAGES = {
    "About": About,
    "Account": Account,
    "Addresses": Addresses,
    "AdminCategories": AdminCategories,
    "AdminOrders": AdminOrders,
    "AdminProductForm": AdminProductForm,
    "AdminProducts": AdminProducts,
    "AdminSettings": AdminSettings,
    "AdminUsers": AdminUsers,
    "Cart": Cart,
    "Checkout": Checkout,
    "Home": Home,
    "OrderConfirmation": OrderConfirmation,
    "Orders": Orders,
    "Privacy": Privacy,
    "ProductDetails": ProductDetails,
    "ProductListing": ProductListing,
    "SavedVehicles": SavedVehicles,
    "Support": Support,
    "Terms": Terms,
    "VehicleSelection": VehicleSelection,
    "VehicleTypeLanding": VehicleTypeLanding,
    "Wishlist": Wishlist,
    "AdminProductFormWizard": AdminProductFormWizard,
    "AdminDashboard": AdminDashboard,
    "Categories": Categories,
    "SubCategories": SubCategories,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};