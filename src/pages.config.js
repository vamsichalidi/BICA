import Home from './pages/Home';
import VehicleSelection from './pages/VehicleSelection';
import Categories from './pages/Categories';
import SubCategories from './pages/SubCategories';
import ProductListing from './pages/ProductListing';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';
import Account from './pages/Account';
import Orders from './pages/Orders';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Home": Home,
    "VehicleSelection": VehicleSelection,
    "Categories": Categories,
    "SubCategories": SubCategories,
    "ProductListing": ProductListing,
    "ProductDetails": ProductDetails,
    "Cart": Cart,
    "Checkout": Checkout,
    "OrderConfirmation": OrderConfirmation,
    "Account": Account,
    "Orders": Orders,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};