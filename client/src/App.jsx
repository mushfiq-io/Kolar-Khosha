import React from 'react';
import { AppProvider, useApp } from './context/AppContext.jsx';
import Shell from './components/Shell.jsx';
import Storefront from './pages/Storefront.jsx';
import OutfitStudio from './pages/OutfitStudio.jsx';
import Catalog from './pages/Catalog.jsx';
import CustomerDashboard from './pages/CustomerDashboard.jsx';
import SellerHub from './pages/SellerHub.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import Orders from './pages/Orders.jsx';
import Checkout from './pages/Checkout.jsx';

const PAGES = {
  storefront: Storefront,
  studio: OutfitStudio,
  catalog: Catalog,
  customer: CustomerDashboard,
  seller: SellerHub,
  admin: AdminDashboard,
  orders: Orders,
  checkout: Checkout,
};

function Router() {
  const { page, booting } = useApp();
  const Page = PAGES[page] || Storefront;
  return (
    <Shell>
      {booting ? (
        <div className="kk-card p-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
          Loading KolarKhosha…
        </div>
      ) : (
        <Page />
      )}
    </Shell>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Router />
    </AppProvider>
  );
}
