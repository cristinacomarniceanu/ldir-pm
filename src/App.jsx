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
  getFirestore,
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
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Download,
  Trash2,
  Edit3,
  Menu,
  X,
  LogOut,
  LogIn,
  ShieldCheck,
  ArrowRight,
  AlertCircle,
  FolderOpen,
  Archive,
  ArchiveRestore,
  Palmtree,
  CalendarPlus
} from 'lucide-react';

// ============================================================================
// 1. CONFIGURARE FIREBASE & PERSISTENȚĂ LOCALĂ (0 LEI, SINCRONIZARE ECHIPĂ)
// ============================================================================
const firebaseConfig = {
  apiKey: "AIzaSyDgpKVu4PeDPRdyg5ojzdw2Oe7ywiYfXhE",
  authDomain: 'pm-ldir.firebaseapp.com',
  projectId: 'pm-ldir',
  storageBucket: 'pm-ldir.firebasestorage.app',
  messagingSenderId: '15637027827',
  appId: '1:15637027827:web:4ddfc358b5f3001543d086',
  measurementId: 'G-WZ5H8B6JGZ'
};

let app;
let auth;
let db;
try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} catch (e) {
  console.warn('Firebase rulează în mod fallback local:', e);
}

const appId = 'ldir-pm-app-v3';
const LOCAL_STORAGE_KEY = 'ldir_pm_state_v3';
const ALLOWED_DOMAIN = '@letsdoitromania.ro';

const AVATAR_COLORS = [
  'bg-emerald-600',
  'bg-sky-600',
  'bg-amber-600',
  'bg-orange-600',
  'bg-blue-600',
  'bg-purple-600',
  'bg-teal-600',
  'bg-pink-600',
  'bg-indigo-600',
  'bg-rose-600',
  'bg-cyan-600',
  'bg-lime-600'
];

const PROJECT_COLORS = [
  '#10B981',
  '#3B82F6',
  '#8B5CF6',
  '#F97316',
  '#06B6D4',
  '#EC4899',
  '#EAB308',
  '#EF4444'
];

const buildMemberFromAuthUser = (user) => {
  const email = (user?.email || '').toLowerCase();
  const localPart = email.split('@')[0] || 'membru';
  const nameFromEmail = localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
  const displayName = (user?.displayName || '').trim() || nameFromEmail || 'Membru LDIR';
  const words = displayName.split(/\s+/).filter(Boolean);
  const initials =
    words.length >= 2
      ? `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase()
      : displayName.slice(0, 2).toUpperCase();

  let hash = 0;
  for (let i = 0; i < email.length; i++) {
    hash = email.charCodeAt(i) + ((hash << 5) - hash);
  }
  const color = AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];

  return {
    id: user?.uid || email,
    name: displayName,
    role: 'Membru Echipă LDIR',
    email,
    color,
    initials
  };
};

// ============================================================================
// 2. SIGLA OFICIALĂ LET'S DO IT, ROMÂNIA! (SVG VECTORIAL CU 7 CERCURI COLORATE)
// ============================================================================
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
          <circle cx="52" cy="32" r="22" fill="#E45B26" />
          <path d="M38 25C46 18 57 19 64 26" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="45" cy="34" r="2.4" fill="#FFFFFF" />
          <circle cx="57" cy="34" r="2.4" fill="#FFFFFF" />

          <circle cx="95" cy="29" r="22" fill="#6E472B" />
          <circle cx="87" cy="29" r="2.3" fill="#FFFFFF" />
          <path d="M97 20H106V34H98" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />

          <circle cx="35" cy="68" r="22" fill="#2E8B3B" />
          <circle cx="29" cy="62" r="2.4" fill="#FFFFFF" />
          <circle cx="42" cy="62" r="2.4" fill="#FFFFFF" />
          <ellipse cx="35.5" cy="75" rx="7" ry="4.8" stroke="#FFFFFF" strokeWidth="2.7" fill="none" />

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

          <circle cx="115" cy="63" r="22" fill="#E7A829" />
          <circle cx="107.5" cy="64" r="5.8" stroke="#FFFFFF" strokeWidth="2.6" />
          <circle cx="122" cy="64" r="5.8" stroke="#FFFFFF" strokeWidth="2.6" />
          <line x1="113.3" y1="64" x2="116.2" y2="64" stroke="#FFFFFF" strokeWidth="2.6" />

          <circle cx="57" cy="107" r="22" fill="#C92A2A" />
          <path d="M41 101C49 93 61 96 69 104" stroke="#FFFFFF" strokeWidth="2.7" strokeLinecap="round" />
          <circle cx="51" cy="110" r="2.3" fill="#FFFFFF" />
          <circle cx="63" cy="110" r="2.3" fill="#FFFFFF" />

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
              Project Management &amp; Coordonare Echipă @letsdoitromania.ro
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
// 3. PROIECTE LDIR & DATE INIȚIALE (FĂRĂ ECHIPĂ FICTIVĂ PRESTABILITĂ)
// ============================================================================
const INITIAL_PROJECTS = [
  {
    id: 'p1',
    name: 'Ziua de Curățenie Națională',
    description: 'Cea mai mare acțiune națională de ecologizare din România – mobilizare în toate județele.',
    color: '#10B981',
    archived: false,
    milestones: ['Pregătire Națională', 'Logistică Județe', 'Campanie Comunicare', 'Ziua Evenimentului', 'Raportare Impact'],
    driveDocs: [
      { id: 'pd1', name: 'Buget_Ziua_Curateniei_Nationala.xlsx', url: 'https://drive.google.com', category: 'Buget & Logistică', archived: false },
      { id: 'pd2', name: 'Lista_Coordonatori_Judeteni.gsheet', url: 'https://drive.google.com', category: 'Coordonare', archived: false },
      { id: 'pd3', name: 'Kit_Identitate_Vizuala_Campanie', url: 'https://drive.google.com', category: 'Comunicare', archived: false }
    ]
  },
  {
    id: 'p2',
    name: 'Doers School',
    description: 'Program educațional de mediu și leadership pentru elevi și profesori.',
    color: '#3B82F6',
    archived: false,
    milestones: ['Curriculă & Kituri', 'Înscrieri Școli', 'Ateliere Practice', 'Gala Doers'],
    driveDocs: [
      { id: 'pd4', name: 'Ghid_Profesori_Doers_School.pdf', url: 'https://drive.google.com', category: 'Educație', archived: false },
      { id: 'pd5', name: 'Baza_Scoli_Inscrie_National.xlsx', url: 'https://drive.google.com', category: 'Înscrieri', archived: false }
    ]
  },
  {
    id: 'p3',
    name: 'Aplicația LDIR',
    description: 'Dezvoltare și mentenanță aplicație mobilă pentru cartarea deșeurilor.',
    color: '#8B5CF6',
    archived: false,
    milestones: ['Audit & UX', 'Dezvoltare Release 2.4', 'Testare Teren', 'Lansare Store'],
    driveDocs: [
      { id: 'pd6', name: 'Specificatii_App_LDIR_v2.4.docx', url: 'https://drive.google.com', category: 'Produs & Tech', archived: false },
      { id: 'pd7', name: 'Raport_Buguri_Testare_Teren.xlsx', url: 'https://drive.google.com', category: 'QA', archived: false }
    ]
  },
  {
    id: 'p4',
    name: 'Corporates',
    description: 'Acțiuni de voluntariat corporate, team building-uri verzi și parteneriate strategice.',
    color: '#F97316',
    archived: false,
    milestones: ['Pachete Sponsorizare', 'Pitching Companii', 'Implementare Acțiuni', 'Rapoarte CSR'],
    driveDocs: [
      { id: 'pd8', name: 'Pachete_Sponsorizare_Corporates.pdf', url: 'https://drive.google.com', category: 'Fundraising', archived: false },
      { id: 'pd9', name: 'Model_Contract_Sponsorizare_LDIR.docx', url: 'https://drive.google.com', category: 'Legal', archived: false }
    ]
  },
  {
    id: 'p5',
    name: 'Altele',
    description: 'Inițiative interne, guvernanță ONG, comunicare instituțională și proiecte ad-hoc.',
    color: '#06B6D4',
    archived: false,
    milestones: ['Administrativ', 'Evenimente Echipă', 'Parteneriate Instituționale'],
    driveDocs: [
      { id: 'pd10', name: 'Proceduri_Interne_GDPR_LDIR.pdf', url: 'https://drive.google.com', category: 'Guvernanță', archived: false }
    ]
  }
];

const getRelativeDateStr = (daysOffset, hour = 14, minute = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  d.setHours(hour, minute, 0, 0);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const getTodayDateOnly = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const INITIAL_FUNDRAISING_TARGETS = [
  {
    id: 'ft1',
    campaignName: 'Prospectare Companii – Ziua de Curățenie Națională',
    projectId: 'p1',
    targetCompanies: 10000,
    contacted: 0,
    replied: 0,
    meetingsAccepted: 0,
    contractsSigned: 0,
    archived: false
  },
  {
    id: 'ft2',
    campaignName: 'Parteneriate CSR & Voluntariat Corporates',
    projectId: 'p4',
    targetCompanies: 1500,
    contacted: 0,
    replied: 0,
    meetingsAccepted: 0,
    contractsSigned: 0,
    archived: false
  }
];

const INITIAL_USEFUL_LINKS = [
  {
    id: 'ul1',
    title: 'Drive General – Identitate Vizuală, Logo-uri & Brandbook LDIR',
    url: 'https://drive.google.com',
    projectId: 'general',
    category: 'Branding & Comunicare',
    description: 'Toate variantele de siglă, fonturi, bannere și template-uri oficiale.',
    archived: false
  },
  {
    id: 'ul2',
    title: 'Folder Național – Coordonatori Județeni & Hărți Zone Curățenie',
    url: 'https://drive.google.com',
    projectId: 'p1',
    category: 'Logistică & Teren',
    description: 'Tabele județene, puncte de colectare și rapoarte de voluntari.',
    archived: false
  },
  {
    id: 'ul3',
    title: 'Drive Doers School – Kit Educațional, Fișe Activități & Diplome',
    url: 'https://drive.google.com',
    projectId: 'p2',
    category: 'Educație & Școli',
    description: 'Materiale pentru profesori, ateliere la clasă și formulare acord.',
    archived: false
  },
  {
    id: 'ul4',
    title: 'Documentație Produs & Release Notes – Aplicația LDIR',
    url: 'https://drive.google.com',
    projectId: 'p3',
    category: 'Tehnologie & Produs',
    description: 'Specificații funcționale, liste de bug-uri și rezultate testări.',
    archived: false
  },
  {
    id: 'ul5',
    title: 'Folder Fundraising – Prezentări Corporates, Oferte & Modele Contracte',
    url: 'https://drive.google.com',
    projectId: 'p4',
    category: 'Fundraising & Parteneri',
    description: 'Pitch deck-uri actualizate și documente pentru sponsori.',
    archived: false
  },
  {
    id: 'ul6',
    title: 'Arhivă Proceduri, GDPR & Raportări Finanțatori',
    url: 'https://drive.google.com',
    projectId: 'p5',
    category: 'Guvernanță & Legal',
    description: 'Note de informare GDPR, politici interne și modele de raportare.',
    archived: false
  }
];

const INITIAL_KPIS = [
  { id: 'k1', projectId: 'p1', metric: 'Voluntari înscriși la nivel național', target: 150000, current: 0, unit: 'voluntari', archived: false },
  { id: 'k2', projectId: 'p1', metric: 'Coordonatori activi implicați', target: 41, current: 0, unit: 'coordonatori', archived: false },
  { id: 'k3', projectId: 'p2', metric: 'Școli înscrise în Doers School', target: 120, current: 0, unit: 'școli', archived: false },
  { id: 'k4', projectId: 'p3', metric: 'Mormane de deșeuri cartate în aplicație', target: 5000, current: 0, unit: 'rapoarte', archived: false },
  { id: 'k5', projectId: 'p4', metric: 'Companii partenere în acțiuni CSR', target: 25, current: 0, unit: 'companii', archived: false }
];

// ============================================================================
// 4. FUNCȚII UTILITARE PENTRU CULORI DEADLINE, FORMATARE & GOOGLE CALENDAR
// ============================================================================
const formatRoDateTime = (isoStr) => {
  if (!isoStr) return '-';
  const d = new Date(isoStr);
  if (isNaN(d.getTime())) return isoStr;
  const months = ['Ian', 'Feb', 'Mar', 'Apr', 'Mai', 'Iun', 'Iul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getDate()} ${months[d.getMonth()]}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const formatRoDateOnly = (dateStr) => {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const months = ['Ian', 'Feb', 'Mar', 'Apr', 'Mai', 'Iun', 'Iul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const mIdx = Math.max(0, Math.min(11, Number(parts[1]) - 1));
  return `${Number(parts[2])} ${months[mIdx]} ${parts[0]}`;
};

const getDeadlineStatus = (deadlineStr, status) => {
  if (status === 'Finalizat') {
    return {
      type: 'done',
      label: 'Finalizat',
      badgeClass: 'bg-slate-100 text-slate-600 border-slate-300',
      cardBorder: 'border-l-4 border-l-slate-400'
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
      cardBorder: 'border-l-4 border-l-rose-500 bg-rose-50/30'
    };
  }

  if (diffHours <= 36) {
    const isToday = deadline.toDateString() === now.toDateString();
    const timePart = deadlineStr.includes('T') ? deadlineStr.split('T')[1] : '';
    return {
      type: 'urgent',
      label: isToday ? `Azi, ${timePart}` : `Mâine, ${timePart}`,
      badgeClass: 'bg-amber-100 text-amber-800 border-amber-300 font-semibold',
      cardBorder: 'border-l-4 border-l-amber-500 bg-amber-50/20'
    };
  }

  if (diffDays <= 7) {
    return {
      type: 'week',
      label: formatRoDateTime(deadlineStr),
      badgeClass: 'bg-sky-100 text-sky-800 border-sky-200',
      cardBorder: 'border-l-4 border-l-sky-500'
    };
  }

  return {
    type: 'future',
    label: formatRoDateTime(deadlineStr),
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    cardBorder: 'border-l-4 border-l-emerald-500'
  };
};

const normalizeUrl = (rawUrl) => {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return 'https://drive.google.com';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return 'https://' + trimmed;
};

const buildGoogleCalendarUrl = ({ title, details = '', startDateTime, endDateTime, isAllDay = false }) => {
  const pad = (n) => String(n).padStart(2, '0');
  let datesParam = '';

  if (isAllDay && startDateTime) {
    const startClean = startDateTime.replace(/-/g, '');
    const endBase = new Date((endDateTime || startDateTime) + 'T00:00:00');
    endBase.setDate(endBase.getDate() + 1); // Google Calendar all-day end date is exclusive
    const endClean = `${endBase.getFullYear()}${pad(endBase.getMonth() + 1)}${pad(endBase.getDate())}`;
    datesParam = `${startClean}/${endClean}`;
  } else {
    const start = startDateTime ? new Date(startDateTime) : new Date();
    const end = endDateTime ? new Date(endDateTime) : new Date(start.getTime() + 60 * 60 * 1000);
    const fmt = (d) =>
      `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
    datesParam = `${fmt(start)}/${fmt(end)}`;
  }

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title || 'Activitate LDIR',
    dates: datesParam,
    details: details || 'Adăugat din platforma Project Management Let\'s Do It, România!'
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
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
  const [authReady, setAuthReady] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [authError, setAuthError] = useState('');

  // Echipa reală, populată pe măsură ce colegii @letsdoitromania.ro se autentifică
  const [teamMembers, setTeamMembers] = useState([]);
  const [activeMemberId, setActiveMemberId] = useState('');

  // Navigație & UI
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedProjectId, setSelectedProjectId] = useState('all');
  const [projectViewMode, setProjectViewMode] = useState('kanban');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Date Aplicație
  const [projects, setProjects] = useState(INITIAL_PROJECTS);
  const [tasks, setTasks] = useState([]);
  const [fundraisingTargets, setFundraisingTargets] = useState(INITIAL_FUNDRAISING_TARGETS);
  const [partners, setPartners] = useState([]);
  const [usefulLinks, setUsefulLinks] = useState(INITIAL_USEFUL_LINKS);
  const [kpis, setKpis] = useState(INITIAL_KPIS);
  const [leaves, setLeaves] = useState([]);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // Modale
  const [selectedTask, setSelectedTask] = useState(null);
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
  const [newTaskDefaultProject, setNewTaskDefaultProject] = useState('p1');
  const [isPartnerModalOpen, setIsPartnerModalOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState(null);
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [googleCalPrompt, setGoogleCalPrompt] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  const hasAuthorizedGoogleUser =
    Boolean(firebaseUser?.email) &&
    firebaseUser.email.toLowerCase().endsWith(ALLOWED_DOMAIN);

  const isAuthenticated = hasAuthorizedGoogleUser || isDemoMode;

  const registerMemberProfile = async (memberObj) => {
    setTeamMembers((prev) => {
      const idx = prev.findIndex((m) => m.email === memberObj.email);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], ...memberObj, id: updated[idx].id };
        return updated;
      }
      return [...prev, memberObj];
    });
    setActiveMemberId(memberObj.id);

    if (hasAuthorizedGoogleUser && db) {
      try {
        await setDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'teamMembers', memberObj.id),
          memberObj,
          { merge: true }
        );
      } catch (e) {
        console.error('Eroare salvare membru echipă:', e);
      }
    }
  };

  // Încărcare inițială din localStorage dacă există
  useEffect(() => {
    try {
      const savedRaw = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (savedRaw) {
        const saved = JSON.parse(savedRaw);
        if (saved.projects?.length) setProjects(saved.projects);
        if (saved.tasks?.length) setTasks(saved.tasks);
        if (saved.fundraisingTargets?.length) setFundraisingTargets(saved.fundraisingTargets);
        if (saved.partners?.length) setPartners(saved.partners);
        if (saved.usefulLinks?.length) setUsefulLinks(saved.usefulLinks);
        if (saved.kpis?.length) setKpis(saved.kpis);
        if (saved.leaves?.length) setLeaves(saved.leaves);
        if (saved.teamMembers?.length) setTeamMembers(saved.teamMembers);
      }
    } catch (e) {
      // Ignorăm erorile de citire locală
    }
  }, []);

  // Persistență locală automată
  useEffect(() => {
    if (!isDataLoaded) return;
    try {
      localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify({
          projects,
          tasks,
          fundraisingTargets,
          partners,
          usefulLinks,
          kpis,
          leaves,
          teamMembers
        })
      );
    } catch (e) {
      // Ignorăm eventualele erori de stocare locală
    }
  }, [projects, tasks, fundraisingTargets, partners, usefulLinks, kpis, leaves, teamMembers, isDataLoaded]);

  // Autentificare Firebase cu verificare domeniu @letsdoitromania.ro
  useEffect(() => {
    if (!auth) {
      setAuthReady(true);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user && user.email) {
        if (!user.email.toLowerCase().endsWith(ALLOWED_DOMAIN)) {
          setAuthError(
            `Acces permis doar cu adrese ${ALLOWED_DOMAIN}. Contul ${user.email} nu este autorizat.`
          );
          await signOut(auth);
          setFirebaseUser(null);
          setAuthReady(true);
          return;
        }
        setAuthError('');
        setFirebaseUser(user);
        const memberObj = buildMemberFromAuthUser(user);
        await registerMemberProfile(memberObj);
      } else {
        setFirebaseUser(null);
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Sincronizare Firestore (inclusiv membrii echipei și concediile)
  useEffect(() => {
    if (!hasAuthorizedGoogleUser || !db) return;

    const tasksRef = collection(db, 'artifacts', appId, 'public', 'data', 'tasks');
    const projectsRef = collection(db, 'artifacts', appId, 'public', 'data', 'projects');
    const partnersRef = collection(db, 'artifacts', appId, 'public', 'data', 'partners');
    const kpisRef = collection(db, 'artifacts', appId, 'public', 'data', 'kpis');
    const linksRef = collection(db, 'artifacts', appId, 'public', 'data', 'usefulLinks');
    const targetsRef = collection(db, 'artifacts', appId, 'public', 'data', 'fundraisingTargets');
    const membersRef = collection(db, 'artifacts', appId, 'public', 'data', 'teamMembers');
    const leavesRef = collection(db, 'artifacts', appId, 'public', 'data', 'leaves');

    const unsubMembers = onSnapshot(membersRef, async (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      const currentMember = buildMemberFromAuthUser(firebaseUser);
      const hasCurrent = list.some((m) => m.email === currentMember.email);
      if (!hasCurrent && currentMember.email) {
        await setDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'teamMembers', currentMember.id),
          currentMember,
          { merge: true }
        );
        setTeamMembers([...list, currentMember]);
      } else {
        setTeamMembers(list);
      }
      setActiveMemberId((prev) => prev || currentMember.id || list[0]?.id || '');
    });

    const unsubTasks = onSnapshot(tasksRef, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setTasks(list);
      setIsDataLoaded(true);
    });

    const unsubProjects = onSnapshot(projectsRef, async (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      if (list.length > 0) {
        setProjects(list);
      } else {
        const batch = writeBatch(db);
        INITIAL_PROJECTS.forEach((p) => {
          batch.set(doc(db, 'artifacts', appId, 'public', 'data', 'projects', p.id), p);
        });
        await batch.commit();
      }
    });

    const unsubPartners = onSnapshot(partnersRef, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setPartners(list);
    });

    const unsubKpis = onSnapshot(kpisRef, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      if (list.length > 0) setKpis(list);
    });

    const unsubLinks = onSnapshot(linksRef, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      if (list.length > 0) setUsefulLinks(list);
    });

    const unsubTargets = onSnapshot(targetsRef, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      if (list.length > 0) setFundraisingTargets(list);
    });

    const unsubLeaves = onSnapshot(leavesRef, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setLeaves(list);
    });

    return () => {
      unsubMembers();
      unsubTasks();
      unsubProjects();
      unsubPartners();
      unsubKpis();
      unsubLinks();
      unsubTargets();
      unsubLeaves();
    };
  }, [hasAuthorizedGoogleUser, firebaseUser]);

  const handleGoogleLogin = async () => {
    setAuthError('');
    if (!auth) {
      const demoMember = {
        id: 'demo_user',
        name: 'Membru Demo LDIR',
        role: 'Coordonator',
        email: 'demo@letsdoitromania.ro',
        color: 'bg-emerald-600',
        initials: 'MD'
      };
      setTeamMembers((prev) => (prev.length ? prev : [demoMember]));
      setActiveMemberId(demoMember.id);
      setIsDemoMode(true);
      setIsDataLoaded(true);
      return;
    }

    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({
        hd: 'letsdoitromania.ro',
        prompt: 'select_account'
      });
      const result = await signInWithPopup(auth, provider);
      const email = (result.user?.email || '').toLowerCase();
      if (!email.endsWith(ALLOWED_DOMAIN)) {
        await signOut(auth);
        setAuthError(
          `Accesul este permis exclusiv conturilor ${ALLOWED_DOMAIN}. Ai selectat: ${email || 'cont neidentificat'}.`
        );
        return;
      }
      const memberObj = buildMemberFromAuthUser(result.user);
      await registerMemberProfile(memberObj);
      setIsDataLoaded(true);
      showToast(`Autentificat ca ${result.user.email}`);
    } catch (err) {
      if (err?.code === 'auth/popup-closed-by-user') {
        setAuthError('Fereastra Google a fost închisă înainte de finalizare. Încearcă din nou.');
      } else {
        setAuthError(
          `Autentificarea nu a reușit (${err?.code || 'eroare'}): ${err?.message || 'Încearcă din nou.'}`
        );
      }
    }
  };

  const handleDemoLogin = () => {
    setAuthError('');
    const demoMember = {
      id: 'demo_user',
      name: 'Membru Demo LDIR',
      role: 'Coordonator',
      email: 'demo@letsdoitromania.ro',
      color: 'bg-emerald-600',
      initials: 'MD'
    };
    setTeamMembers((prev) => (prev.length ? prev : [demoMember]));
    setActiveMemberId(demoMember.id);
    setIsDemoMode(true);
    setIsDataLoaded(true);
  };

  const handleLogout = async () => {
    if (auth && firebaseUser) {
      await signOut(auth);
    }
    setIsDemoMode(false);
    setFirebaseUser(null);
  };

  // ============================================================================
  // OPERAȚII CRUD + ARHIVARE / ȘTERGERE PENTRU TOATE ENTITĂȚILE
  // ============================================================================

  // 1. TASK-URI
  const persistTask = async (taskObj) => {
    setTasks((prev) => {
      const exists = prev.some((t) => t.id === taskObj.id);
      return exists ? prev.map((t) => (t.id === taskObj.id ? taskObj : t)) : [taskObj, ...prev];
    });
    if (selectedTask && selectedTask.id === taskObj.id) {
      setSelectedTask(taskObj);
    }
    if (hasAuthorizedGoogleUser && db) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', taskObj.id), taskObj);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleCreateTask = async (newTaskData) => {
    const id = 't_' + Date.now();
    const taskObj = {
      ...newTaskData,
      id,
      archived: false,
      subtasks: newTaskData.subtasks || [],
      driveLinks: newTaskData.driveLinks || [],
      comments: []
    };
    await persistTask(taskObj);
    setIsNewTaskModalOpen(false);
    showToast('Task creat și sincronizat!');

    const projName = projects.find((p) => p.id === taskObj.projectId)?.name || 'General LDIR';
    setGoogleCalPrompt({
      title: taskObj.title,
      subtitle: `${projName} • ${formatRoDateTime(taskObj.deadline)}`,
      url: buildGoogleCalendarUrl({
        title: `[LDIR] ${taskObj.title}`,
        details: `Proiect: ${projName}\nPrioritate: ${taskObj.priority}\n${taskObj.description || ''}`,
        startDateTime: taskObj.deadline,
        isAllDay: false
      })
    });
  };

  const handleUpdateTaskStatus = async (taskId, newStatus) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;
    await persistTask({ ...target, status: newStatus });
    showToast(`Status actualizat: ${newStatus}`);
  };

  const handleArchiveTask = async (taskId, archiveState = true) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;
    await persistTask({ ...target, archived: archiveState });
    if (archiveState && selectedTask?.id === taskId) setSelectedTask(null);
    showToast(archiveState ? 'Task mutat în Arhivate.' : 'Task restaurat din arhivă.');
  };

  const handleDeleteTask = async (taskId) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    if (selectedTask?.id === taskId) setSelectedTask(null);
    if (hasAuthorizedGoogleUser && db) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', taskId));
      } catch (e) {
        console.error(e);
      }
    }
    showToast('Task șters definitiv.');
  };

  // 2. PROIECTE & DOCUMENTE DRIVE PER PROIECT
  const handleCreateProject = async (projData) => {
    const id = 'p_' + Date.now();
    const newProj = {
      id,
      name: projData.name.trim(),
      description: projData.description.trim(),
      color: projData.color || PROJECT_COLORS[0],
      archived: false,
      milestones: [],
      driveDocs: []
    };
    setProjects((prev) => [...prev, newProj]);
    if (hasAuthorizedGoogleUser && db) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'projects', id), newProj);
      } catch (e) {
        console.error(e);
      }
    }
    setIsNewProjectModalOpen(false);
    setSelectedProjectId(id);
    setActiveTab('projects');
    showToast('Proiect nou creat!');
  };

  const handleArchiveProject = async (projectId, archiveState = true) => {
    const updated = projects.map((p) => (p.id === projectId ? { ...p, archived: archiveState } : p));
    setProjects(updated);
    if (archiveState && selectedProjectId === projectId) {
      setSelectedProjectId('all');
    }
    const targetProj = updated.find((p) => p.id === projectId);
    if (hasAuthorizedGoogleUser && db && targetProj) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'projects', projectId), targetProj);
      } catch (e) {
        console.error(e);
      }
    }
    showToast(archiveState ? 'Proiect mutat în Arhivate.' : 'Proiect restaurat din arhivă.');
  };

  const handleDeleteProject = async (projectId) => {
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
    if (selectedProjectId === projectId) setSelectedProjectId('all');
    if (hasAuthorizedGoogleUser && db) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'projects', projectId));
      } catch (e) {
        console.error(e);
      }
    }
    showToast('Proiect șters definitiv.');
  };

  const handleAddProjectDriveDoc = async (projectId, docItem) => {
    const updatedProjects = projects.map((p) => {
      if (p.id !== projectId) return p;
      const newDoc = { ...docItem, id: 'pd_' + Date.now(), archived: false };
      return { ...p, driveDocs: [newDoc, ...(p.driveDocs || [])] };
    });
    setProjects(updatedProjects);
    const targetProj = updatedProjects.find((p) => p.id === projectId);
    if (hasAuthorizedGoogleUser && db && targetProj) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'projects', projectId), targetProj);
      } catch (e) {
        console.error(e);
      }
    }
    showToast('Document Drive adăugat la proiect!');
  };

  const handleArchiveProjectDriveDoc = async (projectId, docId, archiveState = true) => {
    const updatedProjects = projects.map((p) => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        driveDocs: (p.driveDocs || []).map((d) =>
          d.id === docId ? { ...d, archived: archiveState } : d
        )
      };
    });
    setProjects(updatedProjects);
    const targetProj = updatedProjects.find((p) => p.id === projectId);
    if (hasAuthorizedGoogleUser && db && targetProj) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'projects', projectId), targetProj);
      } catch (e) {
        console.error(e);
      }
    }
    showToast(archiveState ? 'Document Drive arhivat.' : 'Document Drive restaurat.');
  };

  const handleDeleteProjectDriveDoc = async (projectId, docId) => {
    const updatedProjects = projects.map((p) => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        driveDocs: (p.driveDocs || []).filter((d) => d.id !== docId)
      };
    });
    setProjects(updatedProjects);
    const targetProj = updatedProjects.find((p) => p.id === projectId);
    if (hasAuthorizedGoogleUser && db && targetProj) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'projects', projectId), targetProj);
      } catch (e) {
        console.error(e);
      }
    }
    showToast('Document Drive șters definitiv.');
  };

  // 3. PARTENERI & ȚINTE FUNDRAISING
  const handleSavePartner = async (partnerData) => {
    const id = partnerData.id || 'part_' + Date.now();
    const obj = { ...partnerData, id, archived: partnerData.archived ?? false };
    setPartners((prev) => {
      const exists = prev.some((p) => p.id === id);
      return exists ? prev.map((p) => (p.id === id ? obj : p)) : [obj, ...prev];
    });
    if (hasAuthorizedGoogleUser && db) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'partners', id), obj);
      } catch (e) {
        console.error(e);
      }
    }
    setIsPartnerModalOpen(false);
    setEditingPartner(null);
    showToast('Partener salvat în CRM!');
  };

  const handleArchivePartner = async (partnerId, archiveState = true) => {
    const target = partners.find((p) => p.id === partnerId);
    if (!target) return;
    const updated = { ...target, archived: archiveState };
    setPartners((prev) => prev.map((p) => (p.id === partnerId ? updated : p)));
    if (hasAuthorizedGoogleUser && db) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'partners', partnerId), updated);
      } catch (e) {
        console.error(e);
      }
    }
    showToast(archiveState ? 'Partener mutat în Arhivate.' : 'Partener restaurat.');
  };

  const handleDeletePartner = async (partnerId) => {
    setPartners((prev) => prev.filter((p) => p.id !== partnerId));
    if (hasAuthorizedGoogleUser && db) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'partners', partnerId));
      } catch (e) {
        console.error(e);
      }
    }
    showToast('Partener șters definitiv.');
  };

  const handleUpdateFundraisingTarget = async (updatedTarget) => {
    setFundraisingTargets((prev) =>
      prev.map((ft) => (ft.id === updatedTarget.id ? updatedTarget : ft))
    );
    if (hasAuthorizedGoogleUser && db) {
      try {
        await setDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'fundraisingTargets', updatedTarget.id),
          updatedTarget
        );
      } catch (e) {
        console.error(e);
      }
    }
    showToast('Ținta de prospectare a fost actualizată!');
  };

  const handleArchiveFundraisingTarget = async (targetId, archiveState = true) => {
    const target = fundraisingTargets.find((ft) => ft.id === targetId);
    if (!target) return;
    const updated = { ...target, archived: archiveState };
    setFundraisingTargets((prev) => prev.map((ft) => (ft.id === targetId ? updated : ft)));
    if (hasAuthorizedGoogleUser && db) {
      try {
        await setDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'fundraisingTargets', targetId),
          updated
        );
      } catch (e) {
        console.error(e);
      }
    }
    showToast(archiveState ? 'Campanie fundraising arhivată.' : 'Campanie fundraising restaurată.');
  };

  const handleDeleteFundraisingTarget = async (targetId) => {
    setFundraisingTargets((prev) => prev.filter((ft) => ft.id !== targetId));
    if (hasAuthorizedGoogleUser && db) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'fundraisingTargets', targetId));
      } catch (e) {
        console.error(e);
      }
    }
    showToast('Campanie fundraising ștearsă definitiv.');
  };

  // 4. KPI & IMPACT
  const handleUpdateKpiCurrent = async (kpiId, newCurrent) => {
    const val = Math.max(0, Number(newCurrent) || 0);
    setKpis((prev) => prev.map((k) => (k.id === kpiId ? { ...k, current: val } : k)));
    if (hasAuthorizedGoogleUser && db) {
      try {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'kpis', kpiId), { current: val });
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleAddKpi = async (kpiData) => {
    const id = 'k_' + Date.now();
    const obj = { ...kpiData, id, archived: false };
    setKpis((prev) => [...prev, obj]);
    if (hasAuthorizedGoogleUser && db) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'kpis', id), obj);
      } catch (e) {
        console.error(e);
      }
    }
    showToast('Obiectiv KPI adăugat!');
  };

  const handleArchiveKpi = async (kpiId, archiveState = true) => {
    const target = kpis.find((k) => k.id === kpiId);
    if (!target) return;
    const updated = { ...target, archived: archiveState };
    setKpis((prev) => prev.map((k) => (k.id === kpiId ? updated : k)));
    if (hasAuthorizedGoogleUser && db) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'kpis', kpiId), updated);
      } catch (e) {
        console.error(e);
      }
    }
    showToast(archiveState ? 'KPI mutat în Arhivate.' : 'KPI restaurat.');
  };

  const handleDeleteKpi = async (kpiId) => {
    setKpis((prev) => prev.filter((k) => k.id !== kpiId));
    if (hasAuthorizedGoogleUser && db) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'kpis', kpiId));
      } catch (e) {
        console.error(e);
      }
    }
    showToast('KPI șters definitiv.');
  };

  // 5. LINK-URI UTILE & DRIVE
  const handleAddUsefulLink = async (linkData) => {
    const id = 'ul_' + Date.now();
    const obj = { ...linkData, id, archived: false };
    setUsefulLinks((prev) => [obj, ...prev]);
    if (hasAuthorizedGoogleUser && db) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'usefulLinks', id), obj);
      } catch (e) {
        console.error(e);
      }
    }
    showToast('Link util adăugat în arhiva echipei!');
  };

  const handleArchiveUsefulLink = async (linkId, archiveState = true) => {
    const target = usefulLinks.find((l) => l.id === linkId);
    if (!target) return;
    const updated = { ...target, archived: archiveState };
    setUsefulLinks((prev) => prev.map((l) => (l.id === linkId ? updated : l)));
    if (hasAuthorizedGoogleUser && db) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'usefulLinks', linkId), updated);
      } catch (e) {
        console.error(e);
      }
    }
    showToast(archiveState ? 'Link Drive mutat în Arhivate.' : 'Link Drive restaurat.');
  };

  const handleDeleteUsefulLink = async (linkId) => {
    setUsefulLinks((prev) => prev.filter((l) => l.id !== linkId));
    if (hasAuthorizedGoogleUser && db) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'usefulLinks', linkId));
      } catch (e) {
        console.error(e);
      }
    }
    showToast('Link Drive șters definitiv.');
  };

  // 6. CONCEDII ECHIPĂ (CALENDAR)
  const handleAddLeave = async (leaveData) => {
    const id = 'lv_' + Date.now();
    const member = teamMembers.find((m) => m.id === leaveData.memberId) || activeMember;
    const obj = {
      id,
      memberId: member.id,
      memberName: member.name,
      memberInitials: member.initials,
      memberColor: member.color || 'bg-amber-600',
      startDate: leaveData.startDate,
      endDate: leaveData.endDate >= leaveData.startDate ? leaveData.endDate : leaveData.startDate,
      type: leaveData.type || 'Concediu de odihnă',
      notes: (leaveData.notes || '').trim(),
      archived: false
    };
    setLeaves((prev) => [obj, ...prev]);
    if (hasAuthorizedGoogleUser && db) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'leaves', id), obj);
      } catch (e) {
        console.error(e);
      }
    }
    showToast(`Concediu înregistrat pentru ${obj.memberName}!`);

    setGoogleCalPrompt({
      title: `${obj.type} – ${obj.memberName}`,
      subtitle: `${formatRoDateOnly(obj.startDate)} – ${formatRoDateOnly(obj.endDate)}`,
      url: buildGoogleCalendarUrl({
        title: `${obj.type} – ${obj.memberName} (${obj.memberInitials})`,
        details: obj.notes || `Perioadă concediu echipă LDIR: ${obj.startDate} -> ${obj.endDate}`,
        startDateTime: obj.startDate,
        endDateTime: obj.endDate,
        isAllDay: true
      })
    });
  };

  const handleArchiveLeave = async (leaveId, archiveState = true) => {
    const target = leaves.find((l) => l.id === leaveId);
    if (!target) return;
    const updated = { ...target, archived: archiveState };
    setLeaves((prev) => prev.map((l) => (l.id === leaveId ? updated : l)));
    if (hasAuthorizedGoogleUser && db) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'leaves', leaveId), updated);
      } catch (e) {
        console.error(e);
      }
    }
    showToast(archiveState ? 'Concediu mutat în Arhivate.' : 'Concediu restaurat.');
  };

  const handleDeleteLeave = async (leaveId) => {
    setLeaves((prev) => prev.filter((l) => l.id !== leaveId));
    if (hasAuthorizedGoogleUser && db) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'leaves', leaveId));
      } catch (e) {
        console.error(e);
      }
    }
    showToast('Concediu șters definitiv.');
  };

  // Export CSV rapid pentru raportări
  const exportTasksToCsv = () => {
    const headers = ['ID', 'Titlu', 'Proiect', 'Responsabil', 'Deadline', 'Prioritate', 'Status'];
    const rows = tasks
      .filter((t) => !t.archived)
      .map((t) => {
        const proj = projects.find((p) => p.id === t.projectId)?.name || 'General';
        const member = teamMembers.find((m) => m.id === t.assigneeId)?.name || 'Nealocat';
        return [
          t.id,
          `"${(t.title || '').replace(/"/g, '""')}"`,
          `"${proj}"`,
          `"${member}"`,
          t.deadline,
          t.priority,
          t.status
        ].join(',');
      });
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `LDIR_Taskuri_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Export CSV generat!');
  };

  const activeMember = useMemo(() => {
    if (teamMembers.length > 0) {
      return teamMembers.find((m) => m.id === activeMemberId) || teamMembers[0];
    }
    if (firebaseUser?.email) {
      return buildMemberFromAuthUser(firebaseUser);
    }
    return {
      id: '',
      name: 'Membru Echipă',
      role: 'Membru Echipă LDIR',
      email: '',
      color: 'bg-emerald-600',
      initials: 'ML'
    };
  }, [teamMembers, activeMemberId, firebaseUser]);

  // Număr total elemente arhivate (pentru badge în sidebar)
  const totalArchivedCount = useMemo(() => {
    const archivedTasks = tasks.filter((t) => t.archived).length;
    const archivedProjects = projects.filter((p) => p.archived).length;
    const archivedProjectDocs = projects.reduce(
      (acc, p) => acc + (p.driveDocs || []).filter((d) => d.archived).length,
      0
    );
    const archivedPartners = partners.filter((p) => p.archived).length;
    const archivedTargets = fundraisingTargets.filter((ft) => ft.archived).length;
    const archivedKpis = kpis.filter((k) => k.archived).length;
    const archivedLinks = usefulLinks.filter((l) => l.archived).length;
    const archivedLeaves = leaves.filter((lv) => lv.archived).length;
    return (
      archivedTasks +
      archivedProjects +
      archivedProjectDocs +
      archivedPartners +
      archivedTargets +
      archivedKpis +
      archivedLinks +
      archivedLeaves
    );
  }, [tasks, projects, partners, fundraisingTargets, kpis, usefulLinks, leaves]);

  // ============================================================================
  // ECRAN AUTENTIFICARE (@letsdoitromania.ro)
  // ============================================================================
  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <LdirLogo size="lg" />
          <p className="text-sm text-slate-500 font-medium">Se verifică sesiunea...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-sky-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200/80 p-8 space-y-6">
          <LdirLogo size="lg" showTagline />

          <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-4 text-xs text-emerald-950 space-y-1.5">
            <div className="font-bold flex items-center gap-1.5 text-emerald-800">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              Acces restricționat echipei Let&apos;s Do It, România!
            </div>
            <p className="leading-relaxed">
              Autentificarea se realizează exclusiv cu contul instituțional{' '}
              <span className="font-mono font-semibold">@letsdoitromania.ro</span>. Colegii apar în
              echipă automat pe măsură ce își activează contul.
            </p>
          </div>

          {authError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl p-3 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{authError}</span>
            </div>
          )}

          <div className="space-y-3">
            <button
              onClick={handleGoogleLogin}
              className="w-full py-3 px-4 bg-[#1E7F34] hover:bg-[#166529] text-white font-semibold rounded-xl shadow-sm transition flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              Continuă cu Google (@letsdoitromania.ro)
            </button>

            <button
              onClick={handleDemoLogin}
              className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-sm rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-emerald-700" />
              Previzualizare rapidă (Mod Demo Local)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // LAYOUT PRINCIPAL APLICAȚIE
  // ============================================================================
  const activeTasks = tasks.filter((t) => !t.archived);
  const activeProjects = projects.filter((p) => !p.archived);
  const activePartners = partners.filter((p) => !p.archived);
  const activeKpis = kpis.filter((k) => !k.archived);
  const activeLinks = usefulLinks.filter((l) => !l.archived);
  const activeTargets = fundraisingTargets.filter((ft) => !ft.archived);
  const activeLeaves = leaves.filter((lv) => !lv.archived);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-3 rounded-xl shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="px-4 lg:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Meniu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <button onClick={() => setActiveTab('dashboard')} className="text-left cursor-pointer">
              <LdirLogo size="sm" />
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => {
                setNewTaskDefaultProject(
                  selectedProjectId !== 'all' ? selectedProjectId : activeProjects[0]?.id || 'p1'
                );
                setIsNewTaskModalOpen(true);
              }}
              className="bg-[#1E7F34] hover:bg-[#166529] text-white text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-xl shadow-sm transition flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Task Nou</span>
            </button>

            <div className="hidden md:flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200/70">
              <span
                className={`w-6 h-6 rounded-full ${activeMember.color} text-white text-[11px] font-bold flex items-center justify-center`}
              >
                {activeMember.initials}
              </span>
              <div className="text-xs leading-tight">
                <div className="font-semibold text-slate-800">
                  {firebaseUser?.email || activeMember.email}
                </div>
                <div className="text-[10px] text-slate-500">{activeMember.role}</div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              title="Deconectare"
              className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex relative">
        {/* Sidebar Navigație */}
        <aside
          className={`${
            mobileMenuOpen ? 'fixed inset-y-16 left-0 z-40 block' : 'hidden'
          } lg:block w-64 bg-white border-r border-slate-200 shrink-0 p-4 space-y-6 overflow-y-auto`}
        >
          <nav className="space-y-1">
            <NavItem
              active={activeTab === 'dashboard'}
              onClick={() => {
                setActiveTab('dashboard');
                setMobileMenuOpen(false);
              }}
              icon={<LayoutDashboard className="w-4 h-4" />}
              label="Dashboard"
            />
            <NavItem
              active={activeTab === 'my-tasks'}
              onClick={() => {
                setActiveTab('my-tasks');
                setMobileMenuOpen(false);
              }}
              icon={<CheckSquare className="w-4 h-4" />}
              label="Task-urile Mele"
              badge={
                activeTasks.filter((t) => t.assigneeId === activeMember.id && t.status !== 'Finalizat')
                  .length
              }
            />
            <NavItem
              active={activeTab === 'calendar'}
              onClick={() => {
                setActiveTab('calendar');
                setMobileMenuOpen(false);
              }}
              icon={<CalendarIcon className="w-4 h-4" />}
              label="Calendar & Concedii"
            />
            <NavItem
              active={activeTab === 'partners'}
              onClick={() => {
                setActiveTab('partners');
                setMobileMenuOpen(false);
              }}
              icon={<Handshake className="w-4 h-4" />}
              label="Parteneri & Sponsori"
            />
            <NavItem
              active={activeTab === 'kpis'}
              onClick={() => {
                setActiveTab('kpis');
                setMobileMenuOpen(false);
              }}
              icon={<BarChart3 className="w-4 h-4" />}
              label="KPI & Impact"
            />
            <NavItem
              active={activeTab === 'useful-links'}
              onClick={() => {
                setActiveTab('useful-links');
                setMobileMenuOpen(false);
              }}
              icon={<Link2 className="w-4 h-4" />}
              label="Link-uri & Drive"
            />
            <NavItem
              active={activeTab === 'archived'}
              onClick={() => {
                setActiveTab('archived');
                setMobileMenuOpen(false);
              }}
              icon={<Archive className="w-4 h-4" />}
              label="Arhivate"
              badge={totalArchivedCount}
            />
          </nav>

          {/* Secțiune Proiecte LDIR */}
          <div className="pt-4 border-t border-slate-200 space-y-2">
            <div className="px-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
              <span>Proiecte LDIR</span>
              <button
                onClick={() => setIsNewProjectModalOpen(true)}
                title="Adaugă proiect nou"
                className="p-1 rounded-lg hover:bg-emerald-50 text-slate-500 hover:text-[#1E7F34] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              onClick={() => {
                setSelectedProjectId('all');
                setActiveTab('projects');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeTab === 'projects' && selectedProjectId === 'all'
                  ? 'bg-emerald-50 text-[#1E7F34]'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-800 shrink-0" />
                Toate Proiectele
              </span>
              <span className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                {activeTasks.length}
              </span>
            </button>

            {activeProjects.map((proj) => {
              const count = activeTasks.filter((t) => t.projectId === proj.id).length;
              const isSelected = activeTab === 'projects' && selectedProjectId === proj.id;
              return (
                <button
                  key={proj.id}
                  onClick={() => {
                    setSelectedProjectId(proj.id);
                    setActiveTab('projects');
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-medium transition cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-50 text-[#1E7F34] font-semibold'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: proj.color }}
                    />
                    <span className="truncate">{proj.name}</span>
                  </span>
                  <span className="text-[11px] text-slate-400">{count}</span>
                </button>
              );
            })}
          </div>

          {/* Echipa înregistrată dinamic */}
          <div className="pt-4 border-t border-slate-200 space-y-2">
            <label className="block px-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Echipă Activă ({teamMembers.length})
            </label>
            {teamMembers.length > 0 ? (
              <select
                value={activeMember.id}
                onChange={(e) => setActiveMemberId(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-slate-700 font-medium"
              >
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.email})
                  </option>
                ))}
              </select>
            ) : (
              <p className="px-2.5 text-[11px] text-slate-400">
                Colegii apar aici pe măsură ce se conectează cu @letsdoitromania.ro.
              </p>
            )}
          </div>
        </aside>

        {/* Conținut Principal */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {activeTab === 'dashboard' && (
            <DashboardView
              tasks={activeTasks}
              projects={activeProjects}
              partners={activePartners}
              kpis={activeKpis}
              teamMembers={teamMembers}
              onOpenTask={setSelectedTask}
              onNewTask={() => {
                setNewTaskDefaultProject(activeProjects[0]?.id || 'p1');
                setIsNewTaskModalOpen(true);
              }}
              onNavigateTab={setActiveTab}
              onExportCsv={exportTasksToCsv}
            />
          )}

          {activeTab === 'my-tasks' && (
            <MyTasksView
              tasks={activeTasks}
              projects={projects}
              activeMember={activeMember}
              onOpenTask={setSelectedTask}
              onUpdateStatus={handleUpdateTaskStatus}
              onArchiveTask={(id) => handleArchiveTask(id, true)}
              onDeleteTask={handleDeleteTask}
              onNewTask={() => {
                setNewTaskDefaultProject(activeProjects[0]?.id || 'p1');
                setIsNewTaskModalOpen(true);
              }}
            />
          )}

          {activeTab === 'projects' && (
            <ProjectsView
              projects={activeProjects}
              tasks={activeTasks}
              teamMembers={teamMembers}
              selectedProjectId={selectedProjectId}
              onSelectProject={setSelectedProjectId}
              viewMode={projectViewMode}
              onChangeViewMode={setProjectViewMode}
              onOpenTask={setSelectedTask}
              onUpdateStatus={handleUpdateTaskStatus}
              onArchiveTask={(id) => handleArchiveTask(id, true)}
              onDeleteTask={handleDeleteTask}
              onNewTask={(projId) => {
                setNewTaskDefaultProject(
                  projId && projId !== 'all' ? projId : activeProjects[0]?.id || 'p1'
                );
                setIsNewTaskModalOpen(true);
              }}
              onNewProject={() => setIsNewProjectModalOpen(true)}
              onArchiveProject={(projId) => handleArchiveProject(projId, true)}
              onDeleteProject={handleDeleteProject}
              onAddProjectDriveDoc={handleAddProjectDriveDoc}
              onArchiveProjectDriveDoc={(projId, docId) =>
                handleArchiveProjectDriveDoc(projId, docId, true)
              }
              onDeleteProjectDriveDoc={handleDeleteProjectDriveDoc}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarView
              tasks={activeTasks}
              projects={projects}
              leaves={activeLeaves}
              teamMembers={teamMembers}
              activeMember={activeMember}
              onOpenTask={setSelectedTask}
              onAddLeave={handleAddLeave}
              onArchiveLeave={(id) => handleArchiveLeave(id, true)}
              onDeleteLeave={handleDeleteLeave}
              onTriggerGoogleCal={setGoogleCalPrompt}
            />
          )}

          {activeTab === 'partners' && (
            <PartnersView
              partners={activePartners}
              projects={projects}
              fundraisingTargets={activeTargets}
              onAddPartner={() => {
                setEditingPartner(null);
                setIsPartnerModalOpen(true);
              }}
              onEditPartner={(pt) => {
                setEditingPartner(pt);
                setIsPartnerModalOpen(true);
              }}
              onArchivePartner={(id) => handleArchivePartner(id, true)}
              onDeletePartner={handleDeletePartner}
              onUpdateFundraisingTarget={handleUpdateFundraisingTarget}
              onArchiveFundraisingTarget={(id) => handleArchiveFundraisingTarget(id, true)}
              onDeleteFundraisingTarget={handleDeleteFundraisingTarget}
            />
          )}

          {activeTab === 'kpis' && (
            <KpisView
              kpis={activeKpis}
              projects={activeProjects}
              onUpdateCurrent={handleUpdateKpiCurrent}
              onAddKpi={handleAddKpi}
              onArchiveKpi={(id) => handleArchiveKpi(id, true)}
              onDeleteKpi={handleDeleteKpi}
            />
          )}

          {activeTab === 'useful-links' && (
            <UsefulLinksView
              links={activeLinks}
              projects={activeProjects}
              onAddLink={handleAddUsefulLink}
              onArchiveLink={(id) => handleArchiveUsefulLink(id, true)}
              onDeleteLink={handleDeleteUsefulLink}
            />
          )}

          {activeTab === 'archived' && (
            <ArchivedView
              tasks={tasks.filter((t) => t.archived)}
              projects={projects}
              partners={partners.filter((p) => p.archived)}
              fundraisingTargets={fundraisingTargets.filter((ft) => ft.archived)}
              kpis={kpis.filter((k) => k.archived)}
              usefulLinks={usefulLinks.filter((l) => l.archived)}
              leaves={leaves.filter((lv) => lv.archived)}
              onRestoreTask={(id) => handleArchiveTask(id, false)}
              onDeleteTask={handleDeleteTask}
              onRestoreProject={(id) => handleArchiveProject(id, false)}
              onDeleteProject={handleDeleteProject}
              onRestoreProjectDoc={(projId, docId) =>
                handleArchiveProjectDriveDoc(projId, docId, false)
              }
              onDeleteProjectDoc={handleDeleteProjectDriveDoc}
              onRestorePartner={(id) => handleArchivePartner(id, false)}
              onDeletePartner={handleDeletePartner}
              onRestoreTarget={(id) => handleArchiveFundraisingTarget(id, false)}
              onDeleteTarget={handleDeleteFundraisingTarget}
              onRestoreKpi={(id) => handleArchiveKpi(id, false)}
              onDeleteKpi={handleDeleteKpi}
              onRestoreLink={(id) => handleArchiveUsefulLink(id, false)}
              onDeleteLink={handleDeleteUsefulLink}
              onRestoreLeave={(id) => handleArchiveLeave(id, false)}
              onDeleteLeave={handleDeleteLeave}
            />
          )}
        </main>
      </div>

      {/* Modal Detalii / Editare Task */}
      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          projects={projects}
          teamMembers={teamMembers}
          activeMember={activeMember}
          onClose={() => setSelectedTask(null)}
          onSave={persistTask}
          onArchive={(id) => handleArchiveTask(id, true)}
          onDelete={handleDeleteTask}
          onAddToGoogleCal={(t) => {
            const projName = projects.find((p) => p.id === t.projectId)?.name || 'General LDIR';
            setGoogleCalPrompt({
              title: t.title,
              subtitle: `${projName} • ${formatRoDateTime(t.deadline)}`,
              url: buildGoogleCalendarUrl({
                title: `[LDIR] ${t.title}`,
                details: `Proiect: ${projName}\nPrioritate: ${t.priority}\n${t.description || ''}`,
                startDateTime: t.deadline,
                isAllDay: false
              })
            });
          }}
        />
      )}

      {/* Modal Creare Task Nou */}
      {isNewTaskModalOpen && (
        <NewTaskModal
          defaultProjectId={newTaskDefaultProject}
          defaultAssigneeId={activeMember.id}
          projects={activeProjects}
          teamMembers={teamMembers}
          onClose={() => setIsNewTaskModalOpen(false)}
          onCreate={handleCreateTask}
        />
      )}

      {/* Modal Adăugare / Editare Partener */}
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

      {/* Modal Proiect Nou */}
      {isNewProjectModalOpen && (
        <NewProjectModal
          onClose={() => setIsNewProjectModalOpen(false)}
          onCreate={handleCreateProject}
        />
      )}

      {/* Pop-up Sincronizare Google Calendar */}
      {googleCalPrompt && (
        <GoogleCalendarPromptModal
          promptData={googleCalPrompt}
          onClose={() => setGoogleCalPrompt(null)}
        />
      )}
    </div>
  );
}

// ============================================================================
// 6. SUB-COMPONENTE DE NAVIGAȚIE & VEDERI
// ============================================================================
function NavItem({ active, onClick, icon, label, badge }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
        active
          ? 'bg-[#1E7F34] text-white font-semibold shadow-sm'
          : 'text-slate-600 hover:bg-slate-100'
      }`}
    >
      <span className="flex items-center gap-2.5 truncate">
        {icon}
        <span className="truncate">{label}</span>
      </span>
      {typeof badge === 'number' && badge > 0 && (
        <span
          className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
            active ? 'bg-white/20 text-white' : 'bg-emerald-100 text-[#1E7F34]'
          }`}
        >
          {badge}
        </span>
      )}
    </button>
  );
}

function DashboardView({
  tasks,
  projects,
  partners,
  kpis,
  teamMembers,
  onOpenTask,
  onNewTask,
  onNavigateTab,
  onExportCsv
}) {
  const overdueTasks = tasks.filter(
    (t) => t.status !== 'Finalizat' && new Date(t.deadline) < new Date()
  );
  const inProgressTasks = tasks.filter((t) => t.status === 'În lucru');
  const blockedTasks = tasks.filter((t) => t.status === 'Blocat');
  const completedTasks = tasks.filter((t) => t.status === 'Finalizat');

  const urgentAndOverdue = tasks
    .filter((t) => t.status !== 'Finalizat')
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Dashboard Echipă Let&apos;s Do It, România!
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Monitorizare task-uri, termene limită, proiecte strategice și progresul echipei.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onExportCsv}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            onClick={onNewTask}
            className="px-3.5 py-2 rounded-xl bg-[#1E7F34] hover:bg-[#166529] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Adaugă Task
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Întârziate / Urgente"
          value={overdueTasks.length}
          sub={`${blockedTasks.length} blocate`}
          icon={<AlertTriangle className="w-5 h-5 text-rose-600" />}
          accent="border-rose-200 bg-rose-50/40"
        />
        <StatCard
          label="În lucru"
          value={inProgressTasks.length}
          sub={`din ${tasks.length} active`}
          icon={<Clock className="w-5 h-5 text-blue-600" />}
          accent="border-blue-200 bg-blue-50/40"
        />
        <StatCard
          label="Finalizate"
          value={completedTasks.length}
          sub="task-uri închise"
          icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />}
          accent="border-emerald-200 bg-emerald-50/40"
        />
        <StatCard
          label="Parteneri activi"
          value={partners.length}
          sub={`${kpis.length} indicatori KPI`}
          icon={<Handshake className="w-5 h-5 text-amber-600" />}
          accent="border-amber-200 bg-amber-50/40"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#1E7F34]" />
              Termene limită &amp; Priorități
            </h2>
            <button
              onClick={() => onNavigateTab('projects')}
              className="text-xs font-semibold text-[#1E7F34] hover:underline flex items-center gap-1 cursor-pointer"
            >
              Vezi toate <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {urgentAndOverdue.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl">
              Nu există task-uri active încă. Adaugă primul task folosind butonul „Adaugă Task”.
            </div>
          ) : (
            <div className="space-y-2.5">
              {urgentAndOverdue.map((task) => {
                const dl = getDeadlineStatus(task.deadline, task.status);
                const proj = projects.find((p) => p.id === task.projectId);
                const assignee = teamMembers.find((m) => m.id === task.assigneeId);

                return (
                  <div
                    key={task.id}
                    onClick={() => onOpenTask(task)}
                    className={`p-3.5 rounded-xl border border-slate-200/90 hover:border-slate-300 transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${dl.cardBorder}`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="font-semibold text-sm text-slate-900 truncate">
                        {task.title}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                        {proj && (
                          <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                            <span
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: proj.color }}
                            />
                            {proj.name}
                          </span>
                        )}
                        {assignee && <span>• {assignee.name}</span>}
                      </div>
                    </div>
                    <span
                      className={`text-[11px] px-2.5 py-1 rounded-full border shrink-0 self-start sm:self-center ${dl.badgeClass}`}
                    >
                      {dl.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <FolderKanban className="w-4 h-4 text-[#1E7F34]" />
            Proiecte LDIR
          </h2>
          <div className="space-y-3.5">
            {projects.map((proj) => {
              const pTasks = tasks.filter((t) => t.projectId === proj.id);
              const doneCount = pTasks.filter((t) => t.status === 'Finalizat').length;
              const pct = pTasks.length > 0 ? Math.round((doneCount / pTasks.length) * 100) : 0;

              return (
                <div key={proj.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 truncate">{proj.name}</span>
                    <span className="text-slate-500 font-medium">
                      {doneCount}/{pTasks.length} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: proj.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, icon, accent }) {
  return (
    <div className={`rounded-2xl border p-4 bg-white ${accent}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-600">{label}</span>
        {icon}
      </div>
      <div className="text-2xl font-black text-slate-900 mt-2">{value}</div>
      <div className="text-[11px] text-slate-500 mt-0.5">{sub}</div>
    </div>
  );
}

function MyTasksView({
  tasks,
  projects,
  activeMember,
  onOpenTask,
  onUpdateStatus,
  onArchiveTask,
  onDeleteTask,
  onNewTask
}) {
  const [filter, setFilter] = useState('active');
  const myTasks = tasks.filter((t) => {
    if (t.assigneeId !== activeMember.id) return false;
    if (filter === 'active') return t.status !== 'Finalizat';
    if (filter === 'done') return t.status === 'Finalizat';
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">
            Task-urile Mele – {activeMember.name}
          </h1>
          <p className="text-xs text-slate-500">{activeMember.email}</p>
        </div>
        <div className="flex items-center gap-2">
          {['active', 'done', 'all'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                filter === f
                  ? 'bg-[#1E7F34] text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {f === 'active' ? 'Active' : f === 'done' ? 'Finalizate' : 'Toate'}
            </button>
          ))}
          <button
            onClick={onNewTask}
            className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Nou
          </button>
        </div>
      </div>

      <div className="space-y-2.5">
        {myTasks.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
            Nu există task-uri în această categorie pentru {activeMember.name}.
          </div>
        ) : (
          myTasks.map((task) => {
            const dl = getDeadlineStatus(task.deadline, task.status);
            const proj = projects.find((p) => p.id === task.projectId);
            return (
              <div
                key={task.id}
                className={`bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${dl.cardBorder}`}
              >
                <div onClick={() => onOpenTask(task)} className="space-y-1 cursor-pointer flex-1">
                  <div className="font-semibold text-sm text-slate-900">{task.title}</div>
                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                    {proj && <span className="font-medium text-slate-700">{proj.name}</span>}
                    <span>•</span>
                    <span className={`px-2 py-0.5 rounded-full text-[11px] border ${dl.badgeClass}`}>
                      {dl.label}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <select
                    value={task.status}
                    onChange={(e) => onUpdateStatus(task.id, e.target.value)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-xl border ${
                      STATUS_STYLES[task.status] || 'bg-slate-100'
                    }`}
                  >
                    {Object.keys(STATUS_STYLES).map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => onArchiveTask(task.id)}
                    title="Arhivează task"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-amber-700 hover:bg-amber-50 cursor-pointer"
                  >
                    <Archive className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteTask(task.id)}
                    title="Șterge task"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function ProjectsView({
  projects,
  tasks,
  teamMembers,
  selectedProjectId,
  onSelectProject,
  viewMode,
  onChangeViewMode,
  onOpenTask,
  onUpdateStatus,
  onArchiveTask,
  onDeleteTask,
  onNewTask,
  onNewProject,
  onArchiveProject,
  onDeleteProject,
  onAddProjectDriveDoc,
  onArchiveProjectDriveDoc,
  onDeleteProjectDriveDoc
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [newDocName, setNewDocName] = useState('');
  const [newDocUrl, setNewDocUrl] = useState('');

  const currentProject =
    selectedProjectId !== 'all' ? projects.find((p) => p.id === selectedProjectId) : null;

  const filteredTasks = tasks.filter((t) => {
    const matchProj = selectedProjectId === 'all' || t.projectId === selectedProjectId;
    const matchSearch =
      !searchTerm.trim() ||
      (t.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchProj && matchSearch;
  });

  const columns = ['De făcut', 'În lucru', 'Blocat', 'Finalizat'];

  const handleAddDocSubmit = (e) => {
    e.preventDefault();
    if (!currentProject || !newDocName.trim()) return;
    onAddProjectDriveDoc(currentProject.id, {
      name: newDocName.trim(),
      url: normalizeUrl(newDocUrl),
      category: 'Document Proiect'
    });
    setNewDocName('');
    setNewDocUrl('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">
            {currentProject ? currentProject.name : 'Toate Proiectele LDIR'}
          </h1>
          <p className="text-xs text-slate-500">
            {currentProject
              ? currentProject.description
              : 'Vizualizare centralizată pe statusuri și etape de lucru'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Caută task..."
              className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs"
            />
          </div>

          <div className="flex rounded-xl border border-slate-200 bg-white p-0.5">
            {['kanban', 'list'].map((mode) => (
              <button
                key={mode}
                onClick={() => onChangeViewMode(mode)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                  viewMode === mode ? 'bg-slate-900 text-white' : 'text-slate-600'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <button
            onClick={onNewProject}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Proiect Nou
          </button>

          <button
            onClick={() => onNewTask(selectedProjectId)}
            className="px-3 py-1.5 rounded-xl bg-[#1E7F34] hover:bg-[#166529] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Task Nou
          </button>

          {currentProject && (
            <>
              <button
                onClick={() => onArchiveProject(currentProject.id)}
                title="Arhivează acest proiect"
                className="px-2.5 py-1.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Archive className="w-3.5 h-3.5" /> Arhivează
              </button>
              <button
                onClick={() => {
                  if (window.confirm(`Sigur vrei să ștergi definitiv proiectul „${currentProject.name}”?`)) {
                    onDeleteProject(currentProject.id);
                  }
                }}
                title="Șterge definitiv proiectul"
                className="px-2.5 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Șterge
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => onSelectProject('all')}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer ${
            selectedProjectId === 'all'
              ? 'bg-slate-900 text-white'
              : 'bg-white border border-slate-200 text-slate-600'
          }`}
        >
          Toate ({tasks.length})
        </button>
        {projects.map((proj) => (
          <button
            key={proj.id}
            onClick={() => onSelectProject(proj.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              selectedProjectId === proj.id
                ? 'bg-[#1E7F34] text-white'
                : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: proj.color }} />
            {proj.name}
          </button>
        ))}
      </div>

      {viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {columns.map((col) => {
            const colTasks = filteredTasks.filter((t) => t.status === col);
            return (
              <div
                key={col}
                className="bg-slate-100/80 rounded-2xl p-3 space-y-3 border border-slate-200/70"
              >
                <div className="flex items-center justify-between px-1">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${STATUS_STYLES[col]}`}>
                    {col}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">{colTasks.length}</span>
                </div>

                <div className="space-y-2.5">
                  {colTasks.map((task) => {
                    const dl = getDeadlineStatus(task.deadline, task.status);
                    const assignee = teamMembers.find((m) => m.id === task.assigneeId);
                    const proj = projects.find((p) => p.id === task.projectId);

                    return (
                      <div
                        key={task.id}
                        onClick={() => onOpenTask(task)}
                        className={`bg-white rounded-xl p-3.5 border border-slate-200 shadow-2xs hover:shadow-sm transition cursor-pointer space-y-2 ${dl.cardBorder}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              PRIORITY_STYLES[task.priority] || 'bg-slate-500 text-white'
                            }`}
                          >
                            {task.priority}
                          </span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full border ${dl.badgeClass}`}>
                            {dl.label}
                          </span>
                        </div>

                        <div className="text-xs font-bold text-slate-900 leading-snug">
                          {task.title}
                        </div>

                        <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
                          <span className="truncate max-w-[110px] font-medium">
                            {proj?.name || 'General'}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onArchiveTask(task.id);
                              }}
                              title="Arhivează task"
                              className="p-1 rounded-md text-slate-400 hover:text-amber-700 hover:bg-amber-50 cursor-pointer"
                            >
                              <Archive className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteTask(task.id);
                              }}
                              title="Șterge task"
                              className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                            {assignee && (
                              <span
                                title={assignee.name}
                                className={`w-6 h-6 rounded-full ${assignee.color} text-white text-[10px] font-bold flex items-center justify-center shrink-0 ml-0.5`}
                              >
                                {assignee.initials}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
          {filteredTasks.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">Nu există task-uri de afișat.</div>
          ) : (
            filteredTasks.map((task) => {
              const dl = getDeadlineStatus(task.deadline, task.status);
              const assignee = teamMembers.find((m) => m.id === task.assigneeId);
              return (
                <div
                  key={task.id}
                  className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70"
                >
                  <div onClick={() => onOpenTask(task)} className="cursor-pointer space-y-1 flex-1">
                    <div className="text-sm font-semibold text-slate-900">{task.title}</div>
                    <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                      <span>{assignee?.name || 'Nealocat'}</span>
                      <span>•</span>
                      <span className={`px-2 py-0.5 rounded-full text-[11px] border ${dl.badgeClass}`}>
                        {dl.label}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <select
                      value={task.status}
                      onChange={(e) => onUpdateStatus(task.id, e.target.value)}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-xl border ${STATUS_STYLES[task.status]}`}
                    >
                      {Object.keys(STATUS_STYLES).map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => onArchiveTask(task.id)}
                      title="Arhivează task"
                      className="p-1.5 rounded-lg text-slate-500 hover:text-amber-700 hover:bg-amber-50 cursor-pointer"
                    >
                      <Archive className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDeleteTask(task.id)}
                      title="Șterge task"
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {currentProject && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <FolderOpen className="w-4 h-4 text-[#1E7F34]" />
            Documente Drive – {currentProject.name}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {(currentProject.driveDocs || [])
              .filter((d) => !d.archived)
              .map((docItem) => (
                <div
                  key={docItem.id}
                  className="p-3 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/20 transition flex items-center justify-between gap-2"
                >
                  <a
                    href={normalizeUrl(docItem.url)}
                    target="_blank"
                    rel="noreferrer"
                    className="min-w-0 flex-1"
                  >
                    <div className="text-xs font-semibold text-slate-800 truncate flex items-center gap-1.5">
                      <span className="truncate">{docItem.name}</span>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </div>
                    <div className="text-[11px] text-slate-500">{docItem.category}</div>
                  </a>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => onArchiveProjectDriveDoc(currentProject.id, docItem.id)}
                      title="Arhivează document"
                      className="p-1 rounded-lg text-slate-400 hover:text-amber-700 hover:bg-amber-50 cursor-pointer"
                    >
                      <Archive className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteProjectDriveDoc(currentProject.id, docItem.id)}
                      title="Șterge document"
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
          </div>

          <form onSubmit={handleAddDocSubmit} className="flex flex-col sm:flex-row gap-2 pt-2">
            <input
              type="text"
              value={newDocName}
              onChange={(e) => setNewDocName(e.target.value)}
              placeholder="Nume document Drive..."
              className="flex-1 text-xs px-3 py-2 rounded-xl border border-slate-200"
            />
            <input
              type="text"
              value={newDocUrl}
              onChange={(e) => setNewDocUrl(e.target.value)}
              placeholder="Link Google Drive (https://...)"
              className="flex-1 text-xs px-3 py-2 rounded-xl border border-slate-200"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
            >
              Adaugă Document
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function CalendarView({
  tasks,
  projects,
  leaves,
  teamMembers,
  activeMember,
  onOpenTask,
  onAddLeave,
  onArchiveLeave,
  onDeleteLeave,
  onTriggerGoogleCal
}) {
  const [monthOffset, setMonthOffset] = useState(0);
  const [leaveMemberId, setLeaveMemberId] = useState(activeMember?.id || '');
  const [leaveStart, setLeaveStart] = useState(getTodayDateOnly());
  const [leaveEnd, setLeaveEnd] = useState(getTodayDateOnly());
  const [leaveType, setLeaveType] = useState('Concediu de odihnă');
  const [leaveNotes, setLeaveNotes] = useState('');

  useEffect(() => {
    if (!leaveMemberId && activeMember?.id) {
      setLeaveMemberId(activeMember.id);
    }
  }, [activeMember, leaveMemberId]);

  const baseDate = new Date();
  baseDate.setDate(1);
  baseDate.setMonth(baseDate.getMonth() + monthOffset);

  const year = baseDate.getFullYear();
  const month = baseDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = (baseDate.getDay() + 6) % 7;

  const monthNames = [
    'Ianuarie', 'Februarie', 'Martie', 'Aprilie', 'Mai', 'Iunie',
    'Iulie', 'August', 'Septembrie', 'Octombrie', 'Noiembrie', 'Decembrie'
  ];

  const cells = [];
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const pad = (n) => String(n).padStart(2, '0');

  const handleLeaveSubmit = (e) => {
    e.preventDefault();
    if (!leaveStart || !leaveEnd) return;
    onAddLeave({
      memberId: leaveMemberId || activeMember.id,
      startDate: leaveStart,
      endDate: leaveEnd < leaveStart ? leaveStart : leaveEnd,
      type: leaveType,
      notes: leaveNotes
    });
    setLeaveNotes('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Calendar Echipă &amp; Concedii</h1>
          <p className="text-xs text-slate-500">
            Termene limită, zile de concediu cu inițialele colegilor și sincronizare Google Calendar
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMonthOffset((m) => m - 1)}
            className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm font-bold text-slate-800 min-w-[130px] text-center">
            {monthNames[month]} {year}
          </span>
          <button
            onClick={() => setMonthOffset((m) => m + 1)}
            className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Grid Calendar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-bold text-slate-400 pb-2">
          {['Lun', 'Mar', 'Mie', 'Joi', 'Vin', 'Sâm', 'Dum'].map((dayName) => (
            <div key={dayName}>{dayName}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {cells.map((day, idx) => {
            if (!day) return <div key={`empty_${idx}`} className="h-28 bg-slate-50/40 rounded-xl" />;

            const dayStr = `${year}-${pad(month + 1)}-${pad(day)}`;
            const dayTasks = tasks.filter((t) => {
              if (!t.deadline) return false;
              const dt = new Date(t.deadline);
              return dt.getFullYear() === year && dt.getMonth() === month && dt.getDate() === day;
            });

            const dayLeaves = leaves.filter(
              (lv) => lv.startDate <= dayStr && lv.endDate >= dayStr
            );

            return (
              <div
                key={day}
                className={`min-h-28 border rounded-xl p-1.5 flex flex-col gap-1 ${
                  dayLeaves.length > 0
                    ? 'border-amber-300/90 bg-amber-50/30'
                    : 'border-slate-200/80 bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-bold text-slate-700">{day}</span>
                  {dayLeaves.length > 0 && (
                    <div className="flex flex-wrap items-center justify-end gap-0.5">
                      {dayLeaves.map((lv) => (
                        <span
                          key={lv.id}
                          title={`${lv.type}: ${lv.memberName} (${formatRoDateOnly(lv.startDate)} - ${formatRoDateOnly(lv.endDate)})`}
                          className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-extrabold text-white shadow-2xs ${
                            lv.memberColor || 'bg-amber-600'
                          }`}
                        >
                          <Palmtree className="w-2.5 h-2.5 shrink-0" />
                          {lv.memberInitials}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-1 overflow-y-auto max-h-20">
                  {dayLeaves.map((lv) => (
                    <div
                      key={`lbl_${lv.id}`}
                      title={`${lv.type} – ${lv.memberName}`}
                      className="text-[9px] font-bold text-amber-900 bg-amber-100/90 border border-amber-200 px-1.5 py-0.5 rounded truncate"
                    >
                      Concediu ({lv.memberInitials})
                    </div>
                  ))}
                  {dayTasks.map((t) => {
                    const proj = projects.find((p) => p.id === t.projectId);
                    return (
                      <button
                        key={t.id}
                        onClick={() => onOpenTask(t)}
                        style={{ backgroundColor: proj?.color || '#1E7F34' }}
                        className="w-full text-left text-[10px] text-white font-semibold px-1.5 py-0.5 rounded truncate cursor-pointer"
                      >
                        {t.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Secțiune Concedii */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Palmtree className="w-4 h-4 text-amber-600" />
              Secțiune Concedii Echipă
            </h2>
            <p className="text-xs text-slate-500">
              Selectează perioada concediului, iar calendarul se actualizează automat cu inițialele persoanei.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleLeaveSubmit}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/80"
        >
          <div>
            <label className="block font-semibold text-slate-600 mb-1">Persoană</label>
            <select
              value={leaveMemberId}
              onChange={(e) => setLeaveMemberId(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white"
            >
              {teamMembers.length > 0 ? (
                teamMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.initials})
                  </option>
                ))
              ) : (
                <option value={activeMember.id}>
                  {activeMember.name} ({activeMember.initials})
                </option>
              )}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-600 mb-1">Tip</label>
            <select
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white"
            >
              <option value="Concediu de odihnă">Concediu de odihnă</option>
              <option value="Zi liberă">Zi liberă</option>
              <option value="Concediu medical">Concediu medical</option>
              <option value="Delegație / Teren">Delegație / Teren</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-600 mb-1">De la data</label>
            <input
              type="date"
              required
              value={leaveStart}
              onChange={(e) => {
                setLeaveStart(e.target.value);
                if (e.target.value > leaveEnd) setLeaveEnd(e.target.value);
              }}
              className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-600 mb-1">Până la data</label>
            <input
              type="date"
              required
              min={leaveStart}
              value={leaveEnd}
              onChange={(e) => setLeaveEnd(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-600 mb-1">Notă (opțional)</label>
            <input
              type="text"
              value={leaveNotes}
              onChange={(e) => setLeaveNotes(e.target.value)}
              placeholder="Ex: Înlocuitor..."
              className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full px-3 py-2 rounded-xl bg-[#1E7F34] hover:bg-[#166529] text-white font-semibold cursor-pointer"
            >
              + Adaugă Concediu
            </button>
          </div>
        </form>

        {leaves.length === 0 ? (
          <div className="text-center text-xs text-slate-500 py-4 border border-dashed border-slate-200 rounded-xl">
            Nu există concedii programate încă.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {leaves.map((lv) => (
              <div
                key={lv.id}
                className="p-3.5 rounded-xl border border-amber-200/80 bg-amber-50/30 flex items-start justify-between gap-2"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <span
                    className={`w-8 h-8 rounded-full ${lv.memberColor || 'bg-amber-600'} text-white text-xs font-extrabold flex items-center justify-center shrink-0`}
                  >
                    {lv.memberInitials}
                  </span>
                  <div className="min-w-0 text-xs">
                    <div className="font-bold text-slate-900 truncate">{lv.memberName}</div>
                    <div className="text-[11px] font-semibold text-amber-800">{lv.type}</div>
                    <div className="text-[11px] text-slate-600 mt-0.5">
                      {formatRoDateOnly(lv.startDate)} – {formatRoDateOnly(lv.endDate)}
                    </div>
                    {lv.notes && <div className="text-[11px] text-slate-500 mt-0.5">{lv.notes}</div>}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() =>
                      onTriggerGoogleCal({
                        title: `${lv.type} – ${lv.memberName}`,
                        subtitle: `${formatRoDateOnly(lv.startDate)} – ${formatRoDateOnly(lv.endDate)}`,
                        url: buildGoogleCalendarUrl({
                          title: `${lv.type} – ${lv.memberName} (${lv.memberInitials})`,
                          details: lv.notes || `Concediu echipă LDIR`,
                          startDateTime: lv.startDate,
                          endDateTime: lv.endDate,
                          isAllDay: true
                        })
                      })
                    }
                    title="Adaugă în Google Calendar"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 cursor-pointer"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onArchiveLeave(lv.id)}
                    title="Arhivează concediu"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-amber-700 hover:bg-amber-100 cursor-pointer"
                  >
                    <Archive className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteLeave(lv.id)}
                    title="Șterge concediu"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PartnersView({
  partners,
  projects,
  fundraisingTargets,
  onAddPartner,
  onEditPartner,
  onArchivePartner,
  onDeletePartner,
  onUpdateFundraisingTarget,
  onArchiveFundraisingTarget,
  onDeleteFundraisingTarget
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Parteneri, Sponsori &amp; Fundraising</h1>
          <p className="text-xs text-slate-500">
            Pipeline companii pe proiecte finanțate, follow-up-uri și ținte de prospectare
          </p>
        </div>
        <button
          onClick={onAddPartner}
          className="px-3.5 py-2 rounded-xl bg-[#1E7F34] hover:bg-[#166529] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Adaugă Partener
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fundraisingTargets.map((ft) => {
          const pct =
            ft.targetCompanies > 0
              ? Math.min(100, Math.round((ft.contacted / ft.targetCompanies) * 100))
              : 0;
          return (
            <div key={ft.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="font-bold text-sm text-slate-900">{ft.campaignName}</div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() =>
                      onUpdateFundraisingTarget({ ...ft, contacted: ft.contacted + 50 })
                    }
                    className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-[#1E7F34] hover:bg-emerald-100 cursor-pointer"
                  >
                    +50 contactate
                  </button>
                  <button
                    onClick={() => onArchiveFundraisingTarget(ft.id)}
                    title="Arhivează campanie"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-amber-700 hover:bg-amber-50 cursor-pointer"
                  >
                    <Archive className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteFundraisingTarget(ft.id)}
                    title="Șterge campanie"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="text-xs text-slate-600 flex flex-wrap gap-3">
                <span>Contactate: <strong>{ft.contacted}</strong> / {ft.targetCompanies}</span>
                <span>Răspunsuri: <strong>{ft.replied}</strong></span>
                <span>Contracte: <strong>{ft.contractsSigned}</strong></span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-[#1E7F34]" style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-[11px] font-bold uppercase text-slate-400 bg-slate-50/60">
              <th className="py-3 px-4">Companie</th>
              <th className="py-3 px-4">Proiect Finanțat</th>
              <th className="py-3 px-4">Contact</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Următor Follow-up</th>
              <th className="py-3 px-4">Valoare Est.</th>
              <th className="py-3 px-4 text-right">Acțiuni</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {partners.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-6 px-4 text-center text-slate-500">
                  Nu există parteneri adăugați încă.
                </td>
              </tr>
            ) : (
              partners.map((pt) => {
                const proj = projects.find((p) => p.id === pt.projectId);
                return (
                  <tr key={pt.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-bold text-slate-900">{pt.company}</td>
                    <td className="py-3 px-4">
                      {proj ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-full">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: proj.color }}
                          />
                          {proj.name}
                        </span>
                      ) : (
                        <span className="text-slate-500 font-medium">General / Toate</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      <div>{pt.contactName}</div>
                      <div className="text-[11px] text-slate-400">{pt.email}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-[#1E7F34] font-semibold">
                        {pt.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-medium">{pt.nextFollowUp || '-'}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{pt.estimatedValue || '-'}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => onEditPartner(pt)}
                          title="Editează partener"
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onArchivePartner(pt.id)}
                          title="Arhivează partener"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-amber-700 hover:bg-amber-50 cursor-pointer"
                        >
                          <Archive className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeletePartner(pt.id)}
                          title="Șterge partener"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function KpisView({ kpis, projects, onUpdateCurrent, onAddKpi, onArchiveKpi, onDeleteKpi }) {
  const [metric, setMetric] = useState('');
  const [target, setTarget] = useState(100);
  const [current, setCurrent] = useState(0);
  const [unit, setUnit] = useState('unități');
  const [projectId, setProjectId] = useState(projects[0]?.id || 'p1');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!metric.trim()) return;
    onAddKpi({
      metric: metric.trim(),
      target: Number(target) || 1,
      current: Number(current) || 0,
      unit: unit.trim() || 'unități',
      projectId
    });
    setMetric('');
    setCurrent(0);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900">KPI &amp; Impact Național</h1>
        <p className="text-xs text-slate-500">Urmărire obiective cantitative pe proiectele LDIR</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {kpis.map((k) => {
          const proj = projects.find((p) => p.id === k.projectId);
          const pct = k.target > 0 ? Math.min(100, Math.round((k.current / k.target) * 100)) : 0;

          return (
            <div key={k.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase">
                  {proj?.name || 'General'}
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-extrabold text-[#1E7F34] mr-1">{pct}%</span>
                  <button
                    onClick={() => onArchiveKpi(k.id)}
                    title="Arhivează KPI"
                    className="p-1 rounded-lg text-slate-400 hover:text-amber-700 hover:bg-amber-50 cursor-pointer"
                  >
                    <Archive className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteKpi(k.id)}
                    title="Șterge KPI"
                    className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="font-bold text-sm text-slate-900">{k.metric}</div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-[#1E7F34] transition-all" style={{ width: `${pct}%` }} />
              </div>
              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-slate-600">
                  Țintă: <strong>{Number(k.target || 0).toLocaleString('ro-RO')}</strong> {k.unit}
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-500">Actual:</span>
                  <input
                    type="number"
                    value={k.current}
                    onChange={(e) => onUpdateCurrent(k.id, e.target.value)}
                    className="w-24 px-2 py-1 rounded-lg border border-slate-200 text-xs font-bold text-right"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
      >
        <input
          type="text"
          value={metric}
          onChange={(e) => setMetric(e.target.value)}
          placeholder="Nume indicator KPI..."
          className="lg:col-span-2 text-xs px-3 py-2 rounded-xl border border-slate-200"
        />
        <select
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          className="text-xs px-3 py-2 rounded-xl border border-slate-200"
        >
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <input
          type="number"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          placeholder="Țintă"
          className="text-xs px-3 py-2 rounded-xl border border-slate-200"
        />
        <input
          type="text"
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
          placeholder="Unitate"
          className="text-xs px-3 py-2 rounded-xl border border-slate-200"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-[#1E7F34] text-white text-xs font-semibold cursor-pointer"
        >
          Adaugă KPI
        </button>
      </form>
    </div>
  );
}

function UsefulLinksView({ links, projects, onAddLink, onArchiveLink, onDeleteLink }) {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [projectId, setProjectId] = useState('general');
  const [category, setCategory] = useState('Resurse Echipă');
  const [description, setDescription] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;
    onAddLink({
      title: title.trim(),
      url: normalizeUrl(url),
      projectId,
      category: category.trim() || 'Resurse Echipă',
      description: description.trim()
    });
    setTitle('');
    setUrl('');
    setDescription('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900">Link-uri Utile &amp; Google Drive</h1>
        <p className="text-xs text-slate-500">Acces rapid la foldere, brandbook-uri, formulare și documente</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {links.map((item) => {
          const proj = projects.find((p) => p.id === item.projectId);
          return (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200 hover:border-emerald-400 p-4 space-y-2 transition flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#1E7F34] bg-emerald-50 px-2.5 py-0.5 rounded-full">
                    {item.category}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => onArchiveLink(item.id)}
                      title="Arhivează link"
                      className="p-1 rounded-lg text-slate-400 hover:text-amber-700 hover:bg-amber-50 cursor-pointer"
                    >
                      <Archive className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteLink(item.id)}
                      title="Șterge link"
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <a
                      href={normalizeUrl(item.url)}
                      target="_blank"
                      rel="noreferrer"
                      title="Deschide link"
                      className="p-1 rounded-lg text-slate-400 hover:text-[#1E7F34] hover:bg-emerald-50"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
                <a
                  href={normalizeUrl(item.url)}
                  target="_blank"
                  rel="noreferrer"
                  className="block font-bold text-sm text-slate-900 hover:text-[#1E7F34] transition"
                >
                  {item.title}
                </a>
                {item.description && (
                  <p className="text-xs text-slate-500 line-clamp-2">{item.description}</p>
                )}
              </div>
              <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-100">
                {proj ? proj.name : 'General Echipă'}
              </div>
            </div>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Titlu resursă / folder..."
          className="text-xs px-3 py-2 rounded-xl border border-slate-200"
        />
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="URL (https://...)"
          className="text-xs px-3 py-2 rounded-xl border border-slate-200"
        />
        <select
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          className="text-xs px-3 py-2 rounded-xl border border-slate-200"
        >
          <option value="general">General Echipă</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Categorie"
          className="text-xs px-3 py-2 rounded-xl border border-slate-200"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-[#1E7F34] text-white text-xs font-semibold cursor-pointer"
        >
          Salvează Link
        </button>
      </form>
    </div>
  );
}

// ============================================================================
// SECȚIUNE CENTRALIZATĂ: ARHIVATE
// ============================================================================
function ArchivedView({
  tasks,
  projects,
  partners,
  fundraisingTargets,
  kpis,
  usefulLinks,
  leaves,
  onRestoreTask,
  onDeleteTask,
  onRestoreProject,
  onDeleteProject,
  onRestoreProjectDoc,
  onDeleteProjectDoc,
  onRestorePartner,
  onDeletePartner,
  onRestoreTarget,
  onDeleteTarget,
  onRestoreKpi,
  onDeleteKpi,
  onRestoreLink,
  onDeleteLink,
  onRestoreLeave,
  onDeleteLeave
}) {
  const [categoryFilter, setCategoryFilter] = useState('all');

  const archivedProjects = projects.filter((p) => p.archived);
  const archivedProjectDocs = projects.flatMap((p) =>
    (p.driveDocs || [])
      .filter((d) => d.archived)
      .map((d) => ({ ...d, projectId: p.id, projectName: p.name }))
  );

  const items = [
    ...tasks.map((t) => ({
      uid: `task_${t.id}`,
      category: 'tasks',
      badge: 'Task',
      title: t.title,
      subtitle: `${projects.find((p) => p.id === t.projectId)?.name || 'General'} • Status: ${t.status}`,
      onRestore: () => onRestoreTask(t.id),
      onDelete: () => onDeleteTask(t.id)
    })),
    ...archivedProjects.map((p) => ({
      uid: `proj_${p.id}`,
      category: 'projects',
      badge: 'Proiect',
      title: p.name,
      subtitle: p.description || 'Proiect LDIR',
      onRestore: () => onRestoreProject(p.id),
      onDelete: () => onDeleteProject(p.id)
    })),
    ...archivedProjectDocs.map((d) => ({
      uid: `pdoc_${d.projectId}_${d.id}`,
      category: 'links',
      badge: 'Document Drive',
      title: d.name,
      subtitle: `Proiect: ${d.projectName} • ${d.category}`,
      onRestore: () => onRestoreProjectDoc(d.projectId, d.id),
      onDelete: () => onDeleteProjectDoc(d.projectId, d.id)
    })),
    ...usefulLinks.map((l) => ({
      uid: `link_${l.id}`,
      category: 'links',
      badge: 'Link Drive',
      title: l.title,
      subtitle: `${l.category} • ${l.url}`,
      onRestore: () => onRestoreLink(l.id),
      onDelete: () => onDeleteLink(l.id)
    })),
    ...kpis.map((k) => ({
      uid: `kpi_${k.id}`,
      category: 'kpis',
      badge: 'KPI & Impact',
      title: k.metric,
      subtitle: `Actual: ${k.current} / ${k.target} ${k.unit}`,
      onRestore: () => onRestoreKpi(k.id),
      onDelete: () => onDeleteKpi(k.id)
    })),
    ...partners.map((pt) => ({
      uid: `part_${pt.id}`,
      category: 'partners',
      badge: 'Partener',
      title: pt.company,
      subtitle: `Status: ${pt.status} • Valoare: ${pt.estimatedValue || '-'}`,
      onRestore: () => onRestorePartner(pt.id),
      onDelete: () => onDeletePartner(pt.id)
    })),
    ...fundraisingTargets.map((ft) => ({
      uid: `ft_${ft.id}`,
      category: 'partners',
      badge: 'Campanie Fundraising',
      title: ft.campaignName,
      subtitle: `Contactate: ${ft.contacted} / ${ft.targetCompanies}`,
      onRestore: () => onRestoreTarget(ft.id),
      onDelete: () => onDeleteTarget(ft.id)
    })),
    ...leaves.map((lv) => ({
      uid: `lv_${lv.id}`,
      category: 'leaves',
      badge: 'Concediu',
      title: `${lv.memberName} (${lv.memberInitials}) – ${lv.type}`,
      subtitle: `${formatRoDateOnly(lv.startDate)} – ${formatRoDateOnly(lv.endDate)}`,
      onRestore: () => onRestoreLeave(lv.id),
      onDelete: () => onDeleteLeave(lv.id)
    }))
  ];

  const filtered =
    categoryFilter === 'all' ? items : items.filter((i) => i.category === categoryFilter);

  const tabs = [
    { id: 'all', label: `Toate (${items.length})` },
    { id: 'tasks', label: 'Task-uri' },
    { id: 'projects', label: 'Proiecte' },
    { id: 'kpis', label: 'KPI & Impact' },
    { id: 'links', label: 'Link-uri & Drive' },
    { id: 'partners', label: 'Parteneri & Fundraising' },
    { id: 'leaves', label: 'Concedii' }
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
          <Archive className="w-5 h-5 text-amber-600" />
          Elemente Arhivate
        </h1>
        <p className="text-xs text-slate-500">
          Aici găsești tot ce a fost arhivat în platformă. Poți restaura oricând sau șterge definitiv.
        </p>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setCategoryFilter(tab.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer ${
              categoryFilter === tab.id
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
          Nu există elemente arhivate în această categorie.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
          {filtered.map((item) => (
            <div
              key={item.uid}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                    {item.badge}
                  </span>
                  <span className="text-sm font-bold text-slate-900 truncate">{item.title}</span>
                </div>
                <div className="text-xs text-slate-500 truncate">{item.subtitle}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={item.onRestore}
                  className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#1E7F34] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <ArchiveRestore className="w-3.5 h-3.5" />
                  Restaurează
                </button>
                <button
                  onClick={item.onDelete}
                  className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Șterge definitiv
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 7. MODALE: TASK NOU, DETALII TASK, PARTENER, PROIECT NOU, GOOGLE CALENDAR
// ============================================================================
function NewTaskModal({ defaultProjectId, defaultAssigneeId, projects, teamMembers, onClose, onCreate }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState(defaultProjectId || projects[0]?.id || 'p1');
  const [assigneeId, setAssigneeId] = useState(defaultAssigneeId || teamMembers[0]?.id || '');
  const [deadline, setDeadline] = useState(getRelativeDateStr(2, 17, 0));
  const [priority, setPriority] = useState('Ridicată');
  const [status, setStatus] = useState('De făcut');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onCreate({
      title: title.trim(),
      description: description.trim(),
      projectId,
      assigneeId,
      deadline,
      priority,
      status
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="font-extrabold text-base text-slate-900">Task Nou</h2>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Titlu task *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Confirmare locație eveniment..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Descriere</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Proiect</label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Responsabil</label>
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              >
                <option value="">Nealocat încă</option>
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.email})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Deadline</label>
              <input
                type="datetime-local"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-200"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Prioritate</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              >
                {Object.keys(PRIORITY_STYLES).map((pr) => (
                  <option key={pr} value={pr}>
                    {pr}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              >
                {Object.keys(STATUS_STYLES).map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer"
            >
              Anulează
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#1E7F34] text-white font-semibold cursor-pointer"
            >
              Creează Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function TaskDetailModal({
  task,
  projects,
  teamMembers,
  activeMember,
  onClose,
  onSave,
  onArchive,
  onDelete,
  onAddToGoogleCal
}) {
  const [title, setTitle] = useState(task.title || '');
  const [description, setDescription] = useState(task.description || '');
  const [status, setStatus] = useState(task.status || 'De făcut');
  const [priority, setPriority] = useState(task.priority || 'Medie');
  const [assigneeId, setAssigneeId] = useState(task.assigneeId || '');
  const [deadline, setDeadline] = useState(task.deadline || getRelativeDateStr(1));
  const [commentText, setCommentText] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    onSave({
      ...task,
      title: title.trim() || task.title,
      description,
      status,
      priority,
      assigneeId,
      deadline
    });
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    const newComment = {
      id: 'c_' + Date.now(),
      author: activeMember.name,
      text: commentText.trim(),
      createdAt: 'Acum'
    };
    onSave({
      ...task,
      comments: [...(task.comments || []), newComment]
    });
    setCommentText('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#1E7F34]">
            {projects.find((p) => p.id === task.projectId)?.name || 'Proiect'}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onAddToGoogleCal({ ...task, title, description, deadline, priority })}
              title="Adaugă în Google Calendar"
              className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer"
            >
              <CalendarPlus className="w-4 h-4" />
            </button>
            <button
              onClick={() => onArchive(task.id)}
              title="Arhivează task"
              className="p-1.5 rounded-lg text-amber-700 hover:bg-amber-50 cursor-pointer"
            >
              <Archive className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(task.id)}
              title="Șterge task"
              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-3 text-xs">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-900"
          />

          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descriere task..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200"
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200"
              >
                {Object.keys(STATUS_STYLES).map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Prioritate</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200"
              >
                {Object.keys(PRIORITY_STYLES).map((pr) => (
                  <option key={pr} value={pr}>
                    {pr}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Responsabil</label>
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200"
              >
                <option value="">Nealocat</option>
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Deadline</label>
              <input
                type="datetime-local"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-2 py-1.5 rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#1E7F34] text-white font-semibold cursor-pointer"
            >
              Salvează Modificările
            </button>
          </div>
        </form>

        <div className="pt-3 border-t border-slate-200 space-y-2.5 text-xs">
          <div className="font-bold text-slate-800 flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5" /> Comentarii Echipă ({(task.comments || []).length})
          </div>
          <div className="space-y-1.5 max-h-36 overflow-y-auto">
            {(task.comments || []).map((c) => (
              <div key={c.id} className="bg-slate-50 rounded-xl p-2.5 border border-slate-100">
                <div className="font-semibold text-slate-800 flex justify-between">
                  <span>{c.author}</span>
                  <span className="text-[10px] text-slate-400">{c.createdAt}</span>
                </div>
                <p className="text-slate-600 mt-0.5">{c.text}</p>
              </div>
            ))}
          </div>
          <form onSubmit={handleAddComment} className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Adaugă un update scurt..."
              className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-xl bg-slate-900 text-white font-semibold cursor-pointer"
            >
              Trimite
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function PartnerModal({ partner, projects, onClose, onSave }) {
  const [company, setCompany] = useState(partner?.company || '');
  const [projectId, setProjectId] = useState(partner?.projectId || projects[0]?.id || 'general');
  const [contactName, setContactName] = useState(partner?.contactName || '');
  const [email, setEmail] = useState(partner?.email || '');
  const [status, setStatus] = useState(partner?.status || 'Lead');
  const [nextFollowUp, setNextFollowUp] = useState(
    partner?.nextFollowUp || getRelativeDateStr(3).split('T')[0]
  );
  const [estimatedValue, setEstimatedValue] = useState(partner?.estimatedValue || '');
  const [notes, setNotes] = useState(partner?.notes || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!company.trim()) return;
    onSave({
      ...(partner || {}),
      company: company.trim(),
      projectId,
      contactName: contactName.trim(),
      email: email.trim(),
      status,
      nextFollowUp,
      estimatedValue: estimatedValue.trim(),
      notes: notes.trim()
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="font-extrabold text-base text-slate-900">
            {partner ? 'Editează Partener' : 'Partener Nou'}
          </h2>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Companie *</label>
            <input
              type="text"
              required
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Ex: Companie Sponsor SRL"
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Proiect finanțat (pentru care oferă bugetul)
            </label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            >
              <option value="general">General / Mai multe proiecte</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Persoană contact</label>
              <input
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-200"
              >
                {['Lead', 'Discuții', 'Ofertă trimisă', 'Semnat'].map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Follow-up</label>
              <input
                type="date"
                value={nextFollowUp}
                onChange={(e) => setNextFollowUp(e.target.value)}
                className="w-full px-2 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Valoare Est.</label>
              <input
                type="text"
                value={estimatedValue}
                onChange={(e) => setEstimatedValue(e.target.value)}
                placeholder="Ex: 5.000 EUR"
                className="w-full px-2.5 py-2 rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Note</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Detalii discuție, beneficii pachet..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer"
            >
              Anulează
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#1E7F34] text-white font-semibold cursor-pointer"
            >
              Salvează Partener
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function NewProjectModal({ onClose, onCreate }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(PROJECT_COLORS[0]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate({ name, description, color });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="font-extrabold text-base text-slate-900">Proiect Nou LDIR</h2>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Nume proiect *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Campania de Primăvară 2026"
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Descriere</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Scurtă descriere a obiectivelor proiectului..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">Culoare proiect</label>
            <div className="flex items-center gap-2 flex-wrap">
              {PROJECT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  style={{ backgroundColor: c }}
                  className={`w-7 h-7 rounded-full cursor-pointer transition ${
                    color === c ? 'ring-2 ring-offset-2 ring-slate-800 scale-110' : ''
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer"
            >
              Anulează
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#1E7F34] text-white font-semibold cursor-pointer"
            >
              Creează Proiect
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function GoogleCalendarPromptModal({ promptData, onClose }) {
  const handleConfirm = () => {
    window.open(promptData.url, '_blank', 'noopener,noreferrer');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl border border-slate-200">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <CalendarPlus className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="font-extrabold text-sm text-slate-900">
              Vrei să adaugi această activitate și în calendarul Google?
            </h3>
            <p className="text-xs font-semibold text-slate-700">{promptData.title}</p>
            {promptData.subtitle && (
              <p className="text-[11px] text-slate-500">{promptData.subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
          >
            Nu, mulțumesc
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            DA, deschide Google Calendar
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
