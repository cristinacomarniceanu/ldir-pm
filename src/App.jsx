import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signOut
} from 'firebase/auth';
import {
  initializeFirestore,
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  writeBatch
} from 'firebase/firestore';
import {
  LayoutDashboard,
  CheckSquare,
  FolderKanban,
  Calendar as CalendarIcon,
  Handshake,
  BarChart3,
  Link2,
  Plus,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Search,
  ExternalLink,
  FileText,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  Users,
  Sparkles,
  Download,
  Trash2,
  Edit3,
  Menu,
  X,
  LogOut,
  LogIn,
  ShieldCheck,
  Copy,
  ArrowRight,
  CircleDot,
  AlertCircle,
  TrendingUp,
  Target,
  FolderOpen,
  Archive,
  RotateCcw
} from 'lucide-react';
import './index.css';
import { API_KEY } from './cheie';

// ============================================================================
// 1. CONFIGURARE FIREBASE & PERSISTENȚĂ LOCALĂ (0 LEI, SINCRONIZARE ECHIPĂ)
// ============================================================================
const firebaseConfig = {
  apiKey: "AIzaSyDgpKVu4PeDPRdyg5ojzdw2Oe7ywiYfXhE",
  authDomain: 'pm-ldir.firebaseapp.com',
  projectId: 'pm-ldir',
  storageBucket: 'pm-ldir.firebasestorage.app',
  messagingSenderId: '15637027827',
  appId: '1:15637027827:web:4ddfc358b5f3001543d086'
};

const KEY_OK = API_KEY.startsWith('AIza');
const app = KEY_OK ? initializeApp(firebaseConfig) : null;
const auth = app ? getAuth(app) : null;
const db = app ? initializeFirestore(app, { ignoreUndefinedProperties: true }) : null;

const appId = 'ldir-pm-app-v3';
const ALLOWED_DOMAIN = '@letsdoitromania.ro';

// ============================================================================
// 2. SIGLA OFICIALĂ LET'S DO IT, ROMÂNIA! (SVG VECTORIAL CU 7 CERCURI COLORATE)
// ============================================================================
/**
 * Randare SVG fidelă a siglei Let's Do It, România!:
 * 7 cercuri colorate cu trăsături/emoji-uri albe (portocaliu, maro, verde,
 * albastru, galben-muștar, roșu, verde-lime) și textul verde 'LET'S DO IT ROMANIA!'.
 */
function LdirLogo({ size = 'md', showTagline = false }) {
  if (size === 'lg') {
    return (
      <div className="flex flex-col items-center select-none">
        <svg
          width="148"
          height="148"
          viewBox="0 0 150 150"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Sigla Let's Do It, România!"
        >
          {/* 1. Portocaliu (sus-stânga) */}
          <circle cx="52" cy="32" r="22" fill="#E45B26" />
          <path d="M38 25C46 18 57 19 64 26" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="45" cy="34" r="2.4" fill="#FFFFFF" />
          <circle cx="57" cy="34" r="2.4" fill="#FFFFFF" />

          {/* 2. Maro (sus-dreapta) */}
          <circle cx="95" cy="29" r="22" fill="#6E472B" />
          <circle cx="87" cy="29" r="2.3" fill="#FFFFFF" />
          <path d="M97 20H106V34H98" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />

          {/* 3. Verde (stânga-mijloc) */}
          <circle cx="35" cy="68" r="22" fill="#2E8B3B" />
          <circle cx="29" cy="62" r="2.4" fill="#FFFFFF" />
          <circle cx="42" cy="62" r="2.4" fill="#FFFFFF" />
          <ellipse cx="35.5" cy="75" rx="7" ry="4.8" stroke="#FFFFFF" strokeWidth="2.7" fill="none" />

          {/* 4. Albastru (centru) */}
          <circle cx="77" cy="66" r="22" fill="#1E6BB8" />
          <path
            d="M60 58L67 51L73 58L80 50L87 57L94 52"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="70" cy="68" r="2.3" fill="#FFFFFF" />
          <circle cx="83" cy="68" r="2.3" fill="#FFFFFF" />

          {/* 5. Galben-muștar (dreapta-mijloc) */}
          <circle cx="115" cy="63" r="22" fill="#E7A829" />
          <circle cx="107.5" cy="64" r="5.8" stroke="#FFFFFF" strokeWidth="2.6" />
          <circle cx="122" cy="64" r="5.8" stroke="#FFFFFF" strokeWidth="2.6" />
          <line x1="113.3" y1="64" x2="116.2" y2="64" stroke="#FFFFFF" strokeWidth="2.6" />

          {/* 6. Roșu (jos-stânga) */}
          <circle cx="57" cy="107" r="22" fill="#C92A2A" />
          <path d="M41 101C49 93 61 96 69 104" stroke="#FFFFFF" strokeWidth="2.7" strokeLinecap="round" />
          <circle cx="51" cy="110" r="2.3" fill="#FFFFFF" />
          <circle cx="63" cy="110" r="2.3" fill="#FFFFFF" />

          {/* 7. Verde-lime (jos-dreapta) */}
          <circle cx="99" cy="104" r="22" fill="#A6CE2E" />
          <circle cx="91.5" cy="98" r="2.4" fill="#FFFFFF" />
          <circle cx="106.5" cy="98" r="2.4" fill="#FFFFFF" />
          <path d="M88 108C93.5 116 104 116 109.5 108" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        </svg>

        <div className="text-center mt-1.5">
          <div className="font-black text-[#1E7F34] text-xl tracking-wider uppercase leading-tight">
            LET&apos;S DO IT
          </div>
          <div className="font-black text-[#1E7F34] text-2xl tracking-widest uppercase leading-none">
            ROMANIA!
          </div>
          {showTagline && (
            <p className="text-xs text-slate-500 font-semibold mt-2.5">
              Project Management &amp; Coordonare Echipă
            </p>
          )}
        </div>
      </div>
    );
  }

  const isSmall = size === 'sm';
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg
        width={isSmall ? 40 : 52}
        height={isSmall ? 40 : 52}
        viewBox="0 0 150 135"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-label="Sigla LDIR"
      >
        <circle cx="52" cy="28" r="21" fill="#E45B26" />
        <path d="M39 22C46 16 56 17 62 23" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="46" cy="30" r="2.2" fill="#FFFFFF" />
        <circle cx="57" cy="30" r="2.2" fill="#FFFFFF" />

        <circle cx="95" cy="25" r="21" fill="#6E472B" />
        <circle cx="88" cy="25" r="2.2" fill="#FFFFFF" />
        <path d="M97 17H105V30H98" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

        <circle cx="35" cy="64" r="21" fill="#2E8B3B" />
        <circle cx="30" cy="58" r="2.2" fill="#FFFFFF" />
        <circle cx="42" cy="58" r="2.2" fill="#FFFFFF" />
        <ellipse cx="35.5" cy="70" rx="6.5" ry="4.4" stroke="#FFFFFF" strokeWidth="2.5" fill="none" />

        <circle cx="77" cy="62" r="21" fill="#1E6BB8" />
        <path d="M61 55L67 48L73 55L79 47L86 54L92 49" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="71" cy="64" r="2.2" fill="#FFFFFF" />
        <circle cx="83" cy="64" r="2.2" fill="#FFFFFF" />

        <circle cx="115" cy="59" r="21" fill="#E7A829" />
        <circle cx="108" cy="60" r="5.3" stroke="#FFFFFF" strokeWidth="2.4" />
        <circle cx="122" cy="60" r="5.3" stroke="#FFFFFF" strokeWidth="2.4" />

        <circle cx="57" cy="102" r="21" fill="#C92A2A" />
        <path d="M42 96C49 89 60 91 67 99" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="52" cy="105" r="2.2" fill="#FFFFFF" />
        <circle cx="63" cy="105" r="2.2" fill="#FFFFFF" />

        <circle cx="99" cy="99" r="21" fill="#A6CE2E" />
        <circle cx="92" cy="93" r="2.2" fill="#FFFFFF" />
        <circle cx="106" cy="93" r="2.2" fill="#FFFFFF" />
        <path d="M89 103C94 110 104 110 109 103" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
      </svg>
      <div>
        <div
          className={`font-black text-[#1E7F34] uppercase ${
            isSmall ? 'text-xs leading-tight' : 'text-sm leading-tight tracking-wide'
          }`}
        >
          LET&apos;S DO IT ROMANIA!
        </div>
        <div className={`font-semibold text-slate-500 ${isSmall ? 'text-[10px]' : 'text-[11px]'}`}>
          Project Management Hub
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 3. DATE INIȚIALE PENTRU ECHIPA DE 12 PERSOANE & PROIECTELE LDIR
// ============================================================================
// Se completează automat cu colegii care s-au conectat cel puțin o dată
const TEAM_MEMBERS = [];
const MEMBER_COLORS = ['bg-emerald-600', 'bg-sky-600', 'bg-amber-600', 'bg-orange-600', 'bg-blue-600', 'bg-purple-600', 'bg-teal-600', 'bg-pink-600', 'bg-indigo-600', 'bg-rose-600', 'bg-cyan-600', 'bg-lime-600'];

const memberFromUser = (user) => {
  const email = user.email.toLowerCase();
  const name = user.displayName || email.split('@')[0];
  const initials = name.split(/[\s._-]+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
  const hash = [...email].reduce((a, c) => a + c.charCodeAt(0), 0);
  return { id: email, name, email, initials, role: 'Echipa LDIR', color: MEMBER_COLORS[hash % MEMBER_COLORS.length] };
};

const INITIAL_PROJECTS = [
  {
    id: 'p1',
    name: 'Ziua de Curățenie Națională',
    description: 'Cea mai mare acțiune națională de ecologizare din România – mobilizare în toate județele.',
    color: '#10B981',
    archived: false,
    milestones: ['Pregătire Națională', 'Logistică Județe', 'Campanie Comunicare', 'Ziua Evenimentului', 'Raportare Impact'],
    driveDocs: []
  },
  {
    id: 'p2',
    name: 'Doers School',
    description: 'Program educațional de mediu și leadership pentru elevi și profesori.',
    color: '#3B82F6',
    archived: false,
    milestones: ['Curriculă & Kituri', 'Înscrieri Școli', 'Ateliere Practice', 'Gala Doers'],
    driveDocs: []
  },
  {
    id: 'p3',
    name: 'Aplicația LDIR',
    description: 'Dezvoltare și mentenanță aplicație mobilă pentru cartarea deșeurilor.',
    color: '#8B5CF6',
    archived: false,
    milestones: ['Audit & UX', 'Dezvoltare Release 2.4', 'Testare Teren', 'Lansare Store'],
    driveDocs: []
  },
  {
    id: 'p4',
    name: 'Corporates',
    description: 'Acțiuni de voluntariat corporate, team building-uri verzi și parteneriate strategice.',
    color: '#F97316',
    archived: false,
    milestones: ['Pachete Sponsorizare', 'Pitching Companii', 'Implementare Acțiuni', 'Rapoarte CSR'],
    driveDocs: []
  },
  {
    id: 'p5',
    name: 'Altele',
    description: 'Inițiative interne, guvernanță ONG, comunicare instituțională și proiecte ad-hoc.',
    color: '#06B6D4',
    archived: false,
    milestones: ['Administrativ', 'Evenimente Echipă', 'Parteneriate Instituționale'],
    driveDocs: []
  }
];

const getRelativeDateStr = (daysOffset, hour = 14, minute = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  d.setHours(hour, minute, 0, 0);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// ============================================================================
// 4. FUNCȚII UTILITARE PENTRU CULORI DEADLINE & FORMATARE
// ============================================================================
const getDeadlineStatus = (deadlineStr, status) => {
  if (status === 'Finalizat') {
    return {
      type: 'done',
      label: 'Finalizat',
      badgeClass: 'bg-slate-100 text-slate-600 border-slate-300',
      cardBorder: 'border-l-4 border-l-slate-400',
      dotColor: 'bg-slate-400'
    };
  }

  const now = new Date();
  const deadline = new Date(deadlineStr);
  const diffMs = deadline - now;
  const diffHours = diffMs / (1000 * 60 * 60);
  const diffDays = diffMs / (1000 * 60 * 60 * 24);

  if (diffMs < 0) {
    const overdueDays = Math.floor(Math.abs(diffDays));
    const overdueHours = Math.floor(Math.abs(diffHours));
    const label =
      overdueDays >= 1
        ? `Întârziat ${overdueDays} ${overdueDays === 1 ? 'zi' : 'zile'}`
        : `Întârziat ${Math.max(1, overdueHours)} ore`;
    return {
      type: 'overdue',
      label,
      badgeClass: 'bg-rose-100 text-rose-700 border-rose-300 font-semibold',
      cardBorder: 'border-l-4 border-l-rose-500 bg-rose-50/30',
      dotColor: 'bg-rose-500'
    };
  }

  if (diffHours <= 36) {
    const isToday = deadline.toDateString() === now.toDateString();
    const timePart = deadlineStr.includes('T') ? deadlineStr.split('T')[1] : '';
    return {
      type: 'urgent',
      label: isToday ? `Azi, ${timePart}` : `Mâine, ${timePart}`,
      badgeClass: 'bg-amber-100 text-amber-800 border-amber-300 font-semibold',
      cardBorder: 'border-l-4 border-l-amber-500 bg-amber-50/20',
      dotColor: 'bg-amber-500'
    };
  }

  if (diffDays <= 7) {
    return {
      type: 'week',
      label: formatRoDateTime(deadlineStr),
      badgeClass: 'bg-sky-100 text-sky-800 border-sky-200',
      cardBorder: 'border-l-4 border-l-sky-500',
      dotColor: 'bg-sky-500'
    };
  }

  return {
    type: 'future',
    label: formatRoDateTime(deadlineStr),
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    cardBorder: 'border-l-4 border-l-emerald-500',
    dotColor: 'bg-emerald-500'
  };
};

const formatRoDateTime = (isoStr) => {
  if (!isoStr) return '-';
  const d = new Date(isoStr);
  if (isNaN(d.getTime())) return isoStr;
  const months = ['Ian', 'Feb', 'Mar', 'Apr', 'Mai', 'Iun', 'Iul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getDate()} ${months[d.getMonth()]}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const normalizeUrl = (rawUrl) => {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return 'https://drive.google.com';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return 'https://' + trimmed;
};

const STATUS_STYLES = {
  'De făcut': 'bg-slate-100 text-slate-700 border-slate-300',
  'În lucru': 'bg-blue-100 text-blue-700 border-blue-300',
  Blocat: 'bg-rose-100 text-rose-700 border-rose-300',
  Finalizat: 'bg-emerald-100 text-emerald-700 border-emerald-300'
};

const PRIORITY_STYLES = {
  Urgentă: 'bg-rose-500 text-white',
  Ridicată: 'bg-orange-500 text-white',
  Medie: 'bg-sky-500 text-white',
  Scăzută: 'bg-slate-400 text-white'
};

// ============================================================================
// 5. COMPONENTA PRINCIPALĂ: APP
// ============================================================================
export default function App() {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [members, setMembers] = useState([]);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');
  const [activeMemberId, setActiveMemberId] = useState('');

  // Navigație & UI
  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard | my-tasks | projects | calendar | partners | useful-links | kpis
  const [selectedProjectId, setSelectedProjectId] = useState('all');
  const [projectViewMode, setProjectViewMode] = useState('kanban'); // kanban | list | calendar
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Date Aplicație
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [fundraisingTargets, setFundraisingTargets] = useState([]);
  const [partners, setPartners] = useState([]);
  const [usefulLinks, setUsefulLinks] = useState([]);
  const [kpis, setKpis] = useState([]);

  // Modale
  const [selectedTask, setSelectedTask] = useState(null);
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
  const [newTaskDefaultProject, setNewTaskDefaultProject] = useState('p1');
  const [isPartnerModalOpen, setIsPartnerModalOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  const saveFailed = (e) => {
    console.error(e);
    showToast(`ATENȚIE: nu s-a salvat (${e.code || e.message})`);
  };

  // Autentificare Google, doar pentru adresele organizației
  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, async (user) => {
      if (user && !user.email?.toLowerCase().endsWith(ALLOWED_DOMAIN)) {
        setAuthError(`Folosește adresa ta ${ALLOWED_DOMAIN}.`);
        await signOut(auth);
        return;
      }
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) setActiveMemberId(user.email.toLowerCase());
    });
  }, []);

  // Sincronizare Firestore în timp real
  useEffect(() => {
    if (!firebaseUser) return;
    const col = (name) => collection(db, 'artifacts', appId, 'public', 'data', name);
    const onError = (e) => {
      console.error(e);
      setAuthError(`Nu pot citi baza de date (${e.code}). Verifică regulile din Firestore.`);
    };
    const listen = (name, setter) =>
      onSnapshot(col(name), (snap) => setter(snap.docs.map((d) => ({ ...d.data(), id: d.id }))), onError);

    const me = memberFromUser(firebaseUser);
    setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'members', me.id), me).catch(onError);

    let seeded = false;
    const unsubProjects = onSnapshot(
      col('projects'),
      (snap) => {
        if (snap.empty && !snap.metadata.fromCache && !seeded) {
          seeded = true;
          const batch = writeBatch(db);
          INITIAL_PROJECTS.forEach((p) => batch.set(doc(db, 'artifacts', appId, 'public', 'data', 'projects', p.id), p));
          batch.commit().catch(onError);
          return;
        }
        setProjects(snap.docs.map((d) => ({ ...d.data(), id: d.id })));
      },
      onError
    );

    const unsubs = [
      unsubProjects,
      listen('members', setMembers),
      listen('tasks', setTasks),
      listen('partners', setPartners),
      listen('kpis', setKpis),
      listen('usefulLinks', setUsefulLinks),
      listen('fundraisingTargets', setFundraisingTargets)
    ];
    return () => unsubs.forEach((u) => u());
  }, [firebaseUser]);

  TEAM_MEMBERS.splice(0, TEAM_MEMBERS.length, ...[...members].sort((a, b) => a.name.localeCompare(b.name, 'ro')));

  // Fereastra de task deschisă rămâne la zi cu modificările colegilor
  useEffect(() => {
    setSelectedTask((sel) => (sel ? tasks.find((t) => t.id === sel.id) || null : null));
  }, [tasks]);

  const handleGoogleLogin = async () => {
    setAuthError('');
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ hd: 'letsdoitromania.ro', prompt: 'select_account' });
      await signInWithPopup(auth, provider);
    } catch (err) {
      setAuthError(`Conectarea nu a reușit (${err.code}).`);
    }
  };

  const handleLogout = () => signOut(auth);

  // ============================================================================
  // 6. OPERAȚII CRUD + ARHIVARE / RESTAURARE / ELIMINARE
  // ============================================================================
  const activeProjects = useMemo(() => projects.filter((p) => !p.archived), [projects]);
  const activeTasks = useMemo(() => tasks.filter((t) => !t.archived), [tasks]);
  const activePartners = useMemo(() => partners.filter((p) => !p.archived), [partners]);
  const activeLinks = useMemo(() => usefulLinks.filter((l) => !l.archived), [usefulLinks]);

  const handleUpdateTask = async (updatedTask) => {
    setTasks((prev) => prev.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
    if (selectedTask && selectedTask.id === updatedTask.id) {
      setSelectedTask(updatedTask.archived ? null : updatedTask);
    }
    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', updatedTask.id), updatedTask);
      } catch (e) {
        saveFailed(e);
      }
    }
  };

  const handleArchiveTask = async (taskId, archiveState = true) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;
    const updated = { ...target, archived: archiveState };
    setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    if (selectedTask?.id === taskId && archiveState) setSelectedTask(null);
    showToast(archiveState ? 'Task arhivat!' : 'Task restaurat din arhivă!');
    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', taskId), updated);
      } catch (e) {
        saveFailed(e);
      }
    }
  };

  const handleDeleteTask = async (taskId) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    if (selectedTask?.id === taskId) setSelectedTask(null);
    showToast('Task eliminat definitiv.');
    if (firebaseUser) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', taskId));
      } catch (e) {
        saveFailed(e);
      }
    }
  };

  const handleCreateTask = async (newTaskData) => {
    const id = 't_' + Date.now();
    const taskObj = {
      id,
      ...newTaskData,
      archived: false,
      subtasks: newTaskData.subtasks || [],
      driveLinks: newTaskData.driveLinks || [],
      comments: []
    };
    setTasks((prev) => [taskObj, ...prev]);
    setIsNewTaskModalOpen(false);
    showToast('Task adăugat cu succes!');
    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', id), taskObj);
      } catch (e) {
        saveFailed(e);
      }
    }
  };

  const handleArchiveProject = async (projectId, archiveState = true) => {
    const proj = projects.find((p) => p.id === projectId);
    if (!proj) return;
    const updated = { ...proj, archived: archiveState };
    setProjects((prev) => prev.map((p) => (p.id === projectId ? updated : p)));
    if (selectedProjectId === projectId && archiveState) setSelectedProjectId('all');
    showToast(archiveState ? `Proiectul „${proj.name}” a fost arhivat.` : `Proiectul „${proj.name}” a fost restaurat.`);
    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'projects', projectId), updated);
      } catch (e) {
        saveFailed(e);
      }
    }
  };

  const handleAddMilestone = async (projectId, milestoneName) => {
    if (!milestoneName.trim()) return;
    const proj = projects.find((p) => p.id === projectId);
    if (!proj) return;
    const updatedProj = {
      ...proj,
      milestones: [...(proj.milestones || []), milestoneName.trim()]
    };
    setProjects((prev) => prev.map((p) => (p.id === projectId ? updatedProj : p)));
    showToast(`Etapa „${milestoneName}” adăugată!`);
    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'projects', projectId), updatedProj);
      } catch (e) {
        saveFailed(e);
      }
    }
  };

  const handleAddProjectDriveDoc = async (projectId, docName, docUrl, category = 'Document Drive') => {
    if (!docName.trim() || !docUrl.trim()) return;
    const proj = projects.find((p) => p.id === projectId);
    if (!proj) return;
    const newDoc = {
      id: 'pd_' + Date.now(),
      name: docName.trim(),
      url: normalizeUrl(docUrl),
      category: category.trim() || 'Document Drive',
      archived: false
    };
    const updatedProj = {
      ...proj,
      driveDocs: [...(proj.driveDocs || []), newDoc]
    };
    setProjects((prev) => prev.map((p) => (p.id === projectId ? updatedProj : p)));
    showToast(`Documentul „${newDoc.name}” a fost adăugat la proiect!`);
    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'projects', projectId), updatedProj);
      } catch (e) {
        saveFailed(e);
      }
    }
  };

  const handleArchiveProjectDriveDoc = async (projectId, docId, archiveState = true) => {
    const proj = projects.find((p) => p.id === projectId);
    if (!proj) return;
    const updatedProj = {
      ...proj,
      driveDocs: (proj.driveDocs || []).map((d) => (d.id === docId ? { ...d, archived: archiveState } : d))
    };
    setProjects((prev) => prev.map((p) => (p.id === projectId ? updatedProj : p)));
    showToast(archiveState ? 'Document arhivat.' : 'Document restaurat.');
    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'projects', projectId), updatedProj);
      } catch (e) {
        saveFailed(e);
      }
    }
  };

  const handleDeleteProjectDriveDoc = async (projectId, docId) => {
    const proj = projects.find((p) => p.id === projectId);
    if (!proj) return;
    const updatedProj = {
      ...proj,
      driveDocs: (proj.driveDocs || []).filter((d) => d.id !== docId)
    };
    setProjects((prev) => prev.map((p) => (p.id === projectId ? updatedProj : p)));
    showToast('Link eliminat de la proiect.');
    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'projects', projectId), updatedProj);
      } catch (e) {
        saveFailed(e);
      }
    }
  };

  // Fundraising Target / Campanii de Prospectare
  const handleUpdateFundraisingTarget = async (updatedTarget) => {
    const clean = {
      ...updatedTarget,
      targetCompanies: Math.max(0, Number(updatedTarget.targetCompanies) || 0),
      contacted: Math.max(0, Number(updatedTarget.contacted) || 0),
      replied: Math.max(0, Number(updatedTarget.replied) || 0),
      meetingsAccepted: Math.max(0, Number(updatedTarget.meetingsAccepted) || 0),
      contractsSigned: Math.max(0, Number(updatedTarget.contractsSigned) || 0)
    };
    setFundraisingTargets((prev) => prev.map((ft) => (ft.id === clean.id ? clean : ft)));
    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'fundraisingTargets', clean.id), clean);
      } catch (e) {
        saveFailed(e);
      }
    }
  };

  const handleAddFundraisingTarget = async (newTargetData) => {
    const id = 'ft_' + Date.now();
    const obj = {
      id,
      campaignName: newTargetData.campaignName.trim(),
      projectId: newTargetData.projectId || 'p4',
      targetCompanies: Math.max(0, Number(newTargetData.targetCompanies) || 1000),
      contacted: Math.max(0, Number(newTargetData.contacted) || 0),
      replied: Math.max(0, Number(newTargetData.replied) || 0),
      meetingsAccepted: Math.max(0, Number(newTargetData.meetingsAccepted) || 0),
      contractsSigned: Math.max(0, Number(newTargetData.contractsSigned) || 0),
      archived: false
    };
    setFundraisingTargets((prev) => [...prev, obj]);
    showToast(`Campania „${obj.campaignName}” a fost adăugată!`);
    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'fundraisingTargets', id), obj);
      } catch (e) {
        saveFailed(e);
      }
    }
  };

  const handleArchiveFundraisingTarget = async (targetId, archiveState = true) => {
    const target = fundraisingTargets.find((ft) => ft.id === targetId);
    if (!target) return;
    const updated = { ...target, archived: archiveState };
    setFundraisingTargets((prev) => prev.map((ft) => (ft.id === targetId ? updated : ft)));
    showToast(archiveState ? `Campania „${target.campaignName}” a fost arhivată.` : 'Campania a fost restaurată.');
    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'fundraisingTargets', targetId), updated);
      } catch (e) {
        saveFailed(e);
      }
    }
  };

  const handleDeleteFundraisingTarget = async (targetId) => {
    setFundraisingTargets((prev) => prev.filter((ft) => ft.id !== targetId));
    showToast('Campania de target a fost eliminată.');
    if (firebaseUser) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'fundraisingTargets', targetId));
      } catch (e) {
        saveFailed(e);
      }
    }
  };

  // Parteneri CRM
  const handleSavePartner = async (partnerData) => {
    const isEdit = Boolean(partnerData.id);
    const id = isEdit ? partnerData.id : 'part_' + Date.now();
    const obj = { ...partnerData, id, archived: partnerData.archived ?? false };
    if (isEdit) {
      setPartners((prev) => prev.map((p) => (p.id === id ? obj : p)));
      showToast('Partener actualizat!');
    } else {
      setPartners((prev) => [obj, ...prev]);
      showToast('Partener nou adăugat!');
    }
    setIsPartnerModalOpen(false);
    setEditingPartner(null);
    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'partners', id), obj);
      } catch (e) {
        saveFailed(e);
      }
    }
  };

  const handleArchivePartner = async (partnerId, archiveState = true) => {
    const pt = partners.find((p) => p.id === partnerId);
    if (!pt) return;
    const updated = { ...pt, archived: archiveState };
    setPartners((prev) => prev.map((p) => (p.id === partnerId ? updated : p)));
    showToast(archiveState ? `Partenerul „${pt.company}” a fost arhivat.` : 'Partener restaurat.');
    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'partners', partnerId), updated);
      } catch (e) {
        saveFailed(e);
      }
    }
  };

  const handleDeletePartner = async (partnerId) => {
    setPartners((prev) => prev.filter((p) => p.id !== partnerId));
    showToast('Fișa partenerului a fost eliminată (GDPR).');
    if (firebaseUser) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'partners', partnerId));
      } catch (e) {
        saveFailed(e);
      }
    }
  };

  // Linkuri Utile Drive
  const handleAddUsefulLink = async (linkData) => {
    const id = 'ul_' + Date.now();
    const newItem = {
      id,
      title: linkData.title.trim(),
      url: normalizeUrl(linkData.url),
      projectId: linkData.projectId || 'general',
      category: (linkData.category || 'Resurse Drive').trim(),
      description: (linkData.description || '').trim(),
      archived: false
    };
    setUsefulLinks((prev) => [newItem, ...prev]);
    showToast(`Linkul „${newItem.title}” a fost adăugat!`);
    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'usefulLinks', id), newItem);
      } catch (e) {
        saveFailed(e);
      }
    }
  };

  const handleArchiveUsefulLink = async (linkId, archiveState = true) => {
    const item = usefulLinks.find((l) => l.id === linkId);
    if (!item) return;
    const updated = { ...item, archived: archiveState };
    setUsefulLinks((prev) => prev.map((l) => (l.id === linkId ? updated : l)));
    showToast(archiveState ? 'Link arhivat.' : 'Link restaurat.');
    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'usefulLinks', linkId), updated);
      } catch (e) {
        saveFailed(e);
      }
    }
  };

  const handleDeleteUsefulLink = async (linkId) => {
    setUsefulLinks((prev) => prev.filter((l) => l.id !== linkId));
    showToast('Link eliminat.');
    if (firebaseUser) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'usefulLinks', linkId));
      } catch (e) {
        saveFailed(e);
      }
    }
  };

  const handleUpdateKpi = async (kpiId, newCurrent) => {
    const val = Math.max(0, Number(newCurrent) || 0);
    setKpis((prev) => prev.map((k) => (k.id === kpiId ? { ...k, current: val } : k)));
    if (firebaseUser) {
      try {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'kpis', kpiId), { current: val });
      } catch (e) {
        saveFailed(e);
      }
    }
  };

  const kpiDoc = (id) => doc(db, 'artifacts', appId, 'public', 'data', 'kpis', id);
  const handleAddKpi = (data) => {
    const id = 'k_' + Date.now();
    setDoc(kpiDoc(id), { id, ...data, current: 0, archived: false }).catch(saveFailed);
  };
  const handleArchiveKpi = (id, archived) => updateDoc(kpiDoc(id), { archived }).catch(saveFailed);
  const handleDeleteKpi = (id) => {
    if (window.confirm('Ștergi definitiv acest KPI?')) deleteDoc(kpiDoc(id)).catch(saveFailed);
  };

  const handleCloneCampaignTemplate = async () => {
    const newProjId = 'p_' + Date.now();
    const year = new Date().getFullYear() + 1;
    const newProj = {
      id: newProjId,
      name: `Ziua de Curățenie Națională ${year}`,
      description: `Ediția ${year} – creată din template-ul reutilizabil LDIR.`,
      color: '#059669',
      archived: false,
      milestones: ['Pregătire Națională', 'Logistică Județe', 'Campanie Comunicare', 'Ziua Evenimentului', 'Raportare Impact'],
      driveDocs: []
    };

    const templateTasks = [
      {
        id: 't_tpl_1_' + Date.now(),
        title: 'Stabilire dată oficială și calendar național',
        description: 'Aprobare în Board și aliniere cu rețeaua globală Let\'s Do It.',
        projectId: newProjId,
        milestone: 'Pregătire Națională',
        assigneeId: activeMemberId,
        deadline: getRelativeDateStr(14, 15, 0),
        priority: 'Urgentă',
        status: 'De făcut',
        archived: false,
        subtasks: [{ id: 'st1', title: 'Ședință Board LDIR', done: false }],
        driveLinks: [],
        comments: []
      },
      {
        id: 't_tpl_2_' + Date.now(),
        title: 'Deschidere apel recrutare coordonatori',
        description: 'Formular înscriere și aliniere coordonatori regionali/județeni.',
        projectId: newProjId,
        milestone: 'Pregătire Națională',
        assigneeId: activeMemberId,
        deadline: getRelativeDateStr(21, 17, 0),
        priority: 'Ridicată',
        status: 'De făcut',
        archived: false,
        subtasks: [],
        driveLinks: [],
        comments: []
      },
      {
        id: 't_tpl_3_' + Date.now(),
        title: 'Estimare necesar saci și mănuși ecologice',
        description: 'Centralizare cereri de materiale pentru voluntari.',
        projectId: newProjId,
        milestone: 'Logistică Județe',
        assigneeId: activeMemberId,
        deadline: getRelativeDateStr(30, 14, 0),
        priority: 'Medie',
        status: 'De făcut',
        archived: false,
        subtasks: [],
        driveLinks: [],
        comments: []
      }
    ];

    setProjects((prev) => [...prev, newProj]);
    setTasks((prev) => [...templateTasks, ...prev]);
    setSelectedProjectId(newProjId);
    setActiveTab('projects');
    showToast(`Proiectul „${newProj.name}” a fost creat din template!`);

    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'projects', newProjId), newProj);
        for (const t of templateTasks) {
          await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', t.id), t);
        }
      } catch (e) {
        saveFailed(e);
      }
    }
  };

  const overdueTasks = useMemo(() => {
    return activeTasks.filter((t) => getDeadlineStatus(t.deadline, t.status).type === 'overdue');
  }, [activeTasks]);

  const currentMember = useMemo(() => {
    return TEAM_MEMBERS.find((m) => m.id === activeMemberId) || (firebaseUser ? memberFromUser(firebaseUser) : null);
  }, [activeMemberId, members, firebaseUser]);

  // ============================================================================
  // 7. ECRAN DE START / LOGIN CU SIGLA LDIR
  // ============================================================================
  if (!KEY_OK) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center">
        <p className="font-bold text-slate-700">Mai e un pas: pune cheia Firebase în fișierul src/cheie.js.</p>
      </div>
    );
  }

  if (!authReady) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500">Se încarcă...</div>;
  }

  if (!firebaseUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-sky-50 to-amber-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-emerald-100 p-8 text-center">
          <div className="mb-6">
            <LdirLogo size="lg" showTagline={true} />
          </div>

          <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold tracking-wide uppercase mb-3">
            Echipă @letsdoitromania.ro
          </span>
          <p className="text-slate-600 mb-6 text-sm leading-relaxed">
            Organizăm proiectele, deadline-urile pe zile și ore, documentele Drive, target-ul de fundraising și partenerii într-un spațiu simplu și colorat.
          </p>

          {authError && (
            <div className="mb-5 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs text-left flex gap-2.5 items-start">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <div className="space-y-3">
            <button
              onClick={handleGoogleLogin}
              className="w-full py-3.5 px-5 bg-[#1E7F34] hover:bg-emerald-800 active:scale-[0.99] text-white font-semibold rounded-2xl shadow-md shadow-emerald-200 transition flex items-center justify-center gap-3 cursor-pointer"
            >
              <LogIn className="w-5 h-5" />
              Conectare cu Google (@letsdoitromania.ro)
            </button>

          </div>

          <div className="mt-7 pt-5 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Buget 0 lei • Conform GDPR</span>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // 8. INTERFAȚA PRINCIPALĂ DUPĂ AUTENTIFICARE / DEMO
  // ============================================================================
  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard Control',
      icon: LayoutDashboard,
      badge: overdueTasks.length > 0 ? overdueTasks.length : null,
      badgeColor: 'bg-rose-500'
    },
    {
      id: 'my-tasks',
      label: 'Taskurile Mele',
      icon: CheckSquare,
      badge: activeTasks.filter((t) => t.assigneeId === activeMemberId && t.status !== 'Finalizat').length,
      badgeColor: 'bg-emerald-500'
    },
    { id: 'projects', label: 'Proiecte & Kanban', icon: FolderKanban },
    { id: 'calendar', label: 'Calendar Zile & Ore', icon: CalendarIcon },
    { id: 'partners', label: 'Fundraising & Parteneri', icon: Handshake },
    { id: 'useful-links', label: 'Linkuri Utile Drive', icon: Link2, badge: activeLinks.length, badgeColor: 'bg-sky-600' },
    { id: 'kpis', label: 'KPI-uri & Template-uri', icon: BarChart3 }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col md:flex-row font-sans">
      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {authError && (
        <div className="fixed top-0 inset-x-0 z-50 bg-rose-600 text-white text-sm font-semibold p-3 text-center">{authError}</div>
      )}

      {/* SIDEBAR DESKTOP */}
      <aside className="hidden md:flex md:w-72 md:flex-col md:fixed md:inset-y-0 bg-white border-r border-slate-200/80 z-30">
        <div className="p-4 border-b border-slate-100">
          <LdirLogo size="md" />
          <div className="mt-2 flex items-center justify-between px-1">
            <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Sincronizat Live
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase">v1.3</span>
          </div>
        </div>

        <div className="p-4 pb-2">
          <button
            onClick={() => {
              setNewTaskDefaultProject(selectedProjectId === 'all' ? activeProjects[0]?.id || 'p1' : selectedProjectId);
              setIsNewTaskModalOpen(true);
            }}
            className="w-full py-3 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold rounded-2xl shadow-md shadow-emerald-200/70 flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            Adaugă Task Nou
          </button>
        </div>

        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-800 shadow-xs border border-emerald-200/70'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== null && item.badge !== undefined && (
                  <span className={`px-2 py-0.5 text-[11px] font-bold text-white rounded-full ${item.badgeColor}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-4 pb-1.5 px-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Proiecte Active</p>
          </div>
          <div className="space-y-1">
            {activeProjects.map((proj) => (
              <button
                key={proj.id}
                onClick={() => {
                  setSelectedProjectId(proj.id);
                  setActiveTab('projects');
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition text-left cursor-pointer"
              >
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: proj.color }}></span>
                <span className="truncate">{proj.name}</span>
              </button>
            ))}
          </div>
        </nav>

        <div className="p-3.5 border-t border-slate-100 bg-slate-50/70">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
            Vizualizezi ca:
          </label>
          <div className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-xl ${currentMember.color} text-white font-bold text-xs flex items-center justify-center shrink-0`}
            >
              {currentMember.initials}
            </div>
            <select
              value={activeMemberId}
              onChange={(e) => setActiveMemberId(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {TEAM_MEMBERS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
            <button
              onClick={handleLogout}
              title="Ieșire"
              className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* HEADER MOBIL */}
      <header className="md:hidden bg-white border-b border-slate-200 px-3.5 py-2.5 flex items-center justify-between sticky top-0 z-30">
        <LdirLogo size="sm" />
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsNewTaskModalOpen(true)}
            className="p-2 bg-emerald-600 text-white rounded-xl shadow-xs cursor-pointer"
            title="Task Nou"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-600 bg-slate-100 rounded-xl cursor-pointer"
            title="Meniu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* MENIU MOBIL */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-14 bg-white z-40 p-4 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between p-3 rounded-2xl text-sm font-semibold ${
                    activeTab === item.id ? 'bg-emerald-50 text-emerald-700' : 'text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge ? (
                    <span className={`px-2.5 py-0.5 text-xs text-white rounded-full ${item.badgeColor}`}>
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
          <div className="pt-4 border-t border-slate-200">
            <label className="block text-xs font-bold text-slate-500 mb-2">Schimbă membrul echipei:</label>
            <select
              value={activeMemberId}
              onChange={(e) => setActiveMemberId(e.target.value)}
              className="w-full p-3 border border-slate-200 rounded-xl text-sm font-semibold mb-3"
            >
              {TEAM_MEMBERS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
            <button
              onClick={handleLogout}
              className="w-full py-3 bg-rose-50 text-rose-600 font-semibold rounded-xl cursor-pointer"
            >
              Deconectare
            </button>
          </div>
        </div>
      )}

      {/* CONȚINUT PRINCIPAL */}
      <main className="flex-1 md:pl-72 pb-24 md:pb-10">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
          {activeTab === 'dashboard' && (
            <DashboardView
              projects={activeProjects}
              tasks={activeTasks}
              overdueTasks={overdueTasks}
              onSelectTask={setSelectedTask}
              onQuickStatusChange={(task, newStatus) => handleUpdateTask({ ...task, status: newStatus })}
              onOpenProject={(projId) => {
                setSelectedProjectId(projId);
                setActiveTab('projects');
              }}
              onFilterByMember={(memberId) => {
                setActiveMemberId(memberId);
                setActiveTab('my-tasks');
              }}
            />
          )}

          {activeTab === 'my-tasks' && (
            <MyTasksView
              tasks={activeTasks}
              projects={activeProjects}
              currentMember={currentMember}
              onSelectMember={setActiveMemberId}
              onSelectTask={setSelectedTask}
              onQuickStatusChange={(task, newStatus) => handleUpdateTask({ ...task, status: newStatus })}
              onNewTask={() => setIsNewTaskModalOpen(true)}
            />
          )}

          {activeTab === 'projects' && (
            <ProjectsView
              allProjects={projects}
              projects={activeProjects}
              tasks={activeTasks}
              selectedProjectId={selectedProjectId}
              onSelectProject={setSelectedProjectId}
              viewMode={projectViewMode}
              onChangeViewMode={setProjectViewMode}
              onSelectTask={setSelectedTask}
              onQuickStatusChange={(task, newStatus) => handleUpdateTask({ ...task, status: newStatus })}
              onAddMilestone={handleAddMilestone}
              onArchiveProject={handleArchiveProject}
              onAddProjectDriveDoc={handleAddProjectDriveDoc}
              onArchiveProjectDriveDoc={handleArchiveProjectDriveDoc}
              onDeleteProjectDriveDoc={handleDeleteProjectDriveDoc}
              onOpenNewTask={(projId) => {
                setNewTaskDefaultProject(projId === 'all' ? activeProjects[0]?.id || 'p1' : projId);
                setIsNewTaskModalOpen(true);
              }}
            />
          )}

          {activeTab === 'projects' && (
            <ArchiveBox
              projects={projects.filter((p) => p.archived)}
              tasks={tasks.filter((t) => t.archived)}
              onRestoreProject={(id) => handleArchiveProject(id, false)}
              onRestoreTask={(id) => handleArchiveTask(id, false)}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarView
              tasks={activeTasks}
              projects={activeProjects}
              onSelectTask={setSelectedTask}
              onOpenNewTask={() => setIsNewTaskModalOpen(true)}
            />
          )}

          {activeTab === 'partners' && (
            <PartnersView
              projects={activeProjects}
              fundraisingTargets={fundraisingTargets}
              onUpdateTarget={handleUpdateFundraisingTarget}
              onAddTarget={handleAddFundraisingTarget}
              onArchiveTarget={handleArchiveFundraisingTarget}
              onDeleteTarget={handleDeleteFundraisingTarget}
              partners={partners}
              onAddPartner={() => {
                setEditingPartner(null);
                setIsPartnerModalOpen(true);
              }}
              onEditPartner={(pt) => {
                setEditingPartner(pt);
                setIsPartnerModalOpen(true);
              }}
              onArchivePartner={handleArchivePartner}
              onDeletePartner={handleDeletePartner}
            />
          )}

          {activeTab === 'useful-links' && (
            <UsefulLinksView
              links={usefulLinks}
              projects={activeProjects}
              onAddLink={handleAddUsefulLink}
              onArchiveLink={handleArchiveUsefulLink}
              onDeleteLink={handleDeleteUsefulLink}
            />
          )}

          {activeTab === 'kpis' && (
            <KpisAndTemplatesView
              kpis={kpis}
              projects={activeProjects}
              onUpdateKpi={handleUpdateKpi}
              onAddKpi={handleAddKpi}
              onArchiveKpi={handleArchiveKpi}
              onDeleteKpi={handleDeleteKpi}
              onCloneTemplate={handleCloneCampaignTemplate}
            />
          )}
        </div>
      </main>

      {/* BARĂ NAVIGAȚIE JOS MOBIL */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 flex justify-around py-2 z-30">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-[10px] font-semibold relative ${
                active ? 'text-emerald-600' : 'text-slate-500'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="truncate max-w-[46px]">{item.label.split(' ')[0]}</span>
              {item.badge ? (
                <span
                  className={`absolute top-0 right-1 w-4 h-4 text-[10px] flex items-center justify-center text-white rounded-full ${item.badgeColor}`}
                >
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* MODALE */}
      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          projects={activeProjects}
          currentMember={currentMember}
          onClose={() => setSelectedTask(null)}
          onUpdate={handleUpdateTask}
          onArchive={(id) => handleArchiveTask(id, true)}
          onDelete={handleDeleteTask}
        />
      )}

      {isNewTaskModalOpen && (
        <NewTaskModal
          projects={activeProjects}
          defaultProjectId={newTaskDefaultProject}
          defaultAssigneeId={activeMemberId}
          onClose={() => setIsNewTaskModalOpen(false)}
          onCreate={handleCreateTask}
        />
      )}

      {isPartnerModalOpen && (
        <PartnerModal
          partner={editingPartner}
          projects={activeProjects}
          onClose={() => {
            setIsPartnerModalOpen(false);
            setEditingPartner(null);
          }}
          onSave={handleSavePartner}
        />
      )}
    </div>
  );
}

// ============================================================================
// 9. DASHBOARD GENERAL
// ============================================================================
function DashboardView({ projects, tasks, overdueTasks, onSelectTask, onQuickStatusChange, onOpenProject, onFilterByMember }) {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'Finalizat').length;
  const blockedTasks = tasks.filter((t) => t.status === 'Blocat').length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Panou de Control LDIR</h2>
          <p className="text-slate-500 text-sm mt-1">
            Situația în timp real pe toate proiectele și echipă.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="bg-white px-4 py-2.5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-2.5">
            <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
            <span className="text-xs font-semibold text-slate-600">Finalizate:</span>
            <span className="text-sm font-extrabold text-slate-900">
              {completedTasks}/{totalTasks}
            </span>
          </div>
          <div className="bg-white px-4 py-2.5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-2.5">
            <span className="w-3 h-3 rounded-full bg-rose-500"></span>
            <span className="text-xs font-semibold text-slate-600">Blocate:</span>
            <span className="text-sm font-extrabold text-rose-600">{blockedTasks}</span>
          </div>
        </div>
      </div>

      {overdueTasks.length > 0 ? (
        <div className="bg-gradient-to-r from-rose-600 to-red-600 rounded-3xl p-5 sm:p-6 text-white shadow-lg shadow-rose-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg">
                Atenție: {overdueTasks.length} {overdueTasks.length === 1 ? 'task întârziat' : 'taskuri întârziate'}!
              </h3>
              <p className="text-rose-100 text-xs">
                Click pe un task pentru detalii sau marchează-l direct ca rezolvat.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {overdueTasks.map((task) => {
              const proj = projects.find((p) => p.id === task.projectId);
              const member = TEAM_MEMBERS.find((m) => m.id === task.assigneeId);
              const dl = getDeadlineStatus(task.deadline, task.status);
              return (
                <div
                  key={task.id}
                  onClick={() => onSelectTask(task)}
                  className="bg-white text-slate-900 rounded-2xl p-4 shadow-xs hover:shadow-md transition cursor-pointer flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className="px-2 py-0.5 rounded-md text-[10px] font-bold text-white truncate"
                        style={{ backgroundColor: proj?.color || '#64748b' }}
                      >
                        {proj?.name}
                      </span>
                      <span className="text-xs font-bold text-rose-600">{dl.label}</span>
                    </div>
                    <p className="font-bold text-sm text-slate-900 truncate">{task.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Responsabil: <strong className="text-slate-700">{member?.name}</strong>
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onQuickStatusChange(task, 'Finalizat');
                    }}
                    className="px-3 py-2 bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white rounded-xl text-xs font-bold transition shrink-0 cursor-pointer"
                  >
                    ✓ Rezolvat
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-5 flex items-center gap-4 text-emerald-900">
          <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
          <div>
            <h3 className="font-bold text-base">Excelent! Nu există niciun task întârziat.</h3>
            <p className="text-xs text-emerald-700">Toate proiectele LDIR sunt în grafic.</p>
          </div>
        </div>
      )}

      <div>
        <h3 className="text-lg font-extrabold text-slate-900 mb-4 flex items-center gap-2">
          <FolderKanban className="w-5 h-5 text-emerald-600" />
          Progres Proiecte Active
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((proj) => {
            const projTasks = tasks.filter((t) => t.projectId === proj.id);
            const done = projTasks.filter((t) => t.status === 'Finalizat').length;
            const overdue = projTasks.filter((t) => getDeadlineStatus(t.deadline, t.status).type === 'overdue').length;
            const blocked = projTasks.filter((t) => t.status === 'Blocat').length;
            const percent = projTasks.length > 0 ? Math.round((done / projTasks.length) * 100) : 0;

            return (
              <div
                key={proj.id}
                onClick={() => onOpenProject(proj.id)}
                className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-xs hover:shadow-md transition cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span
                      className="px-3 py-1 rounded-xl text-xs font-bold text-white shadow-xs"
                      style={{ backgroundColor: proj.color }}
                    >
                      {proj.name}
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition" />
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2 mb-4">{proj.description}</p>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1.5">
                    <span className="text-slate-600">Progres general</span>
                    <span style={{ color: proj.color }}>
                      {percent}% ({done}/{projTasks.length})
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden mb-4">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${percent}%`, backgroundColor: proj.color }}
                    ></div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                    <span className="text-slate-500 font-medium">{projTasks.length - done} active</span>
                    <div className="flex gap-2">
                      {overdue > 0 && (
                        <span className="px-2 py-0.5 rounded-lg bg-rose-100 text-rose-700 font-bold">
                          {overdue} întârziate
                        </span>
                      )}
                      {blocked > 0 && (
                        <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-800 font-bold">
                          {blocked} blocate
                        </span>
                      )}
                      {overdue === 0 && blocked === 0 && (
                        <span className="px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 font-semibold">
                          În grafic
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-extrabold text-slate-900 mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-sky-600" />
          Încărcare Echipă
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {TEAM_MEMBERS.map((member) => {
            const mTasks = tasks.filter((t) => t.assigneeId === member.id && t.status !== 'Finalizat');
            const mOverdue = mTasks.filter((t) => getDeadlineStatus(t.deadline, t.status).type === 'overdue').length;
            return (
              <div
                key={member.id}
                onClick={() => onFilterByMember(member.id)}
                className="bg-white p-3.5 rounded-2xl border border-slate-200/80 hover:border-emerald-300 shadow-xs hover:shadow transition cursor-pointer flex items-center gap-3"
              >
                <div
                  className={`w-11 h-11 rounded-2xl ${member.color} text-white font-bold text-sm flex items-center justify-center shrink-0`}
                >
                  {member.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-sm text-slate-900 truncate">{member.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">{member.role}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs font-semibold text-slate-700">{mTasks.length} active</span>
                    {mOverdue > 0 && (
                      <span className="px-1.5 py-0.5 bg-rose-100 text-rose-700 rounded text-[10px] font-bold">
                        {mOverdue} întârziate
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 10. TASKURILE MELE
// ============================================================================
function MyTasksView({ tasks, projects, currentMember, onSelectMember, onSelectTask, onQuickStatusChange, onNewTask }) {
  const [showCompleted, setShowCompleted] = useState(false);

  const myTasks = useMemo(() => {
    return tasks.filter((t) => t.assigneeId === currentMember.id);
  }, [tasks, currentMember.id]);

  const overdueList = myTasks.filter((t) => getDeadlineStatus(t.deadline, t.status).type === 'overdue');
  const todayAndWeekList = myTasks.filter((t) =>
    ['urgent', 'week'].includes(getDeadlineStatus(t.deadline, t.status).type)
  );
  const upcomingList = myTasks.filter((t) => getDeadlineStatus(t.deadline, t.status).type === 'future');
  const completedList = myTasks.filter((t) => t.status === 'Finalizat');

  const renderTaskCard = (task) => {
    const proj = projects.find((p) => p.id === task.projectId);
    const dl = getDeadlineStatus(task.deadline, task.status);
    const doneSubtasks = (task.subtasks || []).filter((s) => s.done).length;
    const totalSubtasks = (task.subtasks || []).length;

    return (
      <div
        key={task.id}
        onClick={() => onSelectTask(task)}
        className={`bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:shadow-md transition cursor-pointer ${dl.cardBorder}`}
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <span
            className="px-2.5 py-0.5 rounded-lg text-[11px] font-bold text-white"
            style={{ backgroundColor: proj?.color || '#64748b' }}
          >
            {proj?.name}
          </span>
          <span className={`px-2.5 py-0.5 rounded-lg text-[11px] border ${dl.badgeClass}`}>{dl.label}</span>
        </div>

        <h4 className={`font-bold text-sm mb-2 ${task.status === 'Finalizat' ? 'line-through text-slate-400' : 'text-slate-900'}`}>
          {task.title}
        </h4>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-3">
          <span className="bg-slate-100 px-2 py-0.5 rounded-md font-medium">{task.milestone}</span>
          {totalSubtasks > 0 && (
            <span className="flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded-md">
              <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
              {doneSubtasks}/{totalSubtasks}
            </span>
          )}
          {(task.driveLinks || []).length > 0 && (
            <span className="flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md font-medium">
              <FileText className="w-3.5 h-3.5" />
              {task.driveLinks.length} doc
            </span>
          )}
        </div>

        <div
          className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          <select
            value={task.status}
            onChange={(e) => onQuickStatusChange(task, e.target.value)}
            className={`text-xs font-bold px-2.5 py-1.5 rounded-xl border cursor-pointer focus:outline-none ${STATUS_STYLES[task.status]}`}
          >
            <option value="De făcut">De făcut</option>
            <option value="În lucru">În lucru</option>
            <option value="Blocat">Blocat</option>
            <option value="Finalizat">Finalizat</option>
          </select>

          {task.status !== 'Finalizat' && (
            <button
              onClick={() => onQuickStatusChange(task, 'Finalizat')}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition cursor-pointer"
            >
              ✓ Gata
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div
            className={`w-14 h-14 rounded-2xl ${currentMember.color} text-white font-extrabold text-lg flex items-center justify-center shadow-md`}
          >
            {currentMember.initials}
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">Taskurile lui {currentMember.name}</h2>
            <p className="text-xs text-slate-500">
              {currentMember.role} • {currentMember.email}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={currentMember.id}
            onChange={(e) => onSelectMember(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700"
          >
            {TEAM_MEMBERS.map((m) => (
              <option key={m.id} value={m.id}>
                Vezi taskuri: {m.name}
              </option>
            ))}
          </select>
          <button
            onClick={onNewTask}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Task Nou
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-rose-50/60 border border-rose-200 rounded-3xl p-4">
          <div className="flex items-center justify-between mb-4 px-1">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500"></span>
              <h3 className="font-extrabold text-rose-900 text-base">Întârziate</h3>
            </div>
            <span className="px-2.5 py-0.5 bg-rose-600 text-white text-xs font-extrabold rounded-full">
              {overdueList.length}
            </span>
          </div>
          <div className="space-y-3">
            {overdueList.length > 0 ? (
              overdueList.map(renderTaskCard)
            ) : (
              <div className="bg-white/80 rounded-2xl p-6 text-center text-xs text-rose-700 font-medium">
                Niciun task întârziat!
              </div>
            )}
          </div>
        </div>

        <div className="bg-amber-50/60 border border-amber-200 rounded-3xl p-4">
          <div className="flex items-center justify-between mb-4 px-1">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-amber-500"></span>
              <h3 className="font-extrabold text-amber-900 text-base">Azi &amp; Săptămâna asta</h3>
            </div>
            <span className="px-2.5 py-0.5 bg-amber-500 text-white text-xs font-extrabold rounded-full">
              {todayAndWeekList.length}
            </span>
          </div>
          <div className="space-y-3">
            {todayAndWeekList.length > 0 ? (
              todayAndWeekList.map(renderTaskCard)
            ) : (
              <div className="bg-white/80 rounded-2xl p-6 text-center text-xs text-amber-800 font-medium">
                Niciun deadline urgent săptămâna aceasta.
              </div>
            )}
          </div>
        </div>

        <div className="bg-emerald-50/60 border border-emerald-200 rounded-3xl p-4">
          <div className="flex items-center justify-between mb-4 px-1">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
              <h3 className="font-extrabold text-emerald-900 text-base">Urmează (La timp)</h3>
            </div>
            <span className="px-2.5 py-0.5 bg-emerald-600 text-white text-xs font-extrabold rounded-full">
              {upcomingList.length}
            </span>
          </div>
          <div className="space-y-3">
            {upcomingList.length > 0 ? (
              upcomingList.map(renderTaskCard)
            ) : (
              <div className="bg-white/80 rounded-2xl p-6 text-center text-xs text-emerald-800 font-medium">
                Nu ai alte taskuri planificate ulterior.
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="pt-2">
        <button
          onClick={() => setShowCompleted(!showCompleted)}
          className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-2 cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {showCompleted ? 'Ascunde' : 'Arată'} taskurile finalizate ({completedList.length})
        </button>
        {showCompleted && completedList.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">{completedList.map(renderTaskCard)}</div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 11. PROIECTE (LISTĂ, KANBAN, CALENDAR + DOCUMENTE DRIVE + ARHIVARE)
// ============================================================================
function ProjectsView({
  allProjects,
  projects,
  tasks,
  selectedProjectId,
  onSelectProject,
  viewMode,
  onChangeViewMode,
  onSelectTask,
  onQuickStatusChange,
  onAddMilestone,
  onArchiveProject,
  onAddProjectDriveDoc,
  onArchiveProjectDriveDoc,
  onDeleteProjectDriveDoc,
  onOpenNewTask
}) {
  const [filterAssignee, setFilterAssignee] = useState('all');
  const [newMilestoneName, setNewMilestoneName] = useState('');
  const [newDocName, setNewDocName] = useState('');
  const [newDocUrl, setNewDocUrl] = useState('');
  const [newDocCat, setNewDocCat] = useState('Document Drive');
  const [showArchivedDocs, setShowArchivedDocs] = useState(false);

  const activeProject = allProjects.find((p) => p.id === selectedProjectId);

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const matchProj = selectedProjectId === 'all' || t.projectId === selectedProjectId;
      const matchMember = filterAssignee === 'all' || t.assigneeId === filterAssignee;
      return matchProj && matchMember;
    });
  }, [tasks, selectedProjectId, filterAssignee]);

  const kanbanColumns = [
    { id: 'De făcut', title: 'De făcut', headerBg: 'bg-slate-200/80 text-slate-800', dot: 'bg-slate-500' },
    { id: 'În lucru', title: 'În lucru', headerBg: 'bg-blue-100 text-blue-900', dot: 'bg-blue-500' },
    { id: 'Blocat', title: 'Blocat', headerBg: 'bg-rose-100 text-rose-900', dot: 'bg-rose-500' },
    { id: 'Finalizat', title: 'Finalizat', headerBg: 'bg-emerald-100 text-emerald-900', dot: 'bg-emerald-500' }
  ];

  const handleCreateProjectDoc = (e) => {
    e.preventDefault();
    if (!activeProject || !newDocName.trim() || !newDocUrl.trim()) return;
    onAddProjectDriveDoc(activeProject.id, newDocName, newDocUrl, newDocCat);
    setNewDocName('');
    setNewDocUrl('');
  };

  const visibleProjectDocs = useMemo(() => {
    if (!activeProject) return [];
    const list = activeProject.driveDocs || [];
    return showArchivedDocs ? list : list.filter((d) => !d.archived);
  }, [activeProject, showArchivedDocs]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => onSelectProject('all')}
          className={`px-4 py-2 rounded-2xl text-xs font-extrabold transition cursor-pointer ${
            selectedProjectId === 'all'
              ? 'bg-slate-900 text-white shadow-md'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          Toate Proiectele ({tasks.length})
        </button>
        {projects.map((p) => {
          const isSelected = selectedProjectId === p.id;
          return (
            <button
              key={p.id}
              onClick={() => onSelectProject(p.id)}
              style={isSelected ? { backgroundColor: p.color, color: '#fff' } : {}}
              className={`px-4 py-2 rounded-2xl text-xs font-extrabold transition flex items-center gap-2 cursor-pointer ${
                isSelected ? 'shadow-md' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {!isSelected && <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }}></span>}
              {p.name}
            </button>
          );
        })}
      </div>

      <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            {activeProject && (
              <span className="w-4 h-4 rounded-full" style={{ backgroundColor: activeProject.color }}></span>
            )}
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              {activeProject ? activeProject.name : 'Toate Proiectele LDIR'}
            </h2>
            {activeProject && (
              <button
                onClick={() => onArchiveProject(activeProject.id, !activeProject.archived)}
                className="px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-amber-100 text-slate-600 hover:text-amber-900 text-[11px] font-bold flex items-center gap-1 transition cursor-pointer"
                title={activeProject.archived ? 'Restaurează proiect' : 'Arhivează proiect'}
              >
                {activeProject.archived ? (
                  <>
                    <RotateCcw className="w-3.5 h-3.5" /> Restaurează
                  </>
                ) : (
                  <>
                    <Archive className="w-3.5 h-3.5" /> Arhivează
                  </>
                )}
              </button>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {activeProject
              ? activeProject.description
              : 'Vizualizare consolidată a tuturor activităților din organizație.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={filterAssignee}
            onChange={(e) => setFilterAssignee(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="all">Toți colegii (12)</option>
            {TEAM_MEMBERS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          <div className="bg-slate-100 p-1 rounded-xl flex items-center">
            <button
              onClick={() => onChangeViewMode('kanban')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                viewMode === 'kanban' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Kanban
            </button>
            <button
              onClick={() => onChangeViewMode('list')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                viewMode === 'list' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Listă &amp; Etape
            </button>
            <button
              onClick={() => onChangeViewMode('calendar')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                viewMode === 'calendar' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Calendar
            </button>
          </div>

          <button
            onClick={() => onOpenNewTask(selectedProjectId)}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Task Nou
          </button>
        </div>
      </div>

      {/* DOCUMENTE GOOGLE DRIVE PE PROIECT */}
      {activeProject && (
        <div className="bg-blue-50/70 border border-blue-200 rounded-3xl p-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3.5">
            <div className="flex items-center gap-2">
              <FolderOpen className="w-5 h-5 text-blue-600" />
              <h3 className="font-extrabold text-sm sm:text-base text-blue-950">
                Documente Proiect (Google Drive) – {activeProject.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowArchivedDocs(!showArchivedDocs)}
              className="text-xs font-bold text-blue-700 hover:underline self-start sm:self-auto cursor-pointer"
            >
              {showArchivedDocs ? 'Ascunde documente arhivate' : 'Arată și documente arhivate'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 mb-4">
            {visibleProjectDocs.map((docItem) => (
              <div
                key={docItem.id}
                className={`bg-white border rounded-2xl p-3 flex items-center justify-between gap-2 transition ${
                  docItem.archived ? 'border-amber-300 opacity-75' : 'border-blue-200/90 hover:border-blue-400'
                }`}
              >
                <a
                  href={docItem.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 min-w-0 flex-1 text-left group"
                >
                  <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 group-hover:text-blue-700 truncate">
                      {docItem.name}
                    </p>
                    <p className="text-[10px] text-slate-400 font-medium">
                      {docItem.category || 'Google Drive'} {docItem.archived ? '• Arhivat' : ''}
                    </p>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 shrink-0" />
                </a>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => onArchiveProjectDriveDoc(activeProject.id, docItem.id, !docItem.archived)}
                    title={docItem.archived ? 'Restaurează' : 'Arhivează'}
                    className="p-1.5 text-slate-400 hover:text-amber-600 rounded-lg transition cursor-pointer"
                  >
                    {docItem.archived ? <RotateCcw className="w-3.5 h-3.5" /> : <Archive className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={() => onDeleteProjectDriveDoc(activeProject.id, docItem.id)}
                    title="Elimină link"
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleCreateProjectDoc} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input
              type="text"
              value={newDocName}
              onChange={(e) => setNewDocName(e.target.value)}
              placeholder="Nume document / folder Drive..."
              className="sm:col-span-4 bg-white border border-blue-200 rounded-xl px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={newDocUrl}
              onChange={(e) => setNewDocUrl(e.target.value)}
              placeholder="Link Google Drive (https://drive.google.com/...)"
              className="sm:col-span-4 bg-white border border-blue-200 rounded-xl px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={newDocCat}
              onChange={(e) => setNewDocCat(e.target.value)}
              placeholder="Categorie"
              className="sm:col-span-2 bg-white border border-blue-200 rounded-xl px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="sm:col-span-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl py-2 px-3 flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Adaugă Link
            </button>
          </form>
        </div>
      )}

      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {kanbanColumns.map((col) => {
            const colTasks = filteredTasks.filter((t) => t.status === col.id);
            return (
              <div
                key={col.id}
                className="bg-slate-100/80 rounded-3xl p-3.5 border border-slate-200/70 flex flex-col"
              >
                <div className={`px-3.5 py-2.5 rounded-2xl flex items-center justify-between mb-3 ${col.headerBg}`}>
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${col.dot}`}></span>
                    <span className="font-extrabold text-xs uppercase tracking-wide">{col.title}</span>
                  </div>
                  <span className="text-xs font-extrabold px-2 py-0.5 bg-white/80 rounded-full">
                    {colTasks.length}
                  </span>
                </div>

                <div className="space-y-3 flex-1">
                  {colTasks.map((task) => {
                    const proj = projects.find((p) => p.id === task.projectId);
                    const member = TEAM_MEMBERS.find((m) => m.id === task.assigneeId);
                    const dl = getDeadlineStatus(task.deadline, task.status);

                    return (
                      <div
                        key={task.id}
                        onClick={() => onSelectTask(task)}
                        className={`bg-white rounded-2xl p-3.5 border border-slate-200 shadow-xs hover:shadow-md transition cursor-pointer ${dl.cardBorder}`}
                      >
                        <div className="flex items-center justify-between gap-1 mb-2">
                          <span
                            className="px-2 py-0.5 rounded-md text-[10px] font-bold text-white truncate"
                            style={{ backgroundColor: proj?.color }}
                          >
                            {proj?.name}
                          </span>
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${PRIORITY_STYLES[task.priority]}`}>
                            {task.priority}
                          </span>
                        </div>

                        <h4 className="font-bold text-sm text-slate-900 mb-2 leading-snug">{task.title}</h4>
                        <p className="text-[11px] text-slate-400 font-medium mb-3">Etapă: {task.milestone}</p>

                        <div className="flex items-center justify-between pt-2.5 border-t border-slate-100">
                          <div className="flex items-center gap-1.5">
                            <div
                              className={`w-6 h-6 rounded-lg ${member?.color} text-white text-[10px] font-bold flex items-center justify-center`}
                            >
                              {member?.initials}
                            </div>
                            <span className="text-[11px] font-semibold text-slate-600">
                              {member?.name.split(' ')[0]}
                            </span>
                          </div>
                          <span className={`px-2 py-0.5 rounded-md text-[10px] border ${dl.badgeClass}`}>{dl.label}</span>
                        </div>
                      </div>
                    );
                  })}
                  {colTasks.length === 0 && (
                    <div className="text-center py-8 text-xs text-slate-400">Niciun task în această coloană</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {viewMode === 'list' && (
        <div className="space-y-5">
          {activeProject && (
            <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center gap-3">
              <span className="text-xs font-bold text-slate-700 shrink-0">Adaugă etapă / milestone nou:</span>
              <input
                type="text"
                value={newMilestoneName}
                onChange={(e) => setNewMilestoneName(e.target.value)}
                placeholder="Ex: Pregătire Voluntari, Achiziții..."
                className="flex-1 w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
              />
              <button
                onClick={() => {
                  onAddMilestone(activeProject.id, newMilestoneName);
                  setNewMilestoneName('');
                }}
                className="w-full sm:w-auto px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-slate-800 cursor-pointer"
              >
                + Adaugă Etapă
              </button>
            </div>
          )}

          {(activeProject ? activeProject.milestones : ['Toate etapele']).map((milestone, idx) => {
            const groupTasks = activeProject
              ? filteredTasks.filter((t) => t.milestone === milestone)
              : filteredTasks;

            return (
              <div key={idx} className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <CircleDot className="w-4 h-4 text-emerald-600" />
                    <h3 className="font-extrabold text-sm text-slate-900">{milestone}</h3>
                  </div>
                  <span className="text-xs font-bold text-slate-500">{groupTasks.length} taskuri</span>
                </div>

                <div className="divide-y divide-slate-100">
                  {groupTasks.map((task) => {
                    const proj = projects.find((p) => p.id === task.projectId);
                    const member = TEAM_MEMBERS.find((m) => m.id === task.assigneeId);
                    const dl = getDeadlineStatus(task.deadline, task.status);

                    return (
                      <div
                        key={task.id}
                        onClick={() => onSelectTask(task)}
                        className="p-4 hover:bg-slate-50 transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-start gap-3">
                          <span className={`w-3 h-3 rounded-full mt-1.5 shrink-0 ${dl.dotColor}`}></span>
                          <div>
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              {!activeProject && (
                                <span
                                  className="px-2 py-0.5 rounded text-[10px] font-bold text-white"
                                  style={{ backgroundColor: proj?.color }}
                                >
                                  {proj?.name}
                                </span>
                              )}
                              <span className="font-bold text-sm text-slate-900">{task.title}</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                              <span>
                                Responsabil: <strong>{member?.name}</strong>
                              </span>
                              {(task.driveLinks || []).length > 0 && (
                                <span className="text-blue-600 font-medium flex items-center gap-1">
                                  <FileText className="w-3.5 h-3.5" /> {task.driveLinks.length} documente Drive
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div
                          className="flex items-center gap-2.5 self-end sm:self-center"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span className={`px-2.5 py-1 rounded-xl text-xs border ${dl.badgeClass}`}>{dl.label}</span>
                          <select
                            value={task.status}
                            onChange={(e) => onQuickStatusChange(task, e.target.value)}
                            className={`text-xs font-bold px-2.5 py-1 rounded-xl border ${STATUS_STYLES[task.status]}`}
                          >
                            <option value="De făcut">De făcut</option>
                            <option value="În lucru">În lucru</option>
                            <option value="Blocat">Blocat</option>
                            <option value="Finalizat">Finalizat</option>
                          </select>
                        </div>
                      </div>
                    );
                  })}
                  {groupTasks.length === 0 && (
                    <div className="p-6 text-center text-xs text-slate-400">Niciun task în această etapă.</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {viewMode === 'calendar' && (
        <CalendarView
          tasks={filteredTasks}
          projects={projects}
          onSelectTask={onSelectTask}
          onOpenNewTask={() => onOpenNewTask(selectedProjectId)}
        />
      )}
    </div>
  );
}

// ============================================================================
// 12. CALENDAR PE ZILE & ORE
// ============================================================================
function CalendarView({ tasks, projects, onSelectTask, onOpenNewTask }) {
  const [weekOffset, setWeekOffset] = useState(0);

  const weekDays = useMemo(() => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(today);
    monday.setDate(today.getDate() + diffToMonday + weekOffset * 7);

    const days = [];
    const roDays = ['Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă', 'Duminică'];
    const roMonths = ['Ian', 'Feb', 'Mar', 'Apr', 'Mai', 'Iun', 'Iul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const pad = (n) => String(n).padStart(2, '0');
      const dateKey = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      days.push({
        date: d,
        dateKey,
        dayName: roDays[i],
        label: `${d.getDate()} ${roMonths[d.getMonth()]}`,
        isToday: d.toDateString() === new Date().toDateString()
      });
    }
    return days;
  }, [weekOffset]);

  const hours = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18];

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-emerald-600" />
            Calendar Deadline-uri pe Zile și Ore
          </h2>
          <div className="flex flex-wrap items-center gap-3 mt-2 text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-rose-700">
              <span className="w-3 h-3 rounded-full bg-rose-500"></span> Întârziat
            </span>
            <span className="flex items-center gap-1.5 font-semibold text-amber-700">
              <span className="w-3 h-3 rounded-full bg-amber-500"></span> Azi / Mâine
            </span>
            <span className="flex items-center gap-1.5 font-semibold text-emerald-700">
              <span className="w-3 h-3 rounded-full bg-emerald-500"></span> În termen
            </span>
            <span className="flex items-center gap-1.5 font-semibold text-slate-500">
              <span className="w-3 h-3 rounded-full bg-slate-400"></span> Finalizat
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-slate-100 rounded-xl p-1">
            <button
              onClick={() => setWeekOffset((w) => w - 1)}
              className="p-2 hover:bg-white rounded-lg transition cursor-pointer"
              title="Săptămâna anterioară"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setWeekOffset(0)}
              className="px-3 py-1.5 text-xs font-extrabold text-slate-800 hover:bg-white rounded-lg transition cursor-pointer"
            >
              Săptămâna Curentă
            </button>
            <button
              onClick={() => setWeekOffset((w) => w + 1)}
              className="p-2 hover:bg-white rounded-lg transition cursor-pointer"
              title="Săptămâna următoare"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={onOpenNewTask}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Programează Task
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-x-auto">
        <div className="min-w-[900px]">
          <div className="grid grid-cols-8 border-b border-slate-200 bg-slate-50">
            <div className="p-3 text-xs font-bold text-slate-400 text-center border-r border-slate-200">Ora</div>
            {weekDays.map((day) => (
              <div
                key={day.dateKey}
                className={`p-3 text-center border-r border-slate-200 last:border-r-0 ${
                  day.isToday ? 'bg-emerald-50/80' : ''
                }`}
              >
                <span className={`block text-xs font-extrabold ${day.isToday ? 'text-emerald-700' : 'text-slate-700'}`}>
                  {day.dayName}
                </span>
                <span
                  className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    day.isToday ? 'bg-emerald-600 text-white' : 'text-slate-500'
                  }`}
                >
                  {day.label}
                </span>
              </div>
            ))}
          </div>

          {hours.map((hour) => (
            <div key={hour} className="grid grid-cols-8 border-b border-slate-100 last:border-b-0 min-h-[76px]">
              <div className="p-2 text-xs font-bold text-slate-400 text-center border-r border-slate-200 bg-slate-50/40 flex items-start justify-center pt-3">
                {String(hour).padStart(2, '0')}:00
              </div>

              {weekDays.map((day) => {
                const slotTasks = tasks.filter((t) => {
                  if (!t.deadline) return false;
                  const [dPart, tPart] = t.deadline.split('T');
                  if (dPart !== day.dateKey) return false;
                  const taskHour = parseInt((tPart || '12:00').split(':')[0], 10);
                  if (hour === 9 && taskHour <= 9) return true;
                  if (hour === 18 && taskHour >= 18) return true;
                  return taskHour === hour;
                });

                return (
                  <div
                    key={day.dateKey + hour}
                    className={`p-1.5 border-r border-slate-100 last:border-r-0 space-y-1.5 ${
                      day.isToday ? 'bg-emerald-50/20' : ''
                    }`}
                  >
                    {slotTasks.map((task) => {
                      const proj = projects.find((p) => p.id === task.projectId);
                      const member = TEAM_MEMBERS.find((m) => m.id === task.assigneeId);
                      const dl = getDeadlineStatus(task.deadline, task.status);
                      const timeStr = task.deadline.split('T')[1] || '';

                      let urgencyBg = 'bg-emerald-50 border-emerald-300 text-emerald-950';
                      if (dl.type === 'overdue') urgencyBg = 'bg-rose-100 border-rose-400 text-rose-950';
                      else if (dl.type === 'urgent') urgencyBg = 'bg-amber-100 border-amber-400 text-amber-950';
                      else if (dl.type === 'done')
                        urgencyBg = 'bg-slate-100 border-slate-300 text-slate-500 line-through';

                      return (
                        <div
                          key={task.id}
                          onClick={() => onSelectTask(task)}
                          className={`p-2 rounded-xl border-l-4 shadow-2xs hover:shadow transition cursor-pointer text-left ${urgencyBg}`}
                          style={{ borderLeftColor: proj?.color || '#10B981' }}
                        >
                          <div className="flex items-center justify-between gap-1 text-[10px] font-extrabold mb-0.5">
                            <span>{timeStr}</span>
                            <span className="px-1.5 rounded bg-white/80 text-slate-700">{member?.initials}</span>
                          </div>
                          <p className="text-[11px] font-bold leading-tight line-clamp-2">{task.title}</p>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 13. FUNDRAISING: TABEL + FUNNEL COMPANII DE CONTACTAT + ARHIVARE / ELIMINARE
// ============================================================================
function PartnersView({
  projects,
  fundraisingTargets,
  onUpdateTarget,
  onAddTarget,
  onArchiveTarget,
  onDeleteTarget,
  partners,
  onAddPartner,
  onEditPartner,
  onArchivePartner,
  onDeletePartner
}) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [showArchivedTargets, setShowArchivedTargets] = useState(false);
  const [showArchivedPartners, setShowArchivedPartners] = useState(false);

  const [showNewCampaignForm, setShowNewCampaignForm] = useState(false);
  const [newCampaignName, setNewCampaignName] = useState('');
  const [newCampaignProjId, setNewCampaignProjId] = useState('p4');
  const [newCampaignTarget, setNewCampaignTarget] = useState(10000);

  const statusColors = {
    Lead: 'bg-slate-100 text-slate-700 border-slate-300',
    Discuții: 'bg-sky-100 text-sky-800 border-sky-300',
    'Ofertă trimisă': 'bg-amber-100 text-amber-800 border-amber-300',
    Semnat: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    Refuzat: 'bg-rose-100 text-rose-800 border-rose-300'
  };

  const visibleTargets = useMemo(() => {
    return fundraisingTargets.filter((ft) => (showArchivedTargets ? true : !ft.archived));
  }, [fundraisingTargets, showArchivedTargets]);

  const visiblePartners = useMemo(() => {
    return partners.filter((p) => {
      const matchesArchive = showArchivedPartners ? true : !p.archived;
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      return matchesArchive && matchesStatus;
    });
  }, [partners, showArchivedPartners, statusFilter]);

  const handleCreateCampaign = (e) => {
    e.preventDefault();
    if (!newCampaignName.trim()) return;
    onAddTarget({
      campaignName: newCampaignName,
      projectId: newCampaignProjId,
      targetCompanies: newCampaignTarget,
      contacted: 0,
      replied: 0,
      meetingsAccepted: 0,
      contractsSigned: 0
    });
    setNewCampaignName('');
    setShowNewCampaignForm(false);
  };

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Handshake className="w-6 h-6 text-orange-500" />
            Fundraising: Target Companii, Funnel &amp; Parteneri
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Actualizează target-ul (ex. 10.000 companii), vezi câte mai sunt de contactat, arhivează sau elimină campaniile încheiate.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowNewCampaignForm(!showNewCampaignForm)}
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
          >
            <Target className="w-4 h-4" /> + Campanie Target
          </button>
          <button
            onClick={onAddPartner}
            className="px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Partener Nou
          </button>
        </div>
      </div>

      {showNewCampaignForm && (
        <form
          onSubmit={handleCreateCampaign}
          className="bg-orange-50/70 border border-orange-200 rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
        >
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">Nume Campanie / Prospectare *</label>
            <input
              type="text"
              required
              value={newCampaignName}
              onChange={(e) => setNewCampaignName(e.target.value)}
              placeholder="Ex: Prospectare Companii Top 10.000"
              className="w-full bg-white border border-orange-200 rounded-xl px-3 py-2 text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Proiect Asociat</label>
            <select
              value={newCampaignProjId}
              onChange={(e) => setNewCampaignProjId(e.target.value)}
              className="w-full bg-white border border-orange-200 rounded-xl px-3 py-2 text-xs font-bold"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Target Companii</label>
            <div className="flex gap-2">
              <input
                type="number"
                min="1"
                value={newCampaignTarget}
                onChange={(e) => setNewCampaignTarget(e.target.value)}
                className="w-full bg-white border border-orange-200 rounded-xl px-3 py-2 text-xs font-extrabold"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-orange-600 text-white text-xs font-bold rounded-xl shrink-0 cursor-pointer"
              >
                Salvează
              </button>
            </div>
          </div>
        </form>
      )}

      {/* SECȚIUNEA TARGET COMPANII DE CONTACTAT (TABEL + FUNNEL + ARHIVARE / ELIMINARE) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-slate-900">Tabel &amp; Funnel Companii de Contactat</h3>
          <button
            type="button"
            onClick={() => setShowArchivedTargets(!showArchivedTargets)}
            className="text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 cursor-pointer"
          >
            <Archive className="w-3.5 h-3.5" />
            {showArchivedTargets ? 'Ascunde campanii arhivate' : 'Arată campanii arhivate'}
          </button>
        </div>

        <div className="space-y-6">
          {visibleTargets.map((ft) => {
            const proj = projects.find((p) => p.id === ft.projectId);
            const remainingToContact = Math.max(0, ft.targetCompanies - ft.contacted);
            const contactedPct =
              ft.targetCompanies > 0 ? Math.min(100, Math.round((ft.contacted / ft.targetCompanies) * 100)) : 0;
            const replyRate = ft.contacted > 0 ? ((ft.replied / ft.contacted) * 100).toFixed(1) : '0.0';
            const meetingRate = ft.replied > 0 ? ((ft.meetingsAccepted / ft.replied) * 100).toFixed(1) : '0.0';
            const contractRate =
              ft.meetingsAccepted > 0 ? ((ft.contractsSigned / ft.meetingsAccepted) * 100).toFixed(1) : '0.0';

            return (
              <div
                key={ft.id}
                className={`bg-white rounded-3xl border p-5 sm:p-6 shadow-xs space-y-5 ${
                  ft.archived ? 'border-amber-300 bg-amber-50/20' : 'border-slate-200'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className="px-3 py-1 rounded-xl text-xs font-bold text-white"
                      style={{ backgroundColor: proj?.color || '#F97316' }}
                    >
                      {proj?.name || 'Fundraising'}
                    </span>
                    <h4 className="text-lg font-extrabold text-slate-900">{ft.campaignName}</h4>
                    {ft.archived && (
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-bold">
                        Arhivată
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-slate-600 mr-1">
                      Contactat: <strong className="text-emerald-700">{contactedPct}%</strong>
                    </span>
                    <button
                      onClick={() => onArchiveTarget(ft.id, !ft.archived)}
                      className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold flex items-center gap-1 transition cursor-pointer"
                      title={ft.archived ? 'Restaurează campania' : 'Arhivează campania'}
                    >
                      {ft.archived ? (
                        <>
                          <RotateCcw className="w-3.5 h-3.5" /> Restaurează
                        </>
                      ) : (
                        <>
                          <Archive className="w-3.5 h-3.5" /> Arhivează
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => onDeleteTarget(ft.id)}
                      className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1 transition cursor-pointer"
                      title="Elimină campania"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Elimină
                    </button>
                  </div>
                </div>

                {/* FUNNEL VIZUAL */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-center">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">Target Total</span>
                    <span className="text-xl font-black text-slate-900">
                      {ft.targetCompanies.toLocaleString('ro-RO')}
                    </span>
                  </div>
                  <div className="bg-sky-50 border border-sky-200 rounded-2xl p-3 text-center">
                    <span className="text-[10px] font-bold uppercase text-sky-700 block">Contactate</span>
                    <span className="text-xl font-black text-sky-900">{ft.contacted.toLocaleString('ro-RO')}</span>
                  </div>
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-center">
                    <span className="text-[10px] font-bold uppercase text-amber-700 block">Rămase de contactat</span>
                    <span className="text-xl font-black text-amber-900">
                      {remainingToContact.toLocaleString('ro-RO')}
                    </span>
                  </div>
                  <div className="bg-purple-50 border border-purple-200 rounded-2xl p-3 text-center">
                    <span className="text-[10px] font-bold uppercase text-purple-700 block">Întâlniri OK</span>
                    <span className="text-xl font-black text-purple-900">
                      {ft.meetingsAccepted.toLocaleString('ro-RO')}
                    </span>
                  </div>
                  <div className="col-span-2 sm:col-span-1 bg-emerald-50 border border-emerald-200 rounded-2xl p-3 text-center">
                    <span className="text-[10px] font-bold uppercase text-emerald-700 block">Contracte</span>
                    <span className="text-xl font-black text-emerald-800">
                      {ft.contractsSigned.toLocaleString('ro-RO')}
                    </span>
                  </div>
                </div>

                {/* TABEL EDITABIL */}
                <div className="overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="w-full text-left border-collapse min-w-[760px]">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase text-slate-500">
                        <th className="p-3">Target Companii</th>
                        <th className="p-3">Contactate</th>
                        <th className="p-3">Rămase de contactat</th>
                        <th className="p-3">Au răspuns ({replyRate}%)</th>
                        <th className="p-3">Întâlniri acceptate ({meetingRate}%)</th>
                        <th className="p-3">Contracte semnate ({contractRate}%)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      <tr>
                        <td className="p-3">
                          <input
                            type="number"
                            value={ft.targetCompanies}
                            onChange={(e) => onUpdateTarget({ ...ft, targetCompanies: e.target.value })}
                            className="w-28 bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 font-extrabold text-slate-900"
                          />
                        </td>
                        <td className="p-3">
                          <input
                            type="number"
                            value={ft.contacted}
                            onChange={(e) => onUpdateTarget({ ...ft, contacted: e.target.value })}
                            className="w-28 bg-sky-50/70 border border-sky-300 rounded-xl px-2.5 py-1.5 font-extrabold text-sky-900"
                          />
                        </td>
                        <td className="p-3">
                          <span className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 font-extrabold inline-block">
                            {remainingToContact.toLocaleString('ro-RO')}
                          </span>
                        </td>
                        <td className="p-3">
                          <input
                            type="number"
                            value={ft.replied}
                            onChange={(e) => onUpdateTarget({ ...ft, replied: e.target.value })}
                            className="w-24 bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 font-bold text-slate-800"
                          />
                        </td>
                        <td className="p-3">
                          <input
                            type="number"
                            value={ft.meetingsAccepted}
                            onChange={(e) => onUpdateTarget({ ...ft, meetingsAccepted: e.target.value })}
                            className="w-24 bg-purple-50/70 border border-purple-300 rounded-xl px-2.5 py-1.5 font-bold text-purple-900"
                          />
                        </td>
                        <td className="p-3">
                          <input
                            type="number"
                            value={ft.contractsSigned}
                            onChange={(e) => onUpdateTarget({ ...ft, contractsSigned: e.target.value })}
                            className="w-24 bg-emerald-50/80 border border-emerald-300 rounded-xl px-2.5 py-1.5 font-extrabold text-emerald-900"
                          />
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* EVIDENȚA PARTENERILOR INDIVIDUALI */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
            Evidența Partenerilor &amp; Follow-up-uri
          </h3>
          <div className="flex flex-wrap items-center gap-1.5">
            {['all', 'Lead', 'Discuții', 'Ofertă trimisă', 'Semnat', 'Refuzat'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  statusFilter === st
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {st === 'all' ? 'Toți' : st}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowArchivedPartners(!showArchivedPartners)}
              className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold cursor-pointer"
            >
              {showArchivedPartners ? 'Ascunde arhivați' : 'Arată arhivați'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visiblePartners.map((pt) => {
            const isFollowUpDue = pt.nextFollowUp && new Date(pt.nextFollowUp) <= new Date();
            return (
              <div
                key={pt.id}
                className={`bg-white rounded-3xl border p-5 shadow-xs flex flex-col justify-between ${
                  pt.archived ? 'border-amber-300 opacity-75' : 'border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-extrabold text-lg text-slate-900">{pt.company}</h4>
                        {pt.archived && (
                          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-bold">
                            Arhivat
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 font-medium">
                        Contact: <strong className="text-slate-700">{pt.contactName}</strong> • {pt.phone}
                      </p>
                      <p className="text-xs text-slate-400">{pt.email}</p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-xl text-xs font-bold border ${
                        statusColors[pt.status] || 'bg-slate-100'
                      }`}
                    >
                      {pt.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {(pt.projects || []).map((projName, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-[11px] font-bold"
                      >
                        {projName}
                      </span>
                    ))}
                    {pt.estimatedValue && (
                      <span className="px-2.5 py-0.5 bg-orange-50 text-orange-700 border border-orange-200 rounded-lg text-[11px] font-extrabold">
                        {pt.estimatedValue}
                      </span>
                    )}
                  </div>

                  {pt.notes && <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl mb-4">{pt.notes}</p>}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div
                    className={`text-xs font-bold flex items-center gap-1.5 ${
                      isFollowUpDue ? 'text-rose-600' : 'text-slate-600'
                    }`}
                  >
                    <Clock className="w-4 h-4" />
                    Follow-up: {pt.nextFollowUp || 'Nesetat'}
                    {isFollowUpDue && (
                      <span className="px-2 py-0.5 bg-rose-100 rounded-full text-[10px]">De contactat!</span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onEditPartner(pt)}
                      className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition cursor-pointer"
                      title="Editează"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onArchivePartner(pt.id, !pt.archived)}
                      className="p-2 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition cursor-pointer"
                      title={pt.archived ? 'Restaurează' : 'Arhivează'}
                    >
                      {pt.archived ? <RotateCcw className="w-4 h-4" /> : <Archive className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => onDeletePartner(pt.id)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
                      title="Elimină datele (GDPR)"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 14. LINKURI UTILE DRIVE (CU PROIECT ASOCIAT + ARHIVARE / ELIMINARE)
// ============================================================================
function UsefulLinksView({ links, projects, onAddLink, onArchiveLink, onDeleteLink }) {
  const [projectFilter, setProjectFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showArchived, setShowArchived] = useState(false);

  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [projectId, setProjectId] = useState('p1');
  const [category, setCategory] = useState('Resurse Drive');
  const [description, setDescription] = useState('');

  const getProjectBadge = (projId) => {
    if (!projId || projId === 'general') {
      return { name: 'Toate Proiectele / General', color: '#0F766E' };
    }
    const found = projects.find((p) => p.id === projId);
    return found ? { name: found.name, color: found.color } : { name: 'General', color: '#0F766E' };
  };

  const filteredLinks = useMemo(() => {
    return links.filter((item) => {
      const matchArchive = showArchived ? true : !item.archived;
      const matchProj = projectFilter === 'all' || item.projectId === projectFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q) ||
        getProjectBadge(item.projectId).name.toLowerCase().includes(q);
      return matchArchive && matchProj && matchSearch;
    });
  }, [links, showArchived, projectFilter, searchQuery, projects]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;
    onAddLink({ title, url, projectId, category, description });
    setTitle('');
    setUrl('');
    setDescription('');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Link2 className="w-6 h-6 text-sky-600" />
            Linkuri Utile &amp; Foldere Google Drive
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Fiecare link are specificat proiectul aferent (sau General) ca să găsiți imediat documentele necesare.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Caută link sau proiect..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowArchived(!showArchived)}
            className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold cursor-pointer"
          >
            {showArchived ? 'Ascunde arhivate' : 'Arată arhivate'}
          </button>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-sky-50/70 border border-sky-200 rounded-3xl p-5 space-y-3 shadow-xs"
      >
        <h3 className="text-sm font-extrabold text-sky-950 flex items-center gap-2">
          <Plus className="w-4 h-4 text-sky-600" /> Adaugă Link Utilt / Folder Drive Nou
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Titlu document / folder *"
            className="lg:col-span-3 bg-white border border-sky-200 rounded-xl px-3 py-2 text-xs font-bold"
          />
          <input
            type="text"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Link Google Drive (https://...) *"
            className="lg:col-span-3 bg-white border border-sky-200 rounded-xl px-3 py-2 text-xs"
          />
          <select
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="lg:col-span-3 bg-white border border-sky-200 rounded-xl px-3 py-2 text-xs font-extrabold text-slate-800"
          >
            <option value="general">Proiect: Toate Proiectele / General</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                Proiect: {p.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Categorie"
            className="lg:col-span-3 bg-white border border-sky-200 rounded-xl px-3 py-2 text-xs"
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Scurtă descriere (ce documente se află în acest Drive)..."
            className="flex-1 bg-white border border-sky-200 rounded-xl px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold rounded-xl shrink-0 cursor-pointer"
          >
            Salvează Linkul
          </button>
        </div>
      </form>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setProjectFilter('all')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            projectFilter === 'all'
              ? 'bg-slate-900 text-white'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          Toate Proiectele
        </button>
        <button
          onClick={() => setProjectFilter('general')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            projectFilter === 'general'
              ? 'bg-teal-700 text-white'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          General / Toate
        </button>
        {projects.map((p) => {
          const active = projectFilter === p.id;
          return (
            <button
              key={p.id}
              onClick={() => setProjectFilter(p.id)}
              style={active ? { backgroundColor: p.color, color: '#fff' } : {}}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                active ? 'shadow-xs' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {!active && <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }}></span>}
              {p.name}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredLinks.map((item) => {
          const projBadge = getProjectBadge(item.projectId);
          return (
            <div
              key={item.id}
              className={`bg-white rounded-3xl border p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between gap-4 ${
                item.archived ? 'border-amber-300 opacity-75' : 'border-slate-200'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <span
                    className="px-3 py-1 rounded-xl text-[11px] font-extrabold text-white"
                    style={{ backgroundColor: projBadge.color }}
                  >
                    Proiect: {projBadge.name}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {item.archived && (
                      <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-bold">
                        Arhivat
                      </span>
                    )}
                    <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-600 text-[11px] font-bold">
                      {item.category || 'Resurse Drive'}
                    </span>
                  </div>
                </div>

                <h4 className="font-extrabold text-base text-slate-900 mb-1">{item.title}</h4>
                {item.description && <p className="text-xs text-slate-500 leading-relaxed">{item.description}</p>}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-600 text-sky-700 hover:text-white text-xs font-extrabold transition"
                >
                  Deschide în Drive <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onArchiveLink(item.id, !item.archived)}
                    title={item.archived ? 'Restaurează link' : 'Arhivează link'}
                    className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition cursor-pointer"
                  >
                    {item.archived ? <RotateCcw className="w-4 h-4" /> : <Archive className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => onDeleteLink(item.id)}
                    title="Elimină link"
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {filteredLinks.length === 0 && (
          <div className="col-span-full bg-white rounded-3xl border border-slate-200 p-8 text-center text-xs text-slate-500">
            Nu există linkuri care să corespundă filtrului selectat.
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 15. KPI-URI & TEMPLATE-URI REUTILIZABILE
// ============================================================================
function ArchiveBox({ projects, tasks, onRestoreProject, onRestoreTask }) {
  if (!projects.length && !tasks.length) return null;
  const row = (key, label, onClick) => (
    <div key={key} className="flex items-center justify-between gap-3 py-2 text-xs">
      <span className="truncate">{label}</span>
      <button onClick={onClick} className="font-bold text-emerald-700 cursor-pointer shrink-0">Restaurează</button>
    </div>
  );
  return (
    <details className="mt-6 bg-white border border-slate-200 rounded-2xl p-4">
      <summary className="text-xs font-bold text-slate-500 cursor-pointer">Arhivă ({projects.length + tasks.length})</summary>
      <div className="mt-2 divide-y divide-slate-100">
        {projects.map((p) => row(p.id, `Proiect: ${p.name}`, () => onRestoreProject(p.id)))}
        {tasks.map((t) => row(t.id, `Task: ${t.title}`, () => onRestoreTask(t.id)))}
      </div>
    </details>
  );
}

function KpisAndTemplatesView({ kpis: allKpis, projects, onUpdateKpi, onCloneTemplate, onAddKpi, onArchiveKpi, onDeleteKpi }) {
  const [showArchived, setShowArchived] = useState(false);
  const [form, setForm] = useState({ metric: '', target: '', unit: '', projectId: 'p1' });
  const kpis = allKpis.filter((k) => showArchived || !k.archived);
  const field = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });
  const submitKpi = (e) => {
    e.preventDefault();
    if (!form.metric.trim() || !(Number(form.target) > 0)) return;
    onAddKpi({ metric: form.metric.trim(), target: Number(form.target), unit: form.unit.trim(), projectId: form.projectId });
    setForm({ ...form, metric: '', target: '', unit: '' });
  };

  const handleExportCsv = () => {
    const headers = ['Proiect', 'Indicator KPI', 'Realizat', 'Tinta', 'Unitate', 'Procent'];
    const rows = kpis.map((k) => {
      const proj = projects.find((p) => p.id === k.projectId)?.name || 'General';
      const pct = k.target > 0 ? Math.round((k.current / k.target) * 100) + '%' : '0%';
      return [proj, k.metric, k.current, k.target, k.unit, pct].map((v) => `"${v}"`).join(',');
    });
    const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const encodedUri = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Raport_KPI_LDIR_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-[#1E7F34] to-teal-600 rounded-3xl p-6 text-white shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="px-3 py-1 bg-white/20 rounded-full text-xs font-bold uppercase tracking-wider">
            Template Campanie Anuală
          </span>
          <h2 className="text-2xl font-extrabold mt-2">Ziua de Curățenie Națională</h2>
          <p className="text-emerald-100 text-xs mt-1 max-w-xl">
            Generează o nouă ediție a campaniei printr-un singur click, cu toate etapele standard și taskurile recurente pregătite.
          </p>
        </div>
        <button
          onClick={onCloneTemplate}
          className="px-5 py-3.5 bg-white text-emerald-800 hover:bg-emerald-50 font-extrabold text-xs rounded-2xl shadow-md flex items-center gap-2 shrink-0 cursor-pointer"
        >
          <Copy className="w-4 h-4" />
          Creează Ediție din Template
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-xl font-extrabold text-slate-900">KPI-uri &amp; Livrabile Proiecte Finanțate</h3>
            <p className="text-xs text-slate-500">
              Actualizează valorile realizate și exportă raportul CSV pentru finanțatori.
            </p>
          </div>
          <button
            onClick={handleExportCsv}
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export Raport CSV
          </button>
        </div>

        <form onSubmit={submitKpi} className="grid grid-cols-1 sm:grid-cols-5 gap-2 mb-4 text-xs">
          <input required placeholder="Indicator (ex. Școli înscrise)" {...field('metric')} className="sm:col-span-2 border border-slate-300 rounded-xl px-3 py-2" />
          <input required type="number" min="1" placeholder="Țintă" {...field('target')} className="border border-slate-300 rounded-xl px-3 py-2" />
          <input placeholder="Unitate (ex. școli)" {...field('unit')} className="border border-slate-300 rounded-xl px-3 py-2" />
          <select {...field('projectId')} className="border border-slate-300 rounded-xl px-3 py-2">
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <button type="submit" className="sm:col-span-5 bg-emerald-600 text-white font-bold rounded-xl py-2 cursor-pointer">+ Adaugă KPI</button>
        </form>
        <label className="flex items-center gap-2 text-xs text-slate-500 mb-4">
          <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} /> Arată arhivate
        </label>

        <div className="space-y-4">
          {kpis.map((kpi) => {
            const proj = projects.find((p) => p.id === kpi.projectId);
            const pct = kpi.target > 0 ? Math.min(100, Math.round((kpi.current / kpi.target) * 100)) : 0;

            return (
              <div key={kpi.id} className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div>
                    <span
                      className="px-2.5 py-0.5 rounded-md text-[10px] font-bold text-white mr-2"
                      style={{ backgroundColor: proj?.color || '#10B981' }}
                    >
                      {proj?.name}
                    </span>
                    <span className="font-bold text-sm text-slate-900">{kpi.metric}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">Realizat:</span>
                    <input
                      type="number"
                      value={kpi.current}
                      onChange={(e) => onUpdateKpi(kpi.id, e.target.value)}
                      className="w-28 bg-white border border-slate-300 rounded-xl px-2.5 py-1 text-xs font-extrabold text-slate-900"
                    />
                    <span className="text-xs font-bold text-slate-600">
                      / {kpi.target.toLocaleString('ro-RO')} {kpi.unit} ({pct}%)
                    </span>
                    <button onClick={() => onArchiveKpi(kpi.id, !kpi.archived)} title={kpi.archived ? 'Restaurează' : 'Arhivează'} className="p-1.5 text-slate-400 hover:text-amber-600 cursor-pointer">
                      {kpi.archived ? <RotateCcw className="w-4 h-4" /> : <Archive className="w-4 h-4" />}
                    </button>
                    <button onClick={() => onDeleteKpi(kpi.id)} title="Șterge" className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: proj?.color || '#10B981' }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 16. MODAL DETALII TASK (CU ARHIVARE & ELIMINARE)
// ============================================================================
function TaskDetailModal({ task, projects, currentMember, onClose, onUpdate, onArchive, onDelete }) {
  const [newSubtask, setNewSubtask] = useState('');
  const [driveDocName, setDriveDocName] = useState('');
  const [driveDocUrl, setDriveDocUrl] = useState('');
  const [commentText, setCommentText] = useState('');

  const activeProj = projects.find((p) => p.id === task.projectId) || projects[0] || { name: 'LDIR', color: '#10B981' };

  const handleAddSubtask = (e) => {
    e.preventDefault();
    if (!newSubtask.trim()) return;
    onUpdate({
      ...task,
      subtasks: [...(task.subtasks || []), { id: 's_' + Date.now(), title: newSubtask.trim(), done: false }]
    });
    setNewSubtask('');
  };

  const toggleSubtask = (subId) => {
    onUpdate({
      ...task,
      subtasks: (task.subtasks || []).map((s) => (s.id === subId ? { ...s, done: !s.done } : s))
    });
  };

  const handleAddDriveLink = (e) => {
    e.preventDefault();
    if (!driveDocName.trim() || !driveDocUrl.trim()) return;
    onUpdate({
      ...task,
      driveLinks: [
        ...(task.driveLinks || []),
        { id: 'd_' + Date.now(), name: driveDocName.trim(), url: normalizeUrl(driveDocUrl) }
      ]
    });
    setDriveDocName('');
    setDriveDocUrl('');
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onUpdate({
      ...task,
      comments: [
        ...(task.comments || []),
        {
          id: 'c_' + Date.now(),
          author: currentMember.name,
          text: commentText.trim(),
          createdAt: new Date().toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })
        }
      ]
    });
    setCommentText('');
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-2xs z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        <div
          className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3"
          style={{ backgroundColor: (activeProj.color || '#10B981') + '18' }}
        >
          <div className="flex items-center gap-2">
            <span
              className="px-3 py-1 rounded-xl text-xs font-bold text-white"
              style={{ backgroundColor: activeProj.color || '#10B981' }}
            >
              {activeProj.name}
            </span>
            <span className="text-xs font-bold text-slate-600">• {task.milestone}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onArchive(task.id)}
              className="p-2 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition cursor-pointer"
              title="Arhivează task"
            >
              <Archive className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(task.id)}
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
              title="Elimină task"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 bg-white text-slate-600 hover:text-slate-900 rounded-xl shadow-2xs cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          <div>
            <input
              type="text"
              value={task.title}
              onChange={(e) => onUpdate({ ...task, title: e.target.value })}
              className="w-full text-xl font-extrabold text-slate-900 bg-transparent border-b border-transparent hover:border-slate-200 focus:border-emerald-500 focus:outline-none pb-1"
            />
            <textarea
              rows={2}
              value={task.description || ''}
              onChange={(e) => onUpdate({ ...task, description: e.target.value })}
              placeholder="Adaugă detalii sau instrucțiuni pentru colegi..."
              className="w-full mt-2 text-sm text-slate-600 bg-slate-50 rounded-2xl p-3 border border-slate-200/80 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-slate-50 p-4 rounded-2xl border border-slate-200/70">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Responsabil</label>
              <select
                value={task.assigneeId}
                onChange={(e) => onUpdate({ ...task, assigneeId: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
              >
                {TEAM_MEMBERS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Deadline (Data și Ora)</label>
              <input
                type="datetime-local"
                value={task.deadline}
                onChange={(e) => onUpdate({ ...task, deadline: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Status</label>
              <select
                value={task.status}
                onChange={(e) => onUpdate({ ...task, status: e.target.value })}
                className={`w-full border rounded-xl px-3 py-2 text-xs font-bold ${STATUS_STYLES[task.status]}`}
              >
                <option value="De făcut">De făcut</option>
                <option value="În lucru">În lucru</option>
                <option value="Blocat">Blocat</option>
                <option value="Finalizat">Finalizat</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Prioritate</label>
              <select
                value={task.priority}
                onChange={(e) => onUpdate({ ...task, priority: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
              >
                <option value="Urgentă">Urgentă</option>
                <option value="Ridicată">Ridicată</option>
                <option value="Medie">Medie</option>
                <option value="Scăzută">Scăzută</option>
              </select>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2.5 flex items-center gap-1.5">
              <CheckSquare className="w-4 h-4 text-emerald-600" />
              Pași de lucru / Subtaskuri
            </h4>
            <div className="space-y-2 mb-3">
              {(task.subtasks || []).map((sub) => (
                <div
                  key={sub.id}
                  onClick={() => toggleSubtask(sub.id)}
                  className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={sub.done}
                    onChange={() => {}}
                    className="w-4 h-4 accent-emerald-600 rounded"
                  />
                  <span className={`text-xs font-medium ${sub.done ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                    {sub.title}
                  </span>
                </div>
              ))}
            </div>
            <form onSubmit={handleAddSubtask} className="flex gap-2">
              <input
                type="text"
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                placeholder="Adaugă un pas nou..."
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="px-3.5 py-2 bg-slate-800 text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                + Adaugă
              </button>
            </form>
          </div>

          <div className="bg-blue-50/60 border border-blue-200/80 rounded-2xl p-4">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-blue-900 mb-2.5 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-blue-600" />
              Documente Google Drive atașate
            </h4>
            <div className="space-y-2 mb-3">
              {(task.driveLinks || []).map((docItem) => (
                <a
                  key={docItem.id}
                  href={docItem.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-blue-200 hover:border-blue-400 transition text-xs font-bold text-blue-700"
                >
                  <span className="flex items-center gap-2 truncate">
                    <FileText className="w-4 h-4 text-blue-500 shrink-0" />
                    {docItem.name}
                  </span>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>
              ))}
            </div>
            <form onSubmit={handleAddDriveLink} className="grid grid-cols-1 sm:grid-cols-5 gap-2">
              <input
                type="text"
                value={driveDocName}
                onChange={(e) => setDriveDocName(e.target.value)}
                placeholder="Nume document"
                className="sm:col-span-2 bg-white border border-blue-200 rounded-xl px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={driveDocUrl}
                onChange={(e) => setDriveDocUrl(e.target.value)}
                placeholder="Link Google Drive..."
                className="sm:col-span-2 bg-white border border-blue-200 rounded-xl px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl py-2 px-3 cursor-pointer"
              >
                + Link Drive
              </button>
            </form>
          </div>

          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2.5 flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-emerald-600" />
              Comentarii &amp; Actualizări ({(task.comments || []).length})
            </h4>
            <div className="space-y-2.5 mb-3">
              {(task.comments || []).map((c) => (
                <div key={c.id} className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="font-bold text-slate-800">{c.author}</span>
                    <span className="text-slate-400">{c.createdAt}</span>
                  </div>
                  <p className="text-xs text-slate-700">{c.text}</p>
                </div>
              ))}
            </div>
            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={`Scrie un comentariu ca ${currentMember.name}...`}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Trimite
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 17. MODAL CREARE TASK NOU
// ============================================================================
function NewTaskModal({ projects, defaultProjectId, defaultAssigneeId, onClose, onCreate }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState(defaultProjectId || 'p1');
  const selectedProj = projects.find((p) => p.id === projectId) || projects[0] || { milestones: ['General'] };
  const [milestone, setMilestone] = useState(selectedProj?.milestones?.[0] || 'Pregătire');
  const [assigneeId, setAssigneeId] = useState(defaultAssigneeId || '');
  const [deadline, setDeadline] = useState(getRelativeDateStr(1, 15, 0));
  const [priority, setPriority] = useState('Ridicată');
  const [driveName, setDriveName] = useState('');
  const [driveUrl, setDriveUrl] = useState('');

  const handleProjectChange = (newProjId) => {
    setProjectId(newProjId);
    const p = projects.find((pr) => pr.id === newProjId);
    if (p && p.milestones?.length > 0) {
      setMilestone(p.milestones[0]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const driveLinks =
      driveName.trim() && driveUrl.trim()
        ? [{ id: 'd_' + Date.now(), name: driveName.trim(), url: normalizeUrl(driveUrl) }]
        : [];

    onCreate({
      title: title.trim(),
      description: description.trim(),
      projectId,
      milestone,
      assigneeId,
      deadline,
      priority,
      status: 'De făcut',
      driveLinks
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-2xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 bg-emerald-600 text-white flex items-center justify-between">
          <h3 className="font-extrabold text-lg">Adaugă Task Nou</h3>
          <button onClick={onClose} className="p-1.5 bg-white/20 rounded-xl hover:bg-white/30 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Ce trebuie făcut? *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Confirmare parteneriat transport voluntari"
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Proiect</label>
              <select
                value={projectId}
                onChange={(e) => handleProjectChange(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-bold"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Etapă / Milestone</label>
              <select
                value={milestone}
                onChange={(e) => setMilestone(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-bold"
              >
                {(selectedProj?.milestones || ['General']).map((m, i) => (
                  <option key={i} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Responsabil</label>
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-bold"
              >
                {TEAM_MEMBERS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Deadline (Zi &amp; Oră)</label>
              <input
                type="datetime-local"
                required
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-bold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Link Google Drive (Opțional)</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={driveName}
                onChange={(e) => setDriveName(e.target.value)}
                placeholder="Nume document"
                className="border border-slate-200 rounded-xl px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={driveUrl}
                onChange={(e) => setDriveUrl(e.target.value)}
                placeholder="URL Google Drive"
                className="border border-slate-200 rounded-xl px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
            >
              Anulează
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold rounded-xl shadow-md cursor-pointer"
            >
              Salvează Taskul
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// 18. MODAL PARTENER FUNDRAISING
// ============================================================================
function PartnerModal({ partner, projects, onClose, onSave }) {
  const [company, setCompany] = useState(partner?.company || '');
  const [contactName, setContactName] = useState(partner?.contactName || '');
  const [email, setEmail] = useState(partner?.email || '');
  const [phone, setPhone] = useState(partner?.phone || '');
  const [status, setStatus] = useState(partner?.status || 'Lead');
  const [nextFollowUp, setNextFollowUp] = useState(partner?.nextFollowUp || getRelativeDateStr(2).split('T')[0]);
  const [estimatedValue, setEstimatedValue] = useState(partner?.estimatedValue || '');
  const [selectedProjects, setSelectedProjects] = useState(partner?.projects || ['Ziua de Curățenie Națională']);
  const [notes, setNotes] = useState(partner?.notes || '');

  const toggleProject = (projName) => {
    setSelectedProjects((prev) =>
      prev.includes(projName) ? prev.filter((p) => p !== projName) : [...prev, projName]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!company.trim()) return;
    onSave({
      id: partner?.id,
      archived: partner?.archived ?? false,
      company: company.trim(),
      contactName: contactName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      status,
      nextFollowUp,
      estimatedValue: estimatedValue.trim(),
      projects: selectedProjects,
      notes: notes.trim()
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-2xs z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-auto">
        <div className="px-6 py-4 bg-orange-500 text-white flex items-center justify-between">
          <h3 className="font-extrabold text-lg">{partner ? 'Editează Partener' : 'Partener Nou Fundraising'}</h3>
          <button onClick={onClose} className="p-1.5 bg-white/20 rounded-xl cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nume Companie *</label>
              <input
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Persoană de contact</label>
              <input
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Telefon</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Status Discuții</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold"
              >
                <option value="Lead">Lead</option>
                <option value="Discuții">Discuții</option>
                <option value="Ofertă trimisă">Ofertă trimisă</option>
                <option value="Semnat">Semnat</option>
                <option value="Refuzat">Refuzat</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Următorul Follow-up</label>
              <input
                type="date"
                value={nextFollowUp}
                onChange={(e) => setNextFollowUp(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Proiecte susținute (poți bifa mai multe)
            </label>
            <div className="flex flex-wrap gap-2">
              {projects.map((p) => {
                const active = selectedProjects.includes(p.name);
                return (
                  <button
                    type="button"
                    key={p.id}
                    onClick={() => toggleProject(p.name)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      active ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    {active ? '✓ ' : ''}
                    {p.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Notițe &amp; Valoare estimată</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Detalii despre pachetul de sponsorizare..."
              className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-600 cursor-pointer"
            >
              Anulează
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-extrabold rounded-xl cursor-pointer"
            >
              Salvează Partener
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
