/* ==========================================================================
   ZenTodo - Application Controller & Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const todoForm = document.getElementById('todo-form');
  const todoInput = document.getElementById('todo-input');
  const todoList = document.getElementById('todo-list');
  const emptyState = document.getElementById('empty-state');
  const statsCounter = document.getElementById('stats-counter');
  const clearCompletedBtn = document.getElementById('clear-all-btn');

  // In-memory Array of Tasks
  let tasks = [];

  // Robust Storage Provider (Chrome Extension storage with localStorage fallback)
  const Storage = {
    isExtension: typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local,

    get: function(callback) {
      if (this.isExtension) {
        chrome.storage.local.get({ tasks: [] }, (result) => {
          callback(result.tasks);
        });
      } else {
        try {
          const stored = localStorage.getItem('zentodo_tasks');
          callback(stored ? JSON.parse(stored) : []);
        } catch (e) {
          console.error('Error reading from localStorage:', e);
          callback([]);
        }
      }
    },

    set: function(tasksList, callback) {
      if (this.isExtension) {
        chrome.storage.local.set({ tasks: tasksList }, () => {
          if (callback) callback();
        });
      } else {
        try {
          localStorage.setItem('zentodo_tasks', JSON.stringify(tasksList));
          if (callback) callback();
        } catch (e) {
          console.error('Error writing to localStorage:', e);
        }
      }
    },

    getTheme: function(callback) {
      if (this.isExtension) {
        chrome.storage.local.get({ theme: 'system' }, (result) => {
          callback(result.theme);
        });
      } else {
        try {
          const stored = localStorage.getItem('zentodo_theme');
          callback(stored || 'system');
        } catch (e) {
          console.error('Error reading theme from localStorage:', e);
          callback('system');
        }
      }
    },

    setTheme: function(themeValue, callback) {
      if (this.isExtension) {
        chrome.storage.local.set({ theme: themeValue }, () => {
          if (callback) callback();
        });
      } else {
        try {
          localStorage.setItem('zentodo_theme', themeValue);
          if (callback) callback();
        } catch (e) {
          console.error('Error writing theme to localStorage:', e);
        }
      }
    }
  };

  // Theme Manager to handle System/Light/Dark switching and persistence
  const ThemeManager = {
    currentTheme: 'system',
    buttons: {
      system: document.getElementById('theme-btn-system'),
      light: document.getElementById('theme-btn-light'),
      dark: document.getElementById('theme-btn-dark')
    },

    init: function() {
      // Load saved theme preference
      Storage.getTheme((theme) => {
        this.setTheme(theme);
      });

      // Add click listeners to switcher buttons
      Object.keys(this.buttons).forEach(themeName => {
        const btn = this.buttons[themeName];
        if (btn) {
          btn.addEventListener('click', () => {
            this.setTheme(themeName);
            Storage.setTheme(themeName);
          });
        }
      });
    },

    setTheme: function(theme) {
      this.currentTheme = theme;
      
      // Update HTML attribute
      document.documentElement.setAttribute('data-theme', theme);

      // Update button active state
      Object.keys(this.buttons).forEach(themeName => {
        const btn = this.buttons[themeName];
        if (btn) {
          if (themeName === theme) {
            btn.classList.add('active');
          } else {
            btn.classList.remove('active');
          }
        }
      });
    }
  };

  // Initialize Application
  function init() {
    ThemeManager.init();
    Storage.get((loadedTasks) => {
      tasks = loadedTasks;
      renderTasks();
      updateStats();
    });
  }

  // Sanitizes text to prevent XSS (Cross-Site Scripting)
  function sanitizeHTML(str) {
    const temp = document.createElement('div');
    temp.textContent = str;
    return temp.innerHTML;
  }

  // Update Footer Stats Counters
  function updateStats() {
    const activeCount = tasks.filter(t => !t.completed).length;
    statsCounter.textContent = `${activeCount} pendiente${activeCount !== 1 ? 's' : ''}`;
    
    // Toggle Empty State UI visibility
    if (tasks.length === 0) {
      emptyState.style.display = 'flex';
      todoList.style.display = 'none';
      clearCompletedBtn.style.display = 'none';
    } else {
      emptyState.style.display = 'none';
      todoList.style.display = 'flex';
      
      // Only show the clear button if there are completed tasks
      const hasCompleted = tasks.some(t => t.completed);
      clearCompletedBtn.style.display = hasCompleted ? 'flex' : 'none';
    }
  }

  // Render All Tasks to the DOM
  function renderTasks() {
    todoList.innerHTML = '';
    
    tasks.forEach(task => {
      const li = createTaskDOMElement(task);
      todoList.appendChild(li);
    });
  }

  // Helper to create the DOM structure of a single task item
  function createTaskDOMElement(task) {
    const li = document.createElement('li');
    li.className = `todo-item ${task.completed ? 'completed' : ''}`;
    li.dataset.id = task.id;

    // Drag Handle on the left
    const dragHandle = document.createElement('div');
    dragHandle.className = 'drag-handle';
    dragHandle.innerHTML = '<i class="fa-solid fa-grip-vertical"></i>';

    // Content group for one-click toggling
    const contentGroup = document.createElement('div');
    contentGroup.className = 'todo-content-group';
    
    const checkbox = document.createElement('div');
    checkbox.className = 'custom-checkbox';
    checkbox.innerHTML = '<i class="fa-solid fa-check"></i>';
    
    const textSpan = document.createElement('span');
    textSpan.className = 'todo-text';
    textSpan.innerHTML = sanitizeHTML(task.text);

    contentGroup.appendChild(checkbox);
    contentGroup.appendChild(textSpan);

    // Toggle complete on clicking the content area
    contentGroup.addEventListener('click', () => toggleTaskComplete(task.id));

    // One-Click Delete Button on the right
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.setAttribute('aria-label', 'Eliminar tarea');
    deleteBtn.innerHTML = '<i class="fa-regular fa-trash-can"></i>';
    
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation(); // Avoid triggering completion toggle
      deleteTaskWithAnimation(task.id, li);
    });

    // Make item draggable only when interacting with the handle
    li.draggable = false;
    
    dragHandle.addEventListener('mousedown', () => {
      li.draggable = true;
    });
    
    dragHandle.addEventListener('mouseup', () => {
      li.draggable = false;
    });

    dragHandle.addEventListener('mouseleave', () => {
      li.draggable = false;
    });

    // Drag events for visual styling
    li.addEventListener('dragstart', (e) => {
      li.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', task.id);
    });

    li.addEventListener('dragend', () => {
      li.classList.remove('dragging');
      li.draggable = false;
      saveNewOrder();
    });

    li.appendChild(dragHandle);
    li.appendChild(contentGroup);
    li.appendChild(deleteBtn);

    return li;
  }

  // Action: Add a New Task
  function addTask(text) {
    const cleanedText = text.trim();
    if (!cleanedText) return;

    const newTask = {
      id: Date.now().toString(),
      text: cleanedText,
      completed: false
    };

    // Insert before the first completed task, or push if none
    const firstCompletedIndex = tasks.findIndex(t => t.completed);
    if (firstCompletedIndex !== -1) {
      tasks.splice(firstCompletedIndex, 0, newTask);
    } else {
      tasks.push(newTask);
    }

    Storage.set(tasks, () => {
      // Create DOM element and insert it before the first completed DOM element or append
      const newLi = createTaskDOMElement(newTask);
      
      const completedElements = todoList.querySelectorAll('.todo-item.completed');
      if (completedElements.length > 0) {
        todoList.insertBefore(newLi, completedElements[0]);
      } else {
        todoList.appendChild(newLi);
      }
      
      // Auto scroll to the new task
      setTimeout(() => {
        newLi.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 50);

      updateStats();
    });
  }

  // Action: Toggle Completed State
  function toggleTaskComplete(taskId) {
    let toggledTask = null;
    
    tasks = tasks.map(task => {
      if (task.id === taskId) {
        toggledTask = { ...task, completed: !task.completed };
        return toggledTask;
      }
      return task;
    });

    if (!toggledTask) return;

    // Rearrange tasks: remove the toggled task and re-insert it
    tasks = tasks.filter(t => t.id !== taskId);
    
    if (toggledTask.completed) {
      // Move completed task to the bottom
      tasks.push(toggledTask);
    } else {
      // Move uncompleted task to the end of active tasks (before the first completed task)
      const firstCompletedIndex = tasks.findIndex(t => t.completed);
      if (firstCompletedIndex !== -1) {
        tasks.splice(firstCompletedIndex, 0, toggledTask);
      } else {
        tasks.push(toggledTask);
      }
    }

    Storage.set(tasks, () => {
      const taskEl = todoList.querySelector(`[data-id="${taskId}"]`);
      if (taskEl) {
        // Toggle class 'completed' immediately
        taskEl.classList.toggle('completed', toggledTask.completed);
        
        // Slide-out animation to smoothly reposition
        taskEl.classList.add('slide-out');
        
        setTimeout(() => {
          if (toggledTask.completed) {
            // Append to the bottom
            todoList.appendChild(taskEl);
          } else {
            // Insert before the first completed element, or prepend if none
            const completedElements = todoList.querySelectorAll('.todo-item.completed');
            if (completedElements.length > 0) {
              todoList.insertBefore(taskEl, completedElements[0]);
            } else {
              todoList.appendChild(taskEl);
            }
          }
          
          // Remove slide-out to trigger the slide-in animation
          taskEl.classList.remove('slide-out');
          
          // Restart CSS animation
          taskEl.style.animation = 'none';
          void taskEl.offsetWidth; // Force reflow
          taskEl.style.animation = '';
          
          updateStats();
        }, 300); // 300ms matches CSS slide-out animation duration
      } else {
        updateStats();
      }
    });
  }

  // Action: Delete Task with Slide-out Animation
  function deleteTaskWithAnimation(taskId, domElement) {
    // Add CSS class to trigger the transition
    domElement.classList.add('slide-out');

    // Wait for the slideOut CSS animation to finish (300ms defined in CSS)
    setTimeout(() => {
      tasks = tasks.filter(task => task.id !== taskId);
      Storage.set(tasks, () => {
        domElement.remove();
        updateStats();
      });
    }, 300);
  }

  // Action: Clear Completed Tasks
  function clearCompletedTasks() {
    const completedItems = todoList.querySelectorAll('.todo-item.completed');
    
    // Animate completed items sliding out simultaneously
    completedItems.forEach((el, index) => {
      setTimeout(() => {
        el.classList.add('slide-out');
      }, index * 40); // Slight stagger for delightful effect
    });

    // Wait for animation to finish then clear memory and DOM
    setTimeout(() => {
      tasks = tasks.filter(task => !task.completed);
      Storage.set(tasks, () => {
        completedItems.forEach(el => el.remove());
        updateStats();
      });
    }, (completedItems.length * 40) + 300);
  }

  // Action: Save Drag & Drop Order
  function saveNewOrder() {
    const reorderedTasks = [];
    const itemElements = todoList.querySelectorAll('.todo-item');
    
    itemElements.forEach(el => {
      const id = el.dataset.id;
      const foundTask = tasks.find(t => t.id === id);
      if (foundTask) {
        reorderedTasks.push(foundTask);
      }
    });
    
    tasks = reorderedTasks;
    Storage.set(tasks);
  }

  // Event Listeners
  todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    addTask(todoInput.value);
    todoInput.value = '';
    todoInput.focus();
  });

  clearCompletedBtn.addEventListener('click', clearCompletedTasks);

  // Dragover event on the list container to calculate insertions in real-time
  todoList.addEventListener('dragover', (e) => {
    e.preventDefault();
    const draggingItem = todoList.querySelector('.dragging');
    if (!draggingItem) return;
    
    const siblings = [...todoList.querySelectorAll('.todo-item:not(.dragging)')];
    
    const nextSibling = siblings.find(sibling => {
      const rect = sibling.getBoundingClientRect();
      const offset = e.clientY - rect.top - rect.height / 2;
      return offset < 0;
    });
    
    if (nextSibling) {
      todoList.insertBefore(draggingItem, nextSibling);
    } else {
      todoList.appendChild(draggingItem);
    }
  });

  // Initialize
  init();
});
