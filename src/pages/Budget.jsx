
import { useState, useEffect, useCallback } from "react";

import {
  Wallet,
  Hotel,
  Utensils,
  Car,
  Ticket,
  Plus,
  TrendingUp,
  TrendingDown,
  Pencil,
  Trash2,
  X
} from "lucide-react";

function Budget() {

  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState("");
  const [expenses, setExpenses] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [editingExpenseId, setEditingExpenseId] = useState(null);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Accommodation");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  // Load trips
  useEffect(() => {

    async function fetchTrips() {

      try {

        const response = await fetch(
          "http://localhost:5000/api/trips",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load trips");
        }

        setTrips(data.trips || []);

        if (data.trips && data.trips.length > 0) {
          setSelectedTripId(data.trips[0]._id);
        }

      } catch (error) {

        setError(error.message);

      } finally {

        setLoading(false);

      }

    }

    fetchTrips();

  }, [token]);

  // Load expenses for selected trip
  const loadExpenses = useCallback(async (tripId) => {

    if (!tripId) {
      return;
    }

    try {

      const response = await fetch(
        `http://localhost:5000/api/trips/${tripId}/expenses`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load expenses");
      }

      setExpenses(data.expenses || []);

    } catch (error) {

      setError(error.message);

    }

  }, [token]);

  // Load expenses when trip changes
  useEffect(() => {

    if (!selectedTripId) {
      return;
    }

    let ignore = false;

    async function fetchExpenses() {

      try {

        const response = await fetch(
          `http://localhost:5000/api/trips/${selectedTripId}/expenses`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load expenses");
        }

        if (!ignore) {
          setExpenses(data.expenses || []);
        }

      } catch (error) {

        if (!ignore) {
          setError(error.message);
        }

      }

    }

    fetchExpenses();

    return () => {
      ignore = true;
    };

  }, [selectedTripId, token]);

  // Selected trip
  const selectedTrip = trips.find(
    (trip) => trip._id === selectedTripId
  );

  // Budget calculations
  const totalBudget = selectedTrip
    ? Number(selectedTrip.budget)
    : 0;

  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0
  );

  const remainingBudget = totalBudget - totalExpenses;

  const progress = totalBudget > 0
    ? (totalExpenses / totalBudget) * 100
    : 0;

  // Reset form
  function resetForm() {

    setTitle("");
    setAmount("");
    setCategory("Accommodation");
    setEditingExpenseId(null);
    setShowForm(false);

  }

  // Add or Update Expense
  async function saveExpense(event) {

    event.preventDefault();

    try {

      setSaving(true);
      setError("");

      const isEditing = Boolean(editingExpenseId);

      const url = isEditing
        ? `http://localhost:5000/api/trips/${selectedTripId}/expenses/${editingExpenseId}`
        : `http://localhost:5000/api/trips/${selectedTripId}/expenses`;

      const response = await fetch(url, {

        method: isEditing ? "PUT" : "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },

        body: JSON.stringify({
          title,
          amount: Number(amount),
          category
        })

      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to save expense"
        );
      }

      // Reload expenses after saving
      await loadExpenses(selectedTripId);

      resetForm();

    } catch (error) {

      setError(error.message);

    } finally {

      setSaving(false);

    }

  }

  // Open Edit Form
  function editExpense(expense) {

    setEditingExpenseId(expense._id);
    setTitle(expense.title);
    setAmount(expense.amount);
    setCategory(expense.category);
    setShowForm(true);
    setError("");

  }

  // Delete Expense
  async function deleteExpense(expenseId) {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this expense?"
    );

    if (!confirmDelete) {
      return;
    }

    try {

      setError("");

      const response = await fetch(
        `http://localhost:5000/api/trips/${selectedTripId}/expenses/${expenseId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to delete expense"
        );
      }

      // Reload expenses after deleting
      await loadExpenses(selectedTripId);

    } catch (error) {

      setError(error.message);

    }

  }

  // Category icons
  function getCategoryIcon(categoryName) {

    if (categoryName === "Accommodation") {
      return <Hotel size={19} />;
    }

    if (categoryName === "Food") {
      return <Utensils size={19} />;
    }

    if (categoryName === "Transport") {
      return <Car size={19} />;
    }

    return <Ticket size={19} />;

  }

  // Format date
  function formatDate(date) {

    if (!date) return "";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });

  }

  if (loading) {
    return <div className="budget-page">Loading budget...</div>;
  }

  return (

    <div className="budget-page">

      {/* Heading */}
      <div className="budget-heading">

        <div>
          <p className="welcome-label">SMART MONEY MANAGEMENT</p>
          <h1>Trip Budget 💰</h1>
          <p>Keep track of your travel expenses.</p>
        </div>

        <button
          className="budget-add-btn"
          onClick={() => {
            if (showForm) {
              resetForm();
            } else {
              setError("");
              setShowForm(true);
            }
          }}
          disabled={!selectedTripId}
        >
          {showForm ? <X size={18} /> : <Plus size={18} />}
          {showForm ? "Close Form" : "Add Expense"}
        </button>

      </div>

      {/* Trip Selection */}
      {trips.length > 0 && (

        <div className="form-group">
          <label>Select Trip</label>

          <select
            value={selectedTripId}
            onChange={(event) => {
              resetForm();
              setError("");
              setExpenses([]);
              setSelectedTripId(event.target.value);
            }}
          >

            {trips.map((trip) => (

              <option key={trip._id} value={trip._id}>
                {trip.destination}
              </option>

            ))}

          </select>
        </div>

      )}

      {error && (
        <p className="login-error">{error}</p>
      )}

      {trips.length === 0 ? (

        <div className="budget-progress-card">
          <h2>No trips found</h2>
          <p>Please create a trip before adding expenses.</p>
        </div>

      ) : (

        <>

          {/* Summary Cards */}
          <div className="budget-summary-grid">

            <div className="budget-summary-card">
              <div className="budget-summary-icon blue">
                <Wallet size={22} />
              </div>
              <p>Total Budget</p>
              <h2>₹{totalBudget.toLocaleString("en-IN")}</h2>
              <span>Your planned spending limit</span>
            </div>

            <div className="budget-summary-card">
              <div className="budget-summary-icon orange">
                <TrendingDown size={22} />
              </div>
              <p>Total Expenses</p>
              <h2>₹{totalExpenses.toLocaleString("en-IN")}</h2>
              <span>Your recorded spending</span>
            </div>

            <div className="budget-summary-card">
              <div className="budget-summary-icon green">
                <TrendingUp size={22} />
              </div>
              <p>Remaining Balance</p>
              <h2>₹{remainingBudget.toLocaleString("en-IN")}</h2>
              <span>Money available to spend</span>
            </div>

          </div>

          {/* Budget Progress */}
          <div className="budget-progress-card">

            <div className="budget-progress-heading">
              <div>
                <h2>Budget Overview</h2>
                <p>Your spending progress</p>
              </div>

              <h3>{Math.round(progress)}%</h3>
            </div>

            <div className="budget-progress-track">
              <div
                className="budget-progress-fill"
                style={{
                  width: `${Math.min(progress, 100)}%`
                }}
              ></div>
            </div>

            <div className="budget-progress-labels">
              <span>
                Spent: ₹{totalExpenses.toLocaleString("en-IN")}
              </span>

              <span>
                Budget: ₹{totalBudget.toLocaleString("en-IN")}
              </span>
            </div>

          </div>

          {/* Add / Edit Expense Form */}
          {showForm && (

            <div className="budget-form-card">

              <h2>
                {editingExpenseId
                  ? "Edit Expense"
                  : "Add New Expense"}
              </h2>

              <form onSubmit={saveExpense}>

                <div className="budget-form-grid">

                  <div className="form-group">
                    <label>Expense Name</label>

                    <input
                      type="text"
                      placeholder="Example: Hotel Booking"
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Amount (₹)</label>

                    <input
                      type="number"
                      min="1"
                      placeholder="Enter amount"
                      value={amount}
                      onChange={(event) => setAmount(event.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Category</label>

                    <select
                      value={category}
                      onChange={(event) => setCategory(event.target.value)}
                    >
                      <option>Accommodation</option>
                      <option>Food</option>
                      <option>Transport</option>
                      <option>Activities</option>
                    </select>
                  </div>

                </div>

                <button
                  type="submit"
                  className="budget-submit-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingExpenseId
                      ? "Update Expense"
                      : "Save Expense"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  style={{
                    marginLeft: "10px",
                    padding: "12px 18px",
                    border: "1px solid #ddd",
                    borderRadius: "8px",
                    background: "#fff",
                    cursor: "pointer"
                  }}
                >
                  Cancel
                </button>

              </form>

            </div>

          )}

          {/* Expense History */}
          <div className="expense-history-card">

            <div className="expense-history-heading">
              <div>
                <h2>Recent Expenses</h2>
                <p>Your latest recorded transactions.</p>
              </div>
            </div>

            {expenses.length === 0 ? (

              <p>No expenses added yet.</p>

            ) : (

              expenses.map((expense) => (

                <div className="expense-item" key={expense._id}>

                  <div className="expense-item-icon">
                    {getCategoryIcon(expense.category)}
                  </div>

                  <div className="expense-item-info">
                    <h4>{expense.title}</h4>
                    <p>
                      {expense.category} • {formatDate(expense.date)}
                    </p>
                  </div>

                  <h4 className="expense-amount">
                    -₹{Number(expense.amount).toLocaleString("en-IN")}
                  </h4>

                  {/* Edit and Delete Buttons */}
                  <div
                    style={{
                      display: "flex",
                      gap: "8px",
                      marginLeft: "12px"
                    }}
                  >

                    <button
                      type="button"
                      onClick={() => editExpense(expense)}
                      title="Edit Expense"
                      style={{
                        border: "none",
                        background: "#eef4ff",
                        color: "#2563eb",
                        padding: "8px",
                        borderRadius: "7px",
                        cursor: "pointer"
                      }}
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteExpense(expense._id)}
                      title="Delete Expense"
                      style={{
                        border: "none",
                        background: "#fff0f0",
                        color: "#dc2626",
                        padding: "8px",
                        borderRadius: "7px",
                        cursor: "pointer"
                      }}
                    >
                      <Trash2 size={17} />
                    </button>

                  </div>

                </div>

              ))

            )}

          </div>

        </>

      )}

    </div>

  );

}

export default Budget;
