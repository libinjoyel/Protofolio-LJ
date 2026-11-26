import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Projects from "./pages/Projects";
import EditProfile from "./pages/EditProfile";
import AdminLogin from "./pages/AdminLogin";
import { ToastProvider } from "./components/Toast";
import { useAdminAuth } from "./hooks/useAdminAuth";

function ProtectedAdminRoute({ children }) {
  const isAdmin = useAdminAuth();
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }
  return children;
}

function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <div style={{ minHeight: "100vh" }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/admin-secret" element={<AdminLogin />} />
            <Route
              path="/edit"
              element={
                <ProtectedAdminRoute>
                  <EditProfile />
                </ProtectedAdminRoute>
              }
            />
          </Routes>
        </div>
      </BrowserRouter>
    </ToastProvider>
  );
}

export default App;
