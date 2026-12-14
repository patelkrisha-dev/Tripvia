
import { useState } from "react";

import {
  MapPin,
  CalendarDays,
  Users,
  Wallet,
  Sparkles,
  Plane
} from "lucide-react";

import { useLocation, useNavigate } from "react-router-dom";
import API_URL from "../api";

function CreateTrip() {

  const location = useLocation();
  const navigate = useNavigate();

  // Form fields
  const [destination, setDestination] = useState(
    location.state?.destination || ""
  );

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [travelers, setTravelers] = useState("1");
  const [budget, setBudget] = useState("");
  const [travelStyle, setTravelStyle] = useState("Adventure");
  const [description, setDescription] = useState("");

  // Loading and error
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Create Trip Function
  async function handleSubmit(event) {

    event.preventDefault();

    setError("");
    setLoading(true);

    try {

      const token = localStorage.getItem("token");

      // Send trip details to backend
      const response = await fetch(
        `${API_URL}/api/trips`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },

          body: JSON.stringify({

            tripName: destination,
            destination: destination,
            startDate: startDate,
            endDate: endDate,
            budget: Number(budget),
            description: description

          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to create trip");
      }

      alert("Trip created successfully!");

      // Go to My Trips page
      navigate("/my-trips");

    } catch (error) {

      setError(error.message);

    } finally {

      setLoading(false);

    }

  }

  return (
    <div className="create-trip-page">

      {/* Page Heading */}
      <div className="create-trip-heading">

        <div>
          <p className="welcome-label">START YOUR JOURNEY</p>

          <h1>Create Your Dream Trip ✈️</h1>

          <p>Plan your next adventure with Tripvia.</p>
        </div>

        <div className="create-trip-icon">
          <Plane size={35} />
        </div>

      </div>

      {/* Trip Form */}
      <div className="trip-form-card">

        <div className="form-title">
          <Sparkles size={22} />
          <h2>Trip Details</h2>
        </div>

        <form onSubmit={handleSubmit}>

          {/* Destination */}
          <div className="form-group">

            <label>Destination</label>

            <div className="form-input">
              <MapPin size={19} />

              <input
                type="text"
                placeholder="Where do you want to go?"
                value={destination}
                onChange={(event) => setDestination(event.target.value)}
                required
              />
            </div>

          </div>

          {/* Dates */}
          <div className="form-row">

            <div className="form-group">

              <label>Start Date</label>

              <div className="form-input">
                <CalendarDays size={19} />

                <input
                  type="date"
                  value={startDate}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(event) => setStartDate(event.target.value)}
                  required
                />
              </div>

            </div>

            <div className="form-group">

              <label>End Date</label>

              <div className="form-input">
                <CalendarDays size={19} />

                <input
                  type="date"
                  value={endDate}
                  min={startDate || new Date().toISOString().split("T")[0]}
                  onChange={(event) => setEndDate(event.target.value)}
                  required
                />
              </div>

            </div>

          </div>

          {/* Travelers and Budget */}
          <div className="form-row">

            <div className="form-group">

              <label>Number of Travelers</label>

              <div className="form-input">
                <Users size={19} />

                <input
                  type="number"
                  min="1"
                  placeholder="Number of people"
                  value={travelers}
                  onChange={(event) => setTravelers(event.target.value)}
                  required
                />
              </div>

            </div>

            <div className="form-group">

              <label>Total Budget (₹)</label>

              <div className="form-input">
                <Wallet size={19} />

                <input
                  type="number"
                  min="1"
                  placeholder="Enter your budget"
                  value={budget}
                  onChange={(event) => setBudget(event.target.value)}
                  required
                />
              </div>

            </div>

          </div>

          {/* Travel Style */}
          <div className="form-group">

            <label>Travel Style</label>

            <select
              value={travelStyle}
              onChange={(event) => setTravelStyle(event.target.value)}
            >
              <option>Adventure</option>
              <option>Relaxation</option>
              <option>Romantic</option>
              <option>Family</option>
              <option>Luxury</option>
              <option>Budget Friendly</option>
            </select>

          </div>

          {/* Description */}
          <div className="form-group">

            <label>Additional Details (Optional)</label>

            <textarea
              rows="4"
              placeholder="Tell us more about your dream trip..."
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />

          </div>

          {/* Error */}
          {error && (
            <p className="login-error">{error}</p>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="create-trip-submit"
            disabled={loading}
          >
            <Sparkles size={18} />
            {loading ? "Creating Trip..." : "Create My Trip"}
          </button>

        </form>

      </div>

    </div>
  );
}

export default CreateTrip;
