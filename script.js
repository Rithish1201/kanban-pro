const statuses = ['todo', 'doing', 'done'];
const taskStorageKey = 'kanban-pro-tasks';
const validPriorities = ['high', 'medium', 'low'];
const validCategories = ['Development', 'Design', 'Research', 'Planning', 'Marketing', 'Other'];

// Kept as reference examples; a new board starts empty until tasks are added or imported.
const sampleTasks = [
  {
    id: 1,
    title: 'Design landing page',
    description: 'Create a fresh first impression for our product launch.',
    category: 'WEBSITE',
    priority: 'high',
    status: 'todo',
    dueDate: '2026-12-20',
  },
  {
    id: 2,
    title: 'Research competitors',
    description: 'Compare key features and positioning across the market.',
    category: 'RESEARCH',
    priority: 'medium',
    status: 'todo',
    dueDate: '2026-12-22',
  },
  {
    id: 3,
    title: 'Develop dashboard UI',
    description: 'Build the core workspace and task overview screens.',
    category: 'DEVELOPMENT',
    priority: 'high',
    status: 'doing',
    dueDate: '2026-12-19',
  },
  {
    id: 4,
    title: 'Create wireframes',
    description: 'Map out the main user flows before visual design.',
    category: 'DESIGN',
    priority: 'medium',
    status: 'doing',
    dueDate: '2026-12-21',
  },
  {
    id: 5,
    title: 'Set up project repository',
    description: 'Initialize version control and organize project files.',
    category: 'FOUNDATION',
    priority: 'low',
    status: 'done',
    dueDate: '2026-12-15',
  },
  {
    id: 6,
    title: 'Define project requirements',
    description: 'Align on the goals, scope, and needs for this project.',
    category: 'PLANNING',
    priority: 'low',
    status: 'done',
    dueDate: '2026-12-14',
  },
];

let storageRecoveryMessage = '';

function isValidStoredTask(task) {
  return Boolean(
    task &&
    Number.isFinite(Number(task.id)) &&
    typeof task.title === 'string' &&
    typeof task.description === 'string' &&
    typeof task.category === 'string' &&
    validPriorities.includes(task.priority) &&
    statuses.includes(task.status) &&
    typeof task.dueDate === 'string' &&
    (task.importSource === undefined || task.importSource === 'jsonplaceholder') &&
    (task.sourceId === undefined || Number.isFinite(Number(task.sourceId))),
  );
}

function loadTasks() {
  try {
    const savedTasks = localStorage.getItem(taskStorageKey);
    if (savedTasks === null) return [];

    const parsedTasks = JSON.parse(savedTasks);
    if (Array.isArray(parsedTasks) && parsedTasks.every(isValidStoredTask)) {
      return parsedTasks;
    }

    storageRecoveryMessage = 'Saved task data was invalid and has been reset.';
    localStorage.removeItem(taskStorageKey);
  } catch (error) {
    console.warn('Saved tasks could not be loaded. Starting with an empty board.', error);
    storageRecoveryMessage = 'Saved task data could not be read. Starting with an empty board.';
    try {
      localStorage.removeItem(taskStorageKey);
    } catch (cleanupError) {
      console.warn('Invalid saved task data could not be cleared.', cleanupError);
    }
  }

  return [];
}

let tasks = loadTasks();
let nextTaskId = Math.max(Date.now(), ...tasks.map((task) => Number(task.id) + 1));
let toastTimer;

const board = document.querySelector('.kanban-board');
const taskForm = document.querySelector('.task-form');
const titleInput = document.querySelector('#task-title');
const totalTaskCount = document.querySelector('#total-task-count');
const searchInput = document.querySelector('#task-search');
const searchClearButton = document.querySelector('.search-clear');
const searchEmptyMessage = document.querySelector('.search-empty');
const importButton = document.querySelector('.import-button');
const taskDialog = document.querySelector('.task-dialog');
const editTaskForm = document.querySelector('#edit-task-form');
const toast = document.querySelector('.toast');
let draggedTaskId = null;

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };

    return entities[character];
  });
}

function formatDueDate(value) {
  if (!value) return '';

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  if (
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return '';
  }

  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date);
}

function isValidDueDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

function saveTasks() {
  try {
    localStorage.setItem(taskStorageKey, JSON.stringify(tasks));
  } catch (error) {
    console.warn('Tasks could not be saved in this browser.', error);
    showToast('Changes could not be saved in this browser.');
  }
}

function showToast(message) {
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add('is-visible');
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2800);
}

function createTaskCard(task, statusIndex) {
  const safeTitle = escapeHTML(task.title);
  const safePriority = validPriorities.includes(task.priority) ? task.priority : 'medium';
  const priorityLabel = safePriority[0].toUpperCase() + safePriority.slice(1);
  const safeId = escapeHTML(task.id);
  const dueDate = formatDueDate(task.dueDate);
  const dueDateMarkup = dueDate
    ? `<span class="due-date"><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2.5" y="4" width="11" height="9" rx="1.5"/><path d="M5.5 2.5v3M10.5 2.5v3M2.5 7h11"/></svg>${escapeHTML(dueDate)}</span>`
    : '';

  return `
    <article class="task-card" data-id="${safeId}" draggable="true" aria-label="${safeTitle}. Use the Move left and Move right buttons to change its column.">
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
        <button class="task-action" type="button" data-action="edit" data-id="${safeId}" aria-label="Edit ${safeTitle}">Edit</button>
        <button class="task-action task-action-delete" type="button" data-action="delete" data-id="${safeId}" aria-label="Delete ${safeTitle}">Delete</button>
      </div>
    </article>
  `;
}

function render() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const visibleTasks = query
    ? tasks.filter((task) => task.title.toLocaleLowerCase().includes(query))
    : tasks;

  statuses.forEach((status) => {
    const columnTasks = visibleTasks.filter((task) => task.status === status);
    const taskList = document.querySelector(`[data-task-list="${status}"]`);
    const count = document.querySelector(`[data-count="${status}"]`);

    taskList.innerHTML = columnTasks
      .map((task) => createTaskCard(task, statuses.indexOf(status)))
      .join('');
    count.textContent = String(columnTasks.length).padStart(2, '0');
    count.setAttribute(
      'aria-label',
      `${columnTasks.length} ${columnTasks.length === 1 ? 'task' : 'tasks'}`,
    );
  });

  totalTaskCount.textContent = String(visibleTasks.length).padStart(2, '0');
  totalTaskCount.parentElement.parentElement.setAttribute(
    'aria-label',
    `${visibleTasks.length} ${query ? 'matching ' : 'total '}${visibleTasks.length === 1 ? 'task' : 'tasks'}`,
  );
  searchClearButton.hidden = searchInput.value.length === 0;
  searchEmptyMessage.hidden = !query || visibleTasks.length > 0;
}

async function importSampleTasks() {
  if (importButton.disabled) return;

  importButton.disabled = true;
  importButton.querySelector('span').textContent = 'Importing…';

  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=5');
    if (!response.ok) throw new Error(`Request failed with status ${response.status}`);

    const importedItems = await response.json();
    if (
      !Array.isArray(importedItems) ||
      !importedItems.every((item) =>
        item && Number.isFinite(Number(item.id)) && typeof item.title === 'string' &&
        typeof item.completed === 'boolean'
      )
    ) {
      throw new Error('The sample task response was invalid.');
    }

    const existingSourceIds = new Set(
      tasks
        .filter((task) => task.importSource === 'jsonplaceholder')
        .map((task) => String(task.sourceId)),
    );
    const newTasks = importedItems
      .filter((item) => !existingSourceIds.has(String(item.id)))
      .map((item) => ({
        id: nextTaskId++,
        title: item.title.trim() || `Imported task ${item.id}`,
        description: 'Imported from JSONPlaceholder sample tasks.',
        category: 'Other',
        priority: 'medium',
        status: item.completed ? 'done' : 'todo',
        dueDate: '',
        importSource: 'jsonplaceholder',
        sourceId: Number(item.id),
      }));

    if (newTasks.length === 0) {
      showToast('These sample tasks are already on your board.');
      return;
    }

    tasks.push(...newTasks);
    saveTasks();
    render();
    showToast(`${newTasks.length} sample ${newTasks.length === 1 ? 'task' : 'tasks'} imported.`);
  } catch (error) {
    console.warn('Sample tasks could not be imported.', error);
    showToast('Import failed. Check your connection and try again.');
  } finally {
    importButton.disabled = false;
    importButton.querySelector('span').textContent = 'Import Sample Tasks';
  }
}

function validateTaskForm(form) {
  const titleField = form.querySelector('[name="title"]');
  titleField.setCustomValidity('');
  if (!titleField.value.trim()) {
    titleField.setCustomValidity('Please enter a task title.');
    titleField.reportValidity();
    titleField.focus();
    return false;
  }

  const dateField = form.querySelector('[name="dueDate"]');
  dateField.setCustomValidity('');
  if (dateField.value && (!dateField.validity.valid || !isValidDueDate(dateField.value))) {
    dateField.setCustomValidity('Please enter a valid due date.');
    dateField.reportValidity();
    dateField.focus();
    return false;
  }

  return true;
}

function addTask(event) {
  event.preventDefault();
  if (!validateTaskForm(taskForm)) return;

  const formData = new FormData(taskForm);
  tasks.push({
    id: nextTaskId++,
    title: formData.get('title').trim(),
    description: formData.get('description').trim(),
    category: validCategories.includes(formData.get('category'))
      ? formData.get('category')
      : 'Other',
    priority: validPriorities.includes(formData.get('priority'))
      ? formData.get('priority')
      : 'medium',
    status: 'todo',
    dueDate: formData.get('dueDate'),
  });

  saveTasks();
  taskForm.reset();
  render();
  showToast('Task added to To Do.');
  titleInput.focus();
}

function openEditDialog(task) {
  editTaskForm.elements.namedItem('task-id').value = task.id;
  editTaskForm.elements.namedItem('title').value = task.title;
  editTaskForm.elements.namedItem('description').value = task.description;
  const categoryField = editTaskForm.elements.namedItem('category');
  if (!validCategories.includes(task.category) && !categoryField.querySelector(`option[value="${CSS.escape(task.category)}"]`)) {
    categoryField.add(new Option(task.category, task.category));
  }
  categoryField.value = task.category;
  editTaskForm.elements.namedItem('priority').value = task.priority;
  editTaskForm.elements.namedItem('dueDate').value = task.dueDate;
  editTaskForm.elements.namedItem('title').setCustomValidity('');
  taskDialog.showModal();
  editTaskForm.elements.namedItem('title').focus();
}

function editTask(event) {
  event.preventDefault();
  if (!validateTaskForm(editTaskForm)) return;

  const formData = new FormData(editTaskForm);
  const task = tasks.find((item) => item.id === Number(formData.get('task-id')));
  if (!task) return;

  task.title = formData.get('title').trim();
  task.description = formData.get('description').trim();
  const selectedCategory = formData.get('category');
  if (validCategories.includes(selectedCategory)) task.category = selectedCategory;
  task.priority = validPriorities.includes(formData.get('priority'))
    ? formData.get('priority')
    : 'medium';
  task.dueDate = formData.get('dueDate');

  saveTasks();
  render();
  taskDialog.close();
  showToast('Task changes saved.');
}

taskForm.addEventListener('submit', addTask);
editTaskForm.addEventListener('submit', editTask);
searchInput.addEventListener('input', render);
searchClearButton.addEventListener('click', () => {
  searchInput.value = '';
  render();
  searchInput.focus();
});
importButton.addEventListener('click', importSampleTasks);

document.querySelectorAll('.task-form, .dialog-form').forEach((form) => {
  form.addEventListener('input', (event) => {
    if (event.target.name === 'title') event.target.setCustomValidity('');
  });
});

board.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action][data-id]');
  if (!button || button.disabled || !board.contains(button)) return;

  const task = tasks.find((item) => item.id === Number(button.dataset.id));
  if (!task) return;

  if (button.dataset.action === 'edit') {
    openEditDialog(task);
    return;
  }

  if (button.dataset.action === 'delete') {
    if (!window.confirm(`Delete “${task.title}” from this board?`)) return;
    tasks.splice(tasks.indexOf(task), 1);
    saveTasks();
    render();
    return;
  }

  const currentIndex = statuses.indexOf(task.status);
  const direction = button.dataset.action === 'move-left' ? -1 : 1;
  const nextStatus = statuses[currentIndex + direction];
  if (!nextStatus) return;

  task.status = nextStatus;
  saveTasks();
  render();
});

board.addEventListener('dragstart', (event) => {
  const card = event.target.closest('.task-card[data-id]');
  if (!card || !board.contains(card) || !event.dataTransfer) return;

  const task = tasks.find((item) => String(item.id) === card.dataset.id);
  if (!task || !statuses.includes(task.status)) {
    event.preventDefault();
    return;
  }

  draggedTaskId = String(task.id);
  event.dataTransfer.effectAllowed = 'move';
  event.dataTransfer.setData('text/plain', draggedTaskId);
  card.classList.add('is-dragging');
});

board.addEventListener('dragover', (event) => {
  const column = event.target.closest('.board-column[data-status]');
  const task = tasks.find((item) => String(item.id) === draggedTaskId);
  if (!column || !board.contains(column) || !statuses.includes(column.dataset.status) || !task) return;

  event.preventDefault();
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
  clearDropHighlights();
  column.classList.add('is-drag-over');
});

board.addEventListener('dragleave', (event) => {
  const column = event.target.closest('.board-column[data-status]');
  if (!column || !board.contains(column)) return;
  if (event.relatedTarget && column.contains(event.relatedTarget)) return;
  column.classList.remove('is-drag-over');
});

board.addEventListener('drop', (event) => {
  const column = event.target.closest('.board-column[data-status]');
  if (!column || !board.contains(column)) return;

  event.preventDefault();
  const droppedTaskId = event.dataTransfer?.getData('text/plain');
  const taskId = droppedTaskId || draggedTaskId;
  const targetStatus = column.dataset.status;
  const task = tasks.find((item) => String(item.id) === taskId);

  clearDragHighlights();
  if (
    !task ||
    taskId !== draggedTaskId ||
    !statuses.includes(task.status) ||
    !statuses.includes(targetStatus) ||
    task.status === targetStatus
  ) {
    draggedTaskId = null;
    return;
  }

  task.status = targetStatus;
  draggedTaskId = null;
  saveTasks();
  render();
  showToast(`Task moved to ${targetStatus === 'todo' ? 'To Do' : targetStatus === 'doing' ? 'In Progress' : 'Done'}.`);
});

board.addEventListener('dragend', () => {
  draggedTaskId = null;
  clearDragHighlights();
});

function clearDragHighlights() {
  clearDropHighlights();
  board.querySelectorAll('.is-dragging').forEach((card) => {
    card.classList.remove('is-dragging');
  });
}

function clearDropHighlights() {
  board.querySelectorAll('.is-drag-over').forEach((column) => {
    column.classList.remove('is-drag-over');
  });
}

document.querySelector('.dialog-close').addEventListener('click', () => taskDialog.close());
document.querySelector('.dialog-cancel').addEventListener('click', () => taskDialog.close());

taskDialog.addEventListener('click', (event) => {
  if (event.target === taskDialog) taskDialog.close();
});

taskDialog.addEventListener('close', () => titleInput.focus());

render();
if (storageRecoveryMessage) showToast(storageRecoveryMessage);
