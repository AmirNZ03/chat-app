import { useState, useEffect } from "react";
import { IoMdSend } from "react-icons/io";
import { io } from "socket.io-client";
import { useRef } from "react";
import { CiCirclePlus } from "react-icons/ci";
import { FaTrash } from "react-icons/fa";

import './App.css';

function App() {
  const [text, setText] = useState("");
  const [allMessages, setAllMessages] = useState([]); // استفاده از یک آرایه برای همه پیام‌ها
  const [socket, setSocket] = useState(null);
  const [myUsername, setMyUsername] = useState("");
  const [online, setOnline] = useState("");
  const [last, setLast] = useState("");

const [targetUsername, setTargetUsername] = useState("");
const [istyping, setistyping] = useState(false);
const typingTimeout = useRef(null);
const [menuData, setMenuData] = useState({ visible: false, x: 0, y: 0 });
const [onlineUsers, setOnlineUsers] = useState([]);
const [chatList, setChatList] = useState([]);
const [chatId, setChatId] = useState(null);
const [chatLast, setChatLast] = useState([]);
const now = new Date();

const year = now.getFullYear();  // ۲۰۲۶
const month = now.getMonth() + 1; // ماه از ۰ شروع می‌شود، پس +۱ می‌کنیم
const day = now.getDate();
const recieve=()=>{
    const recievename = prompt("به چه کسی میخوای پیام بدی؟");
    setTargetUsername(recievename)

}
const loadMessages = async () => {
  if (!targetUsername || !myUsername) return;

  try {
    const res = await fetch("http://localhost:3000/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sender: myUsername,
        receiver: targetUsername
      }),
    });

    const data = await res.json();
    setAllMessages(data || []);
  } catch (err) {
    console.error("Load messages failed:", err);
    setAllMessages([]);
  }
};
const loadlast = async () => {
  if (!targetUsername || !myUsername) return;

  try {
    const res = await fetch("http://localhost:3000/api/messages/last", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sender: myUsername,
        receiver: targetUsername
      }),
    });

    const data = await res.json();
    setChatLast(data || []);
  } catch (err) {
    console.error("Load messages failed:", err);
    setAllMessages([]);
  }
};
useEffect(() => {
  const newSocket = io("http://localhost:3000");
  setSocket(newSocket);

  const username = prompt("اسمت چیه؟") || "User";
  setMyUsername(username);
  newSocket.emit("register", username);
 

  newSocket.on("private_message", (data) => {
    setAllMessages(prev => [...prev, {
      text: data.message,
      type: "received",
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
      }),
    }]);
  });

  newSocket.on("online_users", (userList) => {
    setOnlineUsers(userList);
  });

 
newSocket.on("typing", (data) => {
  setistyping(data.from);
});

newSocket.on("stop_typing", () => {
  setistyping(null);
});
// newSocket.on("user_status", (data) => {
//   if (data.username === targetUsername) {
//     setOnline(data.status);

// if (data.lastSeen !== undefined && data.lastSeen !== null){
//       setLast(
//         new Date(data.lastSeen).toLocaleTimeString([], {
//           hour: "2-digit",
//           minute: "2-digit"
//         })
//       );
//     }
//   }
// });
newSocket.on("user_status", (data) => {
  if (data.username === targetUsername) {
    setOnline(data.status);

    // اگر کاربر آفلاین است و زمان آخرین بازدید ارسال شده
    if (data.status === "offline" && data.lastSeen) {
      // setLast(
      //   new Date(data.lastSeen).toLocaleTimeString([], {
      //     hour: "2-digit",
      //     minute: "2-digit"
      //   })
      // );
      setLast(data.lastSeen); // 👈 فقط timestamp ذخیره کن

    } else if (data.status === "online") {
      setLast(""); // وقتی آنلاین شد، زمان قبلی را پاک کن
    }
  }
});

  return () => newSocket.disconnect();

}, []);
useEffect(() => {
  if (onlineUsers.includes(targetUsername)) {
    setOnline("online");
  } else {
    setOnline("offline");
  }
 
}, [targetUsername, onlineUsers]);
useEffect(() => {
  if (socket && targetUsername) {
    socket.emit("get_user_status", targetUsername);
  }
}, [targetUsername, socket]);

// const sendMessage = () => {
//   if (!text.trim() || !socket || !targetUsername) return;

//   socket.emit("private_message", {
//     to: targetUsername,
//     from: myUsername,
//     message: text,
//   });

//   setAllMessages(prev => [
//     ...prev,
//     {
//       text,
//       type: "sent",
//       time: new Date().toLocaleTimeString([], {
//         hour: "2-digit",
//         minute: "2-digit",

//       }),
//     },
//   ]);
// fetch("http://localhost:3001/api/messages/create", {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json",
//     },
//     body: JSON.stringify({
//       sender:myUsername, 
//       receiver: targetUsername,
//       text: text,
//     }),
//   })
//   setText("");
// };

 const sendMessage = async () => {
  if (!text.trim() || !socket || !targetUsername) return;

  const messageData = {
    to: targetUsername,
    from: myUsername,
    message: text,
  };

  socket.emit("private_message", messageData);

  setAllMessages(prev => [
    ...prev,
    {
      text,
      type: "sent",
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
  ]);

  try {
    const res = await fetch("http://localhost:3000/api/messages/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sender: myUsername,
        receiver: targetUsername,
        text: text,
      }),
    });

    const data = await res.json();
    console.log("Saved:", data);
  } catch (err) {
    console.error("Save failed:", err);
  }
 
  setText("");
};
// useEffect(() => {
//   if (!targetUsername || !myUsername) return;

//   const loadMessages = async () => {
//     try {
//       const res = await fetch("http://localhost:3000/api/messages", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           sender: myUsername,
//           receiver: targetUsername
//         }),
//       });

//       const data = await res.json();
//       setAllMessages(data || []);
//     } catch (err) {
//       console.error("Load messages failed:", err);
//       setAllMessages([]);
//     }
//   };

//   loadMessages();
// }, [targetUsername, myUsername]);
useEffect(() => {
  loadMessages();
}, [targetUsername, myUsername]);


useEffect(() => {
  if (!myUsername) return;

  fetch(`http://localhost:3000/api/chats/${myUsername}`)
    .then(res => res.json())
    .then(data => {
      setChatList(data);
    });
}, [myUsername]);
const handleContextMenu = (e,chatid) => {
    e.preventDefault(); // جلوگیری از باز شدن منوی پیش‌فرض
    setMenuData({
      visible: true,
      x: e.pageX,
      y: e.pageY,
    });
    setChatId(chatid)
  };
      const closeMenu = () => setMenuData({ ...menuData, visible: false });
useEffect(() => {
  window.addEventListener("click", closeMenu);
  return () => window.removeEventListener("click", closeMenu);
}, []);
// useEffect(() => {
//   if (!chatId) return;

//   fetch(`http://localhost:3000/api/chats/${chatId}`)
//     .then(res => res.json())
//     // .then(data => {
//     //   setChatList(data);
//     // });
//      loadMessages()
// }, [chatId]);
const deleteMessage = async () => {
  if (!chatId) return;

  try {
    await fetch(`http://localhost:3000/api/chats/${chatId}`, {
      method: "DELETE",
    });

    setAllMessages(prev =>
      prev.filter(msg => msg.id !== chatId)
    );

    closeMenu();
  } catch (err) {
    console.error("Delete failed", err);
  }
};
useEffect(() => {
  loadlast();
}, [targetUsername, myUsername]);

useEffect(() => {
  if (!targetUsername || !myUsername) return;

  fetch("http://localhost:3000/api/messages/seen", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sender: targetUsername,
      receiver: myUsername
    }),
  });

}, [targetUsername]);
const formatChatTime = (dateString) => {
    if (!dateString) return "";

  const messageDate = new Date(dateString);
  const now = new Date();

  const isToday =
    messageDate.getDate() === now.getDate() &&
    messageDate.getMonth() === now.getMonth() &&
    messageDate.getFullYear() === now.getFullYear();

  if (isToday) {
    return messageDate.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  return messageDate.toLocaleDateString();
};


  return (
      <div className="main-layout">

    <div className="chat-container">


      <div className="boxsl">
      <div className="names">
        {targetUsername}
      </div>
    <div className="online">
  {/* {istyping === targetUsername
    ? "is typing..."
    : online === "online"
    ? "online"
    : last
    ? `last seen ${formatChatTime(last)}`
    : "offline"} */}
    {!targetUsername
  ? ""
  : istyping === targetUsername
  ? "is typing..."
  : online === "online"
  ? "online"
  : last
  ? `last seen ${formatChatTime(last)}`
  : "offline"}

</div>

</div>
      <div className="messages-list">
        {allMessages.map((msg, index) => (
          <div className={msg.type === "sent" ? "box" : "box2"} key={index} onContextMenu={(e) => handleContextMenu(e, msg.id)}
 onClick={closeMenu}>
            <p>{msg.text}</p>
            <small>{msg.time}</small>
  {msg.type === "sent" && (
  <small
    style={{
      color: msg.status === "seen" ? "dodgerblue" : "white",
      marginLeft: "5px"
    }}
  >
    {msg.status === "sent" && "✓"}
    {msg.status !== "sent" && "✓✓"}
  </small>
)}


          </div>
          
        ))}
        {menuData.visible && (
        <div style={{
                position: "fixed",

          top: menuData.y,
          left: menuData.x,
          backgroundColor: '#fff',
          border: '1px solid #ccc',
          listStyle: 'none',
          padding: '10px',
          width:'60px',
          height:'80px',
          borderRadius:'1rem',
                zIndex: 1000,

        }}>
          <li  onClick={deleteMessage} style={{color:"red"}}>

            حذف
                        <FaTrash />

            </li>
        </div>
      )}
      </div>

      <div className="input-area">
        <input
  type="text"
  value={text}
            className="input"
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}

 
  onChange={(e) => {

  setText(e.target.value);
    if (!socket || !targetUsername) return;

  socket.emit("typing", {
    to: targetUsername,
    from: myUsername
  });

  if (typingTimeout.current) {
  clearTimeout(typingTimeout.current);
}

typingTimeout.current = setTimeout(() => {
  socket.emit("stop_typing", {
    to: targetUsername,
    from: myUsername
  });
}, 1000);



}}
/>

       
        <button onClick={sendMessage} className="sendicon">
          <IoMdSend className="icon" />
        </button>
        {/* <input
        className="ersal"
  type="text"
  placeholder="ارسال به چه کسی؟"
  value={targetUsername}
  onChange={(e) => setTargetUsername(e.target.value)}
/> */}

      </div>
    </div>
          <div className="chat-list">
  {/* {chatList.map((user, index) => (
    <div
      key={index}
      className="chat-item"
      onClick={() => setTargetUsername(user.chatUser)}
    >
      {user.chatUser}
         {chatLast.map((msg, index) => (
          <div 
 >
            <p style={{color:"red"}}>{msg.text}</p>
            <small>{msg.time}</small>
          </div>
  ))}
    </div>
    
  ))} */}
 {chatList.map((user, index) => (
  <div
    key={index}
    className="chat-item"
    onClick={() => setTargetUsername(user.chatUser)}
  >
    <div style={{display:"flex",justifyContent:"space-between"}}>
<small style={{ fontSize: "14px" }}>
  {formatChatTime(user.lastTime)}
</small>

    <div>{user.chatUser}</div>


    </div>
    <small style={{color:"gray",fontSize:"14px"}}>{user.lastMessage}</small>
  </div>
))}

  {/* <button className="plus"> */}
    <CiCirclePlus className="iconpls" onClick={recieve} />

  {/* </button> */}
</div>
  </div>
  );
}

export default App;