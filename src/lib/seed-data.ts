import type { MatchData } from "@/types";

/** Default match — spacing tuned to LINEUP11 perspective board. */
export const DEFAULT_MATCH: MatchData = {
  id: "friendly-green-vs-blue",
  title: "Team Green vs Team Blue",
  teams: [
    {
      key: "green",
      name: "TEAM GREEN",
      formation: "4-3-3",
      jerseyColor: "#8BE02A",
      jerseyAccent: "#0B0B0B",
      gkColor: "#8A8F98",
      titleColor: "#1A2B3A",
      players: [
        { id: "g-cf", name: "Tochukwu", position: "CF", x: 50, y: 12 },
        { id: "g-lw", name: "Bliss", position: "RW", x: 18, y: 20 },
        { id: "g-rw", name: "Bright", position: "RW", x: 82, y: 20 },
        { id: "g-cm-l", name: "Japheth", position: "CM", x: 24, y: 42 },
        { id: "g-cm-c", name: "Origi", position: "CM", x: 50, y: 48 },
        { id: "g-cm-r", name: "Chris", position: "CM", x: 76, y: 42 },
        { id: "g-lb", name: "POLICE", position: "LB", x: 12, y: 68 },
        { id: "g-cb-l", name: "Koffi", position: "CB", x: 35, y: 70 },
        { id: "g-cb-r", name: "AY", position: "CB", x: 65, y: 70 },
        { id: "g-rb", name: "ATB", position: "RB", x: 88, y: 68 },
        { id: "g-gk", name: "Keeper A", position: "GK", x: 50, y: 88 },
      ],
    },
    {
      key: "blue",
      name: "TEAM BLUE",
      formation: "4-3-3",
      jerseyColor: "#1B5FD4",
      jerseyAccent: "#0B0B0B",
      gkColor: "#F5A623",
      titleColor: "#0D2B6B",
      players: [
        { id: "b-cf", name: "Hart", position: "CF", x: 50, y: 12 },
        { id: "b-lw", name: "Keri", position: "LW", x: 18, y: 20 },
        { id: "b-rw", name: "Tosin", position: "RW", x: 82, y: 20 },
        { id: "b-cm-l", name: "George", position: "CM", x: 24, y: 42 },
        { id: "b-cm-c", name: "Dorka", position: "CM", x: 50, y: 48 },
        { id: "b-cm-r", name: "Danny", position: "CM", x: 76, y: 42 },
        { id: "b-lb", name: "ODU", position: "LB", x: 12, y: 68 },
        { id: "b-cb-l", name: "James", position: "CB", x: 35, y: 70 },
        { id: "b-cb-r", name: "Bellingham", position: "CB", x: 65, y: 70 },
        { id: "b-rb", name: "Tom", position: "RB", x: 88, y: 68 },
        { id: "b-gk", name: "Keeper B", position: "GK", x: 50, y: 88 },
      ],
    },
  ],
};
