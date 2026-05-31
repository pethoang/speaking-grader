import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Mic, ChevronRight, User } from 'lucide-react';

interface Submission {
  id: string;
  studentName: string;
  taskType: string;
  result: any;
  createdAt: number;
}

export default function HistoryPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/submissions')
      .then(res => res.json())
      .then(data => {
        setSubmissions(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6 p-4 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Lịch sử bài làm</h1>
          <p className="text-slate-500 font-medium">Danh sách các bài tập đã được AI chấm điểm.</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-slate-500">Đang tải lịch sử...</div>
      ) : submissions.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 shadow-sm">
          <Mic className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-800 mb-1">Chưa có bài làm nào</h3>
          <p className="text-slate-500 mb-6">Hãy thử nộp bài đầu tiên để AI chấm điểm.</p>
          <Link to="/" className="inline-flex items-center justify-center px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-indigo-700 transition">
            Nộp bài ngay
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {submissions.map(sub => (
            <Link 
              key={sub.id} 
              to={`/result/${sub.id}`}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-white border border-slate-200 rounded-3xl shadow-sm hover:shadow-md hover:border-indigo-200 transition group"
            >
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center shrink-0 text-indigo-600 font-bold text-xl border border-indigo-100">
                  {sub.result?.overallScore || '-'}
                </div>
                <div className="space-y-1 mt-1">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <User className="w-4 h-4 text-slate-400" />
                    {sub.studentName}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 font-medium uppercase tracking-wider">
                    <span className="bg-slate-100 px-2 py-1 rounded-md text-slate-600 font-bold">
                      {sub.taskType === 'topic' ? 'Theo chủ đề' : 'Trả lời câu hỏi'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(sub.createdAt).toLocaleString('vi-VN')}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-widest pl-16 sm:pl-0 sm:opacity-50 sm:group-hover:opacity-100 transition-opacity">
                Xem chi tiết <ChevronRight className="w-4 h-4" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
