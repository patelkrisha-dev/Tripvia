
import { useState, useEffect, useCallback } from "react";

import {
  Vote,
  Plus,
  Trash2,
  BarChart3,
  Users
} from "lucide-react";

function Voting() {
  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState("");
  const [polls, setPolls] = useState([]);

  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);

  const [results, setResults] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  // Common API headers
  const getHeaders = useCallback(() => {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    };
  }, [token]);

  // Load trips
  useEffect(() => {
    async function loadTrips() {
      try {
        const response = await fetch(
          "http://localhost:5000/api/trips",
          { headers: getHeaders() }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load trips");
        }

        const tripList = data.trips || data;
        setTrips(tripList);

        if (tripList.length > 0) {
          setSelectedTripId(tripList[0]._id);
        }
      } catch (error) {
        setError(error.message);
        setLoading(false);
      }
    }

    loadTrips();
  }, [getHeaders]);

  // Load polls when selected trip changes
  useEffect(() => {
    if (!selectedTripId) {
      return;
    }

    let ignore = false;

    async function loadPolls() {
      try {
        const response = await fetch(
          `http://localhost:5000/api/trips/${selectedTripId}/polls`,
          { headers: getHeaders() }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load polls");
        }

        if (!ignore) {
          setPolls(data.polls || []);
          setError("");
        }
      } catch (error) {
        if (!ignore) {
          setError(error.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadPolls();

    return () => {
      ignore = true;
    };
  }, [selectedTripId, getHeaders]);

  // Update option
  function handleOptionChange(index, value) {
    const updatedOptions = [...options];
    updatedOptions[index] = value;
    setOptions(updatedOptions);
  }

  // Add option
  function addOption() {
    if (options.length >= 5) {
      alert("You can add a maximum of 5 options.");
      return;
    }

    setOptions([...options, ""]);
  }

  // Remove option
  function removeOption(index) {
    if (options.length <= 2) {
      alert("A poll must have at least 2 options.");
      return;
    }

    setOptions(options.filter((_, i) => i !== index));
  }

  // Create poll
  async function createPoll(event) {
    event.preventDefault();

    const cleanQuestion = question.trim();

    const cleanOptions = options
      .map((option) => option.trim())
      .filter((option) => option !== "");

    if (!cleanQuestion) {
      alert("Please enter a poll question.");
      return;
    }

    if (cleanOptions.length < 2) {
      alert("Please enter at least 2 poll options.");
      return;
    }

    if (
      new Set(cleanOptions.map((option) => option.toLowerCase())).size !==
      cleanOptions.length
    ) {
      alert("Please enter different options.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        `http://localhost:5000/api/trips/${selectedTripId}/polls`,
        {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify({
            question: cleanQuestion,
            options: cleanOptions
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to create poll");
      }

      setPolls((previous) => [
        data.poll,
        ...previous
      ]);

      setQuestion("");
      setOptions(["", ""]);

      alert("Poll created successfully!");
    } catch (error) {
      alert(error.message);
    } finally {
      setSaving(false);
    }
  }

  // Vote on poll
  async function votePoll(pollId, optionId) {
    try {
      const response = await fetch(
        `http://localhost:5000/api/trips/polls/${pollId}/vote`,
        {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify({ optionId })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to submit vote");
      }

      setPolls((previous) =>
        previous.map((poll) =>
          poll._id === pollId ? data.poll : poll
        )
      );

      if (results[pollId]) {
        await showResults(pollId);
      }

      alert("Your vote has been submitted!");
    } catch (error) {
      alert(error.message);
    }
  }

  // Get poll results
  async function showResults(pollId) {
    try {
      const response = await fetch(
        `http://localhost:5000/api/trips/polls/${pollId}/results`,
        { headers: getHeaders() }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load results");
      }

      setResults((previous) => ({
        ...previous,
        [pollId]: data.results
      }));
    } catch (error) {
      alert(error.message);
    }
  }

  return (
    <div className="my-trips-page voting-page">

      {/* Page Heading */}
      <div className="my-trips-heading voting-heading">
        <div>
          <p className="welcome-label">TRIP COLLABORATION</p>
          <h1>Group Voting</h1>
          <p>Make travel decisions together with your group.</p>
        </div>

        <div className="voting-heading-icon">
          <Vote size={30} />
        </div>
      </div>

      {/* Select Trip */}
      <div className="trip-stat-card voting-trip-card">
        <h2>Select Your Trip</h2>

        {trips.length === 0 ? (
          <p>No trips available. Create a trip first.</p>
        ) : (
          <select
            className="voting-input"
            value={selectedTripId}
            onChange={(event) => {
              setSelectedTripId(event.target.value);
              setResults({});
              setPolls([]);
              setLoading(true);
              setError("");
            }}
          >
            {trips.map((trip) => (
              <option key={trip._id} value={trip._id}>
                {trip.tripName} - {trip.destination}
              </option>
            ))}
          </select>
        )}
      </div>

      {selectedTripId && (
        <>
          {/* Create Poll */}
          <form
            className="trip-stat-card voting-form"
            onSubmit={createPoll}
          >
            <h2 className="voting-form-title">
              <Plus size={22} />
              Create New Poll
            </h2>

            <div className="voting-field">
              <label>Poll Question</label>

              <input
                className="voting-input"
                type="text"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Example: Which place should we visit?"
                maxLength={200}
                required
              />
            </div>

            <div className="voting-field">
              <label>Poll Options</label>

              <div className="voting-options-list">
                {options.map((option, index) => (
                  <div className="voting-option-row" key={index}>
                    <input
                      className="voting-input"
                      type="text"
                      value={option}
                      onChange={(event) =>
                        handleOptionChange(index, event.target.value)
                      }
                      placeholder={`Option ${index + 1}`}
                      required
                    />

                    <button
                      type="button"
                      className="voting-remove-btn"
                      onClick={() => removeOption(index)}
                      title="Remove option"
                      aria-label={`Remove option ${index + 1}`}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="trip-open-btn voting-add-btn"
              onClick={addOption}
            >
              <Plus size={17} />
              Add Option
            </button>

            <button
              type="submit"
              className="my-trips-create-btn voting-create-btn"
              disabled={saving}
            >
              {saving ? "Creating..." : "Create Poll"}
            </button>
          </form>

          {/* Available Polls */}
          <div className="voting-polls-section">
            <div className="voting-section-heading">
              <div>
                <h2>
                  <Users size={23} />
                  Available Polls
                </h2>
                <p>Vote on decisions for your trip.</p>
              </div>
            </div>

            {loading && (
              <div className="trip-stat-card">
                <p>Loading polls...</p>
              </div>
            )}

            {error && (
              <p className="login-error">{error}</p>
            )}

            {!loading && polls.length === 0 && (
              <div className="trip-stat-card voting-empty">
                <Vote size={32} />
                <h3>No polls yet</h3>
                <p>Create the first poll for this trip.</p>
              </div>
            )}

            {polls.map((poll) => {
              const totalVotes = poll.options.reduce(
                (total, option) =>
                  total + (option.votes?.length || 0),
                0
              );

              return (
                <div
                  className="trip-stat-card voting-poll-card"
                  key={poll._id}
                >
                  <h3>{poll.question}</h3>

                  <p className="voting-total">
                    <Users size={16} />
                    {totalVotes} total votes
                  </p>

                  <div className="voting-poll-options">
                    {poll.options.map((option) => {
                      const voteCount = option.votes?.length || 0;

                      const percentage = totalVotes > 0
                        ? Math.round((voteCount / totalVotes) * 100)
                        : 0;

                      return (
                        <div
                          className="voting-poll-option"
                          key={option._id}
                        >
                          <button
                            type="button"
                            className="voting-choice-btn"
                            onClick={() =>
                              votePoll(poll._id, option._id)
                            }
                          >
                            {option.text}
                          </button>

                          {results[poll._id] && (
                            <div className="voting-result">
                              <div className="voting-result-labels">
                                <span>{voteCount} votes</span>
                                <span>{percentage}%</span>
                              </div>

                              <div className="voting-progress">
                                <div
                                  className="voting-progress-fill"
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    className="my-trips-create-btn voting-results-btn"
                    onClick={() => showResults(poll._id)}
                  >
                    <BarChart3 size={18} />
                    View Results
                  </button>

                  {results[poll._id] && (
                    <div className="voting-results-box">
                      <h3>Poll Results</h3>

                      {results[poll._id].map((result) => (
                        <p key={result.optionId}>
                          <span>{result.option}</span>
                          <strong>
                            {result.totalVotes} votes
                          </strong>
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default Voting;
