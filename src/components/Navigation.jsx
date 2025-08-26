import React from "react";
import { Link, useLocation } from "react-router-dom";

const Navigation = () => {
  const location = useLocation();

  return (
    <nav className="navigation">
      <div className="nav-container">
        <Link
          to="/"
          className={`nav-link ${location.pathname === "/" ? "active" : ""}`}
        >
          语音录制
        </Link>
        {/* 隐藏记录链接，但保留路由功能 */}
        <Link
          to="/records"
          className="nav-link admin-only"
          style={{ display: "none" }}
        >
          记录
        </Link>
      </div>
    </nav>
  );
};

export default Navigation;
