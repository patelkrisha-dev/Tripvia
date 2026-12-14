
import { useState, useEffect } from "react";

import {
  MapPin,
  Plane,
  Users,
  Wallet,
  ArrowUpRight,
  CalendarDays
} from "lucide-react";

import { useNavigate } from "react-router-dom";

function Dashboard() {

  const navigate = useNavigate();

  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Default travel image
  const fallbackImage =
    "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=900";

  // Automatically select image based on destination
  function getDestinationImage(destination) {

    const place = (destination || "").toLowerCase();

    if (place.includes("goa")) {
      return "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=900";
    }

    if (place.includes("manali") || place.includes("shimla")) {
      return "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=900";
    }

    if (place.includes("jaipur")) {
      return "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?w=900";
    }

    if (place.includes("kerala") || place.includes("alleppey")) {
      return "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=900";
    }

    if (place.includes("mumbai")) {
      return "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=900";
    }

    if (place.includes("delhi")) {
      return "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=900";
    }

    if (place.includes("agra")) {
      return "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=900";
    }

    if (place.includes("paris")) {
      return "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=900";
    }

    if (place.includes("dubai")) {
      return "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=900";
    }

    if (place.includes("london")) {
      return "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=900";
    }

    return fallbackImage;
  }

  // Get user information safely
  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  })();

  // Get trips from backend
  useEffect(() => {

    async function fetchTrips() {

      try {

        const token = localStorage.getItem("token");

        const response = await fetch(
          "http://localhost:5000/api/trips",
          {
            method: "GET",
            headers: {
              "Authorization": `Bearer ${token}`,
              "Content-Type": "application/json"
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load trips");
        }

        setTrips(data.trips || []);

      } catch (error) {

        setError(error.message);

      } finally {

        setLoading(false);

      }
    }

    fetchTrips();

  }, []);

  // Check trip status
  function getTripStatus(endDate) {

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const endingDate = new Date(endDate);
    endingDate.setHours(0, 0, 0, 0);

    return endingDate < today ? "Completed" : "Upcoming";
  }

  // Upcoming trips
  const upcomingTrips = trips.filter(
    (trip) => getTripStatus(trip.endDate) === "Upcoming"
  );

  // Completed trips
  const completedTrips = trips.filter(
    (trip) => getTripStatus(trip.endDate) === "Completed"
  );

  // Total budget
  const totalBudget = trips.reduce(
    (total, trip) => total + Number(trip.budget || 0),
    0
  );

  // Format date
  function formatDate(date) {

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });

  }

  return (
    <div className="dashboard">

      {/* Welcome Section */}
      <div className="welcome-section">

        <div>
          <p className="welcome-label">YOUR TRAVEL SPACE</p>

          <h1>
            Good afternoon, {user.name || "Traveler"}! 👋
          </h1>

          <p>Ready to plan your next unforgettable adventure?</p>
        </div>

        <div className="welcome-icon">✈️</div>

      </div>

      {/* Statistics */}
      <div className="stats-grid">

        <div className="stat-card">
          <div className="stat-icon blue">
            <Plane size={22} />
          </div>

          <p>Total Trips</p>
          <h2>{loading ? "..." : trips.length}</h2>
          <span>All your adventures</span>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">
            <MapPin size={22} />
          </div>

          <p>Places Visited</p>
          <h2>{loading ? "..." : completedTrips.length}</h2>
          <span>Completed trips</span>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <Users size={22} />
          </div>

          <p>Travel Buddies</p>
          <h2>0</h2>
          <span>Your travel partners</span>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">
            <Wallet size={22} />
          </div>

          <p>Total Budget</p>

          <h2>
            {loading
              ? "..."
              : "₹" + totalBudget.toLocaleString("en-IN")}
          </h2>

          <span>Your planned budget</span>
        </div>

      </div>

      {/* Upcoming Trips */}
      <div className="section-heading">

        <div>
          <h2>Upcoming Adventures</h2>
          <p>Your next journeys are waiting for you.</p>
        </div>

        <button
          className="view-all-btn"
          onClick={() => navigate("/my-trips")}
        >
          View All <ArrowUpRight size={16} />
        </button>

      </div>

      {/* Loading */}
      {loading && (
        <div className="empty-trip-card">
          <h3>Loading your adventures...</h3>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="empty-trip-card">
          <h3>Unable to load trips</h3>
          <p>{error}</p>
        </div>
      )}

      {/* Upcoming Trip List */}
      {!loading && !error && upcomingTrips.length > 0 && (

        <div className="trips-grid">

          {upcomingTrips.slice(0, 3).map((trip) => (

            <div className="trip-card" key={trip._id}>

              <div className="trip-image">

                {/* Automatic destination image */}
                <img
                  src={getDestinationImage(trip.destination)}
                  alt={`${trip.destination} travel`}
                  onError={(event) => {

                    if (event.currentTarget.src !== fallbackImage) {
                      event.currentTarget.src = fallbackImage;
                    } else {
                      event.currentTarget.style.display = "none";
                    }

                  }}
                />

                <span className="trip-status upcoming">
                  Upcoming
                </span>

              </div>

              <div className="trip-card-content">

                <div className="trip-location">
                  <MapPin size={15} />
                  <span>{trip.destination}</span>
                </div>

                <h3>{trip.tripName}</h3>

                <div className="trip-details">

                  <span>
                    <CalendarDays size={15} />
                    {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
                  </span>

                </div>

                <div className="trip-card-footer">

                  <div>
                    <p>Total Budget</p>
                    <h4>
                      ₹{Number(trip.budget).toLocaleString("en-IN")}
                    </h4>
                  </div>

                </div>

              </div>

            </div>

          ))}

        </div>

      )}

      {/* Empty Trips */}
      {!loading && !error && upcomingTrips.length === 0 && (

        <div className="empty-trip-card">

          <div className="empty-trip-icon">
            <CalendarDays size={30} />
          </div>

          <h3>No upcoming trips yet</h3>

          <p>Your next adventure starts with a plan.</p>

          <button
            className="empty-create-btn"
            onClick={() => navigate("/create-trip")}
          >
            + Create Your First Trip
          </button>

        </div>

      )}

      {/* Popular Destinations */}
      <div className="section-heading destination-heading">

        <div>
          <h2>Explore Destinations</h2>
          <p>Find inspiration for your next adventure.</p>
        </div>

      </div>

    </div>
  );
}

export default Dashboard;
