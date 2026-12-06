import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity, AlertCircle, Bell, CalendarDays, CheckCircle2, ChevronRight,
  Clock3, FileText, HeartPulse, Home, LogIn, LogOut, Menu, MessageCircle,
  Pill, Search, Settings, ShieldCheck, Stethoscope, UserRound, Users,
  X, Phone, MapPin, Plus, Trash2, BarChart3, LockKeyhole, Mail,
  Eye, EyeOff, ClipboardList, Syringe, Thermometer, Droplets, Upload
} from "lucide-react";
import "./styles.css";

const STORAGE_USERS = "rajcare_users_v2";
const STORAGE_SESSION = "rajcare_session_v2";

const defaultDoctors = [
  { id: 1, name: "Dr. Ananya Sharma", specialty: "Cardiologist", experience: "12 yrs", rating: "4.9", available: "Today", phone: "+91 98765 43210", clinic: "RajCare Heart Centre", city: "Patna", color: "teal" },
  { id: 2, name: "Dr. Rohan Mehta", specialty: "General Physician", experience: "9 yrs", rating: "4.8", available: "Today", phone: "+91 98111 22334", clinic: "RajCare Family Clinic", city: "Patna", color: "blue" },
  { id: 3, name: "Dr. Priya Singh", specialty: "Dermatologist", experience: "8 yrs", rating: "4.9", available: "Tomorrow", phone: "+91 98222 33445", clinic: "Skin & Care Clinic", city: "Patna", color: "purple" },
  { id: 4, name: "Dr. Arjun Kumar", specialty: "Neurologist", experience: "14 yrs", rating: "4.7", available: "Tomorrow", phone: "+91 98333 44556", clinic: "Neuro Wellness Centre", city: "Patna", color: "orange" }
];

const seedUsers = [
  {
    id: "demo-patient",
    name: "Deepak Raj",
    email: "deepak@rajcare.demo",
    password: "123456",
    phone: "6287860329",
    role: "patient",
    bloodGroup: "B+",
    age: "21",
    gender: "Male",
    appointments: [
      { id: 1, doctorId: 1, doctor: "Dr. Ananya Sharma", specialty: "Cardiologist", date: "24 Aug 2026", time: "10:30 AM", status: "Confirmed", reason: "Routine heart check-up" },
      { id: 2, doctorId: 2, doctor: "Dr. Rohan Mehta", specialty: "General Physician", date: "28 Aug 2026", time: "04:00 PM", status: "Pending", reason: "General consultation" }
    ],
    visits: [
      { id: 101, doctorId: 2, doctor: "Dr. Rohan Mehta", specialty: "General Physician", date: "12 Aug 2026", diagnosis: "Seasonal viral fever", symptoms: "Fever, mild body ache", notes: "Rest, fluids and follow prescribed medicines.", prescription: ["Paracetamol 500mg", "ORS"], nextVisit: "If symptoms persist" },
      { id: 102, doctorId: 3, doctor: "Dr. Priya Singh", specialty: "Dermatologist", date: "22 Jul 2026", diagnosis: "Skin consultation", symptoms: "Itching and redness", notes: "Follow-up advised after treatment course.", prescription: ["Prescribed cream", "Moisturizer"], nextVisit: "05 Aug 2026" }
    ],
    medicines: [
      { id: 1, name: "Paracetamol 500mg", dose: "1 tablet", time: "09:00 AM", doctor: "Dr. Rohan Mehta" },
      { id: 2, name: "Vitamin D3", dose: "1 tablet", time: "08:00 PM", doctor: "Dr. Ananya Sharma" }
    ]
  }
];

function loadUsers() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_USERS));
    return Array.isArray(saved) && saved.length ? saved : seedUsers;
  } catch { return seedUsers; }
}
function saveUsers(users) { localStorage.setItem(STORAGE_USERS, JSON.stringify(users)); }
function getSession() { return localStorage.getItem(STORAGE_SESSION); }
function getUser(users, id) { return users.find(u => u.id === id); }

function App() {
  const [users, setUsers] = useState(loadUsers);
  const [sessionId, setSessionId] = useState(getSession());
  const [authMode, setAuthMode] = useState("login");
  const [page, setPage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [showBooking, setShowBooking] = useState(false);
  const [showDoctor, setShowDoctor] = useState(null);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState("");
  const [showAuthPassword, setShowAuthPassword] = useState(false);

  const currentUser = getUser(users, sessionId);
  const notify = (msg) => { setToast(msg); window.clearTimeout(window.__rajcareToast); window.__rajcareToast = window.setTimeout(() => setToast(""), 2400); };

  const updateUser = (updated) => {
    const next = users.map(u => u.id === updated.id ? updated : u);
    setUsers(next); saveUsers(next);
  };

  const login = (email, password) => {
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!user) return { ok: false, message: "Email or password is incorrect." };
    localStorage.setItem(STORAGE_SESSION, user.id); setSessionId(user.id); setPage("dashboard"); return { ok: true };
  };

  const register = ({ name, email, password, phone }) => {
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) return { ok: false, message: "An account with this email already exists." };
    const user = { id: `user-${Date.now()}`, name, email, password, phone, role: "patient", age: "", gender: "", bloodGroup: "Not set", appointments: [], visits: [], medicines: [] };
    const next = [...users, user]; setUsers(next); saveUsers(next); localStorage.setItem(STORAGE_SESSION, user.id); setSessionId(user.id); setPage("dashboard"); return { ok: true };
  };

  const logout = () => { localStorage.removeItem(STORAGE_SESSION); setSessionId(null); setAuthMode("login"); notify("Logged out successfully"); };

  if (!currentUser) {
    return <AuthScreen mode={authMode} setMode={setAuthMode} onLogin={login} onRegister={register} showPassword={showAuthPassword} setShowPassword={setShowAuthPassword}/>
  }

  const isPatient = currentUser.role === "patient";
  const menu = isPatient ? [
    ["dashboard", "Dashboard", Home], ["doctors", "Find Doctors", Stethoscope], ["appointments", "Appointments", CalendarDays],
    ["visits", "My Doctor Visits", ClipboardList], ["records", "Medical Records", FileText], ["medicines", "Medicine Reminders", Pill], ["assistant", "Health Assistant", MessageCircle]
  ] : currentUser.role === "doctor" ? [
    ["dashboard", "Dashboard", Home], ["doctorPatients", "My Patients", Users], ["appointments", "Appointments", CalendarDays], ["prescriptions", "Prescriptions", Pill], ["doctorProfile", "My Profile", UserRound]
  ] : [["dashboard", "Dashboard", Home], ["adminUsers", "Users", Users], ["adminDoctors", "Doctors", Stethoscope], ["analytics", "Analytics", BarChart3]];

  const filteredDoctors = useMemo(() => defaultDoctors.filter(d => `${d.name} ${d.specialty} ${d.clinic} ${d.city}`.toLowerCase().includes(search.toLowerCase())), [search]);
  const go = p => { setPage(p); setSidebarOpen(false); };

  const bookAppointment = (e) => {
    e.preventDefault(); if (!selectedDoctor) return;
    const form = new FormData(e.currentTarget);
    const rawDate = form.get("date");
    const appointment = { id: Date.now(), doctorId: selectedDoctor.id, doctor: selectedDoctor.name, specialty: selectedDoctor.specialty, date: new Date(rawDate).toLocaleDateString("en-GB", {day:"2-digit",month:"short",year:"numeric"}), time: form.get("time"), status: "Pending", reason: form.get("reason") || "General consultation" };
    updateUser({ ...currentUser, appointments: [appointment, ...(currentUser.appointments || [])] });
    setShowBooking(false); go("appointments"); notify("Appointment request submitted successfully");
  };

  const addMedicine = () => {
    const name = prompt("Medicine name"); if (!name?.trim()) return;
    const dose = prompt("Dose", "1 tablet") || "1 tablet"; const time = prompt("Time", "09:00 AM") || "09:00 AM";
    updateUser({...currentUser, medicines:[...(currentUser.medicines||[]), {id:Date.now(), name, dose, time, doctor:"Self-added reminder"}]}); notify("Medicine reminder added");
  };

  return <div className="app-shell">
    <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
      <div className="brand"><div className="brand-mark"><HeartPulse size={22}/></div><div><strong>RAJCARE</strong><span>Smart Healthcare</span></div></div>
      <div className="account-card"><div className="avatar large">{initials(currentUser.name)}</div><div><strong>{currentUser.name}</strong><span>{currentUser.role === "patient" ? "Patient account" : currentUser.role}</span></div></div>
      <nav>{menu.map(([id,label,Icon]) => <button key={id} className={page===id?"nav-item active":"nav-item"} onClick={()=>go(id)}><Icon size={19}/><span>{label}</span></button>)}</nav>
      <div className="sidebar-bottom"><button className="nav-item" onClick={()=>go("profile")}><Settings size={19}/><span>My Profile</span></button><button className="nav-item" onClick={logout}><LogOut size={19}/><span>Log out</span></button></div>
    </aside>
    <main className="main">
      <header className="topbar"><button className="icon-btn mobile-menu" onClick={()=>setSidebarOpen(v=>!v)}><Menu size={22}/></button><div className="search-wrap"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search doctors, clinics, records..."/></div><div className="top-actions"><button className="icon-btn" onClick={()=>notify("No new alerts right now")}><Bell size={19}/></button><div className="profile-mini"><div className="avatar">{initials(currentUser.name)}</div><div><strong>{currentUser.name}</strong><span>{currentUser.role[0].toUpperCase()+currentUser.role.slice(1)}</span></div></div></div></header>
      <section className="content">
        {page === "dashboard" && <Dashboard user={currentUser} go={go} notify={notify}/>} 
        {page === "doctors" && <Doctors doctors={filteredDoctors} onBook={d=>{setSelectedDoctor(d);setShowBooking(true)}} onView={setShowDoctor}/>} 
        {page === "appointments" && <Appointments appointments={currentUser.appointments||[]}/>} 
        {page === "visits" && <DoctorVisits visits={currentUser.visits||[]} onViewDoctor={d=>setShowDoctor(d)}/>} 
        {page === "records" && <Records visits={currentUser.visits||[]}/>} 
        {page === "medicines" && <Medicines medicines={currentUser.medicines||[]} addMedicine={addMedicine} remove={id=>updateUser({...currentUser, medicines:(currentUser.medicines||[]).filter(x=>x.id!==id)})}/>} 
        {page === "assistant" && <Assistant notify={notify}/>} 
        {page === "profile" && <PatientProfile user={currentUser} onSave={updateUser} notify={notify}/>} 
        {page === "doctorPatients" && <DoctorPatients notify={notify}/>} {page === "prescriptions" && <Prescriptions notify={notify}/>} {page === "doctorProfile" && <DoctorProfile/>} {page === "adminUsers" && <AdminUsers users={users}/>} {page === "adminDoctors" && <Doctors doctors={defaultDoctors} onBook={()=>{}} onView={setShowDoctor}/>} {page === "analytics" && <Analytics users={users}/>} 
      </section>
    </main>
    {showBooking && <BookingModal doctor={selectedDoctor} onClose={()=>setShowBooking(false)} onSubmit={bookAppointment}/>} 
    {showDoctor && <DoctorDetail doctor={showDoctor} onClose={()=>setShowDoctor(null)}/>} 
    {toast && <div className="toast"><CheckCircle2 size={18}/>{toast}</div>}
  </div>;
}

function AuthScreen({mode,setMode,onLogin,onRegister,showPassword,setShowPassword}) {
  const [form,setForm]=useState({name:"",email:"",phone:"",password:""}); const [error,setError]=useState("");
  const submit=e=>{e.preventDefault();setError("");const result=mode==="login"?onLogin(form.email,form.password):onRegister(form);if(!result.ok)setError(result.message)};
  return <div className="auth-shell"><div className="auth-card"><div className="auth-brand"><div className="brand-mark"><HeartPulse size={25}/></div><div><strong>RAJCARE</strong><span>Smart Healthcare System</span></div></div><div className="auth-copy"><span className="eyebrow">YOUR HEALTH, CONNECTED</span><h1>{mode==="login"?"Welcome back":"Create your RajCare account"}</h1><p>{mode==="login"?"Securely access your appointments, doctors, prescriptions and complete health history.":"Register once and keep your healthcare information organized in one place."}</p></div><form className="auth-form" onSubmit={submit}>{mode==="register"&&<label>Full name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Enter your full name"/></label>}<label>Email address<input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com"/></label>{mode==="register"&&<label>Mobile number<input required value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="10-digit mobile number"/></label>}<label>Password<div className="password-field"><input required minLength="6" type={showPassword?"text":"password"} value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Minimum 6 characters"/><button type="button" onClick={()=>setShowPassword(v=>!v)}>{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></div></label>{error&&<div className="auth-error"><AlertCircle size={16}/>{error}</div>}<button className="primary wide" type="submit">{mode==="login"?<><LogIn size={18}/> Login to RajCare</>:<>Create account <ChevronRight size={18}/></>}</button></form>{mode==="login"&&<div className="demo-login"><strong>Demo account</strong><span>deepak@rajcare.demo · password: 123456</span></div>}<div className="auth-switch">{mode==="login"?<>New to RajCare? <button onClick={()=>{setMode("register");setError("")}}>Create an account</button></>:<>Already registered? <button onClick={()=>{setMode("login");setError("")}}>Login</button></>}</div><small className="privacy-note"><LockKeyhole size={13}/> Frontend demo stores account data locally in this browser.</small></div></div>
}

function initials(name="User"){return name.split(" ").map(x=>x[0]).join("").slice(0,2).toUpperCase()}
function PageTitle({eyebrow,title,text,action}){return <div className="page-title"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{text}</p></div>{action}</div>}
function Dashboard({user,go,notify}){const visits=user.visits||[];const appointments=user.appointments||[];return <><PageTitle eyebrow="RAJCARE PATIENT PORTAL" title={`Good morning, ${user.name.split(" ")[0]} 👋`} text="Your appointments, doctor visits and health information in one place." action={<button className="primary" onClick={()=>go("doctors")}><Plus size={18}/> Book appointment</button>}/><div className="health-banner"><div><span className="pill green">● Health profile active</span><h2>Your healthcare is organized.</h2><p>{visits.length} doctor visit records · {appointments.length} appointments · {user.medicines?.length||0} medicine reminders</p></div><div className="pulse"><HeartPulse size={30}/><span>RajCare</span><small>Personal health hub</small></div></div><div className="stats-grid"><Stat icon={CalendarDays} label="Appointments" value={appointments.length} unit="total" trend="Track visits"/><Stat icon={Stethoscope} label="Doctors seen" value={new Set(visits.map(v=>v.doctor)).size} unit="doctors" trend="My history"/><Stat icon={FileText} label="Visit records" value={visits.length} unit="records" trend="Complete"/><Stat icon={Pill} label="Medicines" value={user.medicines?.length||0} unit="active" trend="Reminders"/></div><div className="grid-2"><Card title="Recent doctor visits" action={<button className="text-btn" onClick={()=>go("visits")}>View all <ChevronRight size={16}/></button>}>{visits.length?<div className="appointment-list">{visits.slice(0,3).map(v=><VisitRow key={v.id} v={v}/>)}</div>:<Empty title="No doctor visits yet" text="Your consultation history will appear here."/>}</Card><Card title="Quick actions"><div className="quick-grid"><Quick icon={Stethoscope} title="Find a doctor" onClick={()=>go("doctors")}/><Quick icon={ClipboardList} title="My doctor visits" onClick={()=>go("visits")}/><Quick icon={FileText} title="Medical records" onClick={()=>go("records")}/><Quick icon={Pill} title="Medicine reminders" onClick={()=>go("medicines")}/></div></Card></div><Card title="Upcoming appointments" action={<button className="text-btn" onClick={()=>go("appointments")}>View all <ChevronRight size={16}/></button>}>{appointments.length?<div className="appointment-list">{appointments.slice(0,3).map(a=><AppointmentRow key={a.id} a={a}/>)}</div>:<Empty title="No appointments" text="Book an appointment with a RajCare doctor."/>}</Card></>}
function Stat({icon:Icon,label,value,unit,trend}){return <div className="panel stat"><div className="stat-top"><div className="stat-icon"><Icon size={18}/></div><span className="pill green">{trend}</span></div><div className="stat-value">{value}<small>{unit}</small></div><div className="muted">{label}</div></div>}
function Card({title,action,children}){return <div className="panel"><div className="panel-head"><h3>{title}</h3>{action}</div>{children}</div>}
function Quick({icon:Icon,title,onClick}){return <button className="quick" onClick={onClick}><div><Icon size={17}/></div><span>{title}</span><ChevronRight size={14}/></button>}
function AppointmentRow({a}){return <div className="appointment-row"><div className="doctor-avatar teal">{initials(a.doctor)}</div><div className="grow"><strong>{a.doctor}</strong><span>{a.specialty} · {a.reason}</span></div><div className="appt-time"><strong>{a.date}</strong><span>{a.time}</span></div><span className={`status ${a.status.toLowerCase()}`}>{a.status}</span></div>}
function VisitRow({v}){return <div className="appointment-row"><div className="record-icon"><ClipboardList size={18}/></div><div className="grow"><strong>{v.doctor}</strong><span>{v.specialty} · {v.diagnosis}</span></div><div className="appt-time"><strong>{v.date}</strong><span>Visit record</span></div></div>}
function Empty({title,text}){return <div className="empty"><FileText size={24}/><strong>{title}</strong><span>{text}</span></div>}
function Doctors({doctors,onBook,onView}){return <><PageTitle eyebrow="DOCTOR DIRECTORY" title="Find the right doctor" text="View doctor profiles, clinic details and book an appointment."/><div className="filter-row"><span className="filter active">All specialties</span><span className="filter">Available today</span><span className="filter">Top rated</span></div><div className="doctor-grid">{doctors.map(d=><div className="panel doctor-card" key={d.id}><div className={`doctor-photo ${d.color}`}>{initials(d.name)}</div><span className="rating">★ {d.rating}</span><h3>{d.name}</h3><p>{d.specialty}</p><div className="doctor-meta"><span>{d.experience} experience</span><span className="available">● {d.available}</span></div><div className="doctor-actions"><button className="secondary" onClick={()=>onView(d)}>View profile</button><button className="primary small" onClick={()=>onBook(d)}>Book</button></div></div>)}</div>{!doctors.length&&<Empty title="No doctors found" text="Try another doctor name or specialty."/>}</>}
function DoctorDetail({doctor,onClose}){return <div className="modal-backdrop"><div className="modal doctor-detail"><button className="close-btn" onClick={onClose}><X/></button><div className={`doctor-photo ${doctor.color}`}>{initials(doctor.name)}</div><div className="detail-head"><div><h2>{doctor.name}</h2><p>{doctor.specialty}</p></div><span className="pill green">★ {doctor.rating} rating</span></div><div className="detail-grid"><div><MapPin size={16}/><span><strong>Clinic</strong>{doctor.clinic}</span></div><div><MapPin size={16}/><span><strong>Location</strong>{doctor.city}</span></div><div><Phone size={16}/><span><strong>Contact</strong>{doctor.phone}</span></div><div><Stethoscope size={16}/><span><strong>Experience</strong>{doctor.experience}</span></div></div><div className="notice"><ShieldCheck size={18}/><div><strong>RajCare verified doctor</strong><p>Doctor profile and appointment information shown in this frontend demo.</p></div></div></div></div>}
function BookingModal({doctor,onClose,onSubmit}){return <div className="modal-backdrop"><div className="modal"><div className="modal-head"><div><div className="eyebrow">BOOK APPOINTMENT</div><h2>{doctor.name}</h2><p className="muted">{doctor.specialty} · {doctor.clinic}</p></div><button className="icon-btn" onClick={onClose}><X/></button></div><form onSubmit={onSubmit}><label>Date<input required type="date" name="date"/></label><label>Preferred time<select required name="time"><option>09:00 AM</option><option>10:30 AM</option><option>12:00 PM</option><option>04:00 PM</option><option>06:00 PM</option></select></label><label>Reason for visit<textarea name="reason" placeholder="Briefly describe why you want to consult"></textarea></label><button className="primary wide" type="submit"><CalendarDays size={18}/> Request appointment</button></form></div></div>}
function Appointments({appointments}){return <><PageTitle eyebrow="MY APPOINTMENTS" title="Appointments" text="All upcoming and requested doctor appointments."/><Card title={`${appointments.length} appointment${appointments.length===1?"":"s"}`}>{appointments.length?<div className="appointment-list">{appointments.map(a=><AppointmentRow key={a.id} a={a}/>)}</div>:<Empty title="No appointments yet" text="Book your first appointment from Find Doctors."/>}</Card></>}
function DoctorVisits({visits,onViewDoctor}){const [selected,setSelected]=useState(null);return <><PageTitle eyebrow="MY HEALTH HISTORY" title="My Doctor Visits" text="A complete history of the doctors you have consulted and what was recorded."/>{visits.length?<div className="visit-cards">{visits.map(v=><div className="panel visit-card" key={v.id}><div className="visit-top"><div className="record-icon"><Stethoscope size={18}/></div><div className="grow"><strong>{v.doctor}</strong><span>{v.specialty} · {v.date}</span></div><button className="text-btn" onClick={()=>setSelected(v)}>View details <ChevronRight size={15}/></button></div><div className="visit-summary"><div><span>Diagnosis</span><strong>{v.diagnosis}</strong></div><div><span>Symptoms</span><strong>{v.symptoms}</strong></div><div><span>Prescription</span><strong>{v.prescription.join(", ")}</strong></div></div></div>)}</div>:<Empty title="No doctor visits recorded" text="Once you consult a doctor, the visit details can appear here."/>}{selected&&<VisitDetail visit={selected} onClose={()=>setSelected(null)}/>}</>}
function VisitDetail({visit,onClose}){return <div className="modal-backdrop"><div className="modal"><div className="modal-head"><div><div className="eyebrow">DOCTOR VISIT</div><h2>{visit.doctor}</h2><p className="muted">{visit.specialty} · {visit.date}</p></div><button className="icon-btn" onClick={onClose}><X/></button></div><div className="record-detail"><Detail label="Diagnosis" value={visit.diagnosis}/><Detail label="Symptoms" value={visit.symptoms}/><Detail label="Doctor's notes" value={visit.notes}/><Detail label="Prescription" value={visit.prescription.join(", ")}/><Detail label="Next visit" value={visit.nextVisit}/></div></div></div>}
function Detail({label,value}){return <div><span>{label}</span><strong>{value||"—"}</strong></div>}
function Records({visits}){return <><PageTitle eyebrow="MEDICAL RECORDS" title="My Medical Records" text="Consultation notes, diagnoses and prescriptions from your doctor visits."/><Card title="Patient record"><div className="record-list">{visits.map(v=><div className="record" key={v.id}><div className="record-icon"><FileText size={18}/></div><div className="grow"><strong>{v.diagnosis}</strong><span>{v.doctor} · {v.date}</span></div><span className="pill">{v.prescription.length} medicines</span></div>)}</div>{!visits.length&&<Empty title="No records yet" text="Your medical records will be displayed after a consultation."/>}</Card></>}
function Medicines({medicines,addMedicine,remove}){return <><PageTitle eyebrow="MEDICATIONS" title="Medicine reminders" text="Keep your prescribed and personal reminders organized." action={<button className="primary" onClick={addMedicine}><Plus size={18}/> Add reminder</button>}/><div className="medicine-grid">{medicines.map(m=><div className="panel medicine" key={m.id}><div className="medicine-icon"><Pill size={19}/></div><div className="grow"><h3>{m.name}</h3><p>{m.dose} · prescribed by {m.doctor}</p><span><Clock3 size={12}/> {m.time}</span></div><button className="icon-btn danger" onClick={()=>remove(m.id)}><Trash2 size={16}/></button></div>)}</div>{!medicines.length&&<Empty title="No medicine reminders" text="Add a reminder when you need to track a medicine."/>}</>}
function Assistant({notify}){const [messages,setMessages]=useState([{from:"bot",text:"Hi! I’m RajCare Health Assistant. I can help you navigate appointments, records and reminders. For medical emergencies, contact a qualified healthcare professional."}]);const [input,setInput]=useState("");const send=e=>{e.preventDefault();if(!input.trim())return;const q=input.trim();setMessages(m=>[...m,{from:"user",text:q},{from:"bot",text:"Thanks. I’m a demo assistant, so I can help with RajCare features but I can’t diagnose medical conditions."}]);setInput("");notify("Assistant message sent")};return <><PageTitle eyebrow="RAJCARE ASSISTANT" title="Health Assistant" text="A simple guidance chat for using your healthcare portal."/><div className="panel chat"><div className="chat-head"><div className="bot-icon"><HeartPulse size={18}/></div><div><strong>RajCare Assistant</strong><span>● Online</span></div></div><div className="messages">{messages.map((m,i)=><div key={i} className={`bubble ${m.from}`}>{m.text}</div>)}</div><form className="chat-input" onSubmit={send}><input value={input} onChange={e=>setInput(e.target.value)} placeholder="Ask about your RajCare account..."/><button className="primary" type="submit"><MessageCircle size={17}/></button></form></div></>}
function PatientProfile({user,onSave,notify}){const [form,setForm]=useState({name:user.name,phone:user.phone,age:user.age,gender:user.gender,bloodGroup:user.bloodGroup});const save=e=>{e.preventDefault();onSave({...user,...form});notify("Profile updated")};return <><PageTitle eyebrow="MY PROFILE" title="Personal information" text="Keep your patient profile up to date."/><div className="panel profile-card"><div className="large-avatar">{initials(user.name)}</div><h2>{user.name}</h2><p>{user.email}</p><form className="profile-form" onSubmit={save}><label>Full name<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Mobile<input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></label><label>Age<input value={form.age} onChange={e=>setForm({...form,age:e.target.value})}/></label><label>Gender<select value={form.gender} onChange={e=>setForm({...form,gender:e.target.value})}><option value="">Select</option><option>Male</option><option>Female</option><option>Other</option></select></label><label>Blood group<input value={form.bloodGroup} onChange={e=>setForm({...form,bloodGroup:e.target.value})}/></label><button className="primary" type="submit">Save profile</button></form></div></>}
function DoctorPatients({notify}){return <><PageTitle eyebrow="DOCTOR PORTAL" title="My Patients" text="Patient list and consultation workflow for the doctor role."/><Card title="Patients"><div className="table"><div className="tr th"><span>Patient</span><span>Age</span><span>Last visit</span><span>Condition</span><span>Action</span></div>{seedUsers.filter(u=>u.role==='patient').map(u=><div className="tr" key={u.id}><span><strong>{u.name}</strong></span><span>{u.age||"—"}</span><span>{u.visits?.[0]?.date||"—"}</span><span>{u.visits?.[0]?.diagnosis||"No record"}</span><button className="text-btn" onClick={()=>notify(`Patient profile: ${u.name}`)}>Open</button></div>)}</div></Card></>}
function Prescriptions({notify}){return <><PageTitle eyebrow="DOCTOR PORTAL" title="Prescriptions" text="Create and review prescription entries in the demo portal."/><Card title="Prescription workflow"><div className="notice"><Pill size={18}/><div><strong>Backend-ready design</strong><p>Connect this screen to a database/API to save prescriptions against each patient visit.</p></div></div><button className="primary" onClick={()=>notify("Prescription form can be connected to backend")}>Create prescription</button></Card></>}
function DoctorProfile(){return <><PageTitle eyebrow="DOCTOR PORTAL" title="My Profile" text="Doctor identity and clinic details."/><div className="panel profile-card"><div className="large-avatar">DR</div><h2>Dr. Rohan Mehta</h2><p>General Physician · 9 years experience</p><div className="profile-details"><span><MapPin size={14}/> RajCare Family Clinic</span><span><Phone size={14}/> +91 98111 22334</span></div></div></>}
function AdminUsers({users}){return <><PageTitle eyebrow="ADMIN PORTAL" title="Registered users" text="Patient accounts currently stored in this frontend demo."/><Card title={`${users.length} account${users.length===1?'':'s'}`}><div className="table"><div className="tr th"><span>Name</span><span>Role</span><span>Email</span><span>Phone</span><span>Status</span></div>{users.map(u=><div className="tr" key={u.id}><span><strong>{u.name}</strong></span><span>{u.role}</span><span>{u.email}</span><span>{u.phone||"—"}</span><span className="pill green">Active</span></div>)}</div></Card></>}
function Analytics({users}){const patients=users.filter(u=>u.role==='patient');const visits=patients.reduce((n,u)=>n+(u.visits?.length||0),0);return <><PageTitle eyebrow="ADMIN ANALYTICS" title="RajCare overview" text="High-level usage data from the current browser database."/><div className="stats-grid"><Stat icon={Users} label="Registered accounts" value={users.length} unit="users" trend="Active"/><Stat icon={Stethoscope} label="Doctors" value={defaultDoctors.length} unit="listed" trend="Directory"/><Stat icon={ClipboardList} label="Visits recorded" value={visits} unit="visits" trend="History"/><Stat icon={CalendarDays} label="Appointments" value={patients.reduce((n,u)=>n+(u.appointments?.length||0),0)} unit="bookings" trend="Tracked"/></div><Card title="System status"><div className="analytics"><div><span>Patient account coverage</span><strong>100%</strong><div className="progress"><i style={{width:'100%'}}/></div></div><div><span>Doctor directory</span><strong>100%</strong><div className="progress"><i style={{width:'100%'}}/></div></div></div></Card></>}

createRoot(document.getElementById("root")).render(<App/>);
