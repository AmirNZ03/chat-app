import mysql from "mysql"
const PanelDB=mysql.createConnection({
     host: "127.0.0.1",
  port: 3307,  
    user:"root",
    password:"",
    database:"chat-app",
})


export default PanelDB;
