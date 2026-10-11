import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Chatbot from "./components/Chatbot";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import About from "./pages/About";
import PrivacyPolicy from "./pages/PrivacyPolicy";

import Login from "./pages/Login";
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

// STARTUP COMPARISON
import StartupComparison from "./pages/StartupComparison";

import Notifications from "./pages/Notifications";

import SavedIdeas from "./pages/SavedIdeas";

// ADMIN
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminIdeas from "./pages/admin/AdminIdeas";
import AdminIdeaDetails from "./pages/admin/AdminIdeaDetails";
import AdminDocuments from "./pages/admin/AdminDocuments";
import AdminDocumentViewer from "./pages/admin/AdminDocumentViewer";
import AdminUsers from "./pages/admin/AdminUsers";


export default function App() {

  return (
    <>
      <Navbar />

      <Routes>

        {/* ===================================== */}
        {/* PUBLIC ROUTES */}
        {/* ===================================== */}

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/about"
          element={<About />}
        />

        <Route
          path="/privacy"
          element={<PrivacyPolicy />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register/:role"
          element={<Register />}
        />


        {/* ===================================== */}
        {/* GENERAL DASHBOARD */}
        {/* ===================================== */}

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />


        {/* ===================================== */}
        {/* ENTREPRENEUR ROUTES */}
        {/* ===================================== */}

        <Route
          element={
            <ProtectedRoute
              roles={["entrepreneur"]}
            />
          }
        >

          <Route
            path="/entrepreneur"
            element={
              <EntrepreneurDashboard />
            }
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
            element={
              <VerificationDocuments />
            }
          />

          <Route
            path="/entrepreneur/deals"
            element={<EntrepreneurDeals />}
          />

        </Route>


        {/* ===================================== */}
        {/* NOTIFICATIONS */}
        {/* ===================================== */}

        <Route
          element={
            <ProtectedRoute
              roles={[
                "investor",
                "entrepreneur",
                "admin",
              ]}
            />
          }
        >

          <Route
            path="/notifications"
            element={<Notifications />}
          />

        </Route>


        {/* ===================================== */}
        {/* INVESTOR ROUTES */}
        {/* ===================================== */}

        <Route
          element={
            <ProtectedRoute
              roles={["investor"]}
            />
          }
        >

          {/* INVESTOR DASHBOARD */}

          <Route
            path="/investor"
            element={<InvestorDashboard />}
          />


          {/* BUSINESS IDEA DETAILS */}

          <Route
            path="/ideas/:id"
            element={<IdeaDetails />}
          />


          {/* DEAL / INVESTMENT HISTORY */}

          <Route
            path="/investments"
            element={<DealHistory />}
          />


          {/* SAVED IDEAS */}

          <Route
            path="/investor/saved"
            element={<SavedIdeas />}
          />


          {/* INVESTMENT DETAILS */}

          <Route
            path="/investments/:id"
            element={<InvestmentDetails />}
          />


          {/* ===================================== */}
          {/* STARTUP COMPARISON */}
          {/* ===================================== */}

          <Route
            path="/investor/compare"
            element={<StartupComparison />}
          />

        </Route>


        {/* ===================================== */}
        {/* SHARED INVESTMENT DETAILS */}
        {/* ===================================== */}

        <Route
          element={
            <ProtectedRoute
              roles={[
                "investor",
                "entrepreneur",
              ]}
            />
          }
        >

          <Route
            path="/investments/:id"
            element={<InvestmentDetails />}
          />

        </Route>


        {/* ===================================== */}
        {/* ADMIN ROUTES */}
        {/* ===================================== */}

        <Route
          element={
            <ProtectedRoute
              roles={["admin"]}
            />
          }
        >

          {/* ADMIN DASHBOARD */}

          <Route
            path="/admin"
            element={
              <AdminDashboard />
            }
          />


          {/* BUSINESS IDEAS */}

          <Route
            path="/admin/ideas"
            element={
              <AdminIdeas />
            }
          />

          <Route
            path="/admin/ideas/:id"
            element={
              <AdminIdeaDetails />
            }
          />


          {/* DOCUMENTS */}

          <Route
            path="/admin/documents"
            element={
              <AdminDocuments />
            }
          />

          <Route
            path="/admin/documents/:id"
            element={
              <AdminDocumentViewer />
            }
          />


          {/* USERS */}

          <Route
            path="/admin/users"
            element={
              <AdminUsers />
            }
          />

        </Route>


        {/* ===================================== */}
        {/* FALLBACK */}
        {/* ===================================== */}

        <Route
          path="*"
          element={<Home />}
        />

      </Routes>


      {/* ===================================== */}
      {/* CONNECTFUND AI CHATBOT */}
      {/* ===================================== */}

      <Chatbot />

    </>
  );
}