import { Outlet } from "react-router";
import Header from "./Header";

function AppLayout() {
  return (
    <div className="app-layout">
      <Header />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;
