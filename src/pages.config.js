import About from './pages/About';
import Account from './pages/Account';
import Addresses from './pages/Addresses';
import AdminCustomers from './pages/AdminCustomers';
import AdminDashboard from './pages/AdminDashboard';
import AdminInventory from './pages/AdminInventory';
import AdminOrders from './pages/AdminOrders';
import AdminProducts from './pages/AdminProducts';
import AdminReports from './pages/AdminReports';
import AdminRoles from './pages/AdminRoles';
import AdminSettings from './pages/AdminSettings';
import Cart from './pages/Cart';
import Categories from './pages/Categories';
import Checkout from './pages/Checkout';
import Home from './pages/Home';
import Landing from './pages/Landing';
import OrderConfirmation from './pages/OrderConfirmation';
import OrderDetails from './pages/OrderDetails';
import Orders from './pages/Orders';
import Privacy from './pages/Privacy';
import ProductDetails from './pages/ProductDetails';
import ProductListing from './pages/ProductListing';
import SavedVehicles from './pages/SavedVehicles';
import SubCategories from './pages/SubCategories';
import Support from './pages/Support';
import Terms from './pages/Terms';
import VehicleSelection from './pages/VehicleSelection';
import Wishlist from './pages/Wishlist';
import __Layout from './Layout.jsx';


export const PAGES = {
    "About": About,
    "Account": Account,
    "Addresses": Addresses,
    "AdminCustomers": AdminCustomers,
    "AdminDashboard": AdminDashboard,
    "AdminInventory": AdminInventory,
    "AdminOrders": AdminOrders,
    "AdminProducts": AdminProducts,
    "AdminReports": AdminReports,
    "AdminRoles": AdminRoles,
    "AdminSettings": AdminSettings,
    "Cart": Cart,
    "Categories": Categories,
    "Checkout": Checkout,
    "Home": Home,
    "Landing": Landing,
    "OrderConfirmation": OrderConfirmation,
    "OrderDetails": OrderDetails,
    "Orders": Orders,
    "Privacy": Privacy,
    "ProductDetails": ProductDetails,
    "ProductListing": ProductListing,
    "SavedVehicles": SavedVehicles,
    "SubCategories": SubCategories,
    "Support": Support,
    "Terms": Terms,
    "VehicleSelection": VehicleSelection,
    "Wishlist": Wishlist,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};