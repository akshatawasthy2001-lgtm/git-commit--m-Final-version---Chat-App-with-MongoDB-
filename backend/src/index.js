const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const mongoose = require('mongoose');
const Message = require('./models/Message');

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: '*' }
});

/* =========================
   🔥 MONGODB CONNECTION
========================= */

// 🔴 REPLACE THIS WITH YOUR OWN CONNECTION STRING
const MONGO_URI = "mongodb+srv://akshatawasthy2001_db_user:Akshat2001@cluster0.99ckhuo.mongodb.net/?appName=Cluster0";

mongoose.connect(MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.error("MongoDB Error:", err));


/* =========================
   🔥 SOCKET.IO LOGIC
========================= */

io.on('connection', (socket) => {
  console.log("User connected:", socket.id);

  // Join Room
  socket.on('join room', async ({ username, room }) => {
    try {
      if (!username || !room) return;

      socket.join(room);

      socket.data.username = username;
      socket.data.room = room;

      console.log(`${username} joined room ${room}`);

      // Load previous messages from DB
      const previousMessages = await Message.find({ room })
        .sort({ createdAt: 1 });

      socket.emit('chat history', previousMessages);

      // Save join message to DB
      const joinMessage = new Message({
        msg: `${username} joined the room`,
        room,
        time: getCurrentTime(),
        system: true
      });

      await joinMessage.save();

      socket.to(room).emit('chat message', joinMessage);

    } catch (error) {
      console.error("Join Room Error:", error);
    }
  });


  // Send Message
  socket.on('chat message', async (data) => {
    try {
      const username = socket.data.username;
      const room = socket.data.room;

      if (!username || !room) return;

      const messageData = new Message({
        user: username,
        msg: data.msg,
        time: data.time,
        room
      });

      await messageData.save();

      io.to(room).emit('chat message', messageData);

    } catch (error) {
      console.error("Chat Message Error:", error);
    }
  });


  // Disconnect
  socket.on('disconnect', async () => {
    try {
      const username = socket.data.username;
      const room = socket.data.room;

      if (!username || !room) return;

      const leaveMessage = new Message({
        msg: `${username} left the room`,
        room,
        time: getCurrentTime(),
        system: true
      });

      await leaveMessage.save();

      socket.to(room).emit('chat message', leaveMessage);

      console.log(`${username} left room ${room}`);

    } catch (error) {
      console.error("Disconnect Error:", error);
    }
  });
});


/* =========================
   🔥 HELPER
========================= */

function getCurrentTime() {
  const now = new Date();
  return now.getHours().toString().padStart(2, '0') + ':' +
         now.getMinutes().toString().padStart(2, '0');
}


/* =========================
   🔥 START SERVER
========================= */

const PORT = 8000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});