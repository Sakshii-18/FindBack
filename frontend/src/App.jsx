import { BrowserRouter, Routes, Route } from "react-router-dom";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import ReportLostDocument from "./pages/ReportLostDocument";
import MyLostReports from "./pages/MyLostReports";

import Login from "./pages/Login";
import ReportFoundDocument from "./pages/ReportFoundDocument";
// import MyFoundReports from "./pages/MyFoundReports";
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
        <Route path="/report-found" element={<ReportFoundDocument />} />
        {/* <Route path="/my-found-reports" element={<MyFoundReports />} /> */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;