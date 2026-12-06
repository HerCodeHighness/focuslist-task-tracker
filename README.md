# FocusList: Task Tracker

A small task tracker built with plain HTML, CSS and JavaScript. Tasks are saved in the browser, so they are still there when you come back.

## Features
- Add tasks with a priority and an optional due date
- Mark tasks done, edit a title in place (Enter to save, Esc to cancel) and delete tasks
- Filter by All, To do and Done, with a live count of tasks left
- Overdue tasks are flagged
- Saved with `localStorage`; typed text is rendered with `textContent` so it cannot inject HTML
- Responsive down to small phones, keyboard friendly, with labelled controls

## Run it
Open `index.html` in a browser. No install or build step is needed.

## Ideas to extend it
- Rebuild it in React (components for the form, list and filters) to show your React skills
- Add drag-and-drop ordering
- Add a Node.js and Express API so tasks sync between devices
