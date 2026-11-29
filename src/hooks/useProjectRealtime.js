import { useEffect, useRef } from "react";
import { supabase } from "../lib/supabaseClient";

// Give each subscription a unique channel topic.
let channelCounter = 0;

export function useProjectRealtime(projectId, onTasksChanged) {
  const callbackRef = useRef(onTasksChanged);

  // Keep the latest callback without re-subscribing.
  useEffect(() => {
    callbackRef.current = onTasksChanged;
  }, [onTasksChanged]);

  useEffect(() => {
    if (!projectId) return;

    channelCounter += 1;

    const channelName = `project-tasks:${projectId}:${channelCounter}`;

    // Create a NEW channel for this effect.
    const channel = supabase.channel(channelName);

    // Register ALL listeners BEFORE subscribing.
    channel.on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "tasks",
        filter: `project_id=eq.${projectId}`,
      },
      () => {
        callbackRef.current?.();
      },
    );

    channel.on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "tasks",
        filter: `project_id=eq.${projectId}`,
      },
      () => {
        callbackRef.current?.();
      },
    );

    // Subscribe exactly once after registering listeners.
    channel.subscribe((status, error) => {
      if (status === "SUBSCRIBED") {
        console.log("TaskFlow Realtime connected:", projectId);
      }

      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        console.error("TaskFlow Realtime error:", error);
      }
    });

    // Cleanup when project changes or component unmounts.
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [projectId]);
}
