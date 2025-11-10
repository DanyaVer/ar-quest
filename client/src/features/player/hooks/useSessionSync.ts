import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import type { ISessionData } from "../../../api/sessionApi";

// The URL of our backend server. In development, it's localhost:5001.
// In production, this would be your deployed server's URL.
const SERVER_URL = "http://localhost:5001";

/**
 * A custom hook to manage a WebSocket connection for a specific game session.
 * @param sessionId The ID of the session to sync with.
 * @param onProgressUpdate A callback function to be executed when a progress update is received.
 */
export const useSessionSync = (
  sessionId: string | null,
  onProgressUpdate: (updatedSession: ISessionData) => void
) => {
  // Use a ref to store the socket instance so it persists across re-renders
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    // Only establish a connection if we have a valid session ID
    if (!sessionId) {
      return;
    }

    // Connect to the WebSocket server
    const socket = io(SERVER_URL);
    socketRef.current = socket;

    // --- 1. Event Emitters (Client -> Server) ---

    // Once connected, join the specific session room
    socket.on("connect", () => {
      console.log(`🔗 Connected to WebSocket server with id: ${socket.id}`);
      socket.emit("join_session", sessionId);
    });

    // --- 2. Event Listeners (Server -> Client) ---

    // Listen for 'progress_updated' events from the server
    socket.on("progress_updated", (updatedSession: ISessionData) => {
      console.log("🎉 Received progress update:", updatedSession);
      onProgressUpdate(updatedSession);
    });

    // --- 3. Cleanup ---

    // The cleanup function will be run when the component unmounts
    return () => {
      if (socket) {
        console.log(`👋 Disconnecting from session: ${sessionId}`);
        socket.emit("leave_session", sessionId);
        socket.disconnect();
      }
    };
  }, [sessionId, onProgressUpdate]); // Re-run effect if sessionId or the callback changes

  // The hook itself doesn't need to return anything
};
