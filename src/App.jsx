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
import { Refunds } from './pages/AdminPortal/Refunds.jsx'
import { Pricing } from './pages/AdminPortal/Pricing.jsx'
import { Hubs } from './pages/AdminPortal/Hubs.jsx'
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
          <Route path="refunds" element={<Refunds />} />
          <Route path="pricing" element={<Pricing />} />
          <Route path="hubs" element={<Hubs />} />
          <Route path="announcements" element={<Announcements />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
