import { Server, Socket } from "socket.io";

export const socketHandler = (io: Server) => {
  // Listen for a new connection
  io.on("connection", (socket: Socket) => {
    console.log(`🔌 New client connected: ${socket.id}`);

    // Listen for a client to join a session room
    socket.on("join_session", (sessionId: string) => {
      socket.join(sessionId);
      console.log(`📲 Client ${socket.id} joined session room: ${sessionId}`);
    });

    // Listen for a client to leave a session room
    socket.on("leave_session", (sessionId: string) => {
      socket.leave(sessionId);
      console.log(`👋 Client ${socket.id} left session room: ${sessionId}`);
    });

    // Handle disconnection
    socket.on("disconnect", () => {
      console.log(`🔌 Client disconnected: ${socket.id}`);
    });
  });
};
