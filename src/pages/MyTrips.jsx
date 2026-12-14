
import { useState, useEffect } from "react";

import {
  MapPin,
  CalendarDays,
  Users,
  ArrowUpRight,
  Plus,
  MoreHorizontal,
  Map
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import API_URL from "../api";

function MyTrips() {

  const navigate = useNavigate();

  const [filter, setFilter] = useState("All Trips");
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

  // Get trips from backend
  useEffect(() => {

    async function fetchTrips() {

      try {

        const token = localStorage.getItem("token");

        const response = await fetch(
          `${API_URL}/api/trips`,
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

  // Format dates
  function formatDate(date) {

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });

  }

  // Get trip status
  function getTripStatus(endDate) {

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const endingDate = new Date(endDate);
    endingDate.setHours(0, 0, 0, 0);

    return endingDate < today ? "Completed" : "Upcoming";

  }

  // Filter trips
  const filteredTrips = trips.filter((trip) => {

    if (filter === "All Trips") {
      return true;
    }

    return getTripStatus(trip.endDate) === filter;

  });

  // Statistics
  const upcomingTrips = trips.filter(
    (trip) => getTripStatus(trip.endDate) === "Upcoming"
  );

  const completedTrips = trips.filter(
    (trip) => getTripStatus(trip.endDate) === "Completed"
  );

  return (

    <div className="my-trips-page">

      <div className="my-trips-heading">

        <div>
          <p className="welcome-label">YOUR JOURNEY</p>
          <h1>My Trips ✈️</h1>
          <p>All your adventures, organized in one place.</p>
        </div>

        <button
          className="my-trips-create-btn"
          onClick={() => navigate("/create-trip")}
        >
          <Plus size={18} />
          Create New Trip
        </button>

      </div>

      {/* Trip Statistics */}
      <div className="trip-stats">

        <div className="trip-stat-card">
          <span>Total Trips</span>
          <h2>{trips.length}</h2>
        </div>

        <div className="trip-stat-card">
          <span>Upcoming</span>
          <h2>{upcomingTrips.length}</h2>
        </div>

        <div className="trip-stat-card">
          <span>Completed</span>
          <h2>{completedTrips.length}</h2>
        </div>

      </div>

      {/* Trip Heading and Filter */}
      <div className="trips-section-heading">

        <div>
          <h2>All Adventures</h2>
          <p>Explore your planned and completed trips.</p>
        </div>

        <select
          className="trip-filter"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option>All Trips</option>
          <option>Upcoming</option>
          <option>Completed</option>
        </select>

      </div>

      {/* Loading */}
      {loading && <p>Loading your trips...</p>}

      {/* Error */}
      {error && <p className="login-error">{error}</p>}

      {/* Trip Cards */}
      {!loading && !error && (

        <div className="trips-grid">

          {filteredTrips.map((trip) => {

            const status = getTripStatus(trip.endDate);

            return (

              <div className="trip-card" key={trip._id}>

                {/* Trip Image */}
                <div className="trip-image">

                  <img
                    src={getDestinationImage(trip.destination)}
                    alt={`${trip.destination} travel`}
                    onError={(event) => {

                      if (!event.currentTarget.dataset.fallback) {

                        event.currentTarget.dataset.fallback = "true";
                        event.currentTarget.src = fallbackImage;

                      } else {

                        event.currentTarget.style.display = "none";

                      }

                    }}
                  />

                  <span
                    className={`trip-status ${
                      status === "Upcoming"
                        ? "upcoming"
                        : "completed"
                    }`}
                  >
                    {status}
                  </span>

                  <button
                    className="trip-more-btn"
                    type="button"
                    aria-label="More trip options"
                  >
                    <MoreHorizontal size={20} />
                  </button>

                </div>

                {/* Trip Details */}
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

                    <span>
                      <Users size={15} />
                      1 Traveler
                    </span>

                  </div>

                  {/* Budget and Itinerary */}
                  <div className="trip-card-footer">

                    <div className="trip-budget">

                      <p>Total Budget</p>

                      <h4>
                        {Number(trip.budget).toLocaleString("en-IN", {
                          style: "currency",
                          currency: "INR",
                          maximumFractionDigits: 0
                        })}
                      </h4>

                    </div>

                    {/* Correct Itinerary Navigation */}
                    <button
                      className="trip-open-btn"
                      type="button"
                      onClick={() =>
                        navigate(`/itinerary/${trip._id}`)
                      }
                      title="View Itinerary"
                    >
                      <Map size={17} />
                      <span>View Itinerary</span>
                      <ArrowUpRight size={17} />

                    </button>

                  </div>

                </div>

              </div>

            );

          })}

        </div>

      )}

      {/* No Trips Found */}
      {!loading && !error && filteredTrips.length === 0 && (

        <div className="empty-trip-card">
          <h3>No trips found</h3>
          <p>There are no trips in this category yet.</p>
        </div>

      )}

    </div>

  );

}

export default MyTrips;
