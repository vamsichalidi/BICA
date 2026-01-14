import About from './pages/About';
import Addresses from './pages/Addresses';
import Cart from './pages/Cart';
import OrderConfirmation from './pages/OrderConfirmation';
import Privacy from './pages/Privacy';
import ProductDetails from './pages/ProductDetails';
import SavedVehicles from './pages/SavedVehicles';
import SubCategories from './pages/SubCategories';
import Support from './pages/Support';
import Terms from './pages/Terms';
import VehicleSelection from './pages/VehicleSelection';
import Wishlist from './pages/Wishlist';
import ProductListing from './pages/ProductListing';
import Account from './pages/Account';
import Orders from './pages/Orders';
import Categories from './pages/Categories';
import Checkout from './pages/Checkout';
import Home from './pages/Home';
import VehicleTypeLanding from './pages/VehicleTypeLanding';
import AdminProducts from './pages/AdminProducts';
import AdminProductForm from './pages/AdminProductForm';
import AdminProductFormWizard from './pages/AdminProductFormWizard';
import __Layout from './Layout.jsx';


export const PAGES = {
    "About": About,
    "Addresses": Addresses,
    "Cart": Cart,
    "OrderConfirmation": OrderConfirmation,
    "Privacy": Privacy,
    "ProductDetails": ProductDetails,
    "SavedVehicles": SavedVehicles,
    "SubCategories": SubCategories,
    "Support": Support,
    "Terms": Terms,
    "VehicleSelection": VehicleSelection,
    "Wishlist": Wishlist,
    "ProductListing": ProductListing,
    "Account": Account,
    "Orders": Orders,
    "Categories": Categories,
    "Checkout": Checkout,
    "Home": Home,
    "VehicleTypeLanding": VehicleTypeLanding,
    "AdminProducts": AdminProducts,
    "AdminProductForm": AdminProductForm,
    "AdminProductFormWizard": AdminProductFormWizard,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};