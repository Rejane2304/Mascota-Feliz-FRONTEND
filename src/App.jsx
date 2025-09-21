import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import PetList from "./pages/PetList";
import PetDetail from "./pages/PetDetail";
import Contact from "./pages/Contact";
import Profile from "./pages/Profile";
import AdminPets from "./pages/AdminPets";
import AdminUsers from "./pages/AdminUsers";
import AdminAdoptions from "./pages/AdminAdoptions";
import ProtectedAdminRoute from "./components/ProtectedAdminRoute";
import { PetUpdateProvider } from "./context/PetUpdateProvider.jsx";
import { useAuth } from "./hooks/useAuth";
import Login from "./pages/Login";
import Register from "./pages/Register";

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function App() {
  return (
    <>
      <div style={{ width: '100vw', position: 'relative', left: '50%', right: '50%', marginLeft: '-50vw', marginRight: '-50vw' }}>
        <Navbar />
      </div>
  <div className="app-container" style={{ marginTop: '80px', paddingTop: '100px', maxWidth: '100vw', overflowX: 'hidden' }}>
      <PetUpdateProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/mascotas" element={<PetList />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/profile" element={
            <PrivateRoute>
              <Profile />
            </PrivateRoute>
          } />
          <Route path="/pet/:id" element={<PetDetail />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/admin/mascotas" element={
            <ProtectedAdminRoute>
              <AdminPets />
            </ProtectedAdminRoute>
          } />
          <Route path="/admin/usuarios" element={
            <ProtectedAdminRoute>
              <AdminUsers />
            </ProtectedAdminRoute>
          } />
          <Route path="/admin/adopciones" element={
            <ProtectedAdminRoute>
              <AdminAdoptions />
            </ProtectedAdminRoute>
          } />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </PetUpdateProvider>
    </div>
      <div style={{ width: '100vw', position: 'relative', left: '50%', right: '50%', marginLeft: '-50vw', marginRight: '-50vw' }}>
        <Footer />
      </div>
    </>
  );
}

export default App;
