import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { prepararGuionIca } from "./src/guion.js";

// ICA: antes de mostrar el video, toma los nombres del equipo activo (máx. 2,5 s)
prepararGuionIca().finally(() => {
  ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
});
