const statuses = ['todo', 'doing', 'done'];

// The array is the single source of truth for every task shown on the board.
const tasks = [
  {
    id: 1,
    title: 'Design landing page',
    description: 'Create a fresh first impression for our product launch.',
    category: 'WEBSITE',
    priority: 'high',
    dueDate: 'Dec 20',
    status: 'todo',
  },
  {
    id: 2,
    title: 'Research competitors',
    description: 'Compare key features and positioning across the market.',
    category: 'RESEARCH',
    priority: 'medium',
    dueDate: 'Dec 22',
    status: 'todo',
  },
  {
    id: 3,
    title: 'Develop dashboard UI',
    description: 'Build the core workspace and task overview screens.',
    category: 'DEVELOPMENT',
    priority: 'high',
    dueDate: 'Dec 19',
    status: 'doing',
  },
  {
    id: 4,
    title: 'Create wireframes',
    description: 'Map out the main user flows before visual design.',
    category: 'DESIGN',
    priority: 'medium',
    dueDate: 'Dec 21',
    status: 'doing',
  },
  {
    id: 5,
    title: 'Set up project repository',
    description: 'Initialize version control and organize project files.',
    category: 'FOUNDATION',
    priority: 'low',
    dueDate: 'Dec 15',
    status: 'done',
  },
  {
    id: 6,
    title: 'Define project requirements',
    description: 'Align on the goals, scope, and needs for this project.',
    category: 'PLANNING',
    priority: 'low',
    dueDate: 'Dec 14',
    status: 'done',
  },
];

let nextTaskId = Date.now();
const board = document.querySelector('.kanban-board');
const taskForm = document.querySelector('.task-form');
const titleInput = document.querySelector('#task-title');
const prioritySelect = document.querySelector('#task-priority');
const totalTaskCount = document.querySelector('#total-task-count');

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return entities[character];
  });
}

function createTaskCard(task, statusIndex) {
  const safeTitle = escapeHTML(task.title);
  const safePriority = ['high', 'medium', 'low'].includes(task.priority) ? task.priority : 'medium';
  const priorityLabel = safePriority[0].toUpperCase() + safePriority.slice(1);
  const safeId = escapeHTML(task.id);
  const dueDateMarkup = task.dueDate
    ? `<span class="due-date"><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2.5" y="4" width="11" height="9" rx="1.5"/><path d="M5.5 2.5v3M10.5 2.5v3M2.5 7h11"/></svg>${escapeHTML(task.dueDate)}</span>`
    : '';

  return `
    <article class="task-card" data-id="${safeId}">
      <div class="card-topline"><span class="task-category">${escapeHTML(task.category)}</span></div>
      <h3>${safeTitle}</h3>
      <p class="task-description">${escapeHTML(task.description)}</p>
      <div class="task-meta">
        <span class="priority priority-${safePriority}"><span></span>${priorityLabel}</span>
        ${dueDateMarkup}
      </div>
      <div class="task-actions" role="group" aria-label="Actions for ${safeTitle}">
        <button class="task-action" type="button" data-action="move-left" data-id="${safeId}" aria-label="Move ${safeTitle} to the previous column"${statusIndex === 0 ? ' disabled' : ''}><span aria-hidden="true">←</span> Move left</button>
        <button class="task-action" type="button" data-action="move-right" data-id="${safeId}" aria-label="Move ${safeTitle} to the next column"${statusIndex === statuses.length - 1 ? ' disabled' : ''}>Move right <span aria-hidden="true">→</span></button>
        <button class="task-action task-action-delete" type="button" data-action="delete" data-id="${safeId}" aria-label="Delete ${safeTitle}">Delete</button>
      </div>
    </article>
  `;
}

function render() {
  statuses.forEach((status) => {
    const columnTasks = tasks.filter((task) => task.status === status);
    const taskList = document.querySelector(`[data-task-list="${status}"]`);
    const count = document.querySelector(`[data-count="${status}"]`);

    taskList.innerHTML = columnTasks.map((task) => createTaskCard(task, statuses.indexOf(status))).join('');
    count.textContent = String(columnTasks.length).padStart(2, '0');
    count.setAttribute('aria-label', `${columnTasks.length} ${columnTasks.length === 1 ? 'task' : 'tasks'}`);
  });

  totalTaskCount.textContent = String(tasks.length).padStart(2, '0');
  totalTaskCount.parentElement.parentElement.setAttribute('aria-label', `${tasks.length} total ${tasks.length === 1 ? 'task' : 'tasks'}`);
}

taskForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();

  if (!title) {
    titleInput.setCustomValidity('Please enter a task title.');
    titleInput.reportValidity();
    titleInput.focus();
    return;
  }

  titleInput.setCustomValidity('');
  tasks.push({
    id: nextTaskId++,
    title,
    description: 'Added to your task board.',
    category: 'NEW TASK',
    priority: prioritySelect.value,
    dueDate: '',
    status: 'todo',
  });
  taskForm.reset();
  render();
  titleInput.focus();
});

titleInput.addEventListener('input', () => titleInput.setCustomValidity(''));

// One listener on the board handles buttons in current and future task cards.
board.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action][data-id]');
  if (!button || button.disabled || !board.contains(button)) return;

  const task = tasks.find((item) => item.id === Number(button.dataset.id));
  if (!task) return;

  if (button.dataset.action === 'delete') {
    if (!window.confirm(`Delete “${task.title}” from this board?`)) return;
    tasks.splice(tasks.indexOf(task), 1);
    render();
    return;
  }

  const currentIndex = statuses.indexOf(task.status);
  const direction = button.dataset.action === 'move-left' ? -1 : 1;
  const nextStatus = statuses[currentIndex + direction];
  if (!nextStatus) return;

  task.status = nextStatus;
  render();
});

render();
