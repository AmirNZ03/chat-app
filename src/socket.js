import express from "express";
import { createServer } from "http";
import cors from "cors";
import PanelDB from "../backend/Db/database.js"
import { Server } from "socket.io";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
const app = express();
const httpServer = createServer(app);
const onlineUsers = [];
app.use(cors());
 app.use(express.json()); // برای پردازش req.body
 app.post("/api/messages/create", (req, res) => {
  const { sender, receiver, text } = req.body;

  const sql = `
    INSERT INTO messages
    (sender, receiver, text, status, isEdited, isDeleted) 
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  const values = [sender, receiver, text, "sent", 0, 0];

  PanelDB.query(sql, values, (error, result) => {
    if (error) {
      console.log(error);
      res.status(500).send(null);
    } else {
      res.send({ success: true, result });
    }
  });
});
app.post("/api/messages", (req, res) => {
  const { sender, receiver } = req.body;

  const getmain = `
    SELECT * FROM messages 
    WHERE (sender=? AND receiver=?) 
       OR (sender=? AND receiver=?)
    ORDER BY id ASC
  `;
  const values = [sender, receiver, receiver, sender];

  PanelDB.query(getmain, values, (error, result) => {
    if (error) {
      console.log(error);
      return res.status(500).json({ error: error.message });
    }

    // اضافه کردن type برای فرانت
    const formatted = result.map(msg => ({
      id: msg.id, // حتماً ID را اضافه کنید تا فرانت‌ابد بداند چه چیزی را حذف کند
      text: msg.text,
        status: msg.status, // 👈 اضافه کن

      time: new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: msg.sender === sender ? 'sent' : 'received'
    }));

    res.json(formatted);
  });
});
app.get("/api/chats/:username", (req, res) => {
  const username = req.params.username;

  const query = `
    SELECT m1.id,
           m1.text,
           m1.createdAt,
           CASE 
             WHEN m1.sender = ? THEN m1.receiver
             ELSE m1.sender
           END AS chatUser
    FROM messages m1
    JOIN (
        SELECT 
            CASE 
                WHEN sender = ? THEN receiver
                ELSE sender
            END AS chatUser,
            MAX(id) as lastMessageId
        FROM messages
        WHERE sender = ? OR receiver = ?
        GROUP BY chatUser
    ) m2 ON m1.id = m2.lastMessageId
    ORDER BY m1.id DESC
  `;

  PanelDB.query(
    query,
    [username, username, username, username],
    (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ error: err.message });
      }

      const formatted = result.map(msg => ({
        chatUser: msg.chatUser,
        lastMessage: msg.text,
          lastTime: msg.createdAt   // 👈 خام بفرست

  //       lastTime: new Date(msg.createdAt).toLocaleTimeString([], {
  //         year: 'numeric',
  //         month: '2-digit',
  // day: '2-digit',
  //         hour: "2-digit",
  //         minute: "2-digit"
  //       })
      }));

      res.json(formatted);
    }
  );
});

// app.get("/api/chats/:username", (req, res) => {
//   const username = req.params.username;

//   const query = `
//     SELECT DISTINCT 
//       CASE 
//         WHEN sender = ? THEN receiver
//         ELSE sender
//       END AS chatUser
//     FROM messages
//     WHERE sender = ? OR receiver = ?
//   `;

//   PanelDB.query(query, [username, username, username], (err, result) => {
//     if (err) {
//       console.log(err);
//       return res.status(500).json({ error: err.message });
//     }

//     res.json(result);
//   });
// });
app.delete("/api/chats/:id", (req, res) => {
  const id = req.params.id;

  const query = `
    DELETE FROM messages WHERE id=?
  `;

  PanelDB.query(query, [id], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ error: err.message });
    }

    res.json(result);
  });
});
app.post("/api/messages/last", (req, res) => {
  const { sender, receiver } = req.body;

  const getmain = `
    SELECT * FROM messages 
WHERE (sender=? AND receiver=?) 
   OR (sender=? AND receiver=?)
ORDER BY id DESC
LIMIT 1

  `;
  const values = [sender, receiver, receiver, sender];

  PanelDB.query(getmain, values, (error, result) => {
    if (error) {
      console.log(error);
      return res.status(500).json({ error: error.message });
    }

    // اضافه کردن type برای فرانت
    const formatted = result.map(msg => ({
      id: msg.id, // حتماً ID را اضافه کنید تا فرانت‌ابد بداند چه چیزی را حذف کند
      text: msg.text,
      time: new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      
      type: msg.sender === sender ? 'sent' : 'received'
    }));

    res.json(formatted);
  });
});
app.post("/api/messages/seen", (req, res) => {
  const { sender, receiver } = req.body;

  const query = `
    UPDATE messages
    SET status='seen'
    WHERE sender=? AND receiver=? AND status!='seen'
  `;

  PanelDB.query(query, [sender, receiver], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ success: true });
  });
});

const io = new Server(httpServer, {
  cors: {
    origin: "*", // اجازه به همه
    methods: ["GET", "POST"],
  },
});
const users = {}; // username -> socket.id

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // ثبت کاربر
  socket.on("register", (username) => {
    // users[username] = socket.id;
    users[username] = {
      socketId: socket.id,
      lastSeen: null,
    };

    console.log("Users:", users);
    // اعلام آنلاین شدن
    io.emit("user_status", {
      username,
      status: "online",
    });
   io.emit(
  "online_users",
  Object.keys(users).filter(u => users[u].socketId)
);

  });

  // پیام خصوصی
  socket.on("private_message", ({ to, message, from }) => {
    const targetSocketId = users[to]?.socketId;

    if (targetSocketId) {
      io.to(targetSocketId).emit("private_message", {
        from,
        message,
      });
    }
 

  });
  socket.on("typing", ({ to, from }) => {
    const targetSocketId = users[to]?.socketId;

    if (targetSocketId) {
      io.to(targetSocketId).emit("typing", { from });
    }
  });

  socket.on("stop_typing", ({ to, from }) => {
    const targetSocketId = users[to]?.socketId;

    if (targetSocketId) {
      io.to(targetSocketId).emit("stop_typing", { from });
    }
  });
//   socket.on("get_user_status", (username) => {
//   if (users[username]) {
//     socket.emit("user_status", {
//       username,
//       status: users[username].socketId ? "online" : "offline",
//       lastSeen: users[username].lastSeen
//     });
//   }
// });

  //   socket.on("disconnect", () => {
  //     for (const username in users) {
  //       if (users[username].socketId  === socket.id) {
  //         delete users[username];
  //         io.emit("online_users", Object.keys(users));

  //          io.emit("user_status", {
  //           username,
  //           status: "offline"
  //         });
  // users[username].lastSeen = Date.now();

  //       }
  //     }
  //   });
socket.on("get_user_status", (username) => {

  const user = users[username];

  socket.emit("user_status", {
    username,
    status: user?.socketId ? "online" : "offline",
    lastSeen: user?.lastSeen || null
  });

});

 socket.on("disconnect", () => {
  for (const username in users) {
    if (users[username].socketId === socket.id) {

      users[username].socketId = null;
      users[username].lastSeen = Date.now();

      io.emit("user_status", {
        username,
        status: "offline",
        lastSeen: users[username].lastSeen
      });

      io.emit("online_users",
        Object.keys(users).filter(u => users[u].socketId)
      );

      break;
    }
  }
});

});



httpServer.listen(3000, () => console.log("Server running on port 3000"));
