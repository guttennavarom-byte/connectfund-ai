import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Chatbot from "./components/Chatbot";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import About from "./pages/About";
import PrivacyPolicy from "./pages/PrivacyPolicy";

import Login from "./pages/Login";
import AdminLogin from "./pages/AdminLogin";
import Register from "./pages/Register";

import Dashboard from "./pages/Dashboard";

import EntrepreneurDashboard from "./pages/EntrepreneurDashboard";
import CreateIdea from "./pages/CreateIdea";
import EditIdea from "./pages/EditIdea";
import VerificationDocuments from "./pages/VerificationDocuments";
import EntrepreneurDeals from "./pages/EntrepreneurDeals";

import InvestorDashboard from "./pages/InvestorDashboard";
import IdeaDetails from "./pages/IdeaDetails";
import DealHistory from "./pages/DealHistory";
import InvestmentDetails from "./pages/InvestmentDetails";

import StartupComparison from "./pages/StartupComparison";
import Notifications from "./pages/Notifications";
import SavedIdeas from "./pages/SavedIdeas";

// ADMIN PAGES
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminIdeas from "./pages/admin/AdminIdeas";
import AdminIdeaDetails from "./pages/admin/AdminIdeaDetails";
import AdminDocuments from "./pages/admin/AdminDocuments";
import AdminDocumentViewer from "./pages/admin/AdminDocumentViewer";
import AdminUsers from "./pages/admin/AdminUsers";

export default function App() {
return (
<> <Navbar />


  <Routes>
    {/* PUBLIC ROUTES */}

    <Route path="/" element={<Home />} />

    <Route path="/about" element={<About />} />

    <Route path="/privacy" element={<PrivacyPolicy />} />

    {/* Investor and entrepreneur login */}
    <Route path="/login" element={<Login />} />

    {/* Separate admin login — PUBLIC ROUTE */}
    <Route path="/admin-login" element={<AdminLogin />} />

    <Route path="/register/:role" element={<Register />} />

    {/* GENERAL DASHBOARD */}

    <Route
      path="/dashboard"
      element={<Dashboard />}
    />

    {/* ENTREPRENEUR ROUTES */}

    <Route
      element={
        <ProtectedRoute roles={["entrepreneur"]} />
      }
    >
      <Route
  path="/entrepreneur/proposals"
  element={<EntrepreneurDashboard />}
/>
      <Route
        path="/entrepreneur"
        element={<EntrepreneurDashboard />}
      />

      <Route
        path="/entrepreneur/create-idea"
        element={<CreateIdea />}
      />

      <Route
        path="/entrepreneur/edit-idea/:id"
        element={<EditIdea />}
      />

      <Route
        path="/entrepreneur/verification/:id"
        element={<VerificationDocuments />}
      />

      <Route
        path="/entrepreneur/deals"
        element={<EntrepreneurDeals />}
      />
    </Route>

    {/* NOTIFICATIONS */}

    <Route
      element={
        <ProtectedRoute
          roles={["investor", "entrepreneur", "admin"]}
        />
      }
    >
      <Route
        path="/notifications"
        element={<Notifications />}
      />
    </Route>

    {/* INVESTOR ROUTES */}

    <Route
      element={
        <ProtectedRoute roles={["investor"]} />
      }
    >
      <Route
        path="/investor"
        element={<InvestorDashboard />}
      />

      <Route
        path="/ideas/:id"
        element={<IdeaDetails />}
      />

      <Route
        path="/investments"
        element={<DealHistory />}
      />

      <Route
        path="/investor/saved"
        element={<SavedIdeas />}
      />

      <Route
        path="/investments/:id"
        element={<InvestmentDetails />}
      />

      <Route
        path="/investor/compare"
        element={<StartupComparison />}
      />
    </Route>

    {/* SHARED INVESTMENT DETAILS */}

    <Route
      element={
        <ProtectedRoute
          roles={["investor", "entrepreneur"]}
        />
      }
    >
      {/* Keep this route only if both roles should access it.
          If investor-only access is intended, remove this duplicate
          because the route above already covers the investor. */}

      <Route
        path="/shared-investments/:id"
        element={<InvestmentDetails />}
      />
    </Route>

    {/* ADMIN ROUTES */}

    <Route
      element={
        <ProtectedRoute roles={["admin"]} />
      }
    >
      <Route
        path="/admin"
        element={<AdminDashboard />}
      />

      <Route
        path="/admin/ideas"
        element={<AdminIdeas />}
      />

      <Route
        path="/admin/ideas/:id"
        element={<AdminIdeaDetails />}
      />

      <Route
        path="/admin/documents"
        element={<AdminDocuments />}
      />

      <Route
        path="/admin/documents/:id"
        element={<AdminDocumentViewer />}
      />

      <Route
        path="/admin/users"
        element={<AdminUsers />}
      />
    </Route>

    {/* FALLBACK */}

    <Route path="*" element={<Home />} />
  </Routes>

  {/* CONNECTFUND AI CHATBOT */}
  <Chatbot />
</>
);
}
