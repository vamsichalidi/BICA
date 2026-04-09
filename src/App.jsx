import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import NavigationTracker from '@/lib/NavigationTracker'
import InstallBanner from '@/components/InstallBanner'
import { pagesConfig } from './pages.config'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider } from '@/lib/AuthContext';
import AdminOilConfig from './pages/AdminOilConfig';
import AdminServiceAreas from './pages/AdminServiceAreas';
import AdminBookingSchedule from './pages/AdminBookingSchedule';
import AdminVehicleMakes from './pages/AdminVehicleMakes';

// App (mobile/web) pages
import AppLayout from './components/app/AppLayout';
import AppHome from './pages/app/AppHome';
import AppServices from './pages/app/AppServices';
import AppMyBookings from './pages/app/AppMyBookings';
import AppMyGarage from './pages/app/AppMyGarage';
import AppLocation from './pages/app/AppLocation';
import AppMore from './pages/app/AppMore';
import AppBooking from './pages/app/AppBooking';
import AppCategories from './pages/app/AppCategories';
import AppProductList from './pages/app/AppProductList';
import AppCart from './pages/app/AppCart';
import AppProductDetail from './pages/app/AppProductDetail';
import AppPlanDetails from './pages/app/AppPlanDetails';
import AppOrders from './pages/app/AppOrders';
import AppHelp from './pages/app/AppHelp';
import AppTerms from './pages/app/AppTerms';
import AppPrivacy from './pages/app/AppPrivacy';
import AppAccount from './pages/app/AppAccount';
import AppWishlist from './pages/app/AppWishlist';
import AppAddresses from './pages/app/AppAddresses';

const { Pages, Layout } = pagesConfig;

const LayoutWrapper = ({ children, currentPageName }) => Layout ?
  <Layout currentPageName={currentPageName}>{children}</Layout>
  : <>{children}</>;

const AppRoutes = () => (
  <Routes>
    {/* Root → App Home (unified hybrid experience) */}
    <Route path="/" element={<AppLayout><AppHome /></AppLayout>} />
    <Route path="/app" element={<AppLayout><AppHome /></AppLayout>} />
    <Route path="/app/home" element={<AppLayout><AppHome /></AppLayout>} />
    <Route path="/app/services" element={<AppLayout><AppServices /></AppLayout>} />
    <Route path="/app/booking" element={<AppLayout><AppBooking /></AppLayout>} />
    <Route path="/app/my-bookings" element={<AppLayout><AppMyBookings /></AppLayout>} />
    <Route path="/app/my-garage" element={<AppLayout><AppMyGarage /></AppLayout>} />
    <Route path="/app/location" element={<AppLayout><AppLocation /></AppLayout>} />
    <Route path="/app/more" element={<AppLayout><AppMore /></AppLayout>} />
    <Route path="/app/categories" element={<AppLayout><AppCategories /></AppLayout>} />
    <Route path="/app/products/:slug" element={<AppLayout><AppProductList /></AppLayout>} />
    <Route path="/app/cart" element={<AppLayout><AppCart /></AppLayout>} />
    <Route path="/app/product/:id" element={<AppLayout><AppProductDetail /></AppLayout>} />
    <Route path="/app/plan-details" element={<AppLayout><AppPlanDetails /></AppLayout>} />
    <Route path="/app/orders" element={<AppLayout><AppOrders /></AppLayout>} />
    <Route path="/app/help" element={<AppLayout><AppHelp /></AppLayout>} />
    <Route path="/app/terms" element={<AppLayout><AppTerms /></AppLayout>} />
    <Route path="/app/privacy" element={<AppLayout><AppPrivacy /></AppLayout>} />
    <Route path="/app/account" element={<AppLayout><AppAccount /></AppLayout>} />
    <Route path="/app/wishlist" element={<AppLayout><AppWishlist /></AppLayout>} />
    <Route path="/app/addresses" element={<AppLayout><AppAddresses /></AppLayout>} />

    {/* Legacy website/admin routes */}
    {Object.entries(Pages).map(([path, Page]) => (
      <Route
        key={path}
        path={`/${path}`}
        element={<LayoutWrapper currentPageName={path}><Page /></LayoutWrapper>}
      />
    ))}
    <Route path="/AdminOilConfig" element={<LayoutWrapper currentPageName="AdminOilConfig"><AdminOilConfig /></LayoutWrapper>} />
    <Route path="/AdminServiceAreas" element={<LayoutWrapper currentPageName="AdminServiceAreas"><AdminServiceAreas /></LayoutWrapper>} />
    <Route path="/AdminBookingSchedule" element={<LayoutWrapper currentPageName="AdminBookingSchedule"><AdminBookingSchedule /></LayoutWrapper>} />
    <Route path="/AdminVehicleMakes" element={<LayoutWrapper currentPageName="AdminVehicleMakes"><AdminVehicleMakes /></LayoutWrapper>} />

    <Route path="*" element={<PageNotFound />} />
  </Routes>
);

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <NavigationTracker />
          <AppRoutes />
          <InstallBanner />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App;