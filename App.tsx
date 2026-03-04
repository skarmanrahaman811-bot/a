import { useState } from "react";
// Note: Ensure these UI components exist in your src/components/ui/ folder
// If they don't, you can replace them with standard HTML tags like <button> or <input>
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Label } from "./components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "./components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { Textarea } from "./components/ui/textarea";
import { ArrowLeft, GraduationCap, Users, LogOut, Loader2 } from "lucide-react";

// --- Types & Constants ---
type UserRole = 'student' | 'teacher';

interface User {
  id: string;
  name: string;
  role: UserRole;
  phone?: string;
  class?: string;
  subject?: string;
  selectedTeachers?: string[];
  approvedTeachers?: string[];
  username?: string;
  password?: string;
}

interface Note {
  id: string;
  title: string;
  content: string;
  targetClass: string;
  teacherName: string;
  date: Date;
}

const INITIAL_TEACHERS: User[] = [
  { id: '1', name: 'Tousik Sir', role: 'teacher', subject: 'Chemistry', username: '@tousik2468', password: '1234' },
  { id: '2', name: 'Islam Sir', role: 'teacher', subject: 'Physics', username: '@islam2468', password: '1234' },
  { id: '3', name: 'Biswajit Sir', role: 'teacher', subject: 'Math', username: '@biswajit2468', password: '1234' },
];

const CLASSES = [
  "Class 11", "Class 12", "NEET", "JEE", "NEET Dropper", "JEE Dropper"
];

export default function App() {
  const [view, setView] = useState<'home' | 'student-login' | 'teacher-login' | 'student-dash' | 'teacher-dash'>('home');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [teachers] = useState<User[]>(INITIAL_TEACHERS);
  const [students, setStudents] = useState<User[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);

  const handleLogout = () => {
    setCurrentUser(null);
    setView('home');
  };

  const approveStudent = (studentId: string, teacherId: string) => {
    setStudents(prev => prev.map(s => {
      if (s.id === studentId) {
        return { ...s, approvedTeachers: [...(s.approvedTeachers || []), teacherId] };
      }
      return s;
    }));
  };

  if (view === 'home') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
        <header className="bg-white border-b p-4 shadow-sm text-center">
          <h1 className="text-2xl font-bold text-blue-600">Shrivan Science Academy</h1>
        </header>
        <main className="flex-1 flex items-center justify-center p-6 gap-6">
          <Card className="w-64 cursor-pointer hover:shadow-xl transition" onClick={() => setView('student-login')}>
            <CardHeader className="text-center">
              <GraduationCap className="mx-auto w-12 h-12 text-blue-500" />
              <CardTitle>Student</CardTitle>
            </CardHeader>
            <CardContent><Button className="w-full bg-blue-600">Enter</Button></CardContent>
          </Card>
          <Card className="w-64 cursor-pointer hover:shadow-xl transition" onClick={() => setView('teacher-login')}>
            <CardHeader className="text-center">
              <Users className="mx-auto w-12 h-12 text-emerald-500" />
              <CardTitle>Teacher</CardTitle>
            </CardHeader>
            <CardContent><Button className="w-full bg-emerald-600">Enter</Button></CardContent>
          </Card>
        </main>
      </div>
    );
  }

  if (view === 'student-login') {
    return (
      <StudentLogin 
        onBack={() => setView('home')} 
        onLoginSuccess={(u: User) => { 
          setStudents(prev => [...prev, u]); 
          setCurrentUser(u); 
          setView('student-dash'); 
        }} 
        teachers={teachers} 
      />
    );
  }

  if (view === 'teacher-login') {
    return <TeacherLogin onBack={() => setView('home')} onLoginSuccess={(u: User) => { setCurrentUser(u); setView('teacher-dash'); }} teachers={teachers} />;
  }

  if (view === 'student-dash' && currentUser) {
    return <StudentDashboard student={currentUser} notes={notes} onLogout={handleLogout} />;
  }

  if (view === 'teacher-dash' && currentUser) {
    return <TeacherDashboard 
      teacher={currentUser} 
      students={students} 
      onAddNote={(n: Note) => setNotes(prev => [...prev, n])}
      onApproveStudent={approveStudent}
      onLogout={handleLogout}
    />;
  }

  return null;
}

// --- Simplified Student Login (No OTP) ---
function StudentLogin({ onBack, onLoginSuccess, teachers }: any) {
  const [name, setName] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedTeachers, setSelectedTeachers] = useState<string[]>([]);

  const handleSubmit = () => {
    if (!name || !selectedClass) return alert("Fill all fields");
    onLoginSuccess({
      id: Date.now().toString(),
      name,
      class: selectedClass,
      selectedTeachers,
      approvedTeachers: [],
      role: 'student'
    });
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader><Button variant="ghost" onClick={onBack}><ArrowLeft className="mr-2"/> Back</Button><CardTitle>Registration</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Input placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} />
          <select className="w-full p-2 border rounded" value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
            <option value="">Select Class</option>
            {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <div className="border p-2 rounded max-h-32 overflow-y-auto">
            <Label>Select Teachers</Label>
            {teachers.map((t: any) => (
              <div key={t.id} className="flex items-center gap-2 mt-1">
                <input type="checkbox" onChange={() => setSelectedTeachers(prev => prev.includes(t.id) ? prev.filter(x => x !== t.id) : [...prev, t.id])} />
                <span className="text-sm">{t.name} ({t.subject})</span>
              </div>
            ))}
          </div>
          <Button className="w-full bg-blue-600" onClick={handleSubmit}>Enter Academy</Button>
        </CardContent>
      </Card>
    </div>
  );
}

// --- Teacher Login ---
function TeacherLogin({ onBack, onLoginSuccess, teachers }: any) {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const handleLogin = () => {
    const t = teachers.find((x: any) => x.username === user && x.password === pass);
    if (t) onLoginSuccess(t); else alert("Wrong credentials");
  };
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <Card className="w-full max-w-sm">
        <CardHeader><CardTitle>Teacher Login</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Input placeholder="Username (@tousik2468)" value={user} onChange={e => setUser(e.target.value)} />
          <Input type="password" placeholder="Password (1234)" value={pass} onChange={e => setPass(e.target.value)} />
          <Button className="w-full bg-emerald-600" onClick={handleLogin}>Login</Button>
          <Button variant="ghost" className="w-full" onClick={onBack}>Cancel</Button>
        </CardContent>
      </Card>
    </div>
  );
}

// --- Dashboards ---
function StudentDashboard({ student, notes, onLogout }: any) {
  const myNotes = notes.filter((n: any) => n.targetClass === "All" || n.targetClass === student.class);
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex justify-between mb-6"><h2 className="text-xl font-bold">Student: {student.name}</h2><Button onClick={onLogout} variant="outline">Logout</Button></div>
      <Tabs defaultValue="notes">
        <TabsList className="w-full"><TabsTrigger value="notes" className="flex-1">Notes</TabsTrigger></TabsList>
        <TabsContent value="notes" className="mt-4 space-y-4">
          {myNotes.length === 0 ? <p>No notes for your class yet.</p> : myNotes.map((n: any) => (
            <Card key={n.id}><CardContent className="pt-4"><strong>{n.title}</strong><p className="text-sm">{n.content}</p><small>By {n.teacherName}</small></CardContent></Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function TeacherDashboard({ teacher, students, onAddNote, onApproveStudent, onLogout }: any) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tClass, setTClass] = useState("All");
  const pending = students.filter((s: any) => s.selectedTeachers?.includes(teacher.id) && !s.approvedTeachers?.includes(teacher.id));

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex justify-between mb-6"><h2 className="text-xl font-bold">Teacher: {teacher.name}</h2><Button onClick={onLogout} variant="outline">Logout</Button></div>
      <Tabs defaultValue="approve">
        <TabsList className="w-full">
          <TabsTrigger value="approve" className="flex-1">Approvals ({pending.length})</TabsTrigger>
          <TabsTrigger value="upload" className="flex-1">Upload Note</TabsTrigger>
        </TabsList>
        <TabsContent value="approve" className="mt-4 space-y-2">
          {pending.map((s: any) => (
            <div key={s.id} className="flex justify-between p-3 bg-white border rounded">
              <span>{s.name} ({s.class})</span>
              <Button size="sm" onClick={() => onApproveStudent(s.id, teacher.id)}>Approve</Button>
            </div>
          ))}
        </TabsContent>
        <TabsContent value="upload" className="mt-4 space-y-4">
          <Input placeholder="Note Title" value={title} onChange={e => setTitle(e.target.value)} />
          <select className="w-full p-2 border rounded" value={tClass} onChange={e => setTClass(e.target.value)}>
            <option value="All">All Classes</option>
            {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <Textarea placeholder="Note content..." value={content} onChange={e => setContent(e.target.value)} />
          <Button className="bg-emerald-600 w-full" onClick={() => { onAddNote({ id: Date.now().toString(), title, content, targetClass: tClass, teacherName: teacher.name, date: new Date() }); setTitle(""); setContent(""); }}>Post Note</Button>
        </TabsContent>
      </Tabs>
    </div>
  );
}