/** Stroke paths on a 24 by 24 grid. */
export const ICONS = {
  menu: "M4 7h16M4 12h16M4 17h16",
  plus: "M12 5v14M5 12h14",
  close: "M6 6l12 12M18 6L6 18",
  back: "M19 12H5M11 6l-6 6 6 6",
  chevron: "M9 6l6 6-6 6",
  more: "M12 4.6a.9.9 0 1 0 0 1.8a.9.9 0 0 0 0-1.8zM12 11.1a.9.9 0 1 0 0 1.8a.9.9 0 0 0 0-1.8zM12 17.6a.9.9 0 1 0 0 1.8a.9.9 0 0 0 0-1.8z",
  send: "M12 19V5M6 11l6-6 6 6",
  down: "M12 5v14M6 13l6 6 6-6",
  book: "M5 5a2 2 0 0 1 2-2h12v15H7a2 2 0 0 0-2 2V5zM5 20a2 2 0 0 0 2 2h12v-4",
  settings: "M4 7h8M18 7h2M4 17h2M12 17h8M15 4.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5zM9 14.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5z",
  trash: "M4 7h16M10 7V4h4v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5",
  panel: "M4 5h16v14H4zM9.5 5v14",
  debug: "M5 8l4 4-4 4M12 17h7",
  edit: "M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4",
  retry: "M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5",
  user: "M12 12a4 4 0 1 0 0-8a4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0",
  logout: "M10 4H5v16h5M15 8l4 4-4 4M19 12H9",
  check: "M5 12.5l4.5 4.5L19 7",
} as const;

export type IconName = keyof typeof ICONS;
