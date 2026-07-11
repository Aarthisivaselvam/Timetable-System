/* ============================================================
   TIMETABLE SYSTEM — script.js  v2
   Frontend API layer with localStorage fallback.

   On GitHub Pages (or any static host) the backend is never
   present, so the app runs entirely in localStorage mode.
   On localhost the app first pings /api/health; if the backend
   responds it uses the MySQL-backed API, otherwise it falls back
   to localStorage automatically.
   ============================================================ */

const TimetableAPI = (() => {

  // ---------- Backend detection ----------
  const IS_LOCAL = window.location.hostname === 'localhost'
                || window.location.hostname === '127.0.0.1';
  const API_URL = 'http://localhost:5000/api';   // backend only ever runs locally

  let _backendAvailable = null; // null = not yet checked

  async function checkBackend() {
    // On any non-local host (GitHub Pages, Netlify, etc.) never even try
    if (!IS_LOCAL) return (_backendAvailable = false);
    if (_backendAvailable !== null) return _backendAvailable;

    try {
      const ctrl = new AbortController();
      const tid  = setTimeout(() => ctrl.abort(), 2000); // 2s timeout
      const res  = await fetch(`${API_URL}/health`, { signal: ctrl.signal });
      clearTimeout(tid);
      _backendAvailable = res.ok;
    } catch {
      _backendAvailable = false;
    }
    return _backendAvailable;
  }

  // ---------- localStorage helpers ----------
  function lsGetUsers() {
    const raw = localStorage.getItem('tt_users');
    if (raw) return JSON.parse(raw);
    // Seed default demo accounts
    const defaults = [
      { id: 1, name: 'Administrator',  username: 'admin',   password: 'admin123',   userType: 'admin'   },
      { id: 2, name: 'Demo Teacher',   username: 'teacher', password: 'teacher123', userType: 'teacher' },
      { id: 3, name: 'Demo Student',   username: 'student', password: 'student123', userType: 'student' }
    ];
    localStorage.setItem('tt_users', JSON.stringify(defaults));
    return defaults;
  }

  function lsSaveUsers(users) {
    localStorage.setItem('tt_users', JSON.stringify(users));
  }

  function lsGetEntries() {
    const raw = localStorage.getItem('tt_entries');
    if (raw) return JSON.parse(raw);
    // Seed sample timetable data
    const seed = [
      { id: 1,  subject: 'Mathematics',       teacher: 'Mr. Sharma',    day: 'Monday',    start: '09:00', end: '10:00', room: '101'      },
      { id: 2,  subject: 'Physics',            teacher: 'Mrs. Iyer',     day: 'Monday',    start: '10:15', end: '11:15', room: '102'      },
      { id: 3,  subject: 'Chemistry',          teacher: 'Dr. Menon',     day: 'Monday',    start: '11:30', end: '12:30', room: 'Lab 2'    },
      { id: 4,  subject: 'English',            teacher: 'Ms. Fernandes', day: 'Tuesday',   start: '09:00', end: '10:00', room: '103'      },
      { id: 5,  subject: 'History',            teacher: 'Mr. Das',       day: 'Tuesday',   start: '10:15', end: '11:15', room: '104'      },
      { id: 6,  subject: 'Computer Science',   teacher: 'Mr. Rao',       day: 'Wednesday', start: '11:00', end: '12:00', room: 'Lab 1'    },
      { id: 7,  subject: 'Biology',            teacher: 'Mrs. Kulkarni', day: 'Wednesday', start: '09:00', end: '10:00', room: '105'      },
      { id: 8,  subject: 'Physical Education', teacher: 'Mr. Khan',      day: 'Thursday',  start: '08:00', end: '09:00', room: 'Ground'   },
      { id: 9,  subject: 'Geography',          teacher: 'Ms. Pillai',    day: 'Thursday',  start: '10:00', end: '11:00', room: '106'      },
      { id: 10, subject: 'Art',                teacher: 'Mrs. Roy',      day: 'Friday',    start: '09:00', end: '10:00', room: 'Art Room' }
    ];
    localStorage.setItem('tt_entries', JSON.stringify(seed));
    return seed;
  }

  function lsSaveEntries(entries) {
    localStorage.setItem('tt_entries', JSON.stringify(entries));
  }

  // ---------- Session helpers ----------
  function saveSession(user) {
    localStorage.setItem('tt_token', 'local-' + Date.now());
    localStorage.setItem('tt_user',  JSON.stringify(user));
  }

  // ---------- Public API ----------
  return {

    // ---- Auth ----

    async login(username, password, userType) {
      username = username.trim();
      if (!username || !password || !userType) {
        return { success: false, message: 'All fields are required.' };
      }

      if (await checkBackend()) {
        try {
          const res = await fetch(`${API_URL}/auth/login`, {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify({ username, password, userType })
          });
          const data = await res.json();
          if (res.ok) {
            localStorage.setItem('tt_token', data.token);
            localStorage.setItem('tt_user',  JSON.stringify(data.user));
            return { success: true };
          }
          return { success: false, message: data.message || 'Login failed.' };
        } catch {
          // backend unreachable mid-session → fall through to localStorage
        }
      }

      // localStorage fallback
      const users = lsGetUsers();
      const match = users.find(
        u => u.username === username && u.password === password && u.userType === userType
      );
      if (!match) return { success: false, message: 'Incorrect username, password, or role. Check the demo credentials below.' };

      saveSession({ id: match.id, name: match.name, username: match.username, userType: match.userType });
      return { success: true };
    },

    async signup(name, username, password, userType) {
      name     = name.trim();
      username = username.trim();
      if (!name || !username || !password || !userType) {
        return { success: false, message: 'All fields are required.' };
      }
      if (password.length < 6) {
        return { success: false, message: 'Password must be at least 6 characters.' };
      }

      if (await checkBackend()) {
        try {
          const res = await fetch(`${API_URL}/auth/signup`, {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify({ name, username, password, userType })
          });
          const data = await res.json();
          if (res.ok) return { success: true };
          return { success: false, message: data.message || 'Signup failed.' };
        } catch {
          // fall through
        }
      }

      const users = lsGetUsers();
      if (users.some(u => u.username === username)) {
        return { success: false, message: 'Username already taken. Choose another.' };
      }
      const newUser = { id: Date.now(), name, username, password, userType };
      users.push(newUser);
      lsSaveUsers(users);
      return { success: true };
    },

    getCurrentUser() {
      const raw = localStorage.getItem('tt_user');
      return raw ? JSON.parse(raw) : null;
    },

    logout() {
      localStorage.removeItem('tt_user');
      localStorage.removeItem('tt_token');
    },

    // ---- Timetable CRUD ----

    async getTimetable() {
      if (await checkBackend()) {
        try {
          const res = await fetch(`${API_URL}/timetable`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('tt_token')}` }
          });
          if (res.ok) return await res.json();
        } catch { /* fall through */ }
      }
      return lsGetEntries();
    },

    async addEntry(entry) {
      if (await checkBackend()) {
        try {
          const res = await fetch(`${API_URL}/timetable`, {
            method:  'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization:  `Bearer ${localStorage.getItem('tt_token')}`
            },
            body: JSON.stringify(entry)
          });
          if (res.ok) return await res.json();
        } catch { /* fall through */ }
      }
      const entries  = lsGetEntries();
      const newEntry = { ...entry, id: Date.now() };
      entries.push(newEntry);
      lsSaveEntries(entries);
      return newEntry;
    },

    async updateEntry(id, entry) {
      if (await checkBackend()) {
        try {
          const res = await fetch(`${API_URL}/timetable/${id}`, {
            method:  'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization:  `Bearer ${localStorage.getItem('tt_token')}`
            },
            body: JSON.stringify(entry)
          });
          if (res.ok) return await res.json();
        } catch { /* fall through */ }
      }
      const entries = lsGetEntries();
      const idx     = entries.findIndex(e => String(e.id) === String(id));
      if (idx > -1) entries[idx] = { ...entries[idx], ...entry };
      lsSaveEntries(entries);
      return entries[idx];
    },

    async deleteEntry(id) {
      if (await checkBackend()) {
        try {
          const res = await fetch(`${API_URL}/timetable/${id}`, {
            method:  'DELETE',
            headers: { Authorization: `Bearer ${localStorage.getItem('tt_token')}` }
          });
          if (res.ok) return true;
        } catch { /* fall through */ }
      }
      lsSaveEntries(lsGetEntries().filter(e => String(e.id) !== String(id)));
      return true;
    }
  };
})();
