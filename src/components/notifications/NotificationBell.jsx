import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Bell } from "lucide-react";

import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../hooks/useAuth";

import {
  getNotifications,
  getUnreadCount,
  markNotificationRead,
} from "../../features/notifications/notificationService";

function NotificationBell() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    const [rows, count] = await Promise.all([
      getNotifications(),
      getUnreadCount(),
    ]);

    setNotifications(rows);
    setUnread(count);
  }, []);

  useEffect(() => {
    if (!user?.id) return;

    refresh().catch((err) => setError(err.message));

    const channel = supabase
      .channel(`notifications:${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${user.id}`,
        },
        () => refresh().catch(console.error),
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, refresh]);

  async function handleOpenNotification(notification) {
    try {
      setError("");
      if (!notification.is_read) {
        await markNotificationRead(notification.id);
      }
      await refresh();
      setOpen(false);

      if (notification.project_id) {
        navigate(`/projects/${notification.project_id}`);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="notification-wrapper">
      <button
        type="button"
        className="notification-button"
        aria-label={`Notifications, ${unread} unread`}
        aria-expanded={open}
        onClick={() => setOpen((previous) => !previous)}
      >
        <Bell size={20} />

        {unread > 0 && (
          <span className="notification-count">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="notification-dropdown">
          <div className="notification-heading">
            <h3>Notifications</h3>
            <span>{unread} unread</span>
          </div>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          {notifications.length === 0 ? (
            <p className="collab-muted notification-empty">
              No notifications yet.
            </p>
          ) : (
            <div className="notification-list">
              {notifications.map((notification) => (
                <button
                  type="button"
                  key={notification.id}
                  className={`notification-item ${
                    !notification.is_read ? "notification-unread" : ""
                  }`}
                  onClick={() => handleOpenNotification(notification)}
                >
                  <strong>{notification.title}</strong>
                  <span>{notification.body}</span>
                  <small>
                    {new Date(notification.created_at).toLocaleString()}
                  </small>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
