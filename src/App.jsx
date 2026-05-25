import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider }   from './apexfit/context/ThemeContext.jsx';
import LoginPage           from './apexfit/LoginPage/LoginPage.jsx';
import Sidebar             from './apexfit/Sidebar/Sidebar.jsx';
import Dashboard           from './apexfit/Dashboard/Dashboard.jsx';
import FitnessTracker      from './apexfit/FitnessTracker/FitnessTracker.jsx';
import WorkoutHistory      from './apexfit/WorkoutHistory/WorkoutHistory.jsx';
import NutritionTracker    from './apexfit/NutritionTracker/NutritionTracker.jsx';
import WalletPage          from './apexfit/WalletPage/WalletPage.jsx';
import ShopPage            from './apexfit/ShopPage/ShopPage.jsx';
import ProductDetail       from './apexfit/ProductDetail/ProductDetail.jsx';
import CartPage            from './apexfit/CartPage/CartPage.jsx';
import OrderTracking       from './apexfit/OrderTracking/OrderTracking.jsx';
import Wishlist            from './apexfit/Wishlist/Wishlist.jsx';
import Profile             from './apexfit/Profile/Profile.jsx';
import HelpPage            from './apexfit/HelpPage/HelpPage.jsx';
import Achievements        from './apexfit/Achievements/Achievements.jsx';
import Analytics           from './apexfit/Analytics/Analytics.jsx';
import Community           from './apexfit/Community/Community.jsx';
import WorkoutPlans        from './apexfit/WorkoutPlans/WorkoutPlans.jsx';
import ProgressGallery     from './apexfit/ProgressGallery/ProgressGallery.jsx';
import AdminPage           from './apexfit/AdminPage/AdminPage.jsx';
import TermsPage           from './apexfit/TermsPage/TermsPage.jsx';

function Guard({ children }) {
  if (localStorage.getItem('ax_auth') !== 'ok') return <Navigate to="/login" replace />;
  return (
    <div className="shell">
      <Sidebar />
      <div className="main" id="main-content">{children}</div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login"            element={<LoginPage />} />
          <Route path="/admin"            element={<AdminPage />} />
          <Route path="/dashboard"        element={<Guard><Dashboard /></Guard>} />
          <Route path="/fitness"          element={<Guard><FitnessTracker /></Guard>} />
          <Route path="/history"          element={<Guard><WorkoutHistory /></Guard>} />
          <Route path="/nutrition"        element={<Guard><NutritionTracker /></Guard>} />
          <Route path="/wallet"           element={<Guard><WalletPage /></Guard>} />
          <Route path="/shop"             element={<Guard><ShopPage /></Guard>} />
          <Route path="/shop/product/:id" element={<Guard><ProductDetail /></Guard>} />
          <Route path="/cart"             element={<Guard><CartPage /></Guard>} />
          <Route path="/orders"           element={<Guard><OrderTracking /></Guard>} />
          <Route path="/wishlist"         element={<Guard><Wishlist /></Guard>} />
          <Route path="/profile"          element={<Guard><Profile /></Guard>} />
          <Route path="/help"             element={<Guard><HelpPage /></Guard>} />
          <Route path="/terms"            element={<Guard><TermsPage /></Guard>} />
          <Route path="/achievements"     element={<Guard><Achievements /></Guard>} />
          <Route path="/analytics"        element={<Guard><Analytics /></Guard>} />
          <Route path="/community"        element={<Guard><Community /></Guard>} />
          <Route path="/plans"            element={<Guard><WorkoutPlans /></Guard>} />
          <Route path="/progress"         element={<Guard><ProgressGallery /></Guard>} />
          <Route path="*"                 element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
