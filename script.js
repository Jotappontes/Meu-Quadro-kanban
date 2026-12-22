// dados da aplicação , tarefas do quadro kanban
let tasks = JSON.parse(localStorage.getItem('kanban_tasks')) || [
    { id: '1', title: 'Estudar JavaScript', description: 'Revisar conceitos de DOM, arrays e eventos.', status: 'todo' },
    { id: '2', title: 'Montar Quadro Kanban', description: 'Criar HTML, CSS e JS do projeto Kanban.', status: 'doing' },
    { id: '3', title: 'Configurar Ambiente', description: 'Instalar VS Code e extensões.', status: 'done' }
];

const todoList = document.getElementById('todo-list');
const doingList = document.getElementById('doing-list');
const doneList = document.getElementById('done-list');

const countTodo = document.getElementById('count-todo');
const countDoing = document.getElementById('count-doing');
const countDone = document.getElementById('count-done');

const modal = document.getElementById('task-modal');
const openModalBtn = document.getElementById('open-modal-btn');
const closeModalBtn = document.getElementById('close-modal-btn');
const taskForm = document.getElementById('task-form');
const modalTitle = document.getElementById('modal-title');
const taskIdInput = document.getElementById('task-id');
const taskTitleInput = document.getElementById('task-title');
const taskDescInput = document.getElementById('task-description');

function renderTasks() {
    todoList.innerHTML = '';
    doingList.innerHTML = '';
    doneList.innerHTML = '';

    let cTodo = 0;
    let cDoing = 0;
    let cDone = 0;

    tasks.forEach(task => {
        const card = document.createElement('div');
        card.classList.add('task-card');
        card.setAttribute('draggable', 'true');
        card.setAttribute('data-id', task.id);

        card.innerHTML = `
            <h4>${escapeHTML(task.title)}</h4>
            <p>${escapeHTML(task.description || 'Sem descrição')}</p>
            <div class="task-actions">
                <button class="btn-edit" onclick="openEditModal('${task.id}')" title="Editar">✏️</button>
                <button class="btn-delete" onclick="deleteTask('${task.id}')" title="Excluir">🗑️</button>
            </div>
        `;

        card.addEventListener('dragstart', (e) => {
            card.classList.add('dragging');
            e.dataTransfer.setData('text/plain', task.id);
        });

        card.addEventListener('dragend', () => {
            card.classList.remove('dragging');
            document.querySelectorAll('.task-list').forEach(list => list.classList.remove('drag-over'));
        });

        if (task.status === 'todo') {
            todoList.appendChild(card);
            cTodo++;
        } else if (task.status === 'doing') {
            doingList.appendChild(card);
            cDoing++;
        } else if (task.status === 'done') {
            doneList.appendChild(card);
            cDone++;
        }
    });

    countTodo.textContent = cTodo;
    countDoing.textContent = cDoing;
    countDone.textContent = cDone;

    saveToLocalStorage();
}

const columns = [todoList, doingList, doneList];

columns.forEach(column => {
    column.addEventListener('dragover', (e) => {
        e.preventDefault();
        column.classList.add('drag-over');
    });

    column.addEventListener('dragleave', () => {
        column.classList.remove('drag-over');
    });

    column.addEventListener('drop', (e) => {
        e.preventDefault();
        column.classList.remove('drag-over');

        const taskId = e.dataTransfer.getData('text/plain');
        
        let newStatus = 'todo';
        if (column.id === 'doing-list') newStatus = 'doing';
        if (column.id === 'done-list') newStatus = 'done';

        const task = tasks.find(t => t.id === taskId);
        if (task) {
            task.status = newStatus;
            renderTasks();
        }
    });
});

function saveToLocalStorage() {
    localStorage.setItem('kanban_tasks', JSON.stringify(tasks));
}

openModalBtn.addEventListener('click', () => {
    modalTitle.textContent = 'Adicionar Nova Tarefa';
    taskIdInput.value = '';
    taskTitleInput.value = '';
    taskDescInput.value = '';
    modal.classList.remove('hidden');
});

closeModalBtn.addEventListener('click', () => {
    modal.classList.add('hidden');
});

modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.add('hidden');
    }
});

taskForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const id = taskIdInput.value;
    const title = taskTitleInput.value.trim();
    const description = taskDescInput.value.trim();

    if (!title) return;

    if (id) {
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.title = title;
            task.description = description;
        }
    } else {
        const newTask = {
            id: Date.now().toString(),
            title,
            description,
            status: 'todo'
        };
        tasks.push(newTask);
    }

    modal.classList.add('hidden');
    renderTasks();
});

function openEditModal(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    modalTitle.textContent = 'Editar Tarefa';
    taskIdInput.value = task.id;
    taskTitleInput.value = task.title;
    taskDescInput.value = task.description;
    
    modal.classList.remove('hidden');
}

function deleteTask(id) {
    if (confirm('Tem certeza que deseja excluir esta tarefa?')) {
        tasks = tasks.filter(t => t.id !== id);
        renderTasks();
    }
}

function escapeHTML(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

renderTasks();
