import { BrowserRouter, Routes, Route } from "react-router-dom";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import ReportLostDocument from "./pages/ReportLostDocument";
import MyLostReports from "./pages/MyLostReports";
import SendNotification from "./pages/SendNotification";
import ViewNotifications from "./pages/ViewNotifications";
import Login from "./pages/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import UserDashboard from "./pages/UserDashboard";
import ReportFoundDocument from "./pages/ReportFoundDocument";
import MyFoundReports from "./pages/MyFoundReports";
import AllReports from "./pages/AllReports";
import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";
import AdminNotifications from "./pages/AdminNotifications";
import AiMatches from "./pages/AiMatches";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Register />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/profile" element={<Profile />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <UserDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="/report-lost" element={<ReportLostDocument />} />
        <Route path="/my-lost-reports" element={<MyLostReports />} />
        <Route path="/report-found" element={<ReportFoundDocument />} />
        <Route path="/my-found-reports" element={<MyFoundReports />} />
        <Route path="/notifications" element={<ViewNotifications />} />

         <Route path="/report-found" element={<ReportFoundDocument />} />
        <Route path="/my-found-reports" element={<MyFoundReports />} /> 

        <Route path="/admin/reports" element={<AllReports />} />
        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/notifications" element={<AdminNotifications />} />
        <Route path="/send-notification" element={<SendNotification />} />
        <Route path="/admin/matches" element={<AiMatches />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;