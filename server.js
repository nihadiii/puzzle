const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*"} });

app.use(express.static("public"));

let onlineUsers = [];

io.on("connection", (socket) => {
  console.log("Yeni istifadəçi qoşuldu:", socket.id);

  socket.on("newUser", (user) => {
    const safeUser = {
      id: user?.id || socket.id,
      firstName: String(user?.firstName || "Qonaq"),
      lastName: String(user?.lastName || ""),
      avatar: user?.avatar || null,
      points: Number(user?.points || 0),
      socketId: socket.id
    };
    // Əgər eyni id-li user varsa, əvvəlkini silək
    onlineUsers = onlineUsers.filter(u => u.id !== safeUser.id && u.socketId !== socket.id);
    onlineUsers.push(safeUser);
    io.emit("updateUsers", onlineUsers);
  });

  socket.on("updatePoints", ({ userId, points }) => {
    onlineUsers = onlineUsers.map(u => u.id === userId ? { ...u, points: Number(points || 0) } : u);
    io.emit("updateUsers", onlineUsers);
  });

  socket.on("disconnect", () => {
    onlineUsers = onlineUsers.filter(u => u.socketId !== socket.id);
    io.emit("updateUsers", onlineUsers);
    console.log("İstifadəçi çıxdı:", socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server işə düşdü: http://localhost:${PORT}`);
});
