# Kanban Pro

A polished, beginner-friendly Kanban task management dashboard built for the SkillMe internship. It presents a team's work in three clear stages: To Do, In Progress, and Done.

## Features

- Premium SaaS-inspired dashboard with workspace branding and profile placeholder
- Three-column task board that starts empty and can be populated with your own tasks
- Task title, summary, category, priority, and optional due date on every card
- Add, edit, move, and confirm-delete tasks
- Task data saved in browser localStorage
- Safe recovery from malformed or invalid saved task data
- Case-insensitive live search by task title; visible counts update without changing stored tasks
- Import up to five sample tasks from JSONPlaceholder with loading, error/retry, and duplicate protection
- Quick-add form validation and success notifications
- Responsive layout that stacks the board on screens 700px wide and below
- Accessible labels, semantic HTML, and visible keyboard focus states

## Technologies used

- HTML5
- CSS3, including CSS Grid and custom properties
- Vanilla JavaScript
- DM Sans and Inter web fonts

## Folder structure

```text
kanban-pro/
├── index.html
├── style.css
├── script.js
└── README.md
```

## How to run the project

1. Download or clone the project folder.
2. Open `index.html` directly in a modern web browser, or open the folder in Visual Studio Code and use a local preview extension.
3. Resize the browser window to check the responsive layout. The board displays three columns on desktop and stacks vertically below 700px.

An internet connection is needed to load the optional Google Fonts and to import sample tasks; system sans-serif fonts are used as fallbacks. Sample tasks are fetched from `https://jsonplaceholder.typicode.com/todos?_limit=5`.

## Current development status

**Week 3: Search and API import** — Tasks can be created, edited, moved, deleted, searched by title, and imported from JSONPlaceholder. Changes persist in this browser using localStorage; a new or recovered board starts empty. No backend or drag-and-drop is implemented.
