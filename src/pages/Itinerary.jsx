import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

import {
  MapPin,
  CalendarDays,
  Clock,
  Plus,
  Trash2,
  ArrowLeft,
  Pencil,
  X
} from "lucide-react";

function Itinerary() {

  const { tripId } = useParams();
  const navigate = useNavigate();

  const [trip, setTrip] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingActivityId, setEditingActivityId] = useState(null);

  const [conflicts, setConflicts] = useState([]);
  const [conflictMessage, setConflictMessage] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    dayIndex: 0,
    startTime: "",
    endTime: ""
  });

  const token = localStorage.getItem("token");

  // Load trip and itinerary
  useEffect(() => {

    async function loadData() {

      try {

        const tripResponse = await fetch(
          `http://localhost:5000/api/trips/${tripId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const tripData = await tripResponse.json();

        if (!tripResponse.ok) {
          throw new Error(tripData.message || "Unable to load trip");
        }

        setTrip(tripData.trip || tripData);

        const response = await fetch(
          `http://localhost:5000/api/trips/${tripId}/itinerary`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load itinerary");
        }

        setActivities(data.items || []);

      } catch (error) {

        setError(error.message);

      } finally {

        setLoading(false);

      }
    }

    loadData();

  }, [tripId, token]);

  // Convert date into datetime-local format
  function convertToLocalDateTime(date) {

    const localDate = new Date(date);

    const offset = localDate.getTimezoneOffset() * 60000;

    return new Date(localDate.getTime() - offset)
      .toISOString()
      .slice(0, 16);

  }

  // Reset form
  function resetForm() {

    setForm({
      title: "",
      description: "",
      location: "",
      dayIndex: 0,
      startTime: "",
      endTime: ""
    });

    setEditingActivityId(null);
    setConflicts([]);
    setConflictMessage("");
    setShowForm(false);

  }

  // Update form fields
  function handleChange(event) {

    const { name, value } = event.target;

    setForm({
      ...form,
      [name]: value
    });

    setConflicts([]);
    setConflictMessage("");

  }

  // Open form for editing
  function editActivity(activity) {

    setForm({
      title: activity.title,
      description: activity.description || "",
      location: activity.location || "",
      dayIndex: activity.dayIndex,
      startTime: convertToLocalDateTime(activity.startTime),
      endTime: convertToLocalDateTime(activity.endTime)
    });

    setEditingActivityId(activity._id);
    setConflicts([]);
    setConflictMessage("");
    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

  }

  // Check schedule conflicts
  async function checkConflicts(dayIndex, startTime, endTime) {

    const response = await fetch(
      `http://localhost:5000/api/trips/${tripId}/itinerary/check-conflicts`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          dayIndex: Number(dayIndex),
          startTime,
          endTime
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to check schedule");
    }

    // Ignore the activity currently being edited
    const otherConflicts = (data.conflictingItems || []).filter(
      (item) => item._id !== editingActivityId
    );

    setConflicts(otherConflicts);

    if (otherConflicts.length > 0) {

      setConflictMessage(
        "Schedule conflict found! Another activity is planned during this time."
      );

      return false;

    }

    setConflictMessage("");

    return true;

  }

  // Add or update activity
  async function addActivity(event) {

    event.preventDefault();

    try {

      const start = new Date(form.startTime);
      const end = new Date(form.endTime);

      if (end <= start) {
        alert("End time must be after start time.");
        return;
      }

      const startISO = start.toISOString();
      const endISO = end.toISOString();

      // Check for overlapping activities
      const isScheduleAvailable = await checkConflicts(
        form.dayIndex,
        startISO,
        endISO
      );

      if (!isScheduleAvailable) {
        return;
      }

      const isEditing = Boolean(editingActivityId);

      const url = isEditing
        ? `http://localhost:5000/api/trips/itinerary/${editingActivityId}`
        : `http://localhost:5000/api/trips/${tripId}/itinerary`;

      const response = await fetch(url, {

        method: isEditing ? "PUT" : "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },

        body: JSON.stringify({
          ...form,
          dayIndex: Number(form.dayIndex),
          startTime: startISO,
          endTime: endISO
        })

      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save activity");
      }

      if (isEditing) {

        setActivities((previous) =>
          previous.map((item) =>
            item._id === editingActivityId
              ? data.item
              : item
          )
        );

      } else {

        setActivities((previous) => [
          ...previous,
          data.item
        ]);

      }

      resetForm();

      alert(
        isEditing
          ? "Activity updated successfully!"
          : "Activity added successfully!"
      );

    } catch (error) {

      alert(error.message);

    }

  }

  // Delete activity
  async function deleteActivity(itemId) {

    if (!window.confirm("Delete this activity?")) {
      return;
    }

    try {

      const response = await fetch(
        `http://localhost:5000/api/trips/itinerary/${itemId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete activity");
      }

      setActivities((previous) =>
        previous.filter((item) => item._id !== itemId)
      );

    } catch (error) {

      alert(error.message);

    }

  }

  // Format time
  function formatTime(date) {

    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit"
    });

  }

  // Group activities by day
  const groupedActivities = {};

  activities.forEach((activity) => {

    const day = activity.dayIndex;

    if (!groupedActivities[day]) {
      groupedActivities[day] = [];
    }

    groupedActivities[day].push(activity);

  });

  // Sort activities by start time
  Object.keys(groupedActivities).forEach((day) => {

    groupedActivities[day].sort(
      (a, b) => new Date(a.startTime) - new Date(b.startTime)
    );

  });

  // Calculate total trip days
  const totalDays = trip
    ? Math.max(
        1,
        Math.ceil(
          (new Date(trip.endDate) - new Date(trip.startDate)) /
          (1000 * 60 * 60 * 24)
        ) + 1
      )
    : 1;

  return (

    <div className="my-trips-page">

      {/* Back to My Trips */}
      <div className="itinerary-back-wrapper">

        <button
          className="trip-open-btn"
          type="button"
          onClick={() => navigate("/my-trips")}
        >
          <ArrowLeft size={17} />
          <span>Back to My Trips</span>
        </button>

      </div>

      {loading && <p>Loading itinerary...</p>}

      {error && <p className="login-error">{error}</p>}

      {!loading && !error && trip && (

        <>

          {/* Itinerary Heading */}
          <div className="my-trips-heading itinerary-heading">

            <div>
              <p className="welcome-label">YOUR TRAVEL PLAN</p>

              <h1>{trip.tripName} Itinerary</h1>

              <p>
                <MapPin size={15} />
                {trip.destination}
              </p>
            </div>

            <button
              className="my-trips-create-btn"
              type="button"
              onClick={() => {
                if (showForm) {
                  resetForm();
                } else {
                  setShowForm(true);
                }
              }}
            >
              {showForm ? <X size={18} /> : <Plus size={18} />}
              {showForm ? "Close Form" : "Add Activity"}
            </button>

          </div>

          {/* Add or Edit Activity Form */}
          {showForm && (

            <form
              className="itinerary-form"
              onSubmit={addActivity}
            >

              <h2>
                {editingActivityId
                  ? "Edit Activity"
                  : "Add New Activity"}
              </h2>

              <div className="itinerary-form-grid">

                <div className="itinerary-form-group">

                  <label>Activity Title</label>

                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="Example: Visit Eiffel Tower"
                    required
                  />

                </div>

                <div className="itinerary-form-group">

                  <label>Description</label>

                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe your activity"
                  />

                </div>

                <div className="itinerary-form-group">

                  <label>Location</label>

                  <input
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="Enter location"
                  />

                </div>

                <div className="itinerary-form-group">

                  <label>Trip Day</label>

                  <select
                    name="dayIndex"
                    value={form.dayIndex}
                    onChange={handleChange}
                  >

                    {Array.from(
                      { length: totalDays },
                      (_, index) => (

                        <option key={index} value={index}>
                          Day {index + 1}
                        </option>

                      )
                    )}

                  </select>

                </div>

                <div className="itinerary-form-group">

                  <label>Start Time</label>

                  <input
                    type="datetime-local"
                    name="startTime"
                    value={form.startTime}
                    onChange={handleChange}
                    required
                  />

                </div>

                <div className="itinerary-form-group">

                  <label>End Time</label>

                  <input
                    type="datetime-local"
                    name="endTime"
                    value={form.endTime}
                    onChange={handleChange}
                    required
                  />

                </div>

              </div>

              {/* Schedule Conflict Message */}
              {conflictMessage && (

                <div className="itinerary-conflict">

                  <strong>{conflictMessage}</strong>

                  {conflicts.map((item) => (

                    <div key={item._id}>

                      <strong>{item.title}</strong>

                      <p>
                        {formatTime(item.startTime)}
                        {" - "}
                        {formatTime(item.endTime)}
                      </p>

                      {item.location && (
                        <p>{item.location}</p>
                      )}

                    </div>

                  ))}

                </div>

              )}

              {/* Form Buttons */}
              <div className="itinerary-form-actions">

                <button
                  type="submit"
                  className="my-trips-create-btn"
                >
                  {editingActivityId
                    ? "Update Activity"
                    : "Save Activity"}
                </button>

                <button
                  type="button"
                  className="trip-open-btn"
                  onClick={resetForm}
                >
                  Cancel
                </button>

              </div>

            </form>

          )}

          {/* Itinerary Statistics */}
          <div className="trip-stats">

            <div className="trip-stat-card">

              <span>Total Activities</span>

              <h2>{activities.length}</h2>

            </div>

            <div className="trip-stat-card">

              <span>Trip Days</span>

              <h2>{totalDays}</h2>

            </div>

          </div>

          {/* Daily Activities */}
          {Array.from(
            { length: totalDays },
            (_, index) => {

              const dayActivities =
                groupedActivities[index] || [];

              return (

                <div
                  className="trip-stat-card itinerary-day-card"
                  key={index}
                >

                  <h2>
                    <CalendarDays size={20} />
                    {" "}Day {index + 1}
                  </h2>

                  {dayActivities.length === 0 && (

                    <p>No activities planned for this day.</p>

                  )}

                  {dayActivities.map((activity) => (

                    <div
                      className="itinerary-activity-card"
                      key={activity._id}
                    >

                      <div className="itinerary-activity-header">

                        <h3>{activity.title}</h3>

                        <div className="itinerary-activity-actions">

                          <button
                            className="trip-more-btn"
                            type="button"
                            onClick={() => editActivity(activity)}
                            title="Edit activity"
                          >
                            <Pencil size={18} />
                          </button>

                          <button
                            className="trip-more-btn"
                            type="button"
                            onClick={() => deleteActivity(activity._id)}
                            title="Delete activity"
                          >
                            <Trash2 size={18} />
                          </button>

                        </div>

                      </div>

                      {activity.description && (
                        <p>{activity.description}</p>
                      )}

                      {activity.location && (

                        <p>
                          <MapPin size={15} />
                          {" "}{activity.location}
                        </p>

                      )}

                      <p>
                        <Clock size={15} />
                        {" "}
                        {formatTime(activity.startTime)}
                        {" - "}
                        {formatTime(activity.endTime)}
                      </p>

                      {activity.lifecycleStage && (
                        <span>{activity.lifecycleStage}</span>
                      )}

                    </div>

                  ))}

                </div>

              );

            }
          )}

        </>

      )}

    </div>

  );

}

export default Itinerary;
