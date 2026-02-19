import express from "express";
import cors from "cors";
import productsDB from "../Db/database.js";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";

dotenv.config();

const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET;

 const app = express();
 dotenv.config(); // یادت نره
 app.use(cors());
 app.use(express.json()); // برای پردازش req.body
 

 app.post("/api/products/create", (req, res) => {
   const { name, price, count,image } = req.body;
 
 const sql = `INSERT INTO products (name,count,price,image) VALUES (?,?,?,?)`;
 
   const values = [name, count, price,image];
 
   productsDB.query(sql, values, (error, result) => {
     if (error) {
       res.status(500).send(null);
     } else {
       res.send({ success: true, result });
     }
   });
 });

 app.delete("/api/products/delete/:id", (req, res) => {
  const id = req.params.id;

const sql = `DELETE FROM products WHERE id = ?`;
  const values = [id];

  productsDB.query(sql, values, (error, result) => {
    if (error) {
      res.status(500).send(null);
    } else {
      res.send({ success: true, result });
    }
  });
});
app.get("/api/products", (req, res) => {
  const getmain = `SELECT * FROM products`;
  productsDB.query(getmain, (error, result) => {
    if (error) {
      res.status(500).send(null);
    } else {
      res.send(result);
    }
  });
});