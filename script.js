const now = Date.now();
const minsAgo = (m) => now - m * 60 * 1000;
const daysAgo = (d) => now - d * 24 * 60 * 60 * 1000;

// 20 conversations array with required fields
const conversations = [
  { id: 1, name: "Aarav Nair", initials: "AN", color: "#2563eb", lastMessage: "Sent over the updated Figma wireframe.", time: minsAgo(4), unread: 2, online: true, pinned: true, group: false, archived: false },
  { id: 2, name: "Product Design Team", initials: "PD", color: "#7c3aed", lastMessage: "Meera: Can we review the mobile spacing today?", time: minsAgo(18), unread: 5, online: true, pinned: true, group: true, archived: false },
  { id: 3, name: "Diya Menon", initials: "DM", color: "#059669", lastMessage: "Thanks! Let's catch up after lunch.", time: minsAgo(42), unread: 0, online: true, pinned: false, group: false, archived: false },
  { id: 4, name: "Frontend Guild", initials: "FG", color: "#d97706", lastMessage: "Rohan: Pointer events fix is merged to main.", time: minsAgo(95), unread: 1, online: false, pinned: false, group: true, archived: false },
  { id: 5, name: "Karthik Varma", initials: "KV", color: "#dc2626", lastMessage: "Did you check the deployment logs on Netlify?", time: minsAgo(160), unread: 0, online: false, pinned: false, group: false, archived: false },
  { id: 6, name: "Sneha Krishnan", initials: "SK", color: "#0891b2", lastMessage: "I'll share the notes before the 4 PM call.", time: daysAgo(1), unread: 0, online: true, pinned: false, group: false, archived: false },
  { id: 7, name: "Weekend Trek Group", initials: "WT", color: "#16a34a", lastMessage: "Nikhil: Starting from Kochi at 5:30 AM!", time: daysAgo(1), unread: 3, online: false, pinned: false, group: true, archived: false },
  { id: 8, name: "Ananya Pillai", initials: "AP", color: "#db2777", lastMessage: "Looks super clean on my phone screen.", time: daysAgo(1), unread: 0, online: true, pinned: false, group: false, archived: false },
  { id: 9, name: "Vishnu Prasad", initials: "VP", color: "#4f46e5", lastMessage: "Let me know once the repo is public.", time: daysAgo(2), unread: 0, online: false, pinned: false, group: false, archived: false },
  { id: 10, name: "Sprint Planning", initials: "SP", color: "#0d9488", lastMessage: "Priya: Added Q4 milestones to the board.", time: daysAgo(3), unread: 0, online: false, pinned: false, group: true, archived: false },
  { id: 11, name: "Rahul Das", initials: "RD", color: "#ea580c", lastMessage: "Can you send the invoice PDF again?", time: daysAgo(4), unread: 1, online: false, pinned: false, group: false, archived: false },
  { id: 12, name: "Nandana Raj", initials: "NR", color: "#9333ea", lastMessage: "Coffee tomorrow morning near Infopark?", time: daysAgo(5), unread: 0, online: true, pinned: false, group: false, archived: false },
  { id: 13, name: "Marketing Sync", initials: "MS", color: "#0284c7", lastMessage: "Banner copy approved by the client.", time: daysAgo(6), unread: 0, online: false, pinned: false, group: true, archived: false },
  { id: 14, name: "Siddharth Menon", initials: "SM", color: "#65a30d", lastMessage: "Pushed the latest CSS tokens update.", time: daysAgo(7), unread: 0, online: false, pinned: false, group: false, archived: false },
  { id: 15, name: "DevOps Alerts", initials: "DA", color: "#e11d48", lastMessage: "Build #142 passed all Lighthouse checks.", time: daysAgo(8), unread: 0, online: false, pinned: false, group: true, archived: false },
  { id: 16, name: "Pooja Nair", initials: "PN", color: "#2563eb", lastMessage: "Happy birthday! Have a great year ahead.", time: daysAgo(10), unread: 0, online: true, pinned: false, group: false, archived: false },
  { id: 17, name: "Arjun Kurup", initials: "AK", color: "#475569", lastMessage: "Booked the conference room for Friday.", time: daysAgo(12), unread: 0, online: false, pinned: false, group: false, archived: false },
  { id: 18, name: "Alumni Meetup", initials: "AM", color: "#b45309", lastMessage: "45 people confirmed for Saturday evening.", time: daysAgo(14), unread: 0, online: false, pinned: false, group: true, archived: false },
  { id: 19, name: "Lakshmi Mohan", initials: "LM", color: "#0f766e", lastMessage: "Got the files, thank you so much!", time: daysAgo(18), unread: 0, online: false, pinned: false, group: false, archived: false },
  { id: 20, name: "Support Desk", initials: "SD", color: "#6d28d9", lastMessage: "Ticket #892 has been marked resolved.", time: daysAgo(21), unread: 0, online: false, pinned: false, group: false, archived: true }
];

// State
let activeFilter = "all";
let searchQuery = "";
let selectedChatId = null;
let showingArchived = false;
let openSwipeRow = null;

// DOM Elements
const appShell = document.getElementById("appShell");
const chatListEl = document.getElementById("chatList");
const searchInput = document.getElementById("searchInput");
const filterChips = document.querySelectorAll(".chip");
const archivedToggleBtn = document.getElementById("archivedToggleBtn");
const archivedCountEl = document.getElementById("archivedCount");
const previewName = document.getElementById("previewName");
const previewAvatar = document.getElementById("previewAvatar");
const previewSubtitle = document.getElementById("previewSubtitle");
const mobileBackBtn = document.getElementById("mobileBackBtn");
const newChatBtn = document.getElementById("newChatBtn");

// Format timestamps using Intl ("10:42", "Yesterday", or date)
function formatChatTime(timestamp) {
  const date = new Date(timestamp);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const isSameDay = (a, b) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  if (isSameDay(date, today)) {
    return new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).format(date);
  }

  if (isSameDay(date, yesterday)) {
    const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
    const label = rtf.format(-1, "day");
    return label.charAt(0).toUpperCase() + label.slice(1);
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short"
  }).format(date);
}

// Select conversation and clear unread count
function selectConversation(chat) {
  chat.unread = 0;
  selectedChatId = chat.id;

  previewName.textContent = chat.name;
  previewAvatar.textContent = chat.initials;
  previewAvatar.style.background = chat.color;
  previewAvatar.style.color = "#ffffff";
  previewSubtitle.textContent = chat.lastMessage;

  appShell.classList.add("mobile-chat-open");
  renderChats();
}

// Toggle Pin state
function togglePin(id) {
  const target = conversations.find((c) => c.id === id);
  if (!target) return;
  target.pinned = !target.pinned;
  openSwipeRow = null;
  renderChats();
}

// Toggle Archive state
function toggleArchive(id) {
  const target = conversations.find((c) => c.id === id);
  if (!target) return;
  target.archived = !target.archived;
  if (target.archived) target.pinned = false;
  openSwipeRow = null;
  renderChats();
}

// Pointer-event left swipe handler (works for both mouse and touch)
function attachSwipeHandlers(rowEl, itemEl, chat) {
  const maxReveal = 136;
  let startX = 0;
  let currentX = 0;
  let baseOffset = 0;
  let isDragging = false;
  let moved = false;

  itemEl.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;

    if (openSwipeRow && openSwipeRow !== itemEl) {
      openSwipeRow.style.transform = "translateX(0px)";
      openSwipeRow = null;
    }

    startX = e.clientX;
    currentX = startX;
    baseOffset = itemEl.dataset.open === "true" ? -maxReveal : 0;
    isDragging = true;
    moved = false;
    itemEl.classList.add("dragging");
    itemEl.setPointerCapture(e.pointerId);
  });

  itemEl.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    currentX = e.clientX;
    const delta = currentX - startX;

    if (Math.abs(delta) > 6) moved = true;

    const nextOffset = Math.max(-maxReveal, Math.min(0, baseOffset + delta));
    itemEl.style.transform = `translateX(${nextOffset}px)`;
  });

  const finishSwipe = (e) => {
    if (!isDragging) return;
    isDragging = false;
    itemEl.classList.remove("dragging");

    if (itemEl.hasPointerCapture(e.pointerId)) {
      itemEl.releasePointerCapture(e.pointerId);
    }

    const totalOffset = baseOffset + (currentX - startX);
    if (totalOffset < -55) {
      itemEl.style.transform = `translateX(-${maxReveal}px)`;
      itemEl.dataset.open = "true";
      openSwipeRow = itemEl;
    } else {
      itemEl.style.transform = "translateX(0px)";
      itemEl.dataset.open = "false";
      if (openSwipeRow === itemEl) openSwipeRow = null;
    }

    if (!moved) {
      selectConversation(chat);
    }
  };

  itemEl.addEventListener("pointerup", finishSwipe);
  itemEl.addEventListener("pointercancel", finishSwipe);
}

// Create single swipeable conversation element
function buildChatRow(chat) {
  const row = document.createElement("div");
  row.className = "swipe-row";
  row.setAttribute("role", "listitem");

  const actions = document.createElement("div");
  actions.className = "swipe-actions";

  const pinBtn = document.createElement("button");
  pinBtn.type = "button";
  pinBtn.className = "action-btn action-pin";
  pinBtn.innerHTML = `<i class="${chat.pinned ? "ri-unpin-line" : "ri-pushpin-line"}"></i><span>${chat.pinned ? "Unpin" : "Pin"}</span>`;
  pinBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    togglePin(chat.id);
  });

  const archiveBtn = document.createElement("button");
  archiveBtn.type = "button";
  archiveBtn.className = "action-btn action-archive";
  archiveBtn.innerHTML = `<i class="${chat.archived ? "ri-inbox-unarchive-line" : "ri-archive-line"}"></i><span>${chat.archived ? "Unarchive" : "Archive"}</span>`;
  archiveBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleArchive(chat.id);
  });

  actions.append(pinBtn, archiveBtn);

  const item = document.createElement("div");
  item.className = "chat-item";
  if (chat.unread > 0) item.classList.add("unread");
  if (chat.id === selectedChatId) item.classList.add("selected");

  item.innerHTML = `
    <div class="avatar-box" style="background:${chat.color}">
      ${chat.initials}
      ${chat.online ? '<span class="online-dot" aria-label="Online"></span>' : ""}
    </div>
    <div class="chat-meta">
      <div class="chat-top">
        <span class="chat-name">${chat.name}</span>
        <span class="chat-time">${formatChatTime(chat.time)}</span>
      </div>
      <div class="chat-bottom">
        <span class="chat-snippet">${chat.lastMessage}</span>
        ${chat.unread > 0 ? `<span class="unread-badge">${chat.unread}</span>` : ""}
      </div>
    </div>
  `;

  attachSwipeHandlers(row, item, chat);
  row.append(actions, item);
  return row;
}

// Render filtered list
function renderChats() {
  const archivedTotal = conversations.filter((c) => c.archived).length;
  archivedCountEl.textContent = archivedTotal;
  archivedToggleBtn.hidden = archivedTotal === 0 && !showingArchived;

  const query = searchQuery.trim().toLowerCase();

  const filtered = conversations.filter((chat) => {
    if (showingArchived ? !chat.archived : chat.archived) return false;

    if (activeFilter === "unread" && chat.unread === 0) return false;
    if (activeFilter === "groups" && !chat.group) return false;

    if (query) {
      const matchName = chat.name.toLowerCase().includes(query);
      const matchMsg = chat.lastMessage.toLowerCase().includes(query);
      return matchName || matchMsg;
    }
    return true;
  });

  chatListEl.innerHTML = "";

  if (filtered.length === 0) {
    chatListEl.innerHTML = `<div class="empty-state">No conversations found.</div>`;
    return;
  }

  if (showingArchived) {
    const header = document.createElement("div");
    header.className = "section-label";
    header.innerHTML = `<i class="ri-archive-line"></i><span>Archived Chats (Swipe left to unarchive)</span>`;
    chatListEl.appendChild(header);
    filtered.forEach((chat) => chatListEl.appendChild(buildChatRow(chat)));
    return;
  }

  const pinnedChats = filtered.filter((c) => c.pinned);
  const regularChats = filtered.filter((c) => !c.pinned);

  if (pinnedChats.length > 0) {
    const pinHeader = document.createElement("div");
    pinHeader.className = "section-label";
    pinHeader.innerHTML = `<i class="ri-pushpin-fill"></i><span>Pinned</span>`;
    chatListEl.appendChild(pinHeader);
    pinnedChats.forEach((chat) => chatListEl.appendChild(buildChatRow(chat)));
  }

  if (regularChats.length > 0) {
    if (pinnedChats.length > 0) {
      const allHeader = document.createElement("div");
      allHeader.className = "section-label";
      allHeader.innerHTML = `<span>All Messages</span>`;
      chatListEl.appendChild(allHeader);
    }
    regularChats.forEach((chat) => chatListEl.appendChild(buildChatRow(chat)));
  }
}

// Event Listeners
searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderChats();
});

filterChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    filterChips.forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    activeFilter = chip.dataset.filter;
    showingArchived = false;
    renderChats();
  });
});

archivedToggleBtn.addEventListener("click", () => {
  showingArchived = !showingArchived;
  archivedToggleBtn.querySelector(".archived-left span").textContent = showingArchived
    ? "Back to Active Chats"
    : "Archived";
  renderChats();
});

mobileBackBtn.addEventListener("click", () => {
  appShell.classList.remove("mobile-chat-open");
});

newChatBtn.addEventListener("click", () => {
  searchInput.focus();
});

// Initial render
renderChats();