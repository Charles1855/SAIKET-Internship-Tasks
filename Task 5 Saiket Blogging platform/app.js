const STORAGE_KEY = "inkspace_posts_v1";

const starterPosts = [
  {
    id: "1",
    title: "Why Every Student Should Learn Web Development",
    category: "Education",
    author: "Dr. Aris Thorne",
    excerpt: "Web development builds practical problem-solving, structural thinking, and digital creation skills.",
    content: "Learning how websites work gives students a practical way to turn abstract ideas into useful digital products. HTML provides structural semantics, CSS creates the visual layout, and JavaScript provides dynamic interactivity.\n\nBeyond technical syntax, web engineering teaches modular design, interface usability, and cross-platform compatibility—skills that translate across every modern technical field.",
    date: "2026-08-10"
  },
  {
    id: "2",
    title: "Small Steps Toward Better Cybersecurity Hygiene",
    category: "Cybersecurity",
    author: "Elena Rostova",
    excerpt: "A few everyday habits can significantly reduce enterprise and personal security vulnerabilities.",
    content: "Security is a continuous practice rather than a single event. Employ strong, unique passphrases stored in an encrypted vault, enforce hardware-backed multi-factor authentication, and maintain prompt patching routines.\n\nBe vigilant against phishing vectors and verify unexpected links before execution. Micro-behaviors across an organization accumulate into robust cyber defense.",
    date: "2026-08-11"
  },
  {
    id: "3",
    title: "Building Software Projects That Actually Teach You",
    category: "Technology",
    author: "Marcus Vance",
    excerpt: "The most valuable technical projects force you to solve real system constraints and architecture choices.",
    content: "Instead of only following passive step-by-step tutorials, intentionally push beyond pre-packaged boilerplate code. Introduce custom data constraints, refactor monolithic functions into modular helpers, and document unexpected failure modes.\n\nEvery bug encountered is an opportunity to inspect runtime execution environments and understand core principles deeply.",
    date: "2026-08-12"
  }
];

let posts = JSON.parse(localStorage.getItem(STORAGE_KEY)) || starterPosts;
let editingId = null;
let activeModalPostId = null;

const $ = id => document.getElementById(id);
const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));

function calculateReadTime(text) {
  const words = (text || "").trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.ceil(words / 200));
  return `${mins} min read`;
}

function getCategoryClass(cat) {
  const mapping = {
    Technology: "technology",
    Education: "education",
    Lifestyle: "lifestyle",
    Cybersecurity: "cybersecurity"
  };
  return mapping[cat] || "default";
}

function renderPosts() {
  const searchInput = $("searchInput");
  const categoryFilter = $("categoryFilter");
  const q = searchInput ? searchInput.value.trim().toLowerCase() : "";
  const category = categoryFilter ? categoryFilter.value : "all";

  const filtered = posts.filter(p =>
    (category === "all" || p.category === category) &&
    [p.title, p.excerpt || "", p.content || "", p.category || "", p.author || ""].join(" ").toLowerCase().includes(q)
  );

  const postCountEl = $("postCount");
  if (postCountEl) {
    postCountEl.textContent = `${filtered.length} ${filtered.length === 1 ? "article" : "articles"}`;
  }

  const heroStatsEl = $("heroTotalPosts");
  if (heroStatsEl) {
    heroStatsEl.textContent = posts.length;
  }

  const grid = $("postsGrid");
  if (!grid) return;

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <h3>No articles found</h3>
        <p>Try adjusting your search terms or filter category to locate relevant publications.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map(post => {
    const catClass = getCategoryClass(post.category);
    const authorName = post.author || "Editorial Staff";
    const avatarInitial = authorName.charAt(0).toUpperCase();
    const readTime = calculateReadTime((post.excerpt || "") + " " + (post.content || ""));
    const formattedDate = new Date(post.date).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric"
    });

    return `
      <article class="post-card">
        <div class="post-card-header">
          <span class="badge ${catClass}">${escapeHtml(post.category)}</span>
          <span class="post-read-time">${readTime}</span>
        </div>
        <h3>${escapeHtml(post.title)}</h3>
        <p>${escapeHtml(post.excerpt || post.content.slice(0, 130) + "...")}</p>
        <div class="post-card-meta">
          <div class="author-info">
            <div class="author-avatar-small">${avatarInitial}</div>
            <span>${escapeHtml(authorName)}</span>
          </div>
          <time>${formattedDate}</time>
        </div>
        <div class="post-card-actions">
          <button class="btn primary small" onclick="readPost('${post.id}')">Read Article</button>
          <button class="btn ghost small" onclick="editPost('${post.id}')">Edit</button>
          <button class="btn ghost small" onclick="deletePost('${post.id}')">Delete</button>
        </div>
      </article>
    `;
  }).join("");
}

function escapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
  }[c]));
}

function toast(message) {
  const el = $("toast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2500);
}

/* Formal Modal Post Reader View */
window.readPost = id => {
  const p = posts.find(x => x.id === id);
  if (!p) return;

  activeModalPostId = id;
  const authorName = p.author || "Editorial Staff";

  $("modalCategory").textContent = p.category;
  $("modalCategory").className = `badge ${getCategoryClass(p.category)}`;
  $("modalDate").textContent = new Date(p.date).toLocaleDateString(undefined, {
    year: "numeric", month: "long", day: "numeric"
  });
  $("modalReadTime").textContent = calculateReadTime((p.excerpt || "") + " " + (p.content || ""));
  $("modalTitle").textContent = p.title;
  $("modalAvatar").textContent = authorName.charAt(0).toUpperCase();
  $("modalAuthor").textContent = authorName;

  if (p.excerpt && p.excerpt.trim()) {
    $("modalExcerpt").textContent = p.excerpt;
    $("modalExcerpt").classList.remove("hidden");
  } else {
    $("modalExcerpt").classList.add("hidden");
  }

  $("modalContent").textContent = p.content;

  const modal = $("postModal");
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
};

function closeModal() {
  const modal = $("postModal");
  if (!modal) return;
  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  activeModalPostId = null;
}

window.deletePost = id => {
  if (!confirm("Are you sure you want to delete this article?")) return;
  posts = posts.filter(p => p.id !== id);
  save();
  renderPosts();
  toast("Article deleted");
  if (activeModalPostId === id) {
    closeModal();
  }
};

window.editPost = id => {
  const p = posts.find(x => x.id === id);
  if (!p) return;

  if (activeModalPostId === id) {
    closeModal();
  }

  editingId = id;
  $("postId").value = id;
  $("title").value = p.title;
  $("category").value = p.category;
  if ($("author")) $("author").value = p.author || "";
  $("excerpt").value = p.excerpt || "";
  $("content").value = p.content;

  $("editorTitle").textContent = "Edit Article";
  $("saveBtn").innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg> Update Article`;
  $("cancelEdit").classList.remove("hidden");

  location.hash = "create";
};

function resetEditor() {
  editingId = null;
  $("postForm").reset();
  $("postId").value = "";
  $("editorTitle").textContent = "Publish a new article";
  $("saveBtn").innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg> Publish Article`;
  $("cancelEdit").classList.add("hidden");
}

/* Event Listeners */
$("postForm").addEventListener("submit", e => {
  e.preventDefault();
  const data = {
    title: $("title").value.trim(),
    category: $("category").value,
    author: $("author") ? $("author").value.trim() : "",
    excerpt: $("excerpt").value.trim(),
    content: $("content").value.trim(),
    date: new Date().toISOString().slice(0, 10)
  };

  if (editingId) {
    posts = posts.map(p => p.id === editingId ? { ...p, ...data } : p);
    toast("Article updated successfully");
  } else {
    posts.unshift({ id: Date.now().toString(), ...data });
    toast("Article published successfully");
  }

  save();
  if ($("searchInput")) $("searchInput").value = "";
  if ($("categoryFilter")) $("categoryFilter").value = "all";
  renderPosts();
  resetEditor();

  $("postsGrid").scrollIntoView({ behavior: "smooth" });
});

if ($("clearBtn")) $("clearBtn").addEventListener("click", resetEditor);
if ($("cancelEdit")) $("cancelEdit").addEventListener("click", resetEditor);
if ($("searchInput")) $("searchInput").addEventListener("input", renderPosts);
if ($("categoryFilter")) $("categoryFilter").addEventListener("change", renderPosts);

/* Modal Controls */
if ($("closeModalBtn")) $("closeModalBtn").addEventListener("click", closeModal);
if ($("modalCloseBtnBottom")) $("modalCloseBtnBottom").addEventListener("click", closeModal);
if ($("postModal")) {
  $("postModal").addEventListener("click", e => {
    if (e.target === $("postModal")) closeModal();
  });
}

if ($("modalEditBtn")) {
  $("modalEditBtn").addEventListener("click", () => {
    if (activeModalPostId) editPost(activeModalPostId);
  });
}

if ($("modalDeleteBtn")) {
  $("modalDeleteBtn").addEventListener("click", () => {
    if (activeModalPostId) deletePost(activeModalPostId);
  });
}

document.addEventListener("keydown", e => {
  if (e.key === "Escape" && activeModalPostId) {
    closeModal();
  }
});

/* Theme Toggle */
const sunIconSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`;
const moonIconSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`;

function updateThemeIcon() {
  const iconContainer = $("themeToggle") ? $("themeToggle").querySelector(".theme-icon") : null;
  if (!iconContainer) return;
  const isDark = document.body.classList.contains("dark");
  iconContainer.innerHTML = isDark ? sunIconSvg : moonIconSvg;
}

if ($("themeToggle")) {
  $("themeToggle").addEventListener("click", () => {
    document.body.classList.toggle("dark");
    const isDark = document.body.classList.contains("dark");
    updateThemeIcon();
    localStorage.setItem("inkspace_theme", isDark ? "dark" : "light");
  });
}

if (localStorage.getItem("inkspace_theme") === "dark") {
  document.body.classList.add("dark");
  updateThemeIcon();
}

/* Initial Render */
renderPosts();
