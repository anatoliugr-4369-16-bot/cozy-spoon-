// Admin panel vanilla JS using localStorage
(function () {
  const AUTH_KEY = "admin_auth";
  const MENU_KEY = "admin_menu";
  const ORDERS_KEY = "admin_orders";
  const REVIEWS_KEY = "admin_reviews";
  const CONTACTS_KEY = "admin_contacts";

  // Helpers
  const qs = (s, el = document) => el.querySelector(s);
  const qsa = (s, el = document) => Array.from(el.querySelectorAll(s));
  const uid = () =>
    Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  // In-page confirmation dialog to avoid browser confirm (which shows origin)
  function showConfirm(message) {
    return new Promise((resolve) => {
      const overlay = document.createElement("div");
      overlay.className = "confirm-overlay";

      const box = document.createElement("div");
      box.className = "confirm-box";

      const p = document.createElement("p");
      p.textContent = message;

      const actions = document.createElement("div");
      actions.className = "confirm-actions";

      const yes = document.createElement("button");
      yes.className = "btn";
      yes.textContent = "Yes";
      const no = document.createElement("button");
      no.className = "btn ghost";
      no.textContent = "Cancel";

      actions.appendChild(no);
      actions.appendChild(yes);
      box.appendChild(p);
      box.appendChild(actions);
      overlay.appendChild(box);
      document.body.appendChild(overlay);

      yes.addEventListener("click", () => {
        document.body.removeChild(overlay);
        resolve(true);
      });
      no.addEventListener("click", () => {
        document.body.removeChild(overlay);
        resolve(false);
      });
    });
  }

  // Seed sample data if missing
  function seed() {
    if (!localStorage.getItem(MENU_KEY)) {
      const sample = [
        {
          id: uid(),
          name: "Doro Wat",
          price: "350 ETB",
          category: "Ethiopian",
          image: "",
          desc: "Spicy chicken stew",
        },
        {
          id: uid(),
          name: "Injera (Plate)",
          price: "100 ETB",
          category: "Ethiopian",
          image: "",
          desc: "Served traditional",
        },
        {
          id: uid(),
          name: "Steak Special",
          price: "650 ETB",
          category: "International",
          image: "",
          desc: "Grilled to order",
        },
        {
          id: uid(),
          name: "Coffee",
          price: "80 ETB",
          category: "Drinks",
          image: "",
          desc: "Addis special",
        },
      ];
      localStorage.setItem(MENU_KEY, JSON.stringify(sample));
    }
    if (!localStorage.getItem(ORDERS_KEY)) {
      const sample = [
        {
          id: uid(),
          items: [{ name: "Doro Wat", quantity: 1 }],
          status: "Pending",
          customer: "Ali",
          total: 350,
        },
      ];
      localStorage.setItem(ORDERS_KEY, JSON.stringify(sample));
    }
    if (!localStorage.getItem(REVIEWS_KEY)) {
      const sample = [
        {
          id: uid(),
          name: "Maya",
          text: "Lovely food!",
          rating: 5,
          date: new Date().toLocaleString(),
        },
      ];
      localStorage.setItem(REVIEWS_KEY, JSON.stringify(sample));
    }
    if (!localStorage.getItem(CONTACTS_KEY)) {
      const sample = [
        {
          id: uid(),
          name: "Gebru",
          email: "gebru@example.com",
          subject: "Catering",
          message: "Hi, do you offer catering?",
          date: new Date().toLocaleString(),
        },
      ];
      localStorage.setItem(CONTACTS_KEY, JSON.stringify(sample));
    }
  }

  // Auth guard
  function ensureAuth() {
    if (!localStorage.getItem(AUTH_KEY)) {
      window.location.href = "/admin/index.html";
    }
  }

  // Logout — attach after DOM ready to ensure button exists and always redirect to admin login
  function attachLogout() {
    const logoutBtn = qs("#logoutBtn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", (e) => {
        // clear auth and redirect to admin login
        try {
          localStorage.removeItem(AUTH_KEY);
          localStorage.removeItem("admin_auth_ts");
        } catch (err) {
          console.error("Error clearing auth", err);
        }
        // use replace so history doesn't keep the protected page
        window.location.replace("/");
      });
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", attachLogout);
  } else {
    attachLogout();
  }

  // Tab behavior
  qsa(".tab").forEach((t) =>
    t.addEventListener("click", (e) => {
      qsa(".tab").forEach((x) => x.classList.remove("active"));
      t.classList.add("active");
      const tab = t.dataset.tab;
      qsa(".panel").forEach((p) => p.classList.remove("active"));
      qs("#" + tab).classList.add("active");
    }),
  );

  // Menu management
  let _menuFilter = null;
  let _menuFilterIndex = 0;

  function renderMenuItems(items, singleIndex = -1) {
    const list = qs("#menuList");
    list.innerHTML = "";

    if (items.length === 0) {
      list.textContent = "No items found.";
      return;
    }

    const toShow = singleIndex >= 0 ? [items[singleIndex]] : items;

    toShow.forEach((it) => {
      const div = document.createElement("div");
      div.className = "item";
      const img = document.createElement("div");
      img.style.width = "64px";
      img.style.height = "64px";
      img.style.background = "#1a1a1a";
      img.style.borderRadius = "6px";
      img.textContent = it.image ? "" : "";
      const meta = document.createElement("div");
      meta.className = "meta";
      meta.innerHTML = `<div><strong>${it.name}</strong> <span class='small'>${it.price}</span></div><div class='small'>${it.category} • ${it.desc || ""}</div>`;
      const actions = document.createElement("div");
      actions.className = "actions";
      const edit = document.createElement("button");
      edit.className = "btn ghost small";
      edit.textContent = "Edit";
      const del = document.createElement("button");
      del.className = "btn ghost small";
      del.textContent = "Delete";
      edit.addEventListener("click", () => populateEdit(it));
      del.addEventListener("click", async () => {
        const ok = await showConfirm("Delete item?");
        if (ok) {
          deleteMenu(it.id);
        }
      });
      actions.appendChild(edit);
      actions.appendChild(del);
      div.appendChild(img);
      div.appendChild(meta);
      div.appendChild(actions);
      list.appendChild(div);
    });

    // If filtered and multiple matches exist, add navigation controls
    if (_menuFilter && items.length > 1) {
      const nav = document.createElement("div");
      nav.style.display = "flex";
      nav.style.gap = "8px";
      nav.style.marginTop = "8px";

      const prev = document.createElement("button");
      prev.className = "btn ghost small";
      prev.textContent = "Prev";
      prev.addEventListener("click", () => {
        const arr = JSON.parse(localStorage.getItem(MENU_KEY) || "[]").filter(
          (x) => x.category === _menuFilter,
        );
        _menuFilterIndex = (_menuFilterIndex - 1 + arr.length) % arr.length;
        renderMenuItems(arr, _menuFilterIndex);
      });

      const next = document.createElement("button");
      next.className = "btn ghost small";
      next.textContent = "Next";
      next.addEventListener("click", () => {
        const arr = JSON.parse(localStorage.getItem(MENU_KEY) || "[]").filter(
          (x) => x.category === _menuFilter,
        );
        _menuFilterIndex = (_menuFilterIndex + 1) % arr.length;
        renderMenuItems(arr, _menuFilterIndex);
      });

      nav.appendChild(prev);
      nav.appendChild(next);
      list.appendChild(nav);
    }
  }

  function loadMenu(filter = null) {
    const m = JSON.parse(localStorage.getItem(MENU_KEY) || "[]");
    if (!filter) {
      _menuFilter = null;
      _menuFilterIndex = 0;
      renderMenuItems(m);
    } else {
      _menuFilter = filter;
      const arr = m.filter((x) => x.category === filter);
      _menuFilterIndex = 0;
      renderMenuItems(arr, arr.length ? 0 : -1);
    }
  }

  function saveMenu(data) {
    localStorage.setItem(MENU_KEY, JSON.stringify(data));
    loadMenu();
  }
  function addMenu(item) {
    const m = JSON.parse(localStorage.getItem(MENU_KEY) || "[]");
    m.unshift(item);
    saveMenu(m);
  }
  function updateMenu(id, payload) {
    const m = JSON.parse(localStorage.getItem(MENU_KEY) || "[]").map((x) =>
      x.id === id ? { ...x, ...payload } : x,
    );
    saveMenu(m);
  }
  function deleteMenu(id) {
    const m = JSON.parse(localStorage.getItem(MENU_KEY) || "[]").filter(
      (x) => x.id !== id,
    );
    saveMenu(m);
  }

  function populateEdit(item) {
    editId = item.id;
    qs("#m_name").value = item.name;
    qs("#m_price").value = item.price;
    qs("#m_category").value = item.category || "Ethiopian";
    qs("#m_image").value = item.image || "";
    qs("#m_desc").value = item.desc || "";
    qs("#menuForm button").textContent = "Save";
  }
  menuForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const newItem = {
      id: editId || uid(),
      name: qs("#m_name").value.trim(),
      price: qs("#m_price").value.trim(),
      category: qs("#m_category").value,
      image: qs("#m_image").value.trim(),
      desc: qs("#m_desc").value.trim(),
    };
    if (editId) {
      updateMenu(editId, newItem);
    } else {
      addMenu(newItem);
    }
    resetMenuForm();
  });

  // when category select in the menu form changes, filter the menu list
  const mCategory = qs("#m_category");
  if (mCategory) {
    mCategory.addEventListener("change", (e) => {
      const val = e.target.value;
      if (val) loadMenu(val);
      else loadMenu();
    });
  }

  // Orders
  function loadOrders() {
    const list = qs("#ordersList");
    list.innerHTML = "";
    const items = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
    items.forEach((o) => {
      const div = document.createElement("div");
      div.className = "item";
      const meta = document.createElement("div");
      meta.className = "meta";
      meta.innerHTML = `<div><strong>Order #${o.id}</strong> <span class='small'>${o.customer || "Guest"}</span></div>
        <div class='small'>Items: ${o.items.map((i) => i.name + (i.quantity ? " x" + i.quantity : "")).join(", ")}</div>`;
      const actions = document.createElement("div");
      actions.className = "actions";
      const sel = document.createElement("select");
      ["Pending", "Preparing", "Ready", "Delivered"].forEach((s) => {
        const op = document.createElement("option");
        op.value = s;
        op.textContent = s;
        if (s === o.status) op.selected = true;
        sel.appendChild(op);
      });
      sel.addEventListener("change", () => updateOrderStatus(o.id, sel.value));
      actions.appendChild(sel);
      div.appendChild(meta);
      div.appendChild(actions);
      list.appendChild(div);
    });
  }
  function updateOrderStatus(id, status) {
    const arr = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]").map((x) =>
      x.id === id ? { ...x, status } : x,
    );
    localStorage.setItem(ORDERS_KEY, JSON.stringify(arr));
    loadOrders();
  }

  // Reviews
  function loadReviews() {
    const list = qs("#reviewsList");
    list.innerHTML = "";
    const items = JSON.parse(localStorage.getItem(REVIEWS_KEY) || "[]");
    items.forEach((r) => {
      const div = document.createElement("div");
      div.className = "item";
      const meta = document.createElement("div");
      meta.className = "meta";
      meta.innerHTML = `<div><strong>${r.name}</strong> <span class='small'>${r.rating}★ • ${r.date || ""}</span></div><div class='small message-body'>${r.text}</div>`;
      const actions = document.createElement("div");
      actions.className = "actions";
      const del = document.createElement("button");
      del.className = "btn ghost small";
      del.textContent = "Delete";
      del.addEventListener("click", async () => {
        const ok = await showConfirm("Delete review?");
        if (ok) {
          deleteReview(r.id);
        }
      });
      actions.appendChild(del);
      div.appendChild(meta);
      div.appendChild(actions);
      list.appendChild(div);
    });
  }
  function deleteReview(id) {
    const arr = JSON.parse(localStorage.getItem(REVIEWS_KEY) || "[]").filter(
      (x) => x.id !== id,
    );
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(arr));
    loadReviews();
  }

  // Initialize panel
  function init() {
    ensureAuth();
    seed();
    loadMenu();
    loadOrders();
    loadReviews();
    loadContacts();
  }

  // Contacts / Get In Touch
  function loadContacts() {
    const list = qs("#messagesList");
    list.innerHTML = "";
    const items = JSON.parse(localStorage.getItem(CONTACTS_KEY) || "[]");
    items.forEach((m) => {
      const div = document.createElement("div");
      div.className = "item";
      const meta = document.createElement("div");
      meta.className = "meta";
      meta.innerHTML = `<div><strong>${m.name}</strong> <span class='small'>${m.email} • ${m.subject || ""} • ${m.date || ""}</span></div><div class='small message-body'>${m.message}</div>`;
      const actions = document.createElement("div");
      actions.className = "actions";
      const del = document.createElement("button");
      del.className = "btn ghost small";
      del.textContent = "Delete";
      del.addEventListener("click", async () => {
        const ok = await showConfirm("Delete message?");
        if (ok) {
          deleteContact(m.id);
        }
      });
      actions.appendChild(del);
      div.appendChild(meta);
      div.appendChild(actions);
      list.appendChild(div);
    });
  }
  function deleteContact(id) {
    const arr = JSON.parse(localStorage.getItem(CONTACTS_KEY) || "[]").filter(
      (x) => x.id !== id,
    );
    localStorage.setItem(CONTACTS_KEY, JSON.stringify(arr));
    loadContacts();
  }

  // Run init on dashboard only
  if (location.pathname.endsWith("/admin/dashboard.html")) {
    init();
  }

  // Expose for debugging
  window._admin = { seed, loadMenu, loadOrders, loadReviews };
})();
