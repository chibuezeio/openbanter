"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { EVENTS, EventData, Joyride, STATUS, Step } from "react-joyride";
import { useSession } from "next-auth/react";
import { brand } from "@/lib/theme";

const SEEN_KEY = "lineup-banter:tour-seen-v1";

export type AppTourHandle = {
  /** Force (re)start the tour from the first step, ignoring the "seen" flag. */
  start: () => void;
};

type Props = {
  /** Only auto-start once the pitch + players are actually in the DOM. */
  ready: boolean;
};

const baseSteps: Step[] = [
  {
    target: "body",
    placement: "center",
    title: "Welcome to Lineup Banter",
    content:
      "This is where the squad predicts stats, rates each other FIFA-style, and talks mess. Quick tour — 30 seconds.",
  },
  {
    target: '[data-tour="tour-player"]',
    title: "Rate a player",
    content:
      "Click any player on the pitch to open their card and drop your ability ratings and stat predictions.",
  },
  {
    target: '[data-tour="tour-rating"]',
    title: "Community rating",
    content:
      "Every player starts on a default 70 in each stat, shown with a dashed badge. Once reviews come in, the badge becomes the plain average of what everyone submitted.",
  },
  {
    target: '[data-tour="tour-team-strength"]',
    title: "Team strength",
    content:
      "Rated players roll up into a team RATING and a CORE STRENGTH label, so you can see who's got the stronger XI.",
  },
  {
    target: '[data-tour="tour-banter"]',
    title: "Talk your mess",
    content:
      "Drop takes, trash talk, and reactions here. It's a live feed for everyone following the lineup.",
  },
];

const authStep: Step = {
  target: '[data-tour="tour-auth"]',
  title: "One more thing",
  content:
    "Log in or create an account to save your ratings and post banter — it takes a few seconds.",
};

export const AppTour = forwardRef<AppTourHandle, Props>(function AppTour(
  { ready },
  ref
) {
  const { status } = useSession();
  const [run, setRun] = useState(false);
  const [tourKey, setTourKey] = useState(0);
  const hasAutoStarted = useRef(false);

  const steps = useMemo<Step[]>(() => {
    if (status === "authenticated") return baseSteps;
    return [...baseSteps, authStep];
  }, [status]);

  function begin() {
    setTourKey((k) => k + 1);
    setRun(true);
  }

  useEffect(() => {
    if (!ready || hasAutoStarted.current) return;
    hasAutoStarted.current = true;
    try {
      if (window.localStorage.getItem(SEEN_KEY)) return;
    } catch {
      return;
    }
    const id = window.setTimeout(begin, 600);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  useImperativeHandle(ref, () => ({ start: begin }));

  function handleEvent(data: EventData) {
    if (data.type !== EVENTS.TOUR_END) return;
    setRun(false);
    if (data.status === STATUS.FINISHED || data.status === STATUS.SKIPPED) {
      try {
        window.localStorage.setItem(SEEN_KEY, "1");
      } catch {
        // ignore
      }
    }
  }

  return (
    <Joyride
      key={tourKey}
      run={run}
      steps={steps}
      continuous
      scrollToFirstStep
      onEvent={handleEvent}
      locale={{
        back: "Back",
        close: "Close",
        last: "Let's go",
        next: "Next",
        skip: "Skip",
      }}
      options={{
        primaryColor: brand.accent,
        textColor: brand.ink,
        backgroundColor: brand.surface,
        arrowColor: brand.surface,
        overlayColor: "rgba(18,22,26,0.6)",
        zIndex: 1400,
        showProgress: true,
        skipBeacon: true,
        spotlightPadding: 6,
        spotlightRadius: 6,
        buttons: ["back", "skip", "primary"],
      }}
      styles={{
        tooltip: {
          borderRadius: 6,
          border: `1px solid ${brand.line}`,
          boxShadow: "none",
          fontFamily: brand.fontBody,
          padding: 18,
          width: 340,
        },
        tooltipTitle: {
          fontFamily: brand.fontDisplay,
          fontSize: "1.35rem",
          letterSpacing: "0.03em",
          textAlign: "left",
          margin: 0,
          marginBottom: 4,
        },
        tooltipContent: {
          fontSize: 14,
          lineHeight: 1.5,
          textAlign: "left",
          padding: "4px 0 0",
        },
        tooltipFooter: {
          marginTop: 16,
        },
        buttonPrimary: {
          backgroundColor: brand.accent,
          borderRadius: 6,
          fontFamily: brand.fontBody,
          fontWeight: 600,
          fontSize: 13,
          padding: "8px 16px",
          outline: "none",
        },
        buttonBack: {
          color: brand.inkSoft,
          fontFamily: brand.fontBody,
          fontWeight: 600,
          fontSize: 13,
        },
        buttonSkip: {
          color: brand.inkSoft,
          fontFamily: brand.fontBody,
          fontSize: 13,
        },
      }}
    />
  );
});
