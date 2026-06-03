import { useEffect } from "react";
import { useAuthStore } from "@/store/useAuthStore";

export function InactivityTracker() {
  const { isAuthenticated, resetInactivityTimer } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) return;

    const events = ["mousemove", "keydown", "click", "scroll", "touchstart"];
    const handler = () => resetInactivityTimer();

    handler();
    events.forEach((e) => window.addEventListener(e, handler));

    return () => {
      events.forEach((e) => window.removeEventListener(e, handler));
    };
  }, [isAuthenticated, resetInactivityTimer]);

  return null;
}
