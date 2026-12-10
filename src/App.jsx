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

// ============================================================================
// 1. CONFIGURARE FIREBASE & PERSISTENȚĂ LOCALĂ (0 LEI, SINCRONIZARE ECHIPĂ)
// ============================================================================
const firebaseConfig = {
  apiKey: 'AIzaSyDgpKVu4PeDPRdyg5ojzdw20e7ywiYfXhE',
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
              Project Management &amp; Coordonare Echipă (12 membri)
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
const TEAM_MEMBERS = [
  { id: 'u1', name: 'Andrei Popescu', role: 'Project Manager', email: 'andrei.popescu@letsdoitromania.ro', color: 'bg-emerald-600', initials: 'AP' },
  { id: 'u2', name: 'Elena Ionescu', role: 'Comunicare & PR', email: 'elena.ionescu@letsdoitromania.ro', color: 'bg-sky-600', initials: 'EI' },
  { id: 'u3', name: 'Mihai Radu', role: 'Logistică Națională', email: 'mihai.radu@letsdoitromania.ro', color: 'bg-amber-600', initials: 'MR' },
  { id: 'u4', name: 'Ioana Dumitrescu', role: 'Fundraising & Corporates', email: 'ioana.dumitrescu@letsdoitromania.ro', color: 'bg-orange-600', initials: 'ID' },
  { id: 'u5', name: 'Cristian Stan', role: 'Coordonator Doers School', email: 'cristian.stan@letsdoitromania.ro', color: 'bg-blue-600', initials: 'CS' },
  { id: 'u6', name: 'Maria Gheorghe', role: 'Product Owner Aplicație', email: 'maria.gheorghe@letsdoitromania.ro', color: 'bg-purple-600', initials: 'MG' },
  { id: 'u7', name: 'Alexandru Marin', role: 'Coordonator Voluntari', email: 'alex.marin@letsdoitromania.ro', color: 'bg-teal-600', initials: 'AM' },
  { id: 'u8', name: 'Diana Vasile', role: 'Social Media & Content', email: 'diana.vasile@letsdoitromania.ro', color: 'bg-pink-600', initials: 'DV' },
  { id: 'u9', name: 'Radu Stoica', role: 'Logistică & Achiziții', email: 'radu.stoica@letsdoitromania.ro', color: 'bg-indigo-600', initials: 'RS' },
  { id: 'u10', name: 'Laura Enache', role: 'Board Member', email: 'laura.enache@letsdoitromania.ro', color: 'bg-rose-600', initials: 'LE' },
  { id: 'u11', name: 'Vlad Munteanu', role: 'Board Member', email: 'vlad.munteanu@letsdoitromania.ro', color: 'bg-cyan-600', initials: 'VM' },
  { id: 'u12', name: 'Bianca Tudor', role: 'Grants & Raportare', email: 'bianca.tudor@letsdoitromania.ro', color: 'bg-lime-600', initials: 'BT' }
];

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

const generateInitialTasks = () => [
  {
    id: 't1',
    title: 'Confirmare comandă 50.000 saci biodegradabili și mănuși',
    description: 'Verificare stoc final cu furnizorul principal și stabilirea livrărilor către depozitele regionale.',
    projectId: 'p1',
    milestone: 'Logistică Județe',
    assigneeId: 'u3',
    deadline: getRelativeDateStr(-2, 16, 0),
    priority: 'Urgentă',
    status: 'Blocat',
    archived: false,
    subtasks: [
      { id: 's1', title: 'Solicitare ofertă actualizată', done: true },
      { id: 's2', title: 'Aprobare buget de la Board', done: true },
      { id: 's3', title: 'Semnare contract livrare', done: false }
    ],
    driveLinks: [
      { id: 'd1', name: 'Ofertă_Saci_Eco.pdf', url: 'https://drive.google.com' },
      { id: 'd2', name: 'Tabel_Distributie_Judete.xlsx', url: 'https://drive.google.com' }
    ],
    comments: [
      { id: 'c1', author: 'Mihai Radu', text: 'Furnizorul a cerut un avans de 30% înainte de expediere.', createdAt: 'Acum 5 ore' }
    ]
  },
  {
    id: 't2',
    title: 'Trimitere comunicat de presă lansare campanie națională',
    description: 'Distribuire către lista națională de jurnaliști de mediu, TV și radio.',
    projectId: 'p1',
    milestone: 'Campanie Comunicare',
    assigneeId: 'u2',
    deadline: getRelativeDateStr(-1, 12, 0),
    priority: 'Urgentă',
    status: 'În lucru',
    archived: false,
    subtasks: [
      { id: 's4', title: 'Redactare draft comunicat', done: true },
      { id: 's5', title: 'Citat oficial Președinte LDIR', done: true },
      { id: 's6', title: 'Trimitere către presă', done: false }
    ],
    driveLinks: [{ id: 'd3', name: 'Comunicat_Presa_Lansare_v2.docx', url: 'https://drive.google.com' }],
    comments: []
  },
  {
    id: 't3',
    title: 'Briefing online cu coordonatorii județeni',
    description: 'Sesiune de aliniere pe regulamentul de siguranță și raportarea rezultatelor.',
    projectId: 'p1',
    milestone: 'Pregătire Națională',
    assigneeId: 'u1',
    deadline: getRelativeDateStr(0, 17, 0),
    priority: 'Ridicată',
    status: 'În lucru',
    archived: false,
    subtasks: [
      { id: 's7', title: 'Trimitere invitații calendar', done: true },
      { id: 's8', title: 'Pregătire prezentare Slides', done: false }
    ],
    driveLinks: [{ id: 'd4', name: 'Prezentare_Coordonatori_Judeteni.pptx', url: 'https://drive.google.com' }],
    comments: []
  },
  {
    id: 't4',
    title: 'Finalizare prezentare parteneriat companii cheie',
    description: 'Personalizare pachet Gold Sponsor cu beneficii de vizibilitate în aplicație și teren.',
    projectId: 'p4',
    milestone: 'Pitching Companii',
    assigneeId: 'u4',
    deadline: getRelativeDateStr(0, 14, 30),
    priority: 'Urgentă',
    status: 'De făcut',
    archived: false,
    subtasks: [
      { id: 's9', title: 'Actualizare cifre impact anul trecut', done: true },
      { id: 's10', title: 'Calcul buget activare angajați', done: false }
    ],
    driveLinks: [{ id: 'd5', name: 'Pitch_Deck_Corporates.pdf', url: 'https://drive.google.com' }],
    comments: []
  },
  {
    id: 't5',
    title: 'Publicare formular înscriere școli în Doers School',
    description: 'Testare formular și lansare postare pentru profesori.',
    projectId: 'p2',
    milestone: 'Înscrieri Școli',
    assigneeId: 'u5',
    deadline: getRelativeDateStr(1, 11, 0),
    priority: 'Ridicată',
    status: 'În lucru',
    archived: false,
    subtasks: [
      { id: 's11', title: 'Verificare câmpuri GDPR părinți/profesori', done: true },
      { id: 's12', title: 'Setare email automat de confirmare', done: false }
    ],
    driveLinks: [],
    comments: []
  },
  {
    id: 't6',
    title: 'Testare modul hartă offline în Aplicația LDIR (v2.4)',
    description: 'Verificare raportare mormane de deșeuri în zone fără semnal.',
    projectId: 'p3',
    milestone: 'Testare Teren',
    assigneeId: 'u6',
    deadline: getRelativeDateStr(2, 15, 0),
    priority: 'Medie',
    status: 'De făcut',
    archived: false,
    subtasks: [
      { id: 's13', title: 'Test pe iOS', done: true },
      { id: 's14', title: 'Test pe Android', done: false }
    ],
    driveLinks: [{ id: 'd6', name: 'Checklist_QA_App_v2.4.xlsx', url: 'https://drive.google.com' }],
    comments: []
  },
  {
    id: 't7',
    title: 'Creare vizualuri Social Media pentru voluntari',
    description: 'Set de template-uri editabile pentru paginile județene.',
    projectId: 'p1',
    milestone: 'Campanie Comunicare',
    assigneeId: 'u8',
    deadline: getRelativeDateStr(3, 16, 0),
    priority: 'Medie',
    status: 'Finalizat',
    archived: false,
    subtasks: [{ id: 's15', title: 'Export formate verticale', done: true }],
    driveLinks: [{ id: 'd7', name: 'Folder_Kit_Vizual_SocialMedia', url: 'https://drive.google.com' }],
    comments: []
  },
  {
    id: 't8',
    title: 'Pregătire raport intermediar grant mediu',
    description: 'Centralizare indicatori financiari și narativi pentru trimestrul curent.',
    projectId: 'p5',
    milestone: 'Administrativ',
    assigneeId: 'u12',
    deadline: getRelativeDateStr(5, 13, 0),
    priority: 'Ridicată',
    status: 'De făcut',
    archived: false,
    subtasks: [],
    driveLinks: [],
    comments: []
  }
];

const INITIAL_FUNDRAISING_TARGETS = [
  {
    id: 'ft1',
    campaignName: 'Prospectare Companii – Ziua de Curățenie Națională',
    projectId: 'p1',
    targetCompanies: 10000,
    contacted: 4250,
    replied: 1180,
    meetingsAccepted: 290,
    contractsSigned: 64,
    archived: false
  },
  {
    id: 'ft2',
    campaignName: 'Parteneriate CSR & Voluntariat Corporates',
    projectId: 'p4',
    targetCompanies: 1500,
    contacted: 680,
    replied: 215,
    meetingsAccepted: 78,
    contractsSigned: 22,
    archived: false
  }
];

const INITIAL_PARTNERS = [
  {
    id: 'part1',
    company: 'EcoRetail România',
    contactName: 'Cătălin Vasilescu',
    email: 'catalin.vasilescu@ecoretail.ro',
    phone: '0722 111 222',
    status: 'Ofertă trimisă',
    nextFollowUp: getRelativeDateStr(0, 10, 0).split('T')[0],
    projects: ['Ziua de Curățenie Națională', 'Corporates'],
    estimatedValue: '15.000 EUR',
    notes: 'Interesați de sponsorizarea sacilor și participarea a 200 de angajați.',
    archived: false
  },
  {
    id: 'part2',
    company: 'TechFuture Bank',
    contactName: 'Simona Neagu',
    email: 'simona.neagu@techfuture.ro',
    phone: '0744 333 444',
    status: 'Semnat',
    nextFollowUp: getRelativeDateStr(10, 10, 0).split('T')[0],
    projects: ['Doers School', 'Aplicația LDIR'],
    estimatedValue: '25.000 EUR',
    notes: 'Partener principal pentru educație ecologică în școli.',
    archived: false
  },
  {
    id: 'part3',
    company: 'GreenEnergy Group',
    contactName: 'Dragoș Iordache',
    email: 'dragos@greenenergy.ro',
    phone: '0733 555 666',
    status: 'Discuții',
    nextFollowUp: getRelativeDateStr(-1, 10, 0).split('T')[0],
    projects: ['Corporates'],
    estimatedValue: '8.000 EUR',
    notes: 'Doresc o acțiune de ecologizare în luna următoare.',
    archived: false
  },
  {
    id: 'part4',
    company: 'AquaPure Beverages',
    contactName: 'Raluca Toma',
    email: 'raluca.toma@aquapure.ro',
    phone: '0755 777 888',
    status: 'Lead',
    nextFollowUp: getRelativeDateStr(3, 10, 0).split('T')[0],
    projects: ['Ziua de Curățenie Națională'],
    estimatedValue: '10.000 EUR',
    notes: 'Sponsorship în produse (apă pentru voluntari) + contribuție logistică.',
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
  { id: 'k1', projectId: 'p1', metric: 'Voluntari înscriși la nivel național', target: 150000, current: 98500, unit: 'voluntari' },
  { id: 'k2', projectId: 'p1', metric: 'Coordonatori activi implicați', target: 41, current: 41, unit: 'coordonatori' },
  { id: 'k3', projectId: 'p2', metric: 'Școli înscrise în Doers School', target: 120, current: 84, unit: 'școli' },
  { id: 'k4', projectId: 'p3', metric: 'Mormane de deșeuri cartate în aplicație', target: 5000, current: 3420, unit: 'rapoarte' },
  { id: 'k5', projectId: 'p4', metric: 'Companii partenere în acțiuni CSR', target: 25, current: 16, unit: 'companii' }
];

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
  const [authReady, setAuthReady] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [authError, setAuthError] = useState('');
  const [activeMemberId, setActiveMemberId] = useState('u1');

  // Navigație & UI
  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard | my-tasks | projects | calendar | partners | useful-links | kpis
  const [selectedProjectId, setSelectedProjectId] = useState('all');
  const [projectViewMode, setProjectViewMode] = useState('kanban'); // kanban | list | calendar
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Date Aplicație
  const [projects, setProjects] = useState(INITIAL_PROJECTS);
  const [tasks, setTasks] = useState([]);
  const [fundraisingTargets, setFundraisingTargets] = useState(INITIAL_FUNDRAISING_TARGETS);
  const [partners, setPartners] = useState([]);
  const [usefulLinks, setUsefulLinks] = useState(INITIAL_USEFUL_LINKS);
  const [kpis, setKpis] = useState([]);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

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

  const hasAuthorizedGoogleUser =
    Boolean(firebaseUser?.email) &&
    firebaseUser.email.toLowerCase().endsWith(ALLOWED_DOMAIN);

  const isAuthenticated = hasAuthorizedGoogleUser || isDemoMode;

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
          kpis
        })
      );
    } catch (e) {
      // Ignorăm eventualele erori de stocare locală
    }
  }, [projects, tasks, fundraisingTargets, partners, usefulLinks, kpis, isDataLoaded]);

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
        const matched = TEAM_MEMBERS.find(
          (m) => m.email.toLowerCase() === user.email.toLowerCase()
        );
        if (matched) setActiveMemberId(matched.id);
      } else {
        setFirebaseUser(null);
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Sincronizare Firestore
  useEffect(() => {
    if (!hasAuthorizedGoogleUser || !db) return;

    const tasksRef = collection(db, 'artifacts', appId, 'public', 'data', 'tasks');
    const projectsRef = collection(db, 'artifacts', appId, 'public', 'data', 'projects');
    const partnersRef = collection(db, 'artifacts', appId, 'public', 'data', 'partners');
    const kpisRef = collection(db, 'artifacts', appId, 'public', 'data', 'kpis');
    const linksRef = collection(db, 'artifacts', appId, 'public', 'data', 'usefulLinks');
    const targetsRef = collection(db, 'artifacts', appId, 'public', 'data', 'fundraisingTargets');

    const unsubTasks = onSnapshot(tasksRef, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      if (list.length === 0 && !isDataLoaded) {
        seedDemoDataToFirestore();
      } else {
        setTasks(list);
        setIsDataLoaded(true);
      }
    });

    const unsubProjects = onSnapshot(projectsRef, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      if (list.length > 0) setProjects(list);
    });

    const unsubPartners = onSnapshot(partnersRef, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      if (list.length > 0) setPartners(list);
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

    return () => {
      unsubTasks();
      unsubProjects();
      unsubPartners();
      unsubKpis();
      unsubLinks();
      unsubTargets();
    };
  }, [hasAuthorizedGoogleUser]);

  const seedDemoDataToFirestore = async () => {
    const initialT = generateInitialTasks();
    setTasks(initialT);
    setPartners(INITIAL_PARTNERS);
    setKpis(INITIAL_KPIS);
    setProjects(INITIAL_PROJECTS);
    setUsefulLinks(INITIAL_USEFUL_LINKS);
    setFundraisingTargets(INITIAL_FUNDRAISING_TARGETS);
    setIsDataLoaded(true);

    if (!db || !hasAuthorizedGoogleUser) return;
    try {
      const batch = writeBatch(db);
      INITIAL_PROJECTS.forEach((p) => {
        batch.set(doc(db, 'artifacts', appId, 'public', 'data', 'projects', p.id), p);
      });
      initialT.forEach((t) => {
        batch.set(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', t.id), t);
      });
      INITIAL_PARTNERS.forEach((pt) => {
        batch.set(doc(db, 'artifacts', appId, 'public', 'data', 'partners', pt.id), pt);
      });
      INITIAL_KPIS.forEach((k) => {
        batch.set(doc(db, 'artifacts', appId, 'public', 'data', 'kpis', k.id), k);
      });
      INITIAL_USEFUL_LINKS.forEach((ul) => {
        batch.set(doc(db, 'artifacts', appId, 'public', 'data', 'usefulLinks', ul.id), ul);
      });
      INITIAL_FUNDRAISING_TARGETS.forEach((ft) => {
        batch.set(doc(db, 'artifacts', appId, 'public', 'data', 'fundraisingTargets', ft.id), ft);
      });
      await batch.commit();
    } catch (e) {
      console.error('Eroare la popularea datelor inițiale:', e);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError('');
    if (!auth) {
      setIsDemoMode(true);
      if (!isDataLoaded) {
        setTasks(generateInitialTasks());
        setPartners(INITIAL_PARTNERS);
        setKpis(INITIAL_KPIS);
        setIsDataLoaded(true);
      }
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
      if (!isDataLoaded) {
        setTasks(generateInitialTasks());
        setPartners(INITIAL_PARTNERS);
        setKpis(INITIAL_KPIS);
        setIsDataLoaded(true);
      }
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
    setIsDemoMode(true);
    if (!isDataLoaded) {
      setTasks(generateInitialTasks());
      setPartners(INITIAL_PARTNERS);
      setKpis(INITIAL_KPIS);
      setIsDataLoaded(true);
    }
  };

  const handleLogout = async () => {
    if (auth && firebaseUser) {
      await signOut(auth);
    }
    setIsDemoMode(false);
    setFirebaseUser(null);
  };

  // Operații CRUD Task-uri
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
  };

  const handleUpdateTaskStatus = async (taskId, newStatus) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;
    await persistTask({ ...target, status: newStatus });
    showToast(`Status actualizat: ${newStatus}`);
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
    showToast('Task șters.');
  };

  // Operații CRUD Parteneri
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

  // Operații CRUD KPI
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
    const obj = { ...kpiData, id };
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

  // Operații CRUD Link-uri Utile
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

  // Operații CRUD Ținte Fundraising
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

  // Operații Documente Drive per Proiect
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
        await setDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'projects', projectId),
          targetProj
        );
      } catch (e) {
        console.error(e);
      }
    }
    showToast('Document Drive adăugat la proiect!');
  };

  // Export CSV rapid pentru raportări
  const exportTasksToCsv = () => {
    const headers = ['ID', 'Titlu', 'Proiect', 'Responsabil', 'Deadline', 'Prioritate', 'Status'];
    const rows = tasks
      .filter((t) => !t.archived)
      .map((t) => {
        const proj = projects.find((p) => p.id === t.projectId)?.name || 'General';
        const member = TEAM_MEMBERS.find((m) => m.id === t.assigneeId)?.name || 'Nealocat';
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

  const activeMember = useMemo(
    () => TEAM_MEMBERS.find((m) => m.id === activeMemberId) || TEAM_MEMBERS[0],
    [activeMemberId]
  );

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
              <span className="font-mono font-semibold">@letsdoitromania.ro</span>. Toate task-urile,
              proiectele, partenerii și KPI-urile sunt sincronizate în timp real.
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

          <div className="text-[11px] text-center text-slate-400">
            12 membri activi • 5 proiecte strategice • Sincronizare Firestore
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // LAYOUT PRINCIPAL APLICAȚIE
  // ============================================================================
  const activeTasks = tasks.filter((t) => !t.archived);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col">
      {/* Toast Notification */}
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
            <button
              onClick={() => setActiveTab('dashboard')}
              className="text-left cursor-pointer"
            >
              <LdirLogo size="sm" />
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => {
                setNewTaskDefaultProject(selectedProjectId !== 'all' ? selectedProjectId : 'p1');
                setIsNewTaskModalOpen(true);
              }}
              className="bg-[#1E7F34] hover:bg-[#166529] text-white text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-xl shadow-sm transition flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Task Nou</span>
            </button>

            <div className="hidden md:flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200/70">
              <span className={`w-6 h-6 rounded-full ${activeMember.color} text-white text-[11px] font-bold flex items-center justify-center`}>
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
              label="Calendar Echipă"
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
          </nav>

          {/* Secțiune Proiecte LDIR */}
          <div className="pt-4 border-t border-slate-200 space-y-2">
            <div className="px-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
              <span>Proiecte LDIR</span>
              <FolderKanban className="w-3.5 h-3.5" />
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

            {projects
              .filter((p) => !p.archived)
              .map((proj) => {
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

          {/* Selector rapid membru activ */}
          <div className="pt-4 border-t border-slate-200 space-y-2">
            <label className="block px-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Profil Echipă (12)
            </label>
            <select
              value={activeMemberId}
              onChange={(e) => setActiveMemberId(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-slate-700 font-medium"
            >
              {TEAM_MEMBERS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.role})
                </option>
              ))}
            </select>
          </div>
        </aside>

        {/* Conținut Principal */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {activeTab === 'dashboard' && (
            <DashboardView
              tasks={activeTasks}
              projects={projects}
              partners={partners.filter((p) => !p.archived)}
              kpis={kpis}
              onOpenTask={setSelectedTask}
              onNewTask={() => {
                setNewTaskDefaultProject('p1');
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
              onNewTask={() => {
                setNewTaskDefaultProject('p1');
                setIsNewTaskModalOpen(true);
              }}
            />
          )}

          {activeTab === 'projects' && (
            <ProjectsView
              projects={projects}
              tasks={activeTasks}
              selectedProjectId={selectedProjectId}
              onSelectProject={setSelectedProjectId}
              viewMode={projectViewMode}
              onChangeViewMode={setProjectViewMode}
              onOpenTask={setSelectedTask}
              onUpdateStatus={handleUpdateTaskStatus}
              onNewTask={(projId) => {
                setNewTaskDefaultProject(projId && projId !== 'all' ? projId : 'p1');
                setIsNewTaskModalOpen(true);
              }}
              onAddProjectDriveDoc={handleAddProjectDriveDoc}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarView
              tasks={activeTasks}
              projects={projects}
              onOpenTask={setSelectedTask}
            />
          )}

          {activeTab === 'partners' && (
            <PartnersView
              partners={partners.filter((p) => !p.archived)}
              fundraisingTargets={fundraisingTargets.filter((ft) => !ft.archived)}
              projects={projects}
              onAddPartner={() => {
                setEditingPartner(null);
                setIsPartnerModalOpen(true);
              }}
              onEditPartner={(pt) => {
                setEditingPartner(pt);
                setIsPartnerModalOpen(true);
              }}
              onUpdateFundraisingTarget={handleUpdateFundraisingTarget}
            />
          )}

          {activeTab === 'kpis' && (
            <KpisView
              kpis={kpis}
              projects={projects}
              onUpdateCurrent={handleUpdateKpiCurrent}
              onAddKpi={handleAddKpi}
            />
          )}

          {activeTab === 'useful-links' && (
            <UsefulLinksView
              links={usefulLinks.filter((l) => !l.archived)}
              projects={projects}
              onAddLink={handleAddUsefulLink}
            />
          )}
        </main>
      </div>

      {/* Modal Detalii / Editare Task */}
      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          projects={projects}
          activeMember={activeMember}
          onClose={() => setSelectedTask(null)}
          onSave={persistTask}
          onDelete={handleDeleteTask}
        />
      )}

      {/* Modal Creare Task Nou */}
      {isNewTaskModalOpen && (
        <NewTaskModal
          defaultProjectId={newTaskDefaultProject}
          defaultAssigneeId={activeMember.id}
          projects={projects}
          onClose={() => setIsNewTaskModalOpen(false)}
          onCreate={handleCreateTask}
        />
      )}

      {/* Modal Adăugare / Editare Partener */}
      {isPartnerModalOpen && (
        <PartnerModal
          partner={editingPartner}
          projects={projects}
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

      {/* Carduri KPI Rapide */}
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
        {/* Priorități & Termene apropiate */}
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

          <div className="space-y-2.5">
            {urgentAndOverdue.map((task) => {
              const dl = getDeadlineStatus(task.deadline, task.status);
              const proj = projects.find((p) => p.id === task.projectId);
              const assignee = TEAM_MEMBERS.find((m) => m.id === task.assigneeId);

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
        </div>

        {/* Progres Proiecte Strategice */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <FolderKanban className="w-4 h-4 text-[#1E7F34]" />
            Proiecte LDIR
          </h2>
          <div className="space-y-3.5">
            {projects
              .filter((p) => !p.archived)
              .map((proj) => {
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

function MyTasksView({ tasks, projects, activeMember, onOpenTask, onUpdateStatus, onNewTask }) {
  const [filter, setFilter] = useState('active'); // active | done | all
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
          <p className="text-xs text-slate-500">{activeMember.role}</p>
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
  selectedProjectId,
  onSelectProject,
  viewMode,
  onChangeViewMode,
  onOpenTask,
  onUpdateStatus,
  onNewTask,
  onAddProjectDriveDoc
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
            onClick={() => onNewTask(selectedProjectId)}
            className="px-3 py-1.5 rounded-xl bg-[#1E7F34] hover:bg-[#166529] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Task Nou
          </button>
        </div>
      </div>

      {/* Filtre rapide proiecte */}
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
        {projects
          .filter((p) => !p.archived)
          .map((proj) => (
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
              <div key={col} className="bg-slate-100/80 rounded-2xl p-3 space-y-3 border border-slate-200/70">
                <div className="flex items-center justify-between px-1">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${STATUS_STYLES[col]}`}>
                    {col}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">{colTasks.length}</span>
                </div>

                <div className="space-y-2.5">
                  {colTasks.map((task) => {
                    const dl = getDeadlineStatus(task.deadline, task.status);
                    const assignee = TEAM_MEMBERS.find((m) => m.id === task.assigneeId);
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
                          <span className="truncate max-w-[130px] font-medium">
                            {proj?.name || 'General'}
                          </span>
                          {assignee && (
                            <span
                              title={assignee.name}
                              className={`w-6 h-6 rounded-full ${assignee.color} text-white text-[10px] font-bold flex items-center justify-center shrink-0`}
                            >
                              {assignee.initials}
                            </span>
                          )}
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
          {filteredTasks.map((task) => {
            const dl = getDeadlineStatus(task.deadline, task.status);
            const assignee = TEAM_MEMBERS.find((m) => m.id === task.assigneeId);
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
              </div>
            );
          })}
        </div>
      )}

      {/* Documente Google Drive dedicate proiectului selectat */}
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
                <a
                  key={docItem.id}
                  href={normalizeUrl(docItem.url)}
                  target="_blank"
                  rel="noreferrer"
                  className="p-3 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/30 transition flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-800 truncate">{docItem.name}</div>
                    <div className="text-[11px] text-slate-500">{docItem.category}</div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400 shrink-0" />
                </a>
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

function CalendarView({ tasks, projects, onOpenTask }) {
  const [monthOffset, setMonthOffset] = useState(0);

  const baseDate = new Date();
  baseDate.setDate(1);
  baseDate.setMonth(baseDate.getMonth() + monthOffset);

  const year = baseDate.getFullYear();
  const month = baseDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = (baseDate.getDay() + 6) % 7; // Luni = 0

  const monthNames = [
    'Ianuarie', 'Februarie', 'Martie', 'Aprilie', 'Mai', 'Iunie',
    'Iulie', 'August', 'Septembrie', 'Octombrie', 'Noiembrie', 'Decembrie'
  ];

  const cells = [];
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Calendar Echipă</h1>
          <p className="text-xs text-slate-500">Termene limită și repere pe zile</p>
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

      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-bold text-slate-400 pb-2">
          {['Lun', 'Mar', 'Mie', 'Joi', 'Vin', 'Sâm', 'Dum'].map((dayName) => (
            <div key={dayName}>{dayName}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {cells.map((day, idx) => {
            if (!day) return <div key={`empty_${idx}`} className="h-24 bg-slate-50/40 rounded-xl" />;
            const dayTasks = tasks.filter((t) => {
              if (!t.deadline) return false;
              const dt = new Date(t.deadline);
              return dt.getFullYear() === year && dt.getMonth() === month && dt.getDate() === day;
            });

            return (
              <div
                key={day}
                className="min-h-24 border border-slate-200/80 rounded-xl p-1.5 bg-white flex flex-col gap-1"
              >
                <div className="text-[11px] font-bold text-slate-700">{day}</div>
                <div className="space-y-1 overflow-y-auto max-h-16">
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
    </div>
  );
}

function PartnersView({
  partners,
  fundraisingTargets,
  projects,
  onAddPartner,
  onEditPartner,
  onUpdateFundraisingTarget
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Parteneri, Sponsori &amp; Fundraising</h1>
          <p className="text-xs text-slate-500">Pipeline companii, follow-up-uri și ținte de prospectare</p>
        </div>
        <button
          onClick={onAddPartner}
          className="px-3.5 py-2 rounded-xl bg-[#1E7F34] hover:bg-[#166529] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Adaugă Partener
        </button>
      </div>

      {/* Ținte Prospectare */}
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
                <button
                  onClick={() =>
                    onUpdateFundraisingTarget({ ...ft, contacted: ft.contacted + 50 })
                  }
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-[#1E7F34] hover:bg-emerald-100 cursor-pointer"
                >
                  +50 contactate
                </button>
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

      {/* Tabel Parteneri */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-[11px] font-bold uppercase text-slate-400 bg-slate-50/60">
              <th className="py-3 px-4">Companie</th>
              <th className="py-3 px-4">Contact</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Următor Follow-up</th>
              <th className="py-3 px-4">Valoare Est.</th>
              <th className="py-3 px-4 text-right">Acțiuni</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {partners.map((pt) => (
              <tr key={pt.id} className="hover:bg-slate-50/70">
                <td className="py-3 px-4 font-bold text-slate-900">{pt.company}</td>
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
                  <button
                    onClick={() => onEditPartner(pt)}
                    className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function KpisView({ kpis, projects, onUpdateCurrent, onAddKpi }) {
  const [metric, setMetric] = useState('');
  const [target, setTarget] = useState(100);
  const [current, setCurrent] = useState(0);
  const [unit, setUnit] = useState('unități');
  const [projectId, setProjectId] = useState('p1');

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
                <span className="text-xs font-extrabold text-[#1E7F34]">{pct}%</span>
              </div>
              <div className="font-bold text-sm text-slate-900">{k.metric}</div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-[#1E7F34] transition-all" style={{ width: `${pct}%` }} />
              </div>
              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-slate-600">
                  Țintă: <strong>{k.target.toLocaleString('ro-RO')}</strong> {k.unit}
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

function UsefulLinksView({ links, projects, onAddLink }) {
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
            <a
              key={item.id}
              href={normalizeUrl(item.url)}
              target="_blank"
              rel="noreferrer"
              className="bg-white rounded-2xl border border-slate-200 hover:border-emerald-400 p-4 space-y-2 transition flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#1E7F34] bg-emerald-50 px-2.5 py-0.5 rounded-full">
                    {item.category}
                  </span>
                  <ExternalLink className="w-4 h-4 text-slate-400 shrink-0" />
                </div>
                <div className="font-bold text-sm text-slate-900">{item.title}</div>
                {item.description && (
                  <p className="text-xs text-slate-500 line-clamp-2">{item.description}</p>
                )}
              </div>
              <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-100">
                {proj ? proj.name : 'General Echipă'}
              </div>
            </a>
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
// 7. MODALE: TASK NOU, DETALII TASK, PARTENER
// ============================================================================
function NewTaskModal({ defaultProjectId, defaultAssigneeId, projects, onClose, onCreate }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState(defaultProjectId || 'p1');
  const [assigneeId, setAssigneeId] = useState(defaultAssigneeId || 'u1');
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
                {TEAM_MEMBERS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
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

function TaskDetailModal({ task, projects, activeMember, onClose, onSave, onDelete }) {
  const [title, setTitle] = useState(task.title || '');
  const [description, setDescription] = useState(task.description || '');
  const [status, setStatus] = useState(task.status || 'De făcut');
  const [priority, setPriority] = useState(task.priority || 'Medie');
  const [assigneeId, setAssigneeId] = useState(task.assigneeId || 'u1');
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
                {TEAM_MEMBERS.map((m) => (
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

        {/* Comentarii */}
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

function PartnerModal({ partner, onClose, onSave }) {
  const [company, setCompany] = useState(partner?.company || '');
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
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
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
              <label className="block font-semibold text-slate-700 mb-1">Valoare</label>
              <input
                type="text"
                value={estimatedValue}
                onChange={(e) => setEstimatedValue(e.target.value)}
                placeholder="10.000 EUR"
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
              Salvează
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
