import { createPublicBrandTheme } from "@sovereignsquad/gds";

// Reply Core's theme: the GDS default with four choices of its own.
//   - violet for the selected page and round avatars in violet and cyan;
//   - secondary text one slate step darker: the default gives 4.2:1 on the violet panel of the open conversation;
//   - primary shade 8: 4.5:1 for links and the Dismiss button on tinted alerts and notifications;
//   - the Inbox shows its third column from 80em, the narrowest width with room for it.
export const replyTheme = createPublicBrandTheme({
  overrides: {
    primaryShade: 8,
    breakpoints: { xl: "80em" },
    other: {
      gdsCssVariables: {
        "--gds-text-secondary": "#475569",
        "--gds-text-secondary-dark": "#cbd5e1",
        "--gds-nav-active-bg": "var(--mantine-primary-color-light)",
        "--gds-nav-active-fg": "var(--mantine-primary-color-light-color)",
        "--gds-nav-active-indicator": "var(--mantine-primary-color-filled)",
        "--gds-brand-primary": "var(--gds-vibe-primary)",
        "--gds-brand-accent": "var(--gds-vibe-accent)",
        "--gds-radius-avatar": "var(--gds-radius-pill)",
      },
    },
  },
});
