
import { useState } from "react";

import {
  Sparkles,
  MapPin,
  CalendarDays,
  Wallet,
  Compass,
  Send,
  Plane,
  Hotel,
  Utensils,
  Camera
} from "lucide-react";

import API_URL from "../api";

function AITripPlanner() {

  const [destination, setDestination] = useState("");
  const [days, setDays] = useState("5");
  const [budget, setBudget] = useState("");
  const [travelStyle, setTravelStyle] = useState("Adventure");

  const [generated, setGenerated] = useState(false);
  const [travelPlan, setTravelPlan] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Generate AI Travel Plan
  async function generatePlan(event) {

    event.preventDefault();

    if (!destination.trim() || !budget.trim()) {
      setError("Please enter your destination and budget.");
      return;
    }

    if (Number(budget) <= 0) {
      setError("Please enter a valid budget.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please login again to generate your travel plan.");
      return;
    }

    // Create request timeout
    const controller = new AbortController();

    const timeoutId = setTimeout(() => {
      controller.abort();
    }, 60000);

    try {

      setLoading(true);
      setError("");
      setGenerated(false);
      setTravelPlan("");

      const response = await fetch(
        `${API_URL}/api/ai/generate-plan`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },

          body: JSON.stringify({
            destination: destination.trim(),
            days: Number(days),
            budget: Number(budget),
            travelStyle,
            interests: travelStyle
          }),

          signal: controller.signal
        }
      );

      // Read server response
      const responseText = await response.text();

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error(
          "Server returned an invalid response. Please check the backend."
        );
      }

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to generate travel plan."
        );
      }

      if (!data.travelPlan) {
        throw new Error(
          "AI did not return a travel plan. Please try again."
        );
      }

      setTravelPlan(
        typeof data.travelPlan === "string"
          ? data.travelPlan
          : JSON.stringify(data.travelPlan, null, 2)
      );

      setGenerated(true);

    } catch (error) {

      if (error.name === "AbortError") {

        setError(
          "AI request timed out after 60 seconds. Please check your backend and Gemini API."
        );

      } else {

        setError(
          error.message || "Something went wrong. Please try again."
        );

      }

    } finally {

      clearTimeout(timeoutId);
      setLoading(false);

    }

  }

  return (

    <div className="ai-planner-page">

      {/* Heading */}

      <div className="ai-planner-heading">

        <p className="welcome-label">
          YOUR PERSONAL TRAVEL ASSISTANT
        </p>

        <h1>
          AI Trip Planner <Sparkles size={27} />
        </h1>

        <p>
          Tell us your travel preferences and start planning your next adventure.
        </p>

      </div>

      {/* Hero Section */}

      <div className="ai-planner-hero">

        <div className="ai-hero-content">

          <div className="ai-hero-icon">
            <Sparkles size={25} />
          </div>

          <h2>Your next adventure starts here.</h2>

          <p>
            Create personalized travel plans based on your destination,
            budget and travel style.
          </p>

          <div className="ai-hero-tags">

            <span>
              <MapPin size={14} /> Smart Destinations
            </span>

            <span>
              <Wallet size={14} /> Budget Friendly
            </span>

            <span>
              <CalendarDays size={14} /> Custom Itineraries
            </span>

          </div>

        </div>

        <div className="ai-hero-illustration">

          <div className="ai-illustration-circle">
            <Plane size={65} />
          </div>

          <Sparkles className="ai-decoration-one" size={25} />
          <Sparkles className="ai-decoration-two" size={18} />

        </div>

      </div>

      {/* Planner Form */}

      <div className="ai-planner-form-card">

        <div className="ai-form-heading">

          <div>
            <h2>Plan Your Perfect Trip</h2>
            <p>Customize your travel preferences below.</p>
          </div>

          <div className="ai-form-badge">
            <Sparkles size={15} />
            AI Assistant
          </div>

        </div>

        <form onSubmit={generatePlan}>

          <div className="ai-form-grid">

            <div className="ai-form-group">

              <label>
                <MapPin size={16} />
                Destination
              </label>

              <input
                type="text"
                placeholder="Where do you want to go?"
                value={destination}
                onChange={(event) => setDestination(event.target.value)}
                required
              />

            </div>

            <div className="ai-form-group">

              <label>
                <CalendarDays size={16} />
                Duration
              </label>

              <select
                value={days}
                onChange={(event) => setDays(event.target.value)}
              >
                <option value="2">2 Days</option>
                <option value="3">3 Days</option>
                <option value="5">5 Days</option>
                <option value="7">7 Days</option>
                <option value="10">10 Days</option>
                <option value="14">14 Days</option>
              </select>

            </div>

            <div className="ai-form-group">

              <label>
                <Wallet size={16} />
                Total Budget (₹)
              </label>

              <input
                type="number"
                min="1"
                placeholder="Enter your budget"
                value={budget}
                onChange={(event) => setBudget(event.target.value)}
                required
              />

            </div>

            <div className="ai-form-group">

              <label>
                <Compass size={16} />
                Travel Style
              </label>

              <select
                value={travelStyle}
                onChange={(event) => setTravelStyle(event.target.value)}
              >
                <option>Adventure</option>
                <option>Relaxation</option>
                <option>Romantic</option>
                <option>Family</option>
                <option>Nature</option>
                <option>Luxury</option>
              </select>

            </div>

          </div>

          {error && (
            <p className="login-error">{error}</p>
          )}

          <button
            type="submit"
            className="generate-plan-btn"
            disabled={loading}
          >

            <Sparkles size={18} />

            {loading
              ? "Generating Your Plan..."
              : "Generate My Trip Plan"}

            <Send size={16} />

          </button>

        </form>

      </div>

      {/* Generated AI Plan */}

      {generated && (

        <div className="ai-result-card">

          <div className="ai-result-heading">

            <div>

              <span className="ai-result-label">
                <Sparkles size={14} />
                AI GENERATED TRAVEL PLAN
              </span>

              <h2>Your {destination} Adventure</h2>

              <p>
                Your personalized {days}-day {travelStyle.toLowerCase()} trip plan.
              </p>

            </div>

          </div>

          <div className="ai-result-details">

            <div>
              <CalendarDays size={19} />
              <span>{days} Days</span>
            </div>

            <div>
              <Wallet size={19} />
              <span>
                ₹{Number(budget).toLocaleString("en-IN")}
              </span>
            </div>

            <div>
              <Compass size={19} />
              <span>{travelStyle}</span>
            </div>

          </div>

          <div className="ai-result-message">

            <Sparkles size={20} />

            <div>

              <h3>Your AI Travel Itinerary</h3>

              <p style={{
                whiteSpace: "pre-wrap",
                lineHeight: "1.8",
                marginTop: "12px"
              }}>
                {travelPlan}
              </p>

            </div>

          </div>

        </div>

      )}

      {/* Feature Cards */}

      <div className="ai-features-section">

        <h2>What Your AI Assistant Can Help With</h2>

        <div className="ai-features-grid">

          <div className="ai-feature-card">
            <div className="ai-feature-icon blue">
              <MapPin size={22} />
            </div>
            <h3>Destination Ideas</h3>
            <p>Discover places that match your travel preferences.</p>
          </div>

          <div className="ai-feature-card">
            <div className="ai-feature-icon purple">
              <Hotel size={22} />
            </div>
            <h3>Stay Recommendations</h3>
            <p>Explore accommodation options for your trip.</p>
          </div>

          <div className="ai-feature-card">
            <div className="ai-feature-icon orange">
              <Utensils size={22} />
            </div>
            <h3>Food Suggestions</h3>
            <p>Discover food experiences at your destination.</p>
          </div>

          <div className="ai-feature-card">
            <div className="ai-feature-icon green">
              <Camera size={22} />
            </div>
            <h3>Activities</h3>
            <p>Find interesting activities and attractions.</p>
          </div>

        </div>

      </div>

    </div>

  );

}

export default AITripPlanner;
