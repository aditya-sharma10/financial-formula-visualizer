# Browser verification coverage

The Arcana CI workflow installs Chromium and runs the upstream Playwright verification harness after applying the Arcana integration.

The integration script adapts the upstream harness to:
- expect the Arcana title;
- expose the finance quest board to the development inspection handle;
- open the Royal Exchange in each browser profile;
- verify that the first finance commission shows three decision choices.

The browser matrix covers desktop, phone portrait, phone landscape, compact phone layouts and a no-touch phone preview. This checks page startup, browser errors, core render availability, responsive controls and Royal Exchange integration.

GitHub Pages deployment is intentionally restricted to pushes on main after the pull request is merged.
