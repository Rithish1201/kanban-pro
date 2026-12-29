# Kanban Pro — Task Management Dashboard

Kanban Pro is a responsive, browser-based task board developed for the SkillMe Full Stack Web Development internship. Organize work across To Do, In Progress, and Done, with task details saved locally in the browser.

## Features

- Create, edit, move, and confirm-delete tasks with title, description, category, priority, and optional due date.
- Drag task cards between columns; Move Left and Move Right buttons provide keyboard-accessible alternatives.
- Search task titles live and case-insensitively without changing the saved task list.
- Import sample tasks from JSONPlaceholder with loading feedback, retry handling, and duplicate prevention.
- Persist tasks in localStorage and recover safely if saved data is malformed.
- Responsive three-column desktop board that stacks vertically on small screens.
- Semantic HTML, accessible labels, visible keyboard focus, and reduced-motion support.

## Screenshots

| Desktop board | Task cards | Mobile board |
| --- | --- | --- |
| ![Kanban Pro desktop board](screenshots/kanban-desktop.png) | ![Kanban Pro task cards](screenshots/kanban-task-cards.png) | ![Kanban Pro mobile board](screenshots/kanban-mobile.png) |

## Technologies used

- HTML5
- CSS3 (Grid, custom properties, responsive media queries)
- Vanilla JavaScript (DOM events, Fetch API, localStorage)
- DM Sans and Inter web fonts

## Run locally

1. Clone or download this repository and open its project folder.
2. Open `index.html` in a modern browser, or serve the folder with a local static web server (for example, VS Code Live Server).
3. Use the board to add tasks, search, import examples, and move cards. Tasks are stored in that browser's localStorage.

The Google Fonts and JSONPlaceholder sample import require an internet connection. The app itself is static and requires no package installation or build step.

## Deploy

This static site can be hosted on GitHub Pages:

1. Push the project files to a GitHub repository (deployment is a manual step; this project does not push changes automatically).
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select the branch containing the project and the repository root (`/`), then save.
4. Wait for the Pages deployment to finish and open the URL shown in the Pages settings.

## Live website

**Not deployed yet.** URL placeholder: `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/`

## Project files

```text
index.html       Page structure and board controls
style.css        Dashboard theme, responsive layout, and interactions styling
script.js        Task CRUD, persistence, search, API import, and drag-and-drop
screenshots/     Project preview images
README.md        Project documentation
```

**Week 4 status:** Drag-and-drop task movement is available alongside the existing keyboard-accessible move buttons. No backend, account system, or drag-and-drop-only interaction is required.
