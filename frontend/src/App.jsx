import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  ChevronDown,
  CircleHelp,
  Clock3,
  Command,
  LifeBuoy,
  LogOut,
  MessageSquareText,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  TicketCheck,
  X,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const emptyTicket = { title: "", category: "technical", priority: "medium", description: "" };

async function api(path, { token, ...options } = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (response.status === 204) return null;
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || "Something went wrong. Please try again.");
  return result;
}

function initials(name = "") {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
}

function relativeDate(value) {
  const days = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 86400000));
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}

function StatusBadge({ status }) {
  const labels = { open: "Open", in_progress: "In progress", resolved: "Resolved", closed: "Closed" };
  return <span className={`status-badge status-${status}`}><i />{labels[status] || status}</span>;
}

function Priority({ value }) {
  return <span className={`priority priority-${value}`}><i />{value}</span>;
}

function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { token, user } = await api(`/auth/${mode}`, {
        method: "POST",
        body: JSON.stringify(form),
      });
      onAuth({ token, user });
    } catch (issue) {
      setError(issue.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-decoration decoration-one" />
      <div className="auth-decoration decoration-two" />
      <header className="auth-brand"><span className="brand-icon"><LifeBuoy size={19} /></span> relay<span className="brand-period">.</span></header>
      <section className="auth-card">
        <div className="auth-eyebrow"><span className="eyebrow-line" /> A calmer way to get support</div>
        <h1>{mode === "login" ? "Welcome back." : "Let's get you set up."}</h1>
        <p className="auth-copy">{mode === "login" ? "Sign in to pick up where you left off." : "Create an account to start managing your support."}</p>
        <div className="auth-tabs">
          <button className={mode === "login" ? "active" : ""} onClick={() => { setMode("login"); setError(""); }}>Sign in</button>
          <button className={mode === "register" ? "active" : ""} onClick={() => { setMode("register"); setError(""); }}>Create account</button>
        </div>
        <form onSubmit={submit} className="auth-form">
          {mode === "register" && <label>Your name<input autoComplete="name" required minLength="2" maxLength="80" placeholder="Alex Morgan" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>}
          <label>Email address<input type="email" autoComplete="email" required placeholder="you@company.com" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
          <label>Password<input type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength="8" maxLength="72" placeholder="At least 8 characters" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></label>
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="button button-dark auth-submit" disabled={busy}>{busy ? "One moment..." : mode === "login" ? "Sign in to Relay" : "Create my account"}<ArrowRight size={16} /></button>
        </form>
        <p className="auth-footnote"><ShieldCheck size={14} /> Your workspace is private and secure.</p>
      </section>
      <div className="auth-bottom">SUPPORT, WITHOUT THE RUNAROUND <span>·</span> BUILT FOR PEOPLE</div>
    </main>
  );
}

function NewTicketDialog({ onClose, onCreate }) {
  const [form, setForm] = useState(emptyTicket);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onCreate(form);
      onClose();
    } catch (issue) {
      setError(issue.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal-card">
        <div className="modal-heading"><div><span className="section-kicker">NEW REQUEST</span><h2>Tell us what’s going on.</h2></div><button className="icon-button" aria-label="Close" onClick={onClose}><X size={19} /></button></div>
        <p className="modal-copy">Share a few details and the right person will take a look.</p>
        <form className="ticket-form" onSubmit={submit}>
          <label>Subject<input required minLength="3" maxLength="120" placeholder="A short summary of the issue" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label>
          <div className="form-row">
            <label>Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}><option value="technical">Technical</option><option value="billing">Billing</option><option value="account">Account</option><option value="general">General</option></select></label>
            <label>Priority<select value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select></label>
          </div>
          <label>Description<textarea required minLength="10" maxLength="5000" rows="5" placeholder="What happened? Include any details that might help us." value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
          {error && <div className="form-error" role="alert">{error}</div>}
          <div className="modal-actions"><button type="button" className="button button-light" onClick={onClose}>Cancel</button><button className="button button-dark" disabled={busy}>{busy ? "Submitting..." : "Submit request"}<ArrowRight size={15} /></button></div>
        </form>
      </section>
    </div>
  );
}

function TicketDetails({ ticket, token, user, onClose, onChanged }) {
  const [details, setDetails] = useState(null);
  const [comment, setComment] = useState("");
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const loadDetails = useCallback(async () => {
    try {
      setDetails(await api(`/tickets/${ticket._id}`, { token }));
      setError("");
    } catch (issue) {
      setError(issue.message);
    }
  }, [ticket._id, token]);
  useEffect(() => { loadDetails(); }, [loadDetails]);
  const currentTicket = details?.ticket || ticket;

  async function addComment(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api(`/tickets/${currentTicket._id}/comments`, { token, method: "POST", body: JSON.stringify({ body: comment }) });
      setComment("");
      await loadDetails();
      onChanged();
    } catch (issue) {
      setError(issue.message);
    } finally {
      setBusy(false);
    }
  }

  async function changeAdminTicket(event) {
    const [field, value] = event.target.value.split(":");
    try {
      await api(`/tickets/${currentTicket._id}/admin`, { token, method: "PATCH", body: JSON.stringify({ [field]: value }) });
      await loadDetails();
      onChanged();
    } catch (issue) {
      setError(issue.message);
    }
  }

  async function removeTicket() {
    if (!window.confirm("Delete this ticket and its comments? This cannot be undone.")) return;
    try {
      await api(`/tickets/${currentTicket._id}`, { token, method: "DELETE" });
      onClose();
      onChanged();
    } catch (issue) {
      setError(issue.message);
    }
  }

  async function saveTicketEdits(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api(`/tickets/${currentTicket._id}`, {
        token,
        method: "PATCH",
        body: JSON.stringify(editForm),
      });
      setEditing(false);
      await loadDetails();
      onChanged();
    } catch (issue) {
      setError(issue.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="detail-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <aside className="detail-panel">
        <div className="detail-top"><span className="section-kicker">REQUEST DETAILS</span><button className="icon-button" aria-label="Close details" onClick={onClose}><X size={19} /></button></div>
        <div className="detail-scroll">
          <div className="detail-tags"><StatusBadge status={currentTicket.status} /><span className="category-tag">{currentTicket.category}</span><span className="ticket-ref">#{currentTicket._id.slice(-6).toUpperCase()}</span></div>
          <h2 className="detail-title">{currentTicket.title}</h2>
          <div className="detail-meta"><span><Clock3 size={14} /> Submitted {formatDate(currentTicket.createdAt)}</span><Priority value={currentTicket.priority} /></div>
          {user.role === "admin" && <div className="admin-controls"><label>Update ticket<select onChange={changeAdminTicket} defaultValue=""><option value="" disabled>Change status or priority…</option><option value="status:open">Status · Open</option><option value="status:in_progress">Status · In progress</option><option value="status:resolved">Status · Resolved</option><option value="status:closed">Status · Closed</option><option value="priority:low">Priority · Low</option><option value="priority:medium">Priority · Medium</option><option value="priority:high">Priority · High</option><option value="priority:urgent">Priority · Urgent</option></select></label></div>}
          <div className="detail-description"><span className="section-kicker">DESCRIPTION</span><p>{currentTicket.description}</p></div>
          {user.role !== "admin" && currentTicket.status === "open" && !editing && <button className="edit-ticket" onClick={() => { setEditForm({ title: currentTicket.title, description: currentTicket.description, category: currentTicket.category }); setEditing(true); }}>Edit request</button>}
          {editing && <form className="edit-ticket-form" onSubmit={saveTicketEdits}>
            <label>Subject<input required minLength="3" maxLength="120" value={editForm.title} onChange={(event) => setEditForm({ ...editForm, title: event.target.value })} /></label>
            <label>Category<select value={editForm.category} onChange={(event) => setEditForm({ ...editForm, category: event.target.value })}><option value="technical">Technical</option><option value="billing">Billing</option><option value="account">Account</option><option value="general">General</option></select></label>
            <label>Description<textarea required minLength="10" maxLength="5000" rows="4" value={editForm.description} onChange={(event) => setEditForm({ ...editForm, description: event.target.value })} /></label>
            <div className="edit-actions"><button type="button" className="button button-light" onClick={() => setEditing(false)}>Cancel</button><button className="button button-dark" disabled={busy}>{busy ? "Saving..." : "Save changes"}</button></div>
          </form>}
          {user.role === "admin" && currentTicket.owner && <div className="requester-card"><div className="avatar avatar-small">{initials(currentTicket.owner.name)}</div><div><span className="section-kicker">REQUESTER</span><strong>{currentTicket.owner.name}</strong><small>{currentTicket.owner.email}</small></div></div>}
          <div className="conversation">
            <div className="conversation-heading"><div><span className="section-kicker">CONVERSATION</span><h3>Replies <span>{details?.comments?.length || 0}</span></h3></div><MessageSquareText size={17} /></div>
            {!details && !error && <div className="loading-state">Loading conversation…</div>}
            {details?.comments?.length === 0 && <div className="empty-comments">No replies yet. Add a note to start the conversation.</div>}
            {details?.comments?.map((item) => <article className="comment" key={item._id}><div className="comment-avatar">{initials(item.author?.name)}</div><div className="comment-content"><div className="comment-by"><strong>{item.author?.name || "User"}</strong>{item.author?.role === "admin" && <span className="admin-label">TEAM</span>}<time>{relativeDate(item.createdAt)}</time></div><p>{item.body}</p></div></article>)}
            {details?.activities?.length > 0 && <div className="activity-note"><Sparkles size={14} /> Latest activity: {details.activities[0].type.replaceAll("_", " ")} · {relativeDate(details.activities[0].createdAt)}</div>}
          </div>
          {error && <div className="form-error detail-error" role="alert">{error}</div>}
          <form className="reply-form" onSubmit={addComment}><textarea required maxLength="2000" rows="3" placeholder="Write a reply..." value={comment} onChange={(event) => setComment(event.target.value)} /><div className="reply-footer"><span>Be kind. Be specific.</span><button className="button button-dark" disabled={busy || !comment.trim()}>{busy ? "Sending..." : "Send reply"}<ArrowRight size={14} /></button></div></form>
          {user.role !== "admin" && currentTicket.status === "open" && <button className="delete-ticket" onClick={removeTicket}>Delete this request</button>}
        </div>
      </aside>
    </div>
  );
}

function App() {
  const [session, setSession] = useState(() => {
    try { return JSON.parse(localStorage.getItem("relay_session") || "null"); } catch { return null; }
  });
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [filters, setFilters] = useState({ status: "", priority: "", search: "" });
  const [selected, setSelected] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [search, setSearch] = useState("");
  const user = session?.user;
  const isAdmin = user?.role === "admin";
  const hasFilters = Boolean(filters.status || filters.priority);

  function saveSession(value) {
    localStorage.setItem("relay_session", JSON.stringify(value));
    setSession(value);
  }

  const loadTickets = useCallback(async (page = 1) => {
    if (!session?.token) return;
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      Object.entries(filters).forEach(([key, value]) => { if (value) params.set(key, value); });
      const result = await api(`/tickets?${params}`, { token: session.token });
      setTickets(result.tickets);
      setPagination(result.pagination);
    } catch (issue) {
      setError(issue.message);
    } finally {
      setLoading(false);
    }
  }, [session, filters, isAdmin]);

  useEffect(() => { loadTickets(1); }, [loadTickets]);
  useEffect(() => {
    if (!isAdmin || !session?.token) return;
    api("/admin/stats", { token: session.token }).then(setStats).catch((issue) => setError(issue.message));
  }, [isAdmin, session]);

  useEffect(() => {
    const timer = setTimeout(() => setFilters((current) => ({ ...current, search })), 300);
    return () => clearTimeout(timer);
  }, [search]);

  async function createTicket(form) {
    await api("/tickets", { token: session.token, method: "POST", body: JSON.stringify(form) });
    await loadTickets(1);
    if (isAdmin) api("/admin/stats", { token: session.token }).then(setStats).catch((issue) => setError(issue.message));
  }

  function logout() {
    localStorage.removeItem("relay_session");
    setSession(null);
    setTickets([]);
    setSelected(null);
    setStats(null);
  }

  const openCount = useMemo(() => tickets.filter((ticket) => ticket.status === "open" || ticket.status === "in_progress").length, [tickets]);

  if (!user || !session?.token) return <AuthScreen onAuth={saveSession} />;

  return (
    <div className={`app-shell${isAdmin ? " admin-shell" : ""}`}>
      <aside className="sidebar">
        <a className="sidebar-brand" href="#" onClick={(event) => event.preventDefault()}><span className="brand-icon"><LifeBuoy size={19} /></span> relay<span className="brand-period">.</span></a>
        <div className="workspace-switch"><span className="workspace-mark">N</span><span className="workspace-name"><strong>Northstar Studio</strong><small>{isAdmin ? "Support workspace" : "Customer workspace"}</small></span><ChevronDown size={15} /></div>
        <div className="nav-label">WORKSPACE</div>
        <button className="nav-item active"><TicketCheck size={17} /><span>{isAdmin ? "All requests" : "My requests"}</span><span className="nav-count">{pagination.total}</span></button>
        {isAdmin && <button className="nav-item" onClick={() => { setFilters({ status: "open", priority: "", search: "" }); setSearch(""); }}><Bell size={17} /><span>Needs attention</span>{stats?.tickets?.open > 0 && <span className="nav-count alert-count">{stats.tickets.open}</span>}</button>}
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-icon"><CircleHelp size={17} /></div><strong>Need a hand?</strong><p>We’re here to help with anything you need.</p><button onClick={() => setShowCreate(true)}>Contact support <ArrowRight size={13} /></button></div>
          <button className="nav-item muted-nav"><Settings2 size={17} /><span>Preferences</span></button>
          <div className="profile-row"><div className="avatar">{initials(user.name)}</div><span className="profile-name"><strong>{user.name}</strong><small>{user.email}</small></span><button className="profile-logout" aria-label="Sign out" title="Sign out" onClick={logout}><LogOut size={16} /></button></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar"><div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>{isAdmin ? "All requests" : "My requests"}</strong></div><div className="topbar-right"><span className="secure-pill"><span /> All systems operational</span><span className="topbar-divider" /><button className="topbar-icon" aria-label="Help"><CircleHelp size={17} /></button><div className="avatar avatar-top">{initials(user.name)}</div></div></header>
        <div className="page-content">
          <section className="welcome-row"><div><div className="section-kicker"><span className="eyebrow-line" /> YOUR SUPPORT DESK</div><h1>{isAdmin ? "Every request, in one place." : "How can we help?"}</h1><p>{isAdmin ? "Keep every conversation moving. Your team has this." : "Your questions are in good hands. Let’s get it sorted."}</p></div><button className="button button-dark new-request" onClick={() => setShowCreate(true)}><Plus size={16} /> New request</button></section>

          {isAdmin && <section className="stats-grid">
            <div className="stat-card"><div className="stat-label">Total requests <span className="stat-icon violet"><Command size={15} /></span></div><strong>{stats?.tickets?.total ?? "—"}</strong><small>Across all time</small></div>
            <div className="stat-card"><div className="stat-label">Open <span className="stat-icon amber"><Bell size={15} /></span></div><strong>{stats?.tickets?.open ?? "—"}</strong><small>Waiting for a response</small></div>
            <div className="stat-card"><div className="stat-label">In progress <span className="stat-icon blue"><ArrowDownUp size={15} /></span></div><strong>{stats?.tickets?.in_progress ?? "—"}</strong><small>Being worked on</small></div>
            <div className="stat-card"><div className="stat-label">Resolved <span className="stat-icon green"><Check size={15} /></span></div><strong>{stats?.tickets?.resolved ?? "—"}</strong><small>Successfully wrapped up</small></div>
          </section>}

          <section className="requests-section">
            <div className="section-heading"><div><div className="section-title-row"><h2>{isAdmin ? "All requests" : "Your requests"}</h2><span className="total-pill">{pagination.total}</span></div><p>{isAdmin ? "A complete view of every customer conversation." : openCount ? `${openCount} ${openCount === 1 ? "request needs" : "requests need"} your attention.` : "Everything you’ve reached out to us about."}</p></div>            <div className="section-actions"><label className="search-box"><Search size={16} /><input placeholder="Search requests..." value={search} onChange={(event) => setSearch(event.target.value)} /><kbd>⌘ K</kbd></label><div className="filter-wrap"><button className={`button button-light filter-button ${hasFilters ? "filter-active" : ""}`} onClick={() => setShowFilters(!showFilters)}><Settings2 size={15} /> Filter{hasFilters && <span className="filter-dot" />}</button>{showFilters && <div className="filter-popover"><div className="filter-title">Filter requests <button className="icon-button" onClick={() => setShowFilters(false)}><X size={15} /></button></div><label>Status<select value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })}><option value="">All statuses</option><option value="open">Open</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option><option value="closed">Closed</option></select></label>{isAdmin && <label>Priority<select value={filters.priority} onChange={(event) => setFilters({ ...filters, priority: event.target.value })}><option value="">All priorities</option><option value="urgent">Urgent</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></label>}<button className="clear-filters" onClick={() => { setFilters({ status: "", priority: "", search: "" }); setSearch(""); }}>Clear filters</button></div>}</div></div></div>
            {error && <div className="inline-error" role="alert">{error}<button onClick={() => setError("")}><X size={14} /></button></div>}
            <div className="ticket-table">
              <div className="table-head"><span>REQUEST</span>{isAdmin && <span>REQUESTER</span>}<span>STATUS</span><span>PRIORITY</span><span>CREATED</span><span /></div>
              {loading ? <div className="table-message"><div className="loading-spinner" /> Loading requests…</div> : tickets.length === 0 ? <div className="empty-state"><div className="empty-illustration"><MessageSquareText size={23} /></div><h3>{hasFilters || search ? "No requests match those filters." : "Nothing here just yet."}</h3><p>{hasFilters || search ? "Try adjusting your search or filters." : "When you submit a request, it’ll show up here."}</p>{!hasFilters && !search && <button className="button button-dark" onClick={() => setShowCreate(true)}><Plus size={15} /> Create a request</button>}</div> : tickets.map((ticket) => <button className="ticket-row" key={ticket._id} onClick={() => setSelected(ticket)}><div className="ticket-name-cell"><span className={`ticket-type-icon type-${ticket.category}`}><MessageSquareText size={16} /></span><span className="ticket-name-copy"><strong>{ticket.title}</strong><small><span>#{ticket._id.slice(-6).toUpperCase()}</span><i />{ticket.category}</small></span></div>{isAdmin && <div className="requester-cell"><div className="avatar avatar-small">{initials(ticket.owner?.name)}</div><span>{ticket.owner?.name || "Unknown"}</span></div>}<div><StatusBadge status={ticket.status} /></div><div><Priority value={ticket.priority} /></div><span className="date-cell">{relativeDate(ticket.createdAt)}</span><span className="row-arrow"><ArrowRight size={16} /></span></button>)}
              {!loading && tickets.length > 0 && <div className="table-footer"><span>Showing <strong>{(pagination.page - 1) * pagination.limit + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)}</strong> of {pagination.total} requests</span><div className="pagination"><button aria-label="Previous page" disabled={pagination.page <= 1} onClick={() => loadTickets(pagination.page - 1)}><ArrowLeft size={14} /></button><span>{pagination.page} / {Math.max(1, pagination.pages)}</span><button aria-label="Next page" disabled={pagination.page >= pagination.pages} onClick={() => loadTickets(pagination.page + 1)}><ArrowRight size={14} /></button></div></div>}
            </div>
          </section>
          <footer className="page-footer"><span>© 2025 Relay Support</span><span><span className="footer-dot" /> All systems operational</span><span>Made for better conversations <span className="footer-heart">♥</span></span></footer>
        </div>
      </main>

      {showCreate && <NewTicketDialog onClose={() => setShowCreate(false)} onCreate={createTicket} />}
      {selected && <TicketDetails ticket={selected} token={session.token} user={user} onClose={() => setSelected(null)} onChanged={() => { loadTickets(pagination.page); if (isAdmin) api("/admin/stats", { token: session.token }).then(setStats).catch((issue) => setError(issue.message)); }} />}
    </div>
  );
}

export default App;
