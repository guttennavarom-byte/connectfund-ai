import {
  Navigate,
  Outlet
} from "react-router-dom";

import {
  useAuth
} from "../context/AuthContext";


export default function ProtectedRoute({
  roles
}) {

  const {
    user,
    loading
  } = useAuth();


  // Loading screen

  if (loading) {

    return (

      <div className="
        min-h-screen
        grid
        place-items-center
        bg-cf-cream
      ">

        <div className="
          animate-pulse
          text-2xl
          font-black
          tracking-widest
        ">

          CONNECTFUND

        </div>

      </div>

    );

  }


  // Not logged in

  if (!user) {

    return (
      <Navigate
        to="/login"
        replace
      />
    );

  }


  // Wrong role

  if (
    roles &&
    !roles.includes(user.role)
  ) {

    return (
      <Navigate
        to="/dashboard"
        replace
      />
    );

  }


  return <Outlet />;

}