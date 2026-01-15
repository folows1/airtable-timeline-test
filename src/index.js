import React from "react";
import ReactDOM from "react-dom/client";
import Timeline from "./components/Timeline/Timeline";
import timelineItems from "./timelineItems.js";

function App() {
  return <Timeline initialItems={timelineItems} />;
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);