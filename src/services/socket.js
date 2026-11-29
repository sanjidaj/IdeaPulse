import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_API_URL;

let socket = null;

// Connect Socket.IO
export const connectSocket = (token) => {
  if (!token) return;

  if (socket?.connected) {
    return socket;
  }

  if (socket) {
    socket.disconnect();
  }

  socket = io(SOCKET_URL, {
    auth: { token },
    withCredentials: true,
  });

  socket.on("connect", () => {
    console.log("Socket.IO connected:", socket.id);
  });

  socket.on("connect_error", (error) => {
    console.error("Socket.IO connection error:", error.message);
  });

  return socket;
};

// Get existing socket connection
export const getSocket = () => socket;

// Disconnect Socket.IO
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

// Reconnect using updated access token
export const reconnectSocket = (newToken) => {
  disconnectSocket();
  return connectSocket(newToken);
};