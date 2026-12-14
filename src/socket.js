
import { io } from "socket.io-client";
import API_URL from "./api";

// Create Socket.IO connection
const socket = io(API_URL, {
  autoConnect: false
});

// Export socket
export default socket;
