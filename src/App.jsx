import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import NavigationTracker from '@/lib/NavigationTracker'
import AppStandaloneGate from '@/components/AppStandaloneGate'
import { pagesConfig } from './pages.config'
import { BrowserRouter as Router, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import AdminOilConfig from './pages/AdminOilConfig';
import AdminServiceAreas from './pages/AdminServiceAreas';
import AdminBookingSchedule from './pages/AdminBookingSchedule';

// App (mobile) pages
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

const { Pages, Layout, mainPage } = pagesConfig;
const mainPageKey = mainPage ?? Object.keys(Pages)[0];
const MainPage = mainPageKey ? Pages[mainPageKey] : <></>;

const LayoutWrapper = ({ children, currentPageName }) => Layout ?
  <Layout currentPageName={currentPageName}>{children}</Layout>
  : <>{children}</>;

// Route guard to prevent navigation outside /app/* for mobile users
function RouteGuard({ children }) {
  const location = useLocation();
  
  // If trying to access a non-app route and it's not a special page, redirect to app
  const isAppRoute = location.pathname.startsWith('/app');
  const isSpecialPage = ['/AdminDashboard', '/AdminProducts', '/AdminOrders', '/AdminBookings', 
                         '/AdminSettings', '/AdminUsers', '/AdminGarages', '/AdminPricingRules',
                         '/AdminServiceCombos', '/AdminServiceSettings', '/AdminAddOns',
                         '/AdminCategories', '/AdminSubCategories', '/AdminBulkUpload',
                         '/AdminDataFix', '/AdminDataMigration', '/UnifiedOrderConfirmation',
                         '/AdminOilConfig', '/AdminServiceAreas', '/AdminBookingSchedule']
                         .some(p => location.pathname.includes(p));
  
  // Redirect website users to app home if they somehow get to website routes
  if (!isAppRoute && !isSpecialPage && location.pathname !== '/' && !location.pathname.includes('Admin')) {
    return <Navigate to="/app/home" replace />;
  }
  
  return children;
}

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // Render the main app
  return (
    <RouteGuard>
      <Routes>
        <Route path="/" element={
          <LayoutWrapper currentPageName={mainPageKey}>
            <MainPage />
          </LayoutWrapper>
        } />
        {Object.entries(Pages).map(([path, Page]) => (
          <Route
            key={path}
            path={`/${path}`}
            element={
              <LayoutWrapper currentPageName={path}>
                <Page />
              </LayoutWrapper>
            }
          />
        ))}
        <Route path="/AdminOilConfig" element={<LayoutWrapper currentPageName="AdminOilConfig"><AdminOilConfig /></LayoutWrapper>} />
        <Route path="/AdminServiceAreas" element={<LayoutWrapper currentPageName="AdminServiceAreas"><AdminServiceAreas /></LayoutWrapper>} />
        <Route path="/AdminBookingSchedule" element={<LayoutWrapper currentPageName="AdminBookingSchedule"><AdminBookingSchedule /></LayoutWrapper>} />

        {/* ── Mobile App Routes — own layout, no website wrapper ── */}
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

        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </RouteGuard>
  );
};


function App() {

  return (
    <AppStandaloneGate websiteUrl="https://your-website.com">
      <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <NavigationTracker />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
      </AuthProvider>
    </AppStandaloneGate>
  )
}

export default App