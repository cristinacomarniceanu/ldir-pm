import React, { useEffect, useState } from "react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import {
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  LogOut,
  FolderKanban,
  AlertCircle,
} from "lucide-react";

const firebaseConfig = {
  apiKey: "AIzaSyDgpKVu4PeDPRdyg5ojzdw20e7ywiYfXhE",
  authDomain: "pm-ldir.firebaseapp.com",
  projectId: "pm-ldir",
  storageBucket: "pm-ldir.firebasestorage.app",
  messagingSenderId: "15637027827",
  appId: "1:15637027827:web:4ddfc358b5f3001543d086",
  measurementId: "G-WZ5H8B6JGZ",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ hd: "letsdoitromania.ro", prompt: "select_account" });

const ALLOWED_DOMAIN = "@letsdoitromania.ro";

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [project, setProject] = useState("General");
  const [filterProject, setFilterProject] = useState("Toate");

  const isAuthorized =
    Boolean(user?.email) &&
    user.email.toLowerCase().endsWith(ALLOWED_DOMAIN);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      if (
        currentUser &&
        currentUser.email &&
        !currentUser.email.toLowerCase().endsWith(ALLOWED_DOMAIN)
      ) {
        setAuthError(
          `Folosește o adresă ${ALLOWED_DOMAIN}. Contul ${currentUser.email} nu are acces.`
        );
        signOut(auth);
        setUser(null);
      } else {
        setUser(currentUser);
      }
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!isAuthorized) {
      setTasks([]);
      return;
    }
    const q = query(collection(db, "tasks"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setTasks(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => {
        console.error(err);
      }
    );
    return () => unsub();
  }, [isAuthorized]);

  const handleGoogleLogin = async () => {
    setAuthError("");
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const email = result.user?.email?.toLowerCase() || "";
      if (!email.endsWith(ALLOWED_DOMAIN)) {
        await signOut(auth);
        setAuthError(
          `Acces permis doar cu adrese ${ALLOWED_DOMAIN}. Ai ales: ${email}.`
        );
      }
    } catch (err) {
      setAuthError(
        `Autentificarea nu a reușit (${err?.code || "necunoscut"}): ${err?.message || "Încearcă din nou."}`
      );
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!title.trim() || !isAuthorized) return;
    await addDoc(collection(db, "tasks"), {
      title: title.trim(),
      project: project.trim() || "General",
      done: false,
      createdBy: user.email,
      createdAt: serverTimestamp(),
    });
    setTitle("");
  };

  const toggleDone = async (task) => {
    if (!isAuthorized) return;
    await updateDoc(doc(db, "tasks", task.id), { done: !task.done });
  };

  const removeTask = async (id) => {
    if (!isAuthorized) return;
    await deleteDoc(doc(db, "tasks", id));
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-700 font-sans">
        Se încarcă...
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 font-sans">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 text-emerald-700 font-semibold text-lg">
            <FolderKanban className="w-6 h-6" />
            <span>LDIR Project Management</span>
          </div>
          <p className="text-sm text-slate-600">
            Conectează-te cu contul tău Google <strong>@letsdoitromania.ro</strong>{" "}
            pentru a vedea și actualiza task-urile echipei în timp real.
          </p>

          {authError && (
            <div className="flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <button
            onClick={handleGoogleLogin}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium transition cursor-pointer"
          >
            Conectare cu Google (@letsdoitromania.ro)
          </button>
        </div>
      </div>
    );
  }

  const projects = ["Toate", ...Array.from(new Set(tasks.map((t) => t.project || "General")))];
  const visibleTasks =
    filterProject === "Toate"
      ? tasks
      : tasks.filter((t) => (t.project || "General") === filterProject);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 font-semibold text-emerald-700">
          <FolderKanban className="w-5 h-5" />
          <span>LDIR PM</span>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-slate-600 truncate max-w-[180px] sm:max-w-xs">
            {user.email}
          </span>
          <button
            onClick={() => signOut(auth)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Ieșire</span>
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto p-4 sm:p-6 space-y-5">
        <form
          onSubmit={handleAddTask}
          className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Adaugă un task nou..."
            className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
          />
          <input
            type="text"
            value={project}
            onChange={(e) => setProject(e.target.value)}
            placeholder="Proiect"
            className="sm:w-36 px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Adaugă</span>
          </button>
        </form>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {projects.map((proj) => (
            <button
              key={proj}
              onClick={() => setFilterProject(proj)}
              className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer ${
                filterProject === proj
                  ? "bg-emerald-600 text-white"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
              }`}
            >
              {proj}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          {visibleTasks.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
              Nu există task-uri încă. Adaugă primul task mai sus.
            </div>
          ) : (
            visibleTasks.map((task) => (
              <div
                key={task.id}
                className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex items-center justify-between gap-3"
              >
                <button
                  onClick={() => toggleDone(task)}
                  className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
                >
                  {task.done ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-400 shrink-0" />
                  )}
                  <span
                    className={`text-sm truncate ${
                      task.done ? "line-through text-slate-400" : "text-slate-800"
                    }`}
                  >
                    {task.title}
                  </span>
                </button>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {task.project || "General"}
                  </span>
                  <button
                    onClick={() => removeTask(task.id)}
                    aria-label="Șterge task"
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
