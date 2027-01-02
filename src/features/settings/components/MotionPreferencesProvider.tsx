import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { AccessibilityInfo } from "react-native";

import { getPreferences, subscribePreferences } from "../services/settings.service";

const MotionContext = createContext(false);
const SystemMotionContext = createContext(false);

export function useSystemReducedMotion() {
  return useContext(SystemMotionContext);
}

export function useReducedMotion() {
  return useContext(MotionContext);
}

export function useModalAnimation(animation: "fade" | "slide") {
  return useReducedMotion() ? "none" : animation;
}

export function MotionPreferencesProvider({ children }: { children: ReactNode }) {
  const [appReduced, setAppReduced] = useState(() => getPreferences().reducedMotion);
  const [systemReduced, setSystemReduced] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribePreferences(() => setAppReduced(getPreferences().reducedMotion));
    let active = true;
    let receivedEvent = false;
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", (enabled) => {
      receivedEvent = true;
      setSystemReduced(enabled);
    });
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active && !receivedEvent) setSystemReduced(enabled);
    }).catch((cause: unknown) => {
      console.warn("Could not read system reduced motion preference.", cause);
    });
    return () => { active = false; subscription.remove(); unsubscribe(); };
  }, []);

  return <SystemMotionContext.Provider value={systemReduced}>
    <MotionContext.Provider value={appReduced || systemReduced}>{children}</MotionContext.Provider>
  </SystemMotionContext.Provider>;
}
