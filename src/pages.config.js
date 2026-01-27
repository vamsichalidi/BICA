import About from './pages/About';
import Account from './pages/Account';
import Addresses from './pages/Addresses';
import AdminDashboard from './pages/AdminDashboard';
import AdminProductForm from './pages/AdminProductForm';
import AdminProductFormWizard from './pages/AdminProductFormWizard';
import AdminProducts from './pages/AdminProducts';
import Cart from './pages/Cart';
import Categories from './pages/Categories';
import Checkout from './pages/Checkout';
import Home from './pages/Home';
import OrderConfirmation from './pages/OrderConfirmation';
import Orders from './pages/Orders';
import Privacy from './pages/Privacy';
import ProductDetails from './pages/ProductDetails';
import ProductListing from './pages/ProductListing';
import SavedVehicles from './pages/SavedVehicles';
import SubCategories from './pages/SubCategories';
import Support from './pages/Support';
import Terms from './pages/Terms';
import VehicleSelection from './pages/VehicleSelection';
import VehicleTypeLanding from './pages/VehicleTypeLanding';
import Wishlist from './pages/Wishlist';
import AdminCategories from './pages/AdminCategories';
import AdminOrders from './pages/AdminOrders';
import AdminUsers from './pages/AdminUsers';
import AdminSettings from './pages/AdminSettings';
import __Layout from './Layout.jsx';


export const PAGES = {
    "About": About,
    "Account": Account,
    "Addresses": Addresses,
    "AdminDashboard": AdminDashboard,
    "AdminProductForm": AdminProductForm,
    "AdminProductFormWizard": AdminProductFormWizard,
    "AdminProducts": AdminProducts,
    "Cart": Cart,
    "Categories": Categories,
    "Checkout": Checkout,
    "Home": Home,
    "OrderConfirmation": OrderConfirmation,
    "Orders": Orders,
    "Privacy": Privacy,
    "ProductDetails": ProductDetails,
    "ProductListing": ProductListing,
    "SavedVehicles": SavedVehicles,
    "SubCategories": SubCategories,
    "Support": Support,
    "Terms": Terms,
    "VehicleSelection": VehicleSelection,
    "VehicleTypeLanding": VehicleTypeLanding,
    "Wishlist": Wishlist,
    "AdminCategories": AdminCategories,
    "AdminOrders": AdminOrders,
    "AdminUsers": AdminUsers,
    "AdminSettings": AdminSettings,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};