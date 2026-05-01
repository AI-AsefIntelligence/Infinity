import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { CartProvider } from "@/components/CartContext";
import { AdminAuthProvider } from "@/contexts/AdminAuthContext";
import SiteLayout from "@/components/layout/SiteLayout";

import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import TrinityHub from "./pages/trinity/TrinityHub";
import BrandPage from "./pages/trinity/BrandPage";
import EditionsLanding from "./pages/editions/EditionsLanding";
import CategoryPage from "./pages/editions/CategoryPage";
import ProductDetail from "./pages/editions/ProductDetail";
import CartPage from "./pages/editions/CartPage";
import Checkout from "./pages/editions/Checkout";
import OrderConfirmation from "./pages/editions/OrderConfirmation";
import EncounterLanding from "./pages/encounter/EncounterLanding";
import EventDetail from "./pages/encounter/EventDetail";
import TicketCheckout from "./pages/encounter/TicketCheckout";
import TicketConfirmation from "./pages/encounter/TicketConfirmation";
import AccountDashboard from "./pages/account/AccountDashboard";
import OrderHistory from "./pages/account/OrderHistory";
import OrderDetail from "./pages/account/OrderDetail";
import Addresses from "./pages/account/Addresses";
import Wishlist from "./pages/account/Wishlist";
import Signup from "./pages/auth/Signup";

// Admin — shell
import AdminLogin from "./pages/admin/AdminLogin";
import MasterPortal from "./pages/admin/MasterPortal";
import MasterAnalytics from "./pages/admin/MasterAnalytics";
import UsersAdmin from "./pages/admin/UsersAdmin";
import LogoExport from "./pages/admin/LogoExport";
import { ProtectedAdmin } from "./components/admin/ProtectedAdmin";
import { ComingSoon } from "./components/admin/ComingSoon";

// Admin — workspace layouts
import BrandsLayout from "./pages/admin/brands/BrandsLayout";
import BrandsOverview from "./pages/admin/brands/BrandsOverview";
import EncounterLayout from "./pages/admin/encounter/EncounterLayout";
import EncounterOverview from "./pages/admin/encounter/EncounterOverview";
import EditionsLayout from "./pages/admin/editions/EditionsLayout";
import EditionsOverview from "./pages/admin/editions/EditionsOverview";

// Existing admin pages — mounted under their workspace paths
import ProductsAdmin from "./pages/admin/ProductsAdmin";
import ProductForm from "./pages/admin/ProductForm";
import EventsAdmin from "./pages/admin/EventsAdmin";
import EventForm from "./pages/admin/EventForm";
import BannersAdmin from "./pages/admin/BannersAdmin";
import CRMChatbot from "./pages/admin/CRMChatbot";
import DiscountsAdmin from "./pages/admin/DiscountsAdmin";
import OrdersAdmin from "./pages/admin/OrdersAdmin";
import ContentAdmin from "./pages/admin/ContentAdmin";

// Page Builder (Phase 2)
import BrandsPageBuilder from "./pages/admin/cms/BrandsPageBuilder";
import EncounterPageBuilder from "./pages/admin/cms/EncounterPageBuilder";
import EditionsPageBuilder from "./pages/admin/cms/EditionsPageBuilder";

// CRM (Phase 3)
import { makeCrmPages } from "./pages/admin/crm";
const BrandsCrm = makeCrmPages('brands');
const EncounterCrm = makeCrmPages('encounter');
const EditionsCrm = makeCrmPages('editions');

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
      staleTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 1,
    },
  },
});

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <AdminAuthProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Routes>
                <Route element={<SiteLayout />}>
                  <Route path="/" element={<Index />} />
                  <Route path="/the-trinity" element={<TrinityHub />} />
                  <Route path="/the-trinity/:brandSlug" element={<BrandPage />} />
                  <Route path="/editions" element={<EditionsLanding />} />
                  <Route path="/editions/c/:categorySlug" element={<CategoryPage />} />
                  <Route path="/editions/p/:productSlug" element={<ProductDetail />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/checkout" element={<Checkout />} />
                  <Route path="/order/confirmed/:orderId" element={<OrderConfirmation />} />
                  <Route path="/encounter" element={<EncounterLanding />} />
                  <Route path="/encounter/e/:eventSlug" element={<EventDetail />} />
                  <Route path="/encounter/checkout/:eventId" element={<TicketCheckout />} />
                  <Route path="/encounter/confirmed/:ticketOrderId" element={<TicketConfirmation />} />
                  <Route path="/account" element={<AccountDashboard />} />
                  <Route path="/account/orders" element={<OrderHistory />} />
                  <Route path="/account/orders/:orderId" element={<OrderDetail />} />
                  <Route path="/account/addresses" element={<Addresses />} />
                  <Route path="/account/wishlist" element={<Wishlist />} />
                  <Route path="*" element={<NotFound />} />
                </Route>

                {/* ============ AUTH (no SiteLayout chrome) ============ */}
                <Route path="/signup" element={<Signup />} />

                {/* ============ ADMIN ============ */}
                <Route path="/admin/login" element={<AdminLogin />} />

                {/* Authenticated admin tree */}
                <Route element={<ProtectedAdmin />}>
                  {/* Master Portal landing */}
                  <Route path="/admin" element={<MasterPortal />} />
                  <Route path="/admin/analytics" element={<MasterAnalytics />} />
                  <Route path="/admin/logo-export" element={<LogoExport />} />

                  {/* Master-only */}
                  <Route element={<ProtectedAdmin masterOnly />}>
                    <Route path="/admin/users" element={<UsersAdmin />} />
                  </Route>

                  {/* Brands workspace */}
                  <Route element={<ProtectedAdmin workspace="brands" />}>
                    <Route path="/admin/brands" element={<BrandsLayout />}>
                      <Route index element={<BrandsOverview />} />
                      <Route path="pages" element={<BrandsPageBuilder />} />
                      <Route path="banners" element={<BannersAdmin />} />
                      <Route path="content" element={<ContentAdmin />} />
                      <Route path="crm/customers" element={<BrandsCrm.Contacts />} />
                      <Route path="crm/customers/:contactId" element={<BrandsCrm.ContactDetail />} />
                      <Route path="crm/segments" element={<BrandsCrm.Segments />} />
                      <Route path="crm/lists" element={<BrandsCrm.Lists />} />
                      <Route path="crm/messaging" element={<BrandsCrm.Campaigns />} />
                      <Route path="crm/chatbot" element={<CRMChatbot />} />
                      <Route path="analytics" element={<BrandsCrm.Analytics />} />
                    </Route>
                  </Route>

                  {/* Encounter workspace */}
                  <Route element={<ProtectedAdmin workspace="encounter" />}>
                    <Route path="/admin/encounter" element={<EncounterLayout />}>
                      <Route index element={<EncounterOverview />} />
                      <Route path="pages" element={<EncounterPageBuilder />} />
                      <Route path="events" element={<EventsAdmin />} />
                      <Route path="events/:eventId" element={<EventForm />} />
                      <Route path="attendees" element={<ComingSoon title="Attendees" description="Ticket orders, check-in, refunds." phase="Phase 3" />} />
                      <Route path="crm/customers" element={<EncounterCrm.Contacts />} />
                      <Route path="crm/customers/:contactId" element={<EncounterCrm.ContactDetail />} />
                      <Route path="crm/segments" element={<EncounterCrm.Segments />} />
                      <Route path="crm/lists" element={<EncounterCrm.Lists />} />
                      <Route path="crm/messaging" element={<EncounterCrm.Campaigns />} />
                      <Route path="analytics" element={<EncounterCrm.Analytics />} />
                    </Route>
                  </Route>

                  {/* Editions workspace */}
                  <Route element={<ProtectedAdmin workspace="editions" />}>
                    <Route path="/admin/editions" element={<EditionsLayout />}>
                      <Route index element={<EditionsOverview />} />
                      <Route path="pages" element={<EditionsPageBuilder />} />
                      <Route path="products" element={<ProductsAdmin />} />
                      <Route path="products/:productId" element={<ProductForm />} />
                      <Route path="inventory" element={<ComingSoon title="Inventory" description="Stock levels, movements, low-stock alerts." phase="Phase 3" />} />
                      <Route path="orders" element={<OrdersAdmin />} />
                      <Route path="logistics" element={<ComingSoon title="Logistics" description="Shipments, courier handoff, tracking." phase="Phase 3" />} />
                      <Route path="discounts" element={<DiscountsAdmin />} />
                      <Route path="crm/customers" element={<EditionsCrm.Contacts />} />
                      <Route path="crm/customers/:contactId" element={<EditionsCrm.ContactDetail />} />
                      <Route path="crm/segments" element={<EditionsCrm.Segments />} />
                      <Route path="crm/lists" element={<EditionsCrm.Lists />} />
                      <Route path="crm/messaging" element={<EditionsCrm.Campaigns />} />
                      <Route path="analytics" element={<EditionsCrm.Analytics />} />
                    </Route>
                  </Route>
                </Route>
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </AdminAuthProvider>
      </CartProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
