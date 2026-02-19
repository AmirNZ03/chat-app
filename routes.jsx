// import Pishkhan from "./Pishkhan/Pishkhan";
// import Form from "./Form/Form";
// import Element from "./Element/Element";
// import Table from "./Table/Table";
// import Chart from "./Chart/Chart";
// import Page from "./Page/Page";
// import Takhfif from "./Takhfif/Takhfif";
import Register from "./src/Register";
import Login from "./src/Login";
import Chat from "./src/Chat";
import PrivateRoute from "./src/PrivateRoute.";


const routes=[


    {path:"/",element:<Register/>},
    {path:"/login",element:<Login/>},

  { path: "/chat", element: <PrivateRoute><Chat /></PrivateRoute> }
 
];
export default routes;