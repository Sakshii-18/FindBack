import { BrowserRouter, Routes, Route } from "react-router-dom";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import ReportLostDocument from "./pages/ReportLostDocument";
import MyLostReports from "./pages/MyLostReports";
import SendNotification from "./pages/SendNotification";
import ViewNotifications from "./pages/ViewNotifications";
import Login from "./pages/Login";
// import UserDashboard from "./pages/UserDashboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Register />} />
        <Route path="/register" element={<Register />} />
        <Route path="/profile" element={<Profile />} />
          <Route path="/login" element={<Login />} />
        {/* <Route path="/dashboard" element={<UserDashboard />} /> */}
        <Route path="/report-lost" element={<ReportLostDocument />} />
        <Route path="/my-lost-reports" element={<MyLostReports />} />
        <Route path="/send-notification" element={<SendNotification />} />
        <Route path="/notifications" element={<ViewNotifications />} />
        
      </Routes>
    </BrowserRouter>
  );
}

export default App;