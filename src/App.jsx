import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navigation from "./components/Navigation";
import RecordPage from "./components/RecordPage";
import RecordsPage from "./components/RecordsPage";
import "./App.css";

const App = () => {
  return (
    <Router>
      <div className="app">
        <Navigation />
        <Routes>
          <Route path="/" element={<RecordPage />} />
          <Route path="/records" element={<RecordsPage />} />
        </Routes>
      </div>
    </Router>
  );
};

export default App;
