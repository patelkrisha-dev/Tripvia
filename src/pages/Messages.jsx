
import { useState, useEffect, useRef } from "react";

import {
  Search,
  Send,
  Paperclip,
  Smile,
  MoreHorizontal,
  Phone,
  Video,
  Users,
  MapPin
} from "lucide-react";

import socket from "../socket";

function Messages() {

  const [message, setMessage] = useState("");
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(
    Boolean(localStorage.getItem("token"))
  );
  const [error, setError] = useState("");
  const [searchText, setSearchText] = useState("");

  const messagesEndRef = useRef(null);

  // Get login information
  const token = localStorage.getItem("token") || "";
  const user = JSON.parse(localStorage.getItem("user") || "{}");


  // SOCKET.IO AUTHENTICATION
  useEffect(() => {

    if (!token) {
      return;
    }

    socket.auth = {
      token: token
    };

    const handleConnectError = (err) => {
      setError(err.message || "Unable to connect to chat server.");
    };

    socket.on("connect_error", handleConnectError);

    socket.disconnect();
    socket.connect();

    return () => {
      socket.off("connect_error", handleConnectError);
      socket.disconnect();
    };

  }, [token]);


  // FETCH USER'S TRIPS
  useEffect(() => {

    const fetchTrips = async () => {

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
          throw new Error(data.message || "Unable to fetch trips");
        }

        const tripList = data.trips || [];

        setChats(tripList);

        if (tripList.length > 0) {
          setSelectedChat(tripList[0]._id);
        }

      } catch (err) {

        setError(err.message);

      } finally {

        setLoading(false);

      }

    };

    if (token) {
      fetchTrips();
    }

  }, [token]);


  // Selected trip details
  const selectedGroup = chats.find(
    (chat) => chat._id === selectedChat
  );


  // FETCH MESSAGES AND JOIN TRIP ROOM
  useEffect(() => {

    if (!selectedChat || !token) {
      return;
    }

    let isActive = true;

    // Fetch existing messages
    const fetchMessages = async () => {

      try {

        const response = await fetch(
          `http://localhost:5000/api/trips/${selectedChat}/chat`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch messages");
        }

        if (isActive) {
          setMessages(data.messages || []);
        }

      } catch (err) {

        if (isActive) {
          setError(err.message);
        }

      }

    };


    // Receive new messages
    const handleNewMessage = (newMessage) => {

      if (String(newMessage.tripId) !== String(selectedChat)) {
        return;
      }

      setMessages((previousMessages) => {

        const alreadyExists = previousMessages.some(
          (item) => item._id === newMessage._id
        );

        if (alreadyExists) {
          return previousMessages;
        }

        return [...previousMessages, newMessage];

      });

    };


    // Receive deleted message notification
    const handleMessageDeleted = (data) => {

      setMessages((previousMessages) =>
        previousMessages.filter(
          (item) => item._id !== data.messageId
        )
      );

    };


    // Handle trip access errors
    const handleTripAccessError = (data) => {
      setError(data.message || "You cannot access this trip chat.");
    };


    // Register socket listeners
    socket.on("newMessage", handleNewMessage);
    socket.on("messageDeleted", handleMessageDeleted);
    socket.on("tripAccessError", handleTripAccessError);

    // Fetch messages
    fetchMessages();

    // Join selected trip room
    socket.emit("joinTrip", selectedChat);


    // Cleanup when changing trips or leaving page
    return () => {

      isActive = false;

      socket.emit("leaveTrip", selectedChat);

      socket.off("newMessage", handleNewMessage);
      socket.off("messageDeleted", handleMessageDeleted);
      socket.off("tripAccessError", handleTripAccessError);

    };

  }, [selectedChat, token]);


  // AUTO SCROLL TO LATEST MESSAGE
  useEffect(() => {

    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth"
    });

  }, [messages]);


  // SEND MESSAGE
  const sendMessage = async (event) => {

    event.preventDefault();

    if (!message.trim() || !selectedChat) {
      return;
    }

    const messageText = message.trim();

    setMessage("");

    try {

      const response = await fetch(
        `http://localhost:5000/api/trips/${selectedChat}/chat`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },

          body: JSON.stringify({
            message: messageText
          })

        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Message could not be sent");
      }

      // Add message if socket event was missed
      setMessages((previousMessages) => {

        const exists = previousMessages.some(
          (item) => item._id === data.chatMessage._id
        );

        if (exists) {
          return previousMessages;
        }

        return [...previousMessages, data.chatMessage];

      });

    } catch (err) {

      setError(err.message);
      setMessage(messageText);

    }

  };


  // FORMAT MESSAGE TIME
  const formatTime = (date) => {

    if (!date) return "";

    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit"
    });

  };


  // SEARCH CONVERSATIONS
  const filteredChats = chats.filter((chat) =>
    (chat.tripName || "").toLowerCase().includes(
      searchText.toLowerCase()
    )
  );


  return (

    <div className="messages-page">

      <div className="messages-heading">

        <div>
          <p className="welcome-label">STAY CONNECTED</p>
          <h1>Messages 💬</h1>
          <p>Chat and collaborate with your travel buddies.</p>
        </div>

      </div>


      <div className="chat-container">

        {/* Sidebar */}

        <div className="chat-sidebar">

          <div className="chat-sidebar-heading">
            <h2>Conversations</h2>
            <span>{chats.length}</span>
          </div>

          <div className="chat-search">

            <Search size={17} />

            <input
              type="text"
              placeholder="Search conversations..."
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />

          </div>

          <div className="chat-list">

            {loading && <p>Loading trips...</p>}

            {!loading && filteredChats.length === 0 && (
              <p>No trips found. Create a trip first.</p>
            )}

            {filteredChats.map((chat, index) => (

              <div
                key={chat._id}
                className={
                  selectedChat === chat._id
                    ? "chat-list-item selected"
                    : "chat-list-item"
                }
                onClick={() => {
                  setMessages([]);
                  setError("");
                  setSelectedChat(chat._id);
                }}
              >

                <div className={`chat-avatar ${
                  ["chat-blue", "chat-purple", "chat-green"][index % 3]
                }`}>
                  <Users size={21} />
                </div>

                <div className="chat-list-info">
                  <h4>{chat.tripName || chat.destination}</h4>
                  <p>{chat.destination}</p>
                </div>

              </div>

            ))}

          </div>

        </div>


        {/* Chat Window */}

        <div className="chat-window">

          {selectedGroup ? (

            <>

              <div className="chat-window-header">

                <div className="chat-header-info">

                  <div className="chat-avatar chat-blue">
                    <Users size={21} />
                  </div>

                  <div>

                    <h3>{selectedGroup.tripName}</h3>

                    <p>
                      <MapPin size={13} />
                      {selectedGroup.destination}
                    </p>

                  </div>

                </div>

                <div className="chat-header-actions">

                  <button type="button" title="Voice call coming soon">
                    <Phone size={18} />
                  </button>

                  <button type="button" title="Video call coming soon">
                    <Video size={18} />
                  </button>

                  <button type="button" title="More options coming soon">
                    <MoreHorizontal size={20} />
                  </button>

                </div>

              </div>


              <div className="chat-messages">

                <div className="chat-date-divider">
                  <span>Trip conversation</span>
                </div>


                {messages.map((item) => {

                  const senderId =
                    item.sender?._id || item.sender;

                  const own =
                    String(senderId) === String(user._id || user.id);

                  const senderName =
                    item.sender?.name || (own ? "You" : "Trip member");


                  return (

                    <div
                      key={item._id}
                      className={
                        own
                          ? "message-row own-message"
                          : "message-row"
                      }
                    >

                      {!own && (
                        <div className="message-avatar">
                          {senderName.charAt(0).toUpperCase()}
                        </div>
                      )}

                      <div className="message-content">

                        {!own && (
                          <span className="message-sender">
                            {senderName}
                          </span>
                        )}

                        <div className="message-bubble">
                          {item.message}
                        </div>

                        <span className="message-time">
                          {formatTime(item.createdAt)}
                        </span>

                      </div>

                    </div>

                  );

                })}


                <div ref={messagesEndRef} />


                {messages.length === 0 && (
                  <p>No messages yet. Start the conversation!</p>
                )}

              </div>


              <form
                className="chat-input-area"
                onSubmit={sendMessage}
              >

                <button type="button" title="Attachments coming soon">
                  <Paperclip size={19} />
                </button>

                <input
                  type="text"
                  placeholder="Write a message..."
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                />

                <button type="button" title="Emoji picker coming soon">
                  <Smile size={19} />
                </button>

                <button type="submit" className="send-message-btn">
                  <Send size={18} />
                </button>

              </form>

            </>

          ) : (

            <div className="chat-messages">
              {loading
                ? "Loading..."
                : "Select a trip to start chatting."}
            </div>

          )}

        </div>

      </div>


      {(error || (!token ? "Please login to view messages." : "")) && (
        <p className="login-error">
          {error || "Please login to view messages."}
        </p>
      )}

    </div>

  );

}

export default Messages;
