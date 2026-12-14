
import { useEffect, useState } from "react";
import socket from "./socket";
import API_URL from "./api";

function Chat({ tripId, token }) {

  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  // Get existing messages and connect to trip room
  useEffect(() => {

    if (!tripId || !token) return;

    const getMessages = async () => {

      try {

        const response = await fetch(
          `${API_URL}/api/trips/${tripId}/chat`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (data.success) {
          setMessages(data.messages);
        }

      } catch (error) {
        console.log("Error loading messages:", error);
      } finally {
        setLoading(false);
      }

    };

    getMessages();

    // Join trip room
    socket.emit("joinTrip", tripId);

    // Receive new messages
    const handleNewMessage = (newMessage) => {
      setMessages((previousMessages) => [
        ...previousMessages,
        newMessage
      ]);
    };

    socket.on("newMessage", handleNewMessage);

    return () => {

      socket.off("newMessage", handleNewMessage);
      socket.emit("leaveTrip", tripId);

    };

  }, [tripId, token]);

  // Send message
  const sendMessage = async (e) => {

    e.preventDefault();

    if (!message.trim()) return;

    try {

      const response = await fetch(
        `${API_URL}/api/trips/${tripId}/chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            message: message
          })
        }
      );

      const data = await response.json();

      if (data.success) {
        setMessage("");
      } else {
        alert(data.message);
      }

    } catch (error) {
      console.log("Error sending message:", error);
    }

  };

  return (

    <div style={{
      padding: "25px",
      backgroundColor: "#f8fafc",
      minHeight: "500px"
    }}>

      <h2>Trip Group Chat</h2>

      <div style={{
        backgroundColor: "white",
        padding: "20px",
        borderRadius: "12px",
        minHeight: "300px",
        marginBottom: "15px"
      }}>

        {loading ? (
          <p>Loading messages...</p>
        ) : messages.length === 0 ? (
          <p>No messages yet. Start the conversation!</p>
        ) : (

          messages.map((item, index) => (

            <div key={item._id || index}
              style={{
                padding: "10px",
                marginBottom: "10px",
                backgroundColor: "#f1f5f9",
                borderRadius: "8px"
              }}>

              <strong>
                {item.sender?.name || "Trip Member"}
              </strong>

              <p>{item.message}</p>

            </div>

          ))

        )}

      </div>

      <form onSubmit={sendMessage}
        style={{
          display: "flex",
          gap: "10px"
        }}>

        <input
          type="text"
          placeholder="Write your message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          style={{
            flex: 1,
            padding: "12px",
            border: "1px solid #ddd",
            borderRadius: "8px"
          }}
        />

        <button type="submit"
          style={{
            padding: "12px 20px",
            backgroundColor: "#2563eb",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer"
          }}>
          Send
        </button>

      </form>

    </div>

  );

}

export default Chat;
