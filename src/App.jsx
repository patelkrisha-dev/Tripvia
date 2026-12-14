
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";

import Dashboard from "./pages/Dashboard";
import CreateTrip from "./pages/CreateTrip";
import MyTrips from "./pages/MyTrips";
import Explore from "./pages/Explore";
import Budget from "./pages/Budget";
import TravelGroups from "./pages/TravelGroups";
import Messages from "./pages/Messages";
import AITripPlanner from "./pages/AITripPlanner";
import Itinerary from "./pages/Itinerary";
import Voting from "./pages/Voting";
import Settings from "./pages/Settings";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <div className="app-container">
                <Sidebar />

                <main className="main-content">
                  <Navbar />

                  <div className="page-content">
                    <Routes>
                      <Route path="/" element={<Dashboard />} />
                      <Route path="/create-trip" element={<CreateTrip />} />
                      <Route path="/my-trips" element={<MyTrips />} />
                      <Route path="/itinerary/:tripId" element={<Itinerary />} />
                      <Route path="/explore" element={<Explore />} />
                      <Route path="/budget" element={<Budget />} />
                      <Route path="/groups" element={<TravelGroups />} />
                      <Route path="/messages" element={<Messages />} />
                      <Route path="/ai-planner" element={<AITripPlanner />} />
                      <Route path="/voting" element={<Voting />} />
                      <Route path="/settings" element={<Settings />} />

                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </div>
                </main>
              </div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
