import { useState } from 'react';

const demoUsers = [
  { label: 'Student', value: 'student', userId: 1 },
  { label: 'Parent', value: 'parent', userId: 2 },
  { label: 'Teacher', value: 'teacher', userId: 3 },
  { label: 'Principal', value: 'principal', userId: 4 },
];

const starterMessages = {
  student: 'What is my attendance?',
  parent: 'How much attendance does my child have?',
  teacher: 'Mark Rahul absent today.',
  principal: 'What is the overall attendance?',
};

function App() {
  const [selectedRole, setSelectedRole] = useState('student');
  const [userId, setUserId] = useState(1);
  const [input, setInput] = useState(starterMessages.student);
  const [messages, setMessages] = useState([
    { sender: 'ai', text: 'Hello! I am School AI. I can help you with attendance, teacher communication, and school analytics.' },
  ]);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speak = (text) => {
    if (!('speechSynthesis' in window)) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  };

  const handleSend = async () => {
    const currentInput = input.trim();
    if (!currentInput) return;

    const newMessages = [...messages, { sender: 'user', text: currentInput }];
    setMessages(newMessages);
    setInput('');

    try {
      const response = await fetch('http://localhost:8000/api/chat/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: selectedRole,
          user_id: userId,
          message: currentInput,
        }),
      });

      const data = await response.json();
      const aiReply = data.reply || 'I am here to help.';
      setMessages((prev) => [...prev, { sender: 'ai', text: aiReply }]);
      speak(aiReply);
    } catch (error) {
      const fallback = 'I could not reach the assistant service. Please try again.';
      setMessages((prev) => [...prev, { sender: 'ai', text: fallback }]);
      speak(fallback);
    }
  };

  const handleRoleChange = (role) => {
    const selected = demoUsers.find((item) => item.value === role) || demoUsers[0];
    setSelectedRole(role);
    setUserId(selected.userId);
    setInput(starterMessages[role]);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6">
      <div className="max-w-6xl mx-auto">
        <header className="mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">School ERP AI</p>
            <h1 className="text-3xl font-bold">School AI Assistant</h1>
          </div>
          <div className="flex gap-2 flex-wrap">
            {demoUsers.map((user) => (
              <button
                key={user.value}
                onClick={() => handleRoleChange(user.value)}
                className={`px-4 py-2 rounded-full text-sm font-medium ${selectedRole === user.value ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-white'}`}
              >
                {user.label}
              </button>
            ))}
          </div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)] gap-6">
          <aside className="bg-slate-900 rounded-2xl p-5 shadow-xl border border-slate-800">
            <div className="flex items-center justify-center mb-6">
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center text-4xl shadow-lg shadow-cyan-500/20">
                🤖
              </div>
            </div>
            <div className="space-y-4 text-sm text-slate-300">
              <div className="rounded-xl bg-slate-800 p-3">
                <p className="text-slate-400">Selected role</p>
                <p className="text-lg font-semibold text-white">{selectedRole}</p>
              </div>
              <div className="rounded-xl bg-slate-800 p-3">
                <p className="text-slate-400">Voice assistant</p>
                <p className="text-lg font-semibold text-white">{isSpeaking ? 'Speaking…' : 'Ready'}</p>
              </div>
              <button
                onClick={() => speak('Hello, I am School AI. How can I help you today?')}
                className="w-full bg-cyan-500 text-slate-950 font-semibold py-2 rounded-lg"
              >
                Test Voice
              </button>
            </div>
          </aside>

          <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800 bg-slate-800/80">
              <h2 className="text-xl font-semibold">Chat with School AI</h2>
            </div>

            <div className="h-[420px] overflow-y-auto p-5 space-y-4">
              {messages.map((message, index) => (
                <div key={index} className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${message.sender === 'user' ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-100'}`}>
                    {message.text}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-800 p-4 flex gap-3">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                className="flex-1 rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-cyan-500"
                placeholder="Ask about attendance, teacher support, or school analytics..."
              />
              <button
                onClick={handleSend}
                className="bg-cyan-500 text-slate-950 px-5 py-3 rounded-xl font-semibold"
              >
                Send
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
