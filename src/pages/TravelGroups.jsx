
import { useState, useEffect, useCallback } from "react";

import {
  Users,
  MapPin,
  CalendarDays,
  ArrowUpRight,
  Plus,
  UserPlus,
  Trash2,
  Mail,
  Check
} from "lucide-react";

function TravelGroups() {
  const [trips, setTrips] = useState([]);
  const [members, setMembers] = useState({});
  const [invitations, setInvitations] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("member");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [acceptingId, setAcceptingId] = useState("");

  const token = localStorage.getItem("token");

  // Load trips, members, and pending invitations
  const loadPageData = useCallback(async (showLoader = false) => {
    try {
      if (showLoader) {
        setLoading(true);
      }

      setError("");

      const response = await fetch("http://localhost:5000/api/trips", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load trips");
      }

      const tripList = data.trips || [];
      setTrips(tripList);

      // Load members for every trip
      const memberData = {};

      for (const trip of tripList) {
        const memberResponse = await fetch(
          `http://localhost:5000/api/trips/${trip._id}/members`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const memberResult = await memberResponse.json();

        if (!memberResponse.ok) {
          throw new Error(memberResult.message || "Unable to load members");
        }

        memberData[trip._id] = memberResult.members || [];
      }

      setMembers(memberData);

      // Load pending invitations
      const invitationResponse = await fetch(
        "http://localhost:5000/api/trips/members/invitations/pending",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const invitationData = await invitationResponse.json();

      if (!invitationResponse.ok) {
        throw new Error(
          invitationData.message || "Unable to load invitations"
        );
      }

      setInvitations(invitationData.invitations || []);

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Load page data when the component is mounted
  useEffect(() => {
    let isActive = true;

    async function startLoading() {
      await Promise.resolve();

      if (isActive) {
        await loadPageData(true);
      }
    }

    startLoading();

    return () => {
      isActive = false;
    };
  }, [loadPageData]);

  // Format dates
  function formatDate(date) {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  }

  // Format trip date range
  function getTripDate(trip) {
    return `${formatDate(trip.startDate)} - ${formatDate(trip.endDate)}`;
  }

  // Upcoming trips
  const upcomingTrips = trips.filter(
    (trip) =>
      new Date(trip.endDate) >= new Date(new Date().setHours(0, 0, 0, 0))
  );

  // Total members
  const totalMembers = Object.values(members).reduce(
    (total, list) => total + list.length,
    0
  );

  // Add member by email
  async function addMember(event) {
    event.preventDefault();

    if (!selectedTrip || !email.trim()) return;

    try {
      setError("");

      const response = await fetch(
        `http://localhost:5000/api/trips/${selectedTrip._id}/members`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            role
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to add member");
      }

      setEmail("");
      setRole("member");
      setShowForm(false);

      await loadPageData();
    } catch (error) {
      setError(error.message);
    }
  }

  // Refresh members for one trip
  async function loadMembers(tripId) {
    const response = await fetch(
      `http://localhost:5000/api/trips/${tripId}/members`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to refresh members");
    }

    setMembers((previous) => ({
      ...previous,
      [tripId]: data.members || []
    }));
  }

  // Accept a pending trip invitation
  async function acceptInvitation(tripId, invitationId) {
    try {
      setError("");
      setAcceptingId(invitationId);

      const response = await fetch(
        `http://localhost:5000/api/trips/${tripId}/members/accept`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to accept invitation");
      }

      await loadPageData();
    } catch (error) {
      setError(error.message);
    } finally {
      setAcceptingId("");
    }
  }

  // Remove member
  async function removeMember(memberId, tripId) {
    if (!window.confirm("Are you sure you want to remove this member?")) {
      return;
    }

    try {
      setError("");

      const response = await fetch(
        `http://localhost:5000/api/trips/members/${memberId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to remove member");
      }

      await loadMembers(tripId);
    } catch (error) {
      setError(error.message);
    }
  }

  const colors = ["group-blue", "group-purple", "group-green"];

  if (loading) {
    return <div className="groups-page">Loading travel groups...</div>;
  }

  return (
    <div className="groups-page">
      {/* Heading */}
      <div className="groups-heading">
        <div>
          <p className="welcome-label">TRAVEL TOGETHER</p>
          <h1>Travel Groups 👥</h1>
          <p>Plan amazing adventures with your travel buddies.</p>
        </div>

        <button
          className="create-group-btn"
          onClick={() => {
            setSelectedTrip(null);
            setShowForm(!showForm);
          }}
          disabled={trips.length === 0}
        >
          <Plus size={18} />
          Add Member
        </button>
      </div>

      {error && <p className="login-error">{error}</p>}

      {/* Pending Invitations */}
      {invitations.length > 0 && (
        <div className="groups-section">
          <div className="groups-section-heading">
            <div>
              <h2>Pending Invitations</h2>
              <p>Accept an invitation to join someone else's travel group.</p>
            </div>
          </div>

          <div className="groups-grid">
            {invitations.map((invitation) => {
              const invitedTrip = invitation.trip || {};

              return (
                <div className="group-card" key={invitation._id}>
                  <div className="group-card-banner group-purple">
                    <Mail size={30} />
                  </div>

                  <div className="group-card-content">
                    <div className="group-card-top">
                      <span className="group-status planning">
                        Invitation Pending
                      </span>
                      <span className="group-role">
                        {invitation.role || "Member"}
                      </span>
                    </div>

                    <h3>
                      {invitedTrip.tripName ||
                        invitedTrip.destination ||
                        "Travel Group"}
                    </h3>

                    {invitedTrip.destination && (
                      <p className="group-destination">
                        <MapPin size={15} />
                        {invitedTrip.destination}
                      </p>
                    )}

                    {(invitedTrip.startDate || invitedTrip.endDate) && (
                      <p className="group-date">
                        <CalendarDays size={15} />
                        {getTripDate(invitedTrip)}
                      </p>
                    )}

                    <div className="group-card-bottom">
                      <span>You've been invited to join this trip.</span>

                      <button
                        type="button"
                        className="create-group-btn"
                        onClick={() =>
                          acceptInvitation(invitedTrip._id, invitation._id)
                        }
                        disabled={
                          !invitedTrip._id ||
                          acceptingId === invitation._id
                        }
                      >
                        <Check size={17} />
                        {acceptingId === invitation._id
                          ? "Accepting..."
                          : "Accept"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add Member Form */}
      {showForm && (
        <div className="budget-form-card">
          <h2>Add Travel Member</h2>

          <form onSubmit={addMember}>
            <div className="budget-form-grid">
              <div className="form-group">
                <label>Select Trip</label>

                <select
                  value={selectedTrip?._id || ""}
                  onChange={(event) => {
                    const trip = trips.find(
                      (item) => item._id === event.target.value
                    );
                    setSelectedTrip(trip || null);
                  }}
                  required
                >
                  <option value="">Choose a trip</option>

                  {trips.map((trip) => (
                    <option key={trip._id} value={trip._id}>
                      {trip.destination}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Member Email Address</label>

                <input
                  type="email"
                  placeholder="Enter registered email address"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Role</label>

                <select
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                >
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                  <option value="owner">Owner</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="budget-submit-btn"
              disabled={!selectedTrip}
            >
              Send Invitation
            </button>
          </form>
        </div>
      )}

      {/* Statistics */}
      <div className="groups-stats">
        <div className="group-stat-card">
          <div className="group-stat-icon blue">
            <Users size={22} />
          </div>

          <div>
            <h2>{String(trips.length).padStart(2, "0")}</h2>
            <p>Total Groups</p>
          </div>
        </div>

        <div className="group-stat-card">
          <div className="group-stat-icon purple">
            <UserPlus size={22} />
          </div>

          <div>
            <h2>{String(totalMembers).padStart(2, "0")}</h2>
            <p>Total Members</p>
          </div>
        </div>

        <div className="group-stat-card">
          <div className="group-stat-icon green">
            <CalendarDays size={22} />
          </div>

          <div>
            <h2>{String(upcomingTrips.length).padStart(2, "0")}</h2>
            <p>Upcoming Trips</p>
          </div>
        </div>
      </div>

      {/* Group List */}
      <div className="groups-section">
        <div className="groups-section-heading">
          <div>
            <h2>Your Travel Groups</h2>
            <p>Manage and collaborate with your group members.</p>
          </div>
        </div>

        <div className="groups-grid">
          {trips.length === 0 ? (
            <p>No trips found. Create a trip first.</p>
          ) : (
            trips.map((trip, index) => {
              const tripMembers = members[trip._id] || [];

              return (
                <div className="group-card" key={trip._id}>
                  <div
                    className={`group-card-banner ${
                      colors[index % colors.length]
                    }`}
                  >
                    <Users size={30} />
                  </div>

                  <div className="group-card-content">
                    <div className="group-card-top">
                      <span
                        className={`group-status ${
                          new Date(trip.endDate) < new Date()
                            ? "completed"
                            : "planning"
                        }`}
                      >
                        {new Date(trip.endDate) < new Date()
                          ? "Completed"
                          : "Planning"}
                      </span>

                      <span className="group-role">Trip Owner</span>
                    </div>

                    <h3>{trip.tripName || trip.destination}</h3>

                    <p className="group-destination">
                      <MapPin size={15} />
                      {trip.destination}
                    </p>

                    <p className="group-date">
                      <CalendarDays size={15} />
                      {getTripDate(trip)}
                    </p>

                    <div className="group-card-bottom">
                      <div className="group-members">
                        <div className="member-avatars">
                          {tripMembers.slice(0, 5).map((member) => (
                            <div
                              className="member-avatar"
                              key={member._id}
                              title={member.user?.name || "Member"}
                            >
                              {(member.user?.name || "U")
                                .charAt(0)
                                .toUpperCase()}
                            </div>
                          ))}
                        </div>

                        <span>{tripMembers.length} members</span>
                      </div>

                      <button
                        className="group-open-btn"
                        type="button"
                        onClick={() => {
                          setSelectedTrip(trip);
                          setShowForm(false);
                        }}
                        title="View group members"
                      >
                        <ArrowUpRight size={19} />
                      </button>
                    </div>

                    {/* Member List */}
                    {selectedTrip?._id === trip._id && (
                      <div className="group-member-details">
                        <h4>Group Members</h4>

                        {tripMembers.length === 0 ? (
                          <p>No members added yet.</p>
                        ) : (
                          tripMembers.map((member) => (
                            <div
                              key={member._id}
                              className="expense-item"
                            >
                              <div className="expense-item-info">
                                <h4>{member.user?.name || "Unknown User"}</h4>

                                <p>
                                  {member.user?.email || ""}
                                  {" • "}
                                  {member.role}
                                </p>
                              </div>

                              <button
                                type="button"
                                className="group-open-btn"
                                title="Remove member"
                                onClick={() =>
                                  removeMember(member._id, trip._id)
                                }
                              >
                                <Trash2 size={17} />
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default TravelGroups;
