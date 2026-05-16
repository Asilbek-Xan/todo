const Base_Url = "https://nehacij243.pythonanywhere.com/api/v1";

const todoWrap = document.querySelector(".todo-list");

const segBtns = document.querySelectorAll(".seg-btn");
const searchInput = document.querySelector("[data-field='search']");
const sortSelect = document.querySelector("[data-field='sort']");

const refreshBtn = document.querySelector("[data-action='refresh']");

const statCount = document.querySelector("[data-stat='count']");
const statDone = document.querySelector("[data-stat='done']");
const statActive = document.querySelector("[data-stat='active']");

const prevBtn = document.querySelector("[data-action='prev']");
const nextBtn = document.querySelector("[data-action='next']");
const currentPageEl = document.querySelector("[data-page='current']");
const totalPageEl = document.querySelector("[data-page='total']");

const emptyState = document.querySelector("[data-state='empty']");
const todoTitle = document.querySelector("#todoTitle");
const todoDesc = document.querySelector("#todoDesc");
const addTodo = document.querySelector("#addTodo");
const clearTodo = document.querySelector("#clearTodo");

const createModal = document.querySelector("#createModal");
const createTitleIn = document.querySelector("#createTitle");
const createDescIn = document.querySelector("#createDesc");
const saveCreate = document.querySelector("#saveCreate");
const closeCreate = document.querySelector("#closeCreate");
const openCreateBtn = document.querySelector("[data-action='open-create']");

const editModal = document.querySelector("#editModal");
const editTitle = document.querySelector("#editTitle");
const editDesc = document.querySelector("#editDesc");
const saveEdit = document.querySelector("#saveEdit");
const closeEdit = document.querySelector("#closeEdit");

const deleteModal = document.querySelector("#deleteModal");
const confirmDelete = document.querySelector("#confirmDelete");
const closeDelete = document.querySelector("#closeDelete");

let editId = null;
let deleteId = null;
let allTodos = [];
let currentFilter = "all";
let currentSort = "newest";
let currentSearch = "";
let page = 1;
const PAGE_SIZE = 5;


function updateStats(data) {
  const done = data.filter((t) => t.completed).length;
  statCount.textContent = data.length;
  statDone.textContent = done;
  statActive.textContent = data.length - done;
}

function getFiltered() {
  let result = [...allTodos];

  if (currentFilter === "active") result = result.filter((t) => !t.completed);
  if (currentFilter === "completed") result = result.filter((t) => t.completed);

  if (currentSearch.trim()) {
    result = result.filter((t) =>
      t.title.toLowerCase().includes(currentSearch.toLowerCase())
    );
  }

  if (currentSort === "newest") {
    result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  } else if (currentSort === "oldest") {
    result.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  } else if (currentSort === "az") {
    result.sort((a, b) => a.title.localeCompare(b.title));
  } else if (currentSort === "za") {
    result.sort((a, b) => b.title.localeCompare(a.title));
  }

  return result;
}

function getPaged(data) {
  const total = Math.ceil(data.length / PAGE_SIZE) || 1;
  if (page > total) page = total;

  currentPageEl.textContent = page;
  totalPageEl.textContent = total;

  prevBtn.disabled = page === 1;
  nextBtn.disabled = page === total;

  const start = (page - 1) * PAGE_SIZE;
  return data.slice(start, start + PAGE_SIZE);
}

function UpdateUi() {
  const filtered = getFiltered();
  const paged = getPaged(filtered);

  todoWrap.innerHTML = "";

  if (paged.length === 0) {
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;

  paged.forEach((todos) => {
    let { completed, created_at, description, title, id } = todos;

    todoWrap.innerHTML += `
      <li class="todo-item ${completed ? "is-done" : ""}">
<button 
  class="check ${completed ? "is-checked" : ""}" 
  type="button"
  onclick='toggleComplete(${JSON.stringify(todos)})'
>          <span class="check-icon">${completed ? "✓" : ""}</span>
        </button>
        <div class="todo-content">
          <div class="todo-top">
            <h3 class="todo-title">${title}</h3>
            <span class="badge ${completed ? "badge-done" : "badge-active"}">
              ${completed ? "Completed" : "Active"}
            </span>
          </div>
          <p class="todo-desc">${description}</p>
          <div class="meta">
            <span class="meta-item">
              <span class="meta-label">ID:</span>
              <span class="meta-value">${id}</span>
            </span>
            <span class="meta-item">
              <span class="meta-label">Created:</span>
              <span class="meta-value">${created_at}</span>
            </span>
          </div>
        </div>
        <div class="todo-actions">
          <button class="icon-btn" onclick='openEditModal(${JSON.stringify(todos)})'>✎</button>
          <button class="icon-btn danger" onclick='openDeleteModal(${id})'>🗑</button>
        </div>
      </li>
    `;
  });
}

async function getTodos() {
  try {
    let url = Base_Url + "/tasks/";
    let results = [];

    while (url) {
      const response = await fetch(url);
      if (!response.ok) throw new Error("xatolik yuz berdi");
      const data = await response.json();
      results = [...results, ...data.data.results];
      url = data.data.next;
    }

    allTodos = results;
    updateStats(allTodos);
    UpdateUi();
  } catch (error) {
    console.log(error);
  }
}

getTodos();

      refreshBtn.addEventListener("click", () => {
  page = 1;
  getTodos();
});

segBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    segBtns.forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    currentFilter = btn.dataset.filter;
    page = 1;
    UpdateUi();
  });
});


searchInput.addEventListener("input", (e) => {
  currentSearch = e.target.value;
  page = 1;
  UpdateUi();
});

sortSelect.addEventListener("change", (e) => {
  currentSort = e.target.value;
  page = 1;
  UpdateUi();
});

// ================= PAGINATION =================

prevBtn.addEventListener("click", () => {
  if (page > 1) { page--; UpdateUi(); }
});

nextBtn.addEventListener("click", () => {
  page++; UpdateUi();
});


async function createTodo(title, description) {
  try {
    const res = await fetch(Base_Url + "/tasks/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, completed: false }),
    });
    if (!res.ok) throw new Error();
    page = 1;
    getTodos();
  } catch {
    showToast("Xatolik yuz berdi!", "error");
  }
}

addTodo.addEventListener("click", async (e) => {
  e.preventDefault();
  const title = todoTitle.value.trim();
  const description = todoDesc.value.trim();
if (!title || !description) {
  showToast("Barcha maydonlarni to'ldiring!", "error");
  return;
}
  addTodo.textContent = "Saqlanmoqda...";
  addTodo.disabled = true;

  await createTodo(title, description);

  todoTitle.value = "";
  todoDesc.value = "";
  addTodo.textContent = "Add";
  addTodo.disabled = false;
});

clearTodo.addEventListener("click", () => {
  todoTitle.value = "";
  todoDesc.value = "";
});

// ================= CREATE MODAL =================

openCreateBtn.addEventListener("click", () => {
  createModal.classList.remove("hidden");
  createTitleIn.focus();
});

closeCreate.addEventListener("click", () => {
  createModal.classList.add("hidden");
  createTitleIn.value = "";
  createDescIn.value = "";
});

createModal.addEventListener("click", (e) => {
  if (e.target === createModal) {
    createModal.classList.add("hidden");
    createTitleIn.value = "";
    createDescIn.value = "";
  }
});

saveCreate.addEventListener("click", async () => {
  const title = createTitleIn.value.trim();
  const description = createDescIn.value.trim();
  if (!title) { createTitleIn.focus(); return; }if (!title || !description) {
  showToast("Barcha maydonlarni to'ldiring!", "error");

  if (!title) {
    createTitleIn.focus();
  } else {
    createDescIn.focus();
  }

  return;
}

  saveCreate.textContent = "Saqlanmoqda...";
  saveCreate.disabled = true;

  await createTodo(title, description);

  createModal.classList.add("hidden");
  createTitleIn.value = "";
  createDescIn.value = "";
  saveCreate.textContent = "Add";
  saveCreate.disabled = false;
});

// ================= EDIT MODAL =================

window.openEditModal = (todo) => {
  editModal.classList.remove("hidden");
  editTitle.value = todo.title;
  editDesc.value = todo.description;
  editId = todo.id;
};

closeEdit.addEventListener("click", () => {
  editModal.classList.add("hidden");
});

editModal.addEventListener("click", (e) => {
  if (e.target === editModal) editModal.classList.add("hidden");
});

saveEdit.addEventListener("click", async () => {
  const updatedTodo = {
    title: editTitle.value.trim(),
    description: editDesc.value.trim(),
    completed: false,
  };

  saveEdit.textContent = "Saqlanmoqda...";
  saveEdit.disabled = true;

  try {
    const response = await fetch(Base_Url + `/tasks/${editId}/`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedTodo),
    });

    if (response.ok) {
      editModal.classList.add("hidden");
      editTitle.value = "";
      editDesc.value = "";
      getTodos();
    }
  } catch (error) {
    showToast("Tahrirlashda xatolik!", "error");
  } finally {
    saveEdit.textContent = "Save";
    saveEdit.disabled = false;
  }
});

// ================= DELETE MODAL =================

window.openDeleteModal = (id) => {
  deleteId = id;
  deleteModal.classList.remove("hidden");
};

closeDelete.addEventListener("click", () => {
  deleteModal.classList.add("hidden");
  deleteId = null;
});

deleteModal.addEventListener("click", (e) => {
  if (e.target === deleteModal) {
    deleteModal.classList.add("hidden");
    deleteId = null;
  }
});

confirmDelete.addEventListener("click", async () => {
  confirmDelete.textContent = "O'chirilmoqda...";
  confirmDelete.disabled = true;

  try {
    const res = await fetch(Base_Url + `/tasks/${deleteId}/`, {
      method: "DELETE",
    });

    if (!res.ok) throw new Error();

    deleteModal.classList.add("hidden");
    deleteId = null;
    getTodos();
  } catch {
    showToast("O'chirishda xatolik yuz berdi!", "error");
  } finally {
    confirmDelete.textContent = "Yes, delete";
    confirmDelete.disabled = false;
  }
});


document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    createModal.classList.add("hidden");
    editModal.classList.add("hidden");
    deleteModal.classList.add("hidden");
    deleteId = null;
  }
});


window.toggleComplete = async (todo) => {
  try {
    const updatedTodo = {
      title: todo.title,
      description: todo.description,
      completed: !todo.completed,
    };

    await fetch(Base_Url + `/tasks/${todo.id}/`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updatedTodo),
    });

    getTodos();
  } catch (error) {
    console.log(error);
  }
};



function showToast(text, type = "success") {
  Toastify({
    text,
    duration: 3000,
    gravity: "top",
    position: "right",
    close: true,
    stopOnFocus: true,
    style: {
      background:
        type === "error"
          ? "#ef4444"
          : type === "success"
          ? "#22c55e"
          : "#5b7cfa",
      borderRadius: "12px",
    },
  }).showToast();
}