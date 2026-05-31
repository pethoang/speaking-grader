import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Mic, History, User, UploadCloud, Info, Phone, Mail, Facebook, X, ShieldCheck, Copy, CheckCircle2 } from 'lucide-react';

export default function Layout({ currentRole, setRole }: { currentRole: string, setRole: (r: string) => void }) {
  const location = useLocation();
  const [showInfo, setShowInfo] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopy = (text: string, type: 'phone' | 'email') => {
    navigator.clipboard.writeText(text);
    if (type === 'phone') {
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    } else {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  const isCurrent = (path: string) => location.pathname === path || (path === '/' && location.pathname.startsWith('/result'));

  return (
    <div className="flex h-[100dvh] bg-[#f8fafc] font-sans text-slate-800 overflow-hidden">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 bg-slate-950 text-white flex-col border-r border-slate-800 shrink-0 relative overflow-hidden print:hidden">
        <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-br from-indigo-500/20 to-purple-600/20 blur-3xl pointer-events-none"></div>
        <div className="p-6 mb-4 relative z-10">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center font-bold text-xl shrink-0 shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition-transform duration-300">
              AI
            </div>
            <h1 className="font-heading font-black text-[17px] leading-tight uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-300">
              Speaking<br/>Grader
            </h1>
          </Link>
        </div>
        <nav className="flex-1 px-4 space-y-2 overflow-y-auto relative z-10">
          <Link to="/" className={`p-3 rounded-xl flex items-center gap-3 cursor-pointer transition-all duration-300 ${isCurrent('/') ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20 font-semibold' : 'hover:bg-white/5 text-slate-400 hover:text-white font-medium'}`}>
            <UploadCloud className="w-5 h-5 shrink-0" />
            <span>Nộp bài & Kết quả</span>
          </Link>
          <Link to="/history" className={`p-3 rounded-xl flex items-center gap-3 cursor-pointer transition-all duration-300 ${isCurrent('/history') ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20 font-semibold' : 'hover:bg-white/5 text-slate-400 hover:text-white font-medium'}`}>
            <History className="w-5 h-5 shrink-0" />
            <span>Lịch sử nộp bài</span>
          </Link>
        </nav>
        <div className="p-4 border-t border-slate-800/60 mt-auto relative z-10 bg-slate-950/50 backdrop-blur-sm">
          <button 
            onClick={() => setShowInfo(true)}
            className="flex items-center gap-3 w-full p-2 hover:bg-slate-800/50 rounded-xl transition-colors text-left"
          >
            <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
              <Info className="w-5 h-5 text-indigo-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm truncate text-slate-200">Thông tin</p>
              <div className="text-slate-400 text-xs truncate font-medium">Hỗ trợ & Liên hệ</div>
            </div>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden print:overflow-visible">
        {/* Header */}
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-4 md:px-8 flex items-center justify-between shadow-[0_2px_10px_rgba(0,0,0,0.02)] shrink-0 z-20 relative print:hidden">
          <div className="flex items-center gap-2 text-sm text-slate-500 truncate">
            <span className="hidden sm:inline">Trang chủ</span>
            <svg className="w-4 h-4 hidden sm:block shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/></svg>
            <span className="text-indigo-600 font-semibold truncate">{location.pathname === '/history' ? 'Lịch sử' : 'Báo cáo phân tích AI'}</span>
          </div>
          
          <div className="md:hidden flex items-center gap-3 relative">
            <button onClick={() => setShowInfo(true)} className="w-8 h-8 rounded-full bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 flex items-center justify-center shrink-0 transition-colors">
              <Info className="w-4 h-4 text-indigo-600" />
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col relative w-full print:overflow-visible">
          <div className="flex-1 w-full max-w-6xl mx-auto p-4 md:p-6 pb-24 md:pb-8 print:p-0 print:pb-0">
            <Outlet />
          </div>
          
          {/* Footer */}
          <footer className="bg-white border-t border-slate-200/80 mt-auto shrink-0 w-full relative z-10 pt-6 pb-24 md:pb-6 print:hidden">
            <div className="max-w-6xl mx-auto px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
              <div className="flex items-center gap-3">
                 <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-lg flex items-center justify-center font-bold text-white text-sm shrink-0">
                  AI
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">Speaking Grader AI</p>
                  <p className="text-xs text-slate-500">Đánh giá phát âm tự động</p>
                </div>
              </div>
              <p className="text-sm text-slate-500 font-medium whitespace-nowrap">
                &copy; {new Date().getFullYear()} AI Speaking Grader. All rights reserved.
              </p>
            </div>
          </footer>
        </main>
      </div>

      {/* Mobile nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around p-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] z-50 shadow-[0_-4px_10px_rgba(0,0,0,0.05)] print:hidden">
         <Link to="/" className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-colors ${isCurrent('/') ? 'text-indigo-600 bg-indigo-50/50' : 'text-slate-500 hover:text-indigo-600 hover:bg-slate-50'}`}>
            <UploadCloud className="w-5 h-5 shrink-0" />
            <span className="text-[10px] uppercase font-bold tracking-wider">Nộp bài</span>
         </Link>
         <Link to="/history" className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-colors ${isCurrent('/history') ? 'text-indigo-600 bg-indigo-50/50' : 'text-slate-500 hover:text-indigo-600 hover:bg-slate-50'}`}>
            <History className="w-5 h-5 shrink-0" />
            <span className="text-[10px] uppercase font-bold tracking-wider">Lịch sử</span>
         </Link>
      </div>

      {/* Info Modal */}
      {showInfo && (
        <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-start justify-between p-5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-lg">Thông tin hỗ trợ</h3>
                  <p className="text-sm text-slate-500">Liên hệ hỗ trợ kỹ thuật và học tập</p>
                </div>
              </div>
              <button 
                onClick={() => setShowInfo(false)}
                className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Modal Body */}
            <div className="p-6">
              <div className="text-center mb-6">
                <h2 className="font-black text-slate-800 text-xl tracking-tight uppercase">Thầy Nguyễn Hoàng (Ông Giáo)</h2>
                <p className="text-sm text-slate-600 mt-1">Sẵn sàng đồng hành cùng bạn trên chặng đường chinh phục kiến thức</p>
              </div>

              <div className="space-y-3">
                {/* Phone */}
                <div className="flex items-center justify-between border border-slate-200 rounded-xl p-4 bg-white hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
                      <Phone className="w-5 h-5 text-indigo-500" />
                    </div>
                    <div>
                      <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Phone / Zalo</div>
                      <div className="font-bold text-slate-800">0913.885.221</div>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleCopy('0913885221', 'phone')}
                    className="p-2 text-slate-400 hover:text-indigo-600 rounded-lg transition-colors"
                  >
                    {copiedPhone ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>

                {/* Email */}
                <div className="flex items-center justify-between border border-emerald-100 rounded-xl p-4 bg-emerald-50/30 hover:bg-emerald-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0">
                      <Mail className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <div className="text-[11px] font-bold text-emerald-600/70 uppercase tracking-wider">Email liên hệ</div>
                      <div className="font-bold text-slate-800">petnguyenhoang@gmail.com</div>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleCopy('petnguyenhoang@gmail.com', 'email')}
                    className="p-2 text-slate-400 hover:text-emerald-600 rounded-lg transition-colors"
                  >
                    {copiedEmail ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>

                {/* Facebook */}
                <div className="flex items-center justify-between border border-indigo-100 rounded-xl p-4 bg-indigo-50/30 hover:bg-indigo-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center shrink-0">
                      <Facebook className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div>
                      <div className="text-[11px] font-bold text-indigo-600/70 uppercase tracking-wider">Facebook</div>
                      <div className="font-bold text-slate-800">Nguyễn Hoàng (Ông Giáo)</div>
                    </div>
                  </div>
                  <a 
                    href="https://www.facebook.com/petnguyenmhoang" 
                    target="_blank" 
                    rel="noreferrer"
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:underline px-3 py-1.5"
                  >
                    Ghé thăm
                  </a>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button 
                onClick={() => setShowInfo(false)}
                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-colors"
              >
                Đóng lại
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
