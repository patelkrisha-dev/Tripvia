import { io } from "socket.io-client";

// Create Socket.IO connection
const socket = io("http://localhost:5000", {
  autoConnect: false
});

// Export socket
export default socket;