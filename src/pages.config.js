import Home from './pages/Home';
import VehicleSelection from './pages/VehicleSelection';
import Categories from './pages/Categories';
import SubCategories from './pages/SubCategories';
import ProductListing from './pages/ProductListing';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Home": Home,
    "VehicleSelection": VehicleSelection,
    "Categories": Categories,
    "SubCategories": SubCategories,
    "ProductListing": ProductListing,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};