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
        <circle cx="83" cy="64"
