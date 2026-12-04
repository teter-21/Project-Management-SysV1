import { Navigate, Route, Routes } from "react-router";

// Components
import ProtectedRoute from "./components/auth/ProtectedRoute";
import PublicRoute from "./components/auth/PublicRoute";
import AppLayout from "./components/layout/AppLayout";

// Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import ProjectDetails from "./pages/ProjectDetails";
import MyTasks from "./pages/MyTasks";
import TeamMembers from "./pages/TeamMembers";
import Settings from "./pages/Settings";
import Snake from "./pages/Snake";
import Home from "./pages/Home";

// Styles
import "./styles/layout.css";
import "./styles/auth.css";
import "./styles/projects.css";
import "./styles/tasks.css";
import "./styles/kanban.css";
import "./styles/collaboration.css";
import "./styles/profile.css";
import "./styles/snake.css";
import "./styles/marketing.css";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:projectId" element={<ProjectDetails />} />
          <Route path="/my-tasks" element={<MyTasks />} />
          <Route path="/snake" element={<Snake />} />
          <Route path="/team" element={<TeamMembers />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
