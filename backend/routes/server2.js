// import express from "express";
// import cors from "cors";
// import productsDB from "../Db/database.js";
// import dotenv from "dotenv";
// import jwt from "jsonwebtoken";

// dotenv.config();

// const PORT = process.env.PORT || 3001;
// const JWT_SECRET = process.env.JWT_SECRET;

// const app = express();



// app.use(cors());
// app.use(express.json()); // برای پردازش req.body









// // users///////////////////////////////////
// app.post("/api/users", (req, res) => {
//   const { name, phone, password } = req.body;

//   // const checkBan = `SELECT * FROM users WHERE phone=? AND isBanned = TRUE`;
// //   productsDB.query( [phone], (banErr, banResult) => {
//     // if (banErr) return res.status(500).json({ error: "خطای سرور" });

//     // if (banResult.length > 0) {
//     //   return res.status(403).json({ error: "اکانت شما مسدود شده است" });
      
//     // }
// const checktwo=`SELECT * FROM users WHERE phone=?`
//   productsDB.query(checktwo, [phone], (twoErr, twoResult) => {

//    if (twoErr) return res.status(500).json({ error: "خطای سرور" });

//     if (twoResult.length > 0) {
//       return res.status(403).json({ error: "این شماره تلفن قبلا ثبت نام کرده است" });
      
//     }
 
//     const sql = `INSERT INTO users (name, phone, password,image) VALUES (?, ?, ?,?)`;
//     const image="gray-user-profile-icon-png-fP8Q1P.png"
//     const values = [name, phone, password,image];

//     productsDB.query(sql, values, (error, result) => {
//       // if (error) return res.status(500).json({ error: "خطا در ثبت‌نام" });
// if (error) {
//     console.log("DB ERROR:", error); // 👈 اضافه کن
//     return res.status(500).json({ error: "خطا در ثبت‌نام" });
//   }
//       const token = jwt.sign(
//         { id: result.insertId, phone, name,password,image },
//         process.env.JWT_SECRET,
//         { expiresIn: "1d" }
//       );

//       res.json({ token });
//     });
//   });
// });





// app.post("/api/users/login", (req, res) => {
//   const { phone, password } = req.body;

//   const checkBan = `SELECT * FROM users WHERE phone=? AND isBanned = TRUE`;
//   productsDB.query(checkBan, [phone], (banErr, banResult) => {
//     if (banErr) return res.status(500).json({ error: "خطای سرور" });

//     if (banResult.length > 0) {
//       return res.status(403).json({ error: "اکانت شما مسدود شده است" });
//     }

//     // بعد از اطمینان از مسدود نبودن کاربر، حالا بررسی لاگین
//     const sql = `SELECT * FROM users WHERE phone=? AND password=?`;
//     const values = [phone, password];

//     productsDB.query(sql, values, (error, result) => {
//       if (error) {
//         return res.status(500).json({ error: "خطا در سرور" });
//       }

//       if (result.length === 0) {
//         return res.status(401).json({ error: "کاربر یافت نشد یا رمز اشتباه است" });
//       }

//       const token = jwt.sign(
//         { 
//           id: result[0].id, 
//           phone: result[0].phone, 
//           name: result[0].name,
//           password:result[0].password,
//                     image:result[0].image

//         },
//         process.env.JWT_SECRET,
//         { expiresIn: "1d" }
//       );

//       res.json({ token });
//     });
//   });
// });



// app.listen(3001, () => {
//   console.log("Server is running on http://localhost:3001");
// });

import express from "express";
import cors from "cors";
import PanelDB from "../Db/database.js";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());

// Register
app.post("/api/users", (req, res) => {
  const { name, phone, password } = req.body;

  // چک شماره قبلی
  const checkPhoneSQL = "SELECT * FROM users WHERE phone = ?";
  PanelDB.query(checkPhoneSQL, [phone], (err, result) => {
    if (err) {
      console.log("DB ERROR:", err);
      return res.status(500).json({ error: "خطای سرور" });
    }

    if (result.length > 0) {
      return res.status(403).json({ error: "این شماره تلفن قبلا ثبت نام کرده است" });
    }

    // ثبت نام
    const insertSQL = "INSERT INTO users (name, phone, password, image, isBanned) VALUES (?, ?, ?, ?, ?)";
    const defaultImage = "gray-user-profile-icon-png-fP8Q1P.png";
    PanelDB.query(insertSQL, [name, phone, password, defaultImage, 0], (err2, result2) => {
      if (err2) {
        console.log("DB ERROR:", err2);
        return res.status(500).json({ error: "خطا در ثبت‌نام" });
      }

      const token = jwt.sign(
        { id: result2.insertId, name, phone, password, image: defaultImage },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
      );

      res.json({ token });
    });
  });
});

// Login
app.post("/api/users/login", (req, res) => {
  const { phone, password } = req.body;

  const sql = "SELECT * FROM users WHERE phone = ? AND password = ?";
  PanelDB.query(sql, [phone, password], (err, result) => {
    if (err) {
      console.log("DB ERROR:", err);
      return res.status(500).json({ error: "خطای سرور" });
    }

    if (result.length === 0) {
      return res.status(401).json({ error: "کاربر یافت نشد یا رمز اشتباه است" });
    }

    if (result[0].isBanned) {
      return res.status(403).json({ error: "اکانت شما مسدود شده است" });
    }

    const token = jwt.sign(
      { 
        id: result[0].id,
        name: result[0].name,
        phone: result[0].phone,
        password: result[0].password,
        image: result[0].image
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({ token });
  });
});

app.listen(PORT, () => {
  console.log("Server running at http://localhost:" + PORT);
});

