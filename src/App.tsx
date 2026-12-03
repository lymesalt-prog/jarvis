import { useCallback, useEffect, useMemo, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import {
  ArrowDownRight,
  ArrowRight,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  CheckCheck,
  CheckCircle2,
  Command,
  FileText,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Menu,
  MoreHorizontal,
  Plus,
  Search,
  Settings2,
  Sparkles,
  StickyNote,
  Sun,
  Trash2,
  X,
} from 'lucide-react'
import type { Session } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import type { Note, Task } from './lib/supabase'

type Section = 'dashboard' | 'tasks' | 'notes'
type Notice = { kind: 'error' | 'success'; message: string } | null

const today = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}
const dateLabel = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
const dateLong = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function formatDate(value: string | null) {
  if (!value) return 'No due date'
  const [year, month, day] = value.split('-').map(Number)
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date(year, month - 1, day))
}

function isOverdue(value: string | null) {
  return Boolean(value && value < today())
}

function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  return words.slice(0, 2).map((word) => word[0]?.toUpperCase()).join('') || 'J'
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand ${compact ? 'brand-compact' : ''}`}>
      <span className="brand-mark"><Sparkles size={18} strokeWidth={2.2} /></span>
      {!compact && <span className="brand-copy"><strong>jarvis</strong><small>YOUR SPACE, IN ORDER</small></span>}
    </div>
  )
}

function IconButton({ label, onClick, children, className = '' }: { label: string; onClick: () => void; children: ReactNode; className?: string }) {
  return <button type="button" className={`icon-button ${className}`} aria-label={label} title={label} onClick={onClick}>{children}</button>
}

function ConfigScreen() {
  return (
    <main className="setup-screen">
      <section className="setup-card">
        <Brand />
        <div className="setup-illustration"><Command size={32} /><Sparkles className="setup-sparkle" size={17} /></div>
        <span className="eyebrow">ONE QUICK SETUP</span>
        <h1>Your Jarvis space<br />is almost ready.</h1>
        <p>Connect this app to your private Supabase project to turn on sign-in, tasks, and notes.</p>
        <ol className="setup-list">
          <li><span>1</span><div><strong>Create your Supabase project</strong><small>Use the free plan and wait for it to finish starting.</small></div></li>
          <li><span>2</span><div><strong>Add the Jarvis tables</strong><small>Copy and run <code>supabase/setup.sql</code> in SQL Editor.</small></div></li>
          <li><span>3</span><div><strong>Add your project details</strong><small>Put the URL and publishable key in GitHub’s Actions variables.</small></div></li>
        </ol>
        <p className="setup-footnote"><span className="status-dot" /> No private key is needed in this app. Your tasks and notes stay behind your sign-in.</p>
      </section>
    </main>
  )
}

function SignInScreen({ onSignIn, busy, notice }: { onSignIn: () => void; busy: boolean; notice: Notice }) {
  return (
    <main className="auth-screen">
      <section className="auth-art">
        <div className="auth-art-top"><Brand /></div>
        <div className="auth-orbit orbit-one" /><div className="auth-orbit orbit-two" />
        <div className="auth-art-copy">
          <span className="eyebrow eyebrow-light">A LITTLE MORE ROOM TO THINK</span>
          <h1>Make space<br />for what matters.</h1>
          <p>Your day, your notes, and the things you want to remember — together in one calm place.</p>
          <div className="auth-quote"><Sparkles size={16} /><span>Small steps add up.</span><span className="quote-line" /></div>
        </div>
        <div className="auth-art-bottom"><span>PERSONAL COMMAND CENTER</span><span>01 — 03</span></div>
      </section>
      <section className="auth-panel">
        <div className="auth-panel-inner">
          <div className="mobile-brand"><Brand /></div>
          <span className="eyebrow">WELCOME TO YOUR SPACE</span>
          <h2>Let’s get you in.</h2>
          <p className="auth-subtitle">Sign in to open your personal dashboard.</p>
          {notice && <NoticeBanner notice={notice} />}
          <button className="google-button" type="button" onClick={onSignIn} disabled={busy}>
            {busy ? <LoaderCircle size={18} className="spin" /> : <GoogleMark />}
            <span>{busy ? 'Connecting…' : 'Continue with Google'}</span><ArrowRight size={16} className="button-arrow" />
          </button>
          <div className="auth-divider"><span /> <small>YOUR ACCOUNT, YOUR DATA</small> <span /></div>
          <div className="privacy-points">
            <div><span className="privacy-icon"><Check size={15} /></span><p><strong>Private by design</strong><small>Your tasks and notes are only visible to your account.</small></p></div>
            <div><span className="privacy-icon"><Sparkles size={14} /></span><p><strong>A fresh start, every day</strong><small>Keep your next step in view without the clutter.</small></p></div>
          </div>
          <p className="auth-legal">By continuing, you’ll return to Jarvis after Google confirms your sign-in.</p>
        </div>
      </section>
    </main>
  )
}

function GoogleMark() {
  return <svg className="google-mark" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.14-3.08-.4-4.55H24v9.02h12.9c-.58 2.96-2.26 5.48-4.74 7.18l7.64 5.92c4.46-4.12 7.18-10.2 7.18-17.57Z"/><path fill="#FBBC05" d="M10.54 28.59A14.4 14.4 0 0 1 9.77 24c0-1.59.27-3.12.77-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.88.93 7.55 2.56 10.78l7.98-6.19Z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.88l-7.64-5.92c-2.12 1.42-4.83 2.27-8.26 2.27-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/></svg>
}

function NoticeBanner({ notice, onDismiss }: { notice: Notice; onDismiss?: () => void }) {
  if (!notice) return null
  return <div className={`notice notice-${notice.kind}`} role="status"><span>{notice.kind === 'success' ? <CheckCircle2 size={16} /> : <Bell size={16} />}{notice.message}</span>{onDismiss && <IconButton label="Dismiss message" onClick={onDismiss}><X size={15} /></IconButton>}</div>
}

function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])
  return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title"><header className="modal-header"><div><span className="eyebrow">YOUR SPACE</span><h2 id="modal-title">{title}</h2></div><IconButton label="Close" onClick={onClose}><X size={18} /></IconButton></header>{children}</section></div>
}

function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [sessionLoading, setSessionLoading] = useState(true)
  const [signingIn, setSigningIn] = useState(false)
  const [signInNotice, setSignInNotice] = useState<Notice>(null)
  const [section, setSection] = useState<Section>('dashboard')
  const [menuOpen, setMenuOpen] = useState(false)
  const [tasks, setTasks] = useState<Task[]>([])
  const [notes, setNotes] = useState<Note[]>([])
  const [dataLoading, setDataLoading] = useState(false)
  const [notice, setNotice] = useState<Notice>(null)
  const [taskEditor, setTaskEditor] = useState<Task | 'new' | null>(null)
  const [noteEditor, setNoteEditor] = useState<Note | 'new' | null>(null)
  const [saving, setSaving] = useState(false)
  const client = supabase

  useEffect(() => {
    if (!client) {
      setSessionLoading(false)
      return
    }
    let alive = true
    client.auth.getSession().then(({ data, error }) => {
      if (!alive) return
      if (error) setSignInNotice({ kind: 'error', message: 'We couldn’t check your sign-in. Refresh and try again.' })
      setSession(data.session)
      setSessionLoading(false)
    })
    const { data: listener } = client.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setSessionLoading(false)
      setSignInNotice(null)
    })
    return () => {
      alive = false
      listener.subscription.unsubscribe()
    }
  }, [client])

  const loadData = useCallback(async () => {
    if (!client || !session) return
    setDataLoading(true)
    setNotice(null)
    const [taskResult, noteResult] = await Promise.all([
      client.from('tasks').select('*').eq('user_id', session.user.id).order('due_on', { ascending: true, nullsFirst: false }),
      client.from('notes').select('*').eq('user_id', session.user.id).order('updated_at', { ascending: false }),
    ])
    if (taskResult.error || noteResult.error) {
      setNotice({ kind: 'error', message: 'Your lists couldn’t load. Check your connection and Supabase setup, then retry.' })
    } else {
      setTasks(taskResult.data ?? [])
      setNotes(noteResult.data ?? [])
    }
    setDataLoading(false)
  }, [client, session])

  useEffect(() => { void loadData() }, [loadData])

  const openSignIn = async () => {
    if (!client) return
    setSigningIn(true)
    setSignInNotice(null)
    const { error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.href.split('?')[0].split('#')[0] },
    })
    if (error) {
      setSigningIn(false)
      setSignInNotice({ kind: 'error', message: 'Google sign-in didn’t start. Check that the Google provider and callback URL are set up.' })
    }
  }

  const signOut = async () => {
    if (!client) return
    const { error } = await client.auth.signOut()
    if (error) setNotice({ kind: 'error', message: 'We couldn’t sign out. Please try again.' })
    else {
      setTasks([])
      setNotes([])
      setSection('dashboard')
      setNotice(null)
    }
  }

  const saveTask = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!client || !session || !taskEditor) return
    const form = new FormData(event.currentTarget)
    const title = String(form.get('title') ?? '').trim()
    const due_on = String(form.get('due_on') ?? '') || null
    if (!title) return
    setSaving(true)
    const result = taskEditor === 'new'
      ? await client.from('tasks').insert({ user_id: session.user.id, title, due_on }).select().single()
      : await client.from('tasks').update({ title, due_on }).eq('id', taskEditor.id).eq('user_id', session.user.id).select().single()
    setSaving(false)
    if (result.error) setNotice({ kind: 'error', message: 'That task couldn’t be saved. Please try again.' })
    else {
      setTaskEditor(null)
      setNotice({ kind: 'success', message: taskEditor === 'new' ? 'Task added to your list.' : 'Task updated.' })
      await loadData()
    }
  }

  const toggleTask = async (task: Task) => {
    if (!client || !session) return
    const { error } = await client.from('tasks').update({ is_completed: !task.is_completed }).eq('id', task.id).eq('user_id', session.user.id)
    if (error) setNotice({ kind: 'error', message: 'That task couldn’t be updated. Please try again.' })
    else setTasks((current) => current.map((item) => item.id === task.id ? { ...item, is_completed: !task.is_completed } : item))
  }

  const deleteTask = async (task: Task) => {
    if (!client || !session) return
    const { error } = await client.from('tasks').delete().eq('id', task.id).eq('user_id', session.user.id)
    if (error) setNotice({ kind: 'error', message: 'That task couldn’t be deleted. Please try again.' })
    else { setTasks((current) => current.filter((item) => item.id !== task.id)); setTaskEditor(null); setNotice({ kind: 'success', message: 'Task deleted.' }) }
  }

  const saveNote = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!client || !session || !noteEditor) return
    const form = new FormData(event.currentTarget)
    const title = String(form.get('title') ?? '').trim()
    const body = String(form.get('body') ?? '')
    if (!title) return
    setSaving(true)
    const result = noteEditor === 'new'
      ? await client.from('notes').insert({ user_id: session.user.id, title, body }).select().single()
      : await client.from('notes').update({ title, body }).eq('id', noteEditor.id).eq('user_id', session.user.id).select().single()
    setSaving(false)
    if (result.error) setNotice({ kind: 'error', message: 'That note couldn’t be saved. Please try again.' })
    else {
      setNoteEditor(null)
      setNotice({ kind: 'success', message: noteEditor === 'new' ? 'Note saved.' : 'Note updated.' })
      await loadData()
    }
  }

  const deleteNote = async (note: Note) => {
    if (!client || !session) return
    const { error } = await client.from('notes').delete().eq('id', note.id).eq('user_id', session.user.id)
    if (error) setNotice({ kind: 'error', message: 'That note couldn’t be deleted. Please try again.' })
    else { setNotes((current) => current.filter((item) => item.id !== note.id)); setNoteEditor(null); setNotice({ kind: 'success', message: 'Note deleted.' }) }
  }

  const pendingTasks = useMemo(() => tasks.filter((task) => !task.is_completed), [tasks])
  const todayTasks = useMemo(() => pendingTasks.filter((task) => task.due_on === today()), [pendingTasks])
  const upcomingTasks = useMemo(() => pendingTasks.filter((task) => task.due_on && task.due_on >= today()).slice(0, 5), [pendingTasks])
  const displayName = session?.user.user_metadata?.full_name || session?.user.user_metadata?.name || session?.user.email?.split('@')[0] || 'Friend'

  if (!isSupabaseConfigured) return <ConfigScreen />
  if (sessionLoading) return <main className="loading-screen"><span className="loading-mark"><Sparkles size={20} /></span><LoaderCircle className="spin" size={20} /><span>Opening your space…</span></main>
  if (!session) return <SignInScreen onSignIn={openSignIn} busy={signingIn} notice={signInNotice} />

  const nav = (target: Section) => { setSection(target); setMenuOpen(false); setNotice(null) }
  const pageTitle = section === 'dashboard' ? 'Your overview' : section === 'tasks' ? 'Tasks' : 'Notes & ideas'

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand"><Brand /></div>
        <div className="workspace-label"><span className="workspace-dot" /> MY WORKSPACE <MoreHorizontal size={16} /></div>
        <nav className="primary-nav" aria-label="Main navigation">
          <button className={section === 'dashboard' ? 'nav-item active' : 'nav-item'} onClick={() => nav('dashboard')}><LayoutDashboard size={17} /><span>Overview</span><span className="nav-shortcut">⌘ 1</span></button>
          <button className={section === 'tasks' ? 'nav-item active' : 'nav-item'} onClick={() => nav('tasks')}><CheckCheck size={17} /><span>My tasks</span>{pendingTasks.length > 0 && <span className="nav-count">{pendingTasks.length}</span>}</button>
          <button className={section === 'notes' ? 'nav-item active' : 'nav-item'} onClick={() => nav('notes')}><StickyNote size={17} /><span>Notes & ideas</span></button>
        </nav>
        <div className="sidebar-spacer" />
        <div className="sidebar-note"><div className="sidebar-note-icon"><Sparkles size={15} /></div><p><strong>One thing at a time.</strong><span>You’re building good momentum.</span></p><ArrowDownRight size={16} /></div>
        <div className="sidebar-bottom"><button className="nav-item disabled-nav" disabled><Settings2 size={17} /><span>More areas</span><span className="coming-soon">SOON</span></button></div>
        <div className="account-card"><div className="avatar">{initials(displayName)}</div><div className="account-copy"><strong>{displayName}</strong><small>Personal account</small></div><button className="account-menu" aria-label="Sign out" title="Sign out" onClick={() => void signOut()}><LogOut size={16} /></button></div>
      </aside>

      {menuOpen && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}

      <div className="main-column">
        <header className="topbar">
          <button className="mobile-menu" aria-label="Open menu" onClick={() => setMenuOpen(true)}><Menu size={20} /></button>
          <div className="breadcrumb"><span>Jarvis</span><span className="crumb-slash">/</span><strong>{pageTitle}</strong></div>
          <div className="topbar-actions"><div className="live-date"><span className="live-dot" />{dateLong.format(new Date())}</div><span className="topbar-divider" /><button className="help-button" aria-label="Your workspace"><Sparkles size={17} /></button><div className="top-avatar">{initials(displayName)}</div></div>
        </header>
        <main className="content-area">
          <div className="content-inner">
            {notice && <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />}
            {dataLoading && <div className="sync-line"><LoaderCircle className="spin" size={14} /> Syncing your space</div>}
            {section === 'dashboard' && <Dashboard
              displayName={displayName}
              tasks={tasks}
              pendingTasks={pendingTasks}
              todayTasks={todayTasks}
              upcomingTasks={upcomingTasks}
              notes={notes}
              onNavigate={nav}
              onAddTask={() => setTaskEditor('new')}
              onAddNote={() => setNoteEditor('new')}
              onToggleTask={(task) => void toggleTask(task)}
              onEditTask={setTaskEditor}
              onEditNote={setNoteEditor}
            />}
            {section === 'tasks' && <TasksPage tasks={tasks} loading={dataLoading} onAdd={() => setTaskEditor('new')} onToggle={(task) => void toggleTask(task)} onEdit={setTaskEditor} />}
            {section === 'notes' && <NotesPage notes={notes} loading={dataLoading} onAdd={() => setNoteEditor('new')} onEdit={setNoteEditor} />}
          </div>
        </main>
        <nav className="mobile-tabbar" aria-label="Quick navigation">
          <button className={section === 'dashboard' ? 'mobile-tab active' : 'mobile-tab'} onClick={() => nav('dashboard')}><LayoutDashboard size={18} /><span>Today</span></button>
          <button className={section === 'tasks' ? 'mobile-tab active' : 'mobile-tab'} onClick={() => nav('tasks')}><CheckCheck size={18} /><span>Tasks</span></button>
          <button className={section === 'notes' ? 'mobile-tab active' : 'mobile-tab'} onClick={() => nav('notes')}><StickyNote size={18} /><span>Notes</span></button>
          <button className="mobile-tab mobile-tab-add" onClick={() => section === 'notes' ? setNoteEditor('new') : setTaskEditor('new')}><Plus size={19} /><span>Add</span></button>
        </nav>
        <footer className="app-footer"><span>MADE FOR YOUR EVERYDAY</span><span><span className="footer-dot" /> PRIVATE WORKSPACE</span></footer>
      </div>

      {taskEditor && <Modal title={taskEditor === 'new' ? 'Add a task' : 'Edit task'} onClose={() => setTaskEditor(null)}>
        <form className="editor-form" onSubmit={(event) => void saveTask(event)}>
          <label>What needs doing?<input name="title" maxLength={180} required placeholder="Give this task a name" defaultValue={taskEditor === 'new' ? '' : taskEditor.title} autoFocus /></label>
          <label>Due date <span className="optional-label">OPTIONAL</span><input name="due_on" type="date" defaultValue={taskEditor === 'new' ? '' : taskEditor.due_on ?? ''} /></label>
          {taskEditor !== 'new' && <button type="button" className="delete-button" onClick={() => void deleteTask(taskEditor)}><Trash2 size={16} />Delete this task</button>}
          <div className="form-actions"><button type="button" className="secondary-button" onClick={() => setTaskEditor(null)}>Cancel</button><button type="submit" className="primary-button" disabled={saving}>{saving ? <LoaderCircle className="spin" size={16} /> : <Check size={16} />}{taskEditor === 'new' ? 'Add task' : 'Save changes'}</button></div>
        </form>
      </Modal>}

      {noteEditor && <Modal title={noteEditor === 'new' ? 'Capture a thought' : 'Edit note'} onClose={() => setNoteEditor(null)}>
        <form className="editor-form" onSubmit={(event) => void saveNote(event)}>
          <label>Title<input name="title" maxLength={180} required placeholder="A thought worth keeping" defaultValue={noteEditor === 'new' ? '' : noteEditor.title} autoFocus /></label>
          <label>Your note<textarea name="body" rows={8} placeholder="Start wherever you are…" defaultValue={noteEditor === 'new' ? '' : noteEditor.body} /></label>
          {noteEditor !== 'new' && <button type="button" className="delete-button" onClick={() => void deleteNote(noteEditor)}><Trash2 size={16} />Delete this note</button>}
          <div className="form-actions"><button type="button" className="secondary-button" onClick={() => setNoteEditor(null)}>Cancel</button><button type="submit" className="primary-button" disabled={saving}>{saving ? <LoaderCircle className="spin" size={16} /> : <Check size={16} />}{noteEditor === 'new' ? 'Save note' : 'Save changes'}</button></div>
        </form>
      </Modal>}
    </div>
  )
}

function Dashboard({ displayName, tasks, pendingTasks, todayTasks, upcomingTasks, notes, onNavigate, onAddTask, onAddNote, onToggleTask, onEditTask, onEditNote }: {
  displayName: string; tasks: Task[]; pendingTasks: Task[]; todayTasks: Task[]; upcomingTasks: Task[]; notes: Note[]
  onNavigate: (section: Section) => void; onAddTask: () => void; onAddNote: () => void
  onToggleTask: (task: Task) => void; onEditTask: (task: Task) => void; onEditNote: (note: Note) => void
}) {
  const completedToday = tasks.filter((task) => task.is_completed && task.updated_at.slice(0, 10) === today()).length
  return (
    <>
      <div className="welcome-row">
        <div><div className="eyebrow welcome-date"><Sun size={14} />{dateLabel.format(new Date())}</div><h1>{greeting()}, <span>{displayName.split(' ')[0]}.</span></h1><p>Here’s a little look at what’s on your mind today.</p></div>
        <div className="welcome-art"><div className="welcome-art-glow" /><div className="welcome-sun"><Sun size={27} /></div><span className="art-dot dot-a" /><span className="art-dot dot-b" /><span className="art-dot dot-c" /><span className="art-caption">MAKE TODAY COUNT</span><span className="art-status"><i /> SYSTEM ONLINE</span><span className="art-readout">J<span>·</span>01</span></div>
      </div>

      <div className="summary-grid">
        <SummaryCard icon={<CheckCheck size={17} />} label="TO DO" value={String(pendingTasks.length).padStart(2, '0')} detail={todayTasks.length ? `${todayTasks.length} due today` : 'Nothing urgent today'} tint="green" />
        <SummaryCard icon={<CheckCircle2 size={17} />} label="DONE TODAY" value={String(completedToday).padStart(2, '0')} detail={completedToday ? 'Nice progress, keep going' : 'Your first win is waiting'} tint="lime" />
        <SummaryCard icon={<StickyNote size={17} />} label="NOTES SAVED" value={String(notes.length).padStart(2, '0')} detail={notes.length ? 'Ideas, all in one place' : 'A place for your thoughts'} tint="peach" />
      </div>

      <div className="dashboard-grid">
        <section className="surface task-surface">
          <div className="surface-heading"><div><span className="eyebrow">YOUR DAY</span><h2>Coming up</h2></div><button className="text-link" onClick={() => onNavigate('tasks')}>All tasks <ArrowRight size={14} /></button></div>
          {upcomingTasks.length ? <div className="upcoming-list">{upcomingTasks.slice(0, 4).map((task) => <TaskRow key={task.id} task={task} onToggle={() => onToggleTask(task)} onEdit={() => onEditTask(task)} compact />)}</div> : <EmptyState icon={<CheckCircle2 size={19} />} title={pendingTasks.length ? 'No upcoming dates yet' : 'A clear day ahead'} detail={pendingTasks.length ? 'Add a due date so tasks show up here.' : 'Enjoy the breathing room or add something new.'} action={pendingTasks.length ? 'Add a task' : 'Make a task'} onAction={onAddTask} />}
          <button className="add-inline" onClick={onAddTask}><span><Plus size={15} /></span>Add a task to your day</button>
        </section>

        <section className="surface notes-surface">
          <div className="surface-heading"><div><span className="eyebrow">A PLACE TO KEEP IT</span><h2>Recent notes</h2></div><button className="text-link" onClick={() => onNavigate('notes')}>All notes <ArrowRight size={14} /></button></div>
          {notes.length ? <div className="recent-notes">{notes.slice(0, 3).map((note, index) => <button className={`recent-note recent-note-${index % 3}`} key={note.id} onClick={() => onEditNote(note)}><span className="note-file"><FileText size={16} /></span><span className="recent-note-copy"><strong>{note.title}</strong><small>{note.body.trim() || 'An empty page, ready for a thought.'}</small></span><ArrowRight size={14} className="note-arrow" /></button>)}</div> : <EmptyState icon={<BookOpen size={19} />} title="Save a thought for later" detail="Notes are a good place for ideas, reminders, and things to remember." action="Write a note" onAction={onAddNote} />}
          <button className="add-inline" onClick={onAddNote}><span><Plus size={15} /></span>Capture a thought</button>
        </section>
      </div>
      <section className="focus-strip"><div className="focus-icon"><Sparkles size={17} /></div><div className="focus-copy"><span className="eyebrow">A GENTLE REMINDER</span><p>You don’t have to do everything today. Just start with one thing.</p></div><span className="focus-date">{todayTasks.length ? `${todayTasks.length} for today` : 'Whenever you’re ready'}</span></section>
    </>
  )
}

function SummaryCard({ icon, label, value, detail, tint }: { icon: ReactNode; label: string; value: string; detail: string; tint: string }) {
  return <article className="summary-card"><div className={`summary-icon summary-${tint}`}>{icon}</div><div className="summary-value">{value}</div><div className="summary-label">{label}</div><div className="summary-detail">{detail}</div></article>
}

function EmptyState({ icon, title, detail, action, onAction }: { icon: ReactNode; title: string; detail: string; action: string; onAction: () => void }) {
  return <div className="empty-state"><span className="empty-icon">{icon}</span><strong>{title}</strong><p>{detail}</p><button className="empty-action" onClick={onAction}>{action}<ArrowRight size={14} /></button></div>
}

function TaskRow({ task, onToggle, onEdit, compact = false }: { task: Task; onToggle: () => void; onEdit: () => void; compact?: boolean }) {
  return <div className={`task-row ${compact ? 'task-row-compact' : ''} ${task.is_completed ? 'task-complete' : ''}`}><button type="button" aria-label={task.is_completed ? `Mark ${task.title} incomplete` : `Complete ${task.title}`} className="task-check" onClick={onToggle}>{task.is_completed ? <Check size={13} /> : <span />}</button><button className="task-title-button" onClick={onEdit}><span className="task-title">{task.title}</span>{!compact && <small>{task.due_on ? isOverdue(task.due_on) ? 'Past due' : 'Due ' + formatDate(task.due_on) : 'No due date'}</small>}</button><span className={`task-date ${isOverdue(task.due_on) && !task.is_completed ? 'date-overdue' : ''}`}><CalendarDays size={13} />{formatDate(task.due_on)}</span><IconButton label={`Edit ${task.title}`} className="row-more" onClick={onEdit}><MoreHorizontal size={17} /></IconButton></div>
}

function TasksPage({ tasks, loading, onAdd, onToggle, onEdit }: { tasks: Task[]; loading: boolean; onAdd: () => void; onToggle: (task: Task) => void; onEdit: (task: Task) => void }) {
  const [filter, setFilter] = useState<'active' | 'completed' | 'all'>('active')
  const [query, setQuery] = useState('')
  const normalizedQuery = query.trim().toLocaleLowerCase()
  const filtered = tasks.filter((task) => {
    const matchesFilter = filter === 'all' || (filter === 'completed' ? task.is_completed : !task.is_completed)
    return matchesFilter && (!normalizedQuery || task.title.toLocaleLowerCase().includes(normalizedQuery))
  })
  return <>
    <PageIntro eyebrow="KEEP IT MOVING" title="Tasks" subtitle="A clear list makes the next step easier." action={<button className="primary-button" onClick={onAdd}><Plus size={16} />New task</button>} />
    <div className="task-toolbar"><div className="segmented-control">{(['active', 'completed', 'all'] as const).map((value) => <button key={value} className={filter === value ? 'selected' : ''} onClick={() => setFilter(value)}>{value === 'active' ? 'To do' : value === 'completed' ? 'Done' : 'All'}<span>{value === 'active' ? tasks.filter((task) => !task.is_completed).length : value === 'completed' ? tasks.filter((task) => task.is_completed).length : tasks.length}</span></button>)}</div><label className="list-search"><Search size={14} /><input type="search" aria-label="Search tasks" placeholder="Search tasks" value={query} onChange={(event) => setQuery(event.target.value)} />{query && <button type="button" className="search-clear" aria-label="Clear task search" onClick={() => setQuery('')}><X size={14} /></button>}</label></div>
    <section className="surface task-list-surface"><div className="list-header"><span>TASK</span><span>DUE DATE</span><span /></div>{loading ? <div className="list-loading"><LoaderCircle size={17} className="spin" />Loading your tasks…</div> : filtered.length ? filtered.map((task) => <TaskRow key={task.id} task={task} onToggle={() => onToggle(task)} onEdit={() => onEdit(task)} />) : normalizedQuery ? <EmptyState icon={<Search size={19} />} title="No matching tasks" detail="Try a different word or clear your search." action="Clear search" onAction={() => setQuery('')} /> : <EmptyState icon={filter === 'completed' ? <CheckCircle2 size={19} /> : <CheckCheck size={19} />} title={filter === 'completed' ? 'Nothing checked off yet' : filter === 'active' ? 'Your list is clear' : 'Start with one small thing'} detail={filter === 'completed' ? 'Finished tasks will collect here.' : 'Add a task and give your day a starting point.'} action="Add a task" onAction={onAdd} />}</section>
    <div className="privacy-caption"><span className="footer-dot" />Your tasks are private to your account.</div>
  </>
}

function NotesPage({ notes, loading, onAdd, onEdit }: { notes: Note[]; loading: boolean; onAdd: () => void; onEdit: (note: Note) => void }) {
  const [query, setQuery] = useState('')
  const normalizedQuery = query.trim().toLocaleLowerCase()
  const filtered = notes.filter((note) => !normalizedQuery || `${note.title} ${note.body}`.toLocaleLowerCase().includes(normalizedQuery))
  return <>
    <PageIntro eyebrow="IDEAS HAVE A HOME" title="Notes & ideas" subtitle="Catch a thought before it slips away." action={<button className="primary-button" onClick={onAdd}><Plus size={16} />New note</button>} />
    <div className="notes-toolbar"><label className="list-search"><Search size={14} /><input type="search" aria-label="Search notes" placeholder="Search notes and ideas" value={query} onChange={(event) => setQuery(event.target.value)} />{query && <button type="button" className="search-clear" aria-label="Clear note search" onClick={() => setQuery('')}><X size={14} /></button>}</label>{normalizedQuery && <span className="search-count">{filtered.length} {filtered.length === 1 ? 'match' : 'matches'}</span>}</div>
    {loading ? <div className="surface list-loading notes-loading"><LoaderCircle size={17} className="spin" />Loading your notes…</div> : filtered.length ? <div className="notes-grid">{filtered.map((note, index) => <button className={`note-card note-card-${index % 4}`} key={note.id} onClick={() => onEdit(note)}><div className="note-card-top"><span className="note-card-icon"><FileText size={17} /></span><span className="note-card-date">{dateLabel.format(new Date(note.updated_at))}</span><MoreHorizontal size={18} /></div><h2>{note.title}</h2><p>{note.body.trim() || 'An empty page, ready for a thought.'}</p><span className="note-card-open">Open note <ArrowRight size={14} /></span></button>)}</div> : normalizedQuery ? <section className="surface notes-empty-surface"><EmptyState icon={<Search size={19} />} title="No matching notes" detail="Try a different word or clear your search." action="Clear search" onAction={() => setQuery('')} /></section> : <section className="surface notes-empty-surface"><EmptyState icon={<BookOpen size={19} />} title="A good idea can start anywhere" detail="Write it down here, and it’ll be waiting when you need it." action="Write your first note" onAction={onAdd} /></section>}
    <div className="privacy-caption"><span className="footer-dot" />Your notes are private to your account.</div>
  </>
}

function PageIntro({ eyebrow, title, subtitle, action }: { eyebrow: string; title: string; subtitle: string; action: ReactNode }) {
  return <div className="page-intro"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>
}

export default App
