import { useEffect, useRef } from "react";
import { supabase } from "../lib/supabaseClient";

export function useProjectRealtime(projectId, onTasksChanged) {
  const callbackRef = useRef(onTasksChanged);

  useEffect(() => {
    callbackRef.current = onTasksChanged;
  }, [onTasksChanged]);

  useEffect(() => {
    if (!projectId) return;

    const channel = supabase
      .channel(`project-tasks:${projectId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "tasks",
          filter: `project_id=eq.${projectId}`,
        },
        () => callbackRef.current?.(),
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "tasks",
          filter: `project_id=eq.${projectId}`,
        },
        () => callbackRef.current?.(),
      )
      .subscribe((status, error) => {
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          console.error(
            "TaskFlow Realtime subscription error:",
            error ?? status,
          );
        }
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [projectId]);
}
