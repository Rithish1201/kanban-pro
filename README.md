# Kanban Pro

A polished, beginner-friendly Kanban task management dashboard built for the SkillMe internship. It presents a team's work in three clear stages: To Do, In Progress, and Done.

## Features

- Premium SaaS-inspired dashboard with workspace branding and profile placeholder
- Three-column task board with two sample tasks per status
- Task title, summary, category, priority, and optional due date on every card
- Add, edit, move, and confirm-delete tasks
- Task data saved in browser localStorage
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

An internet connection is needed to load the optional Google Fonts; system sans-serif fonts are used as fallbacks.

## Current development status

**Week 2: Interactive task board** — Tasks can be created, edited, moved, and deleted. Changes persist in this browser using localStorage. No backend, drag-and-drop, or filtering is implemented.
