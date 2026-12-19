import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout.jsx'

// Public site
import Home from './pages/Home/Home.jsx'
import { About } from './pages/Public/About.jsx'
import { HowItWorks } from './pages/Public/HowItWorks.jsx'
import { PlansPage } from './pages/Public/PlansPage.jsx'
import { Contact } from './pages/Public/Contact.jsx'
import { Faq } from './pages/Public/Faq.jsx'
import { Legal } from './pages/Public/Legal.jsx'
import { NotFound } from './pages/Public/NotFound.jsx'

import { Order } from './pages/Public/Order.jsx'

// Auth
import { Login } from './pages/Auth/Login.jsx'
import { Signup } from './pages/Auth/Signup.jsx'

// Customer portal
import { PortalLayout } from './pages/CustomerPortal/PortalLayout.jsx'
import { Dashboard } from './pages/CustomerPortal/Dashboard.jsx'
import { Book } from './pages/CustomerPortal/Book.jsx'
import { Bookings } from './pages/CustomerPortal/Bookings.jsx'
import { BookingDetails } from './pages/CustomerPortal/BookingDetails.jsx'
import { Vehicles } from './pages/CustomerPortal/Vehicles.jsx'
import { PortalPlans } from './pages/CustomerPortal/PortalPlans.jsx'

// Admin portal
import { AdminLayout } from './pages/AdminPortal/AdminLayout.jsx'
import { AdminLogin } from './pages/AdminPortal/AdminLogin.jsx'
import { Overview } from './pages/AdminPortal/Overview.jsx'
import { AdminBookings } from './pages/AdminPortal/AdminBookings.jsx'
import { Customers } from './pages/AdminPortal/Customers.jsx'
import { AdminVehicles } from './pages/AdminPortal/Vehicles.jsx'
import { Chargers } from './pages/AdminPortal/Chargers.jsx'
import { Sessions } from './pages/AdminPortal/Sessions.jsx'
import { Drivers } from './pages/AdminPortal/Drivers.jsx'
import { FieldOps } from './pages/AdminPortal/FieldOps.jsx'
import { Subscriptions } from './pages/AdminPortal/Subscriptions.jsx'
import { Payments } from './pages/AdminPortal/Payments.jsx'
import { Wallets } from './pages/AdminPortal/Wallets.jsx'
import { Transactions } from './pages/AdminPortal/Transactions.jsx'
import { Notifications } from './pages/AdminPortal/Notifications.jsx'
import { Reports } from './pages/AdminPortal/Reports.jsx'
import { Support } from './pages/AdminPortal/Support.jsx'
import { Disputes } from './pages/AdminPortal/Disputes.jsx'
import { AiManagement } from './pages/AdminPortal/AiManagement.jsx'
import { Staff } from './pages/AdminPortal/Staff.jsx'
import { Roles } from './pages/AdminPortal/Roles.jsx'
import { Admins } from './pages/AdminPortal/Admins.jsx'
import { Audit } from './pages/AdminPortal/Audit.jsx'
import { Monitoring } from './pages/AdminPortal/Monitoring.jsx'
import { Refunds } from './pages/AdminPortal/Refunds.jsx'
import { Pricing } from './pages/AdminPortal/Pricing.jsx'
import { Stations } from './pages/AdminPortal/Stations.jsx'
import { Announcements } from './pages/AdminPortal/Announcements.jsx'
import { Settings } from './pages/AdminPortal/Settings.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="how-it-works" element={<HowItWorks />} />
        <Route path="plans" element={<PlansPage />} />
        <Route path="fleet" element={<Navigate to="/" replace />} />
        <Route path="order" element={<Order />} />
        <Route path="contact" element={<Contact />} />
        <Route path="faq" element={<Faq />} />
        <Route path="terms" element={<Legal title="Terms of Service" />} />
        <Route path="privacy" element={<Legal title="Privacy Policy" />} />
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Signup />} />

        <Route path="app" element={<PortalLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="book" element={<Book />} />
          <Route path="bookings" element={<Bookings />} />
          <Route path="bookings/:id" element={<BookingDetails />} />
          <Route path="vehicles" element={<Vehicles />} />
          <Route path="plans" element={<PortalPlans />} />
        </Route>

        <Route path="admin/login" element={<AdminLogin />} />
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<Overview />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="customers" element={<Customers />} />
          <Route path="vehicles" element={<AdminVehicles />} />
          <Route path="charging-points" element={<Chargers />} />
          <Route path="sessions" element={<Sessions />} />
          <Route path="drivers" element={<Drivers />} />
          <Route path="field-operations" element={<FieldOps />} />
          <Route path="subscriptions" element={<Subscriptions />} />
          <Route path="payments" element={<Payments />} />
          <Route path="wallets" element={<Wallets />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="reports" element={<Reports />} />
          <Route path="support" element={<Support />} />
          <Route path="disputes" element={<Disputes />} />
          <Route path="ai" element={<AiManagement />} />
          <Route path="staff" element={<Staff />} />
          <Route path="roles" element={<Roles />} />
          <Route path="administrators" element={<Admins />} />
          <Route path="audit" element={<Audit />} />
          <Route path="monitoring" element={<Monitoring />} />
          <Route path="refunds" element={<Refunds />} />
          <Route path="pricing" element={<Pricing />} />
          <Route path="stations" element={<Stations />} />
          <Route path="hubs" element={<Navigate to="/admin/stations" replace />} />
          <Route path="announcements" element={<Announcements />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
