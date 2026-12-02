import React from "react";
import { Outlet } from "react-router-dom";
import OwnerSidebar from "./OwnerSidebar";
import Navbar from "../Navbar";
import { LayoutProvider } from "../LayoutContext";

export default function OwnerLayout(): React.ReactElement {
  return (
    <LayoutProvider>
      <div
        className="own-lyt-shell d-flex min-vh-100 position-relative"
        style={{
          background:
            "radial-gradient(circle at top right, rgba(16, 185, 129, 0.06), transparent 36%), #f4f7f6",
        }}
      >
        <OwnerSidebar />

        <div className="own-lyt-body d-flex flex-column flex-grow-1 min-w-0">
          <Navbar />
          <main className="own-lyt-main flex-grow-1 p-3 p-md-4">
            <Outlet />
          </main>
        </div>
      </div>
    </LayoutProvider>
  );
}
