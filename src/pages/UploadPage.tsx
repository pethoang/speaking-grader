import { useState, useRef, ChangeEvent, DragEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, FileAudio, AlertCircle } from 'lucide-react';

export default function UploadPage({ submissionState, setSubmissionState }: { submissionState: any, setSubmissionState: any }) {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    validateAndSetFile(file);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    validateAndSetFile(file);
  };

  const validateAndSetFile = (file?: File) => {
    setError('');
    if (!file) return;

    // Validate type (WAV or MP3 or M4A)
    const validTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav', 'audio/m4a', 'audio/mp4', 'audio/x-m4a'];
    if (!validTypes.includes(file.type) && !file.name.match(/\.(mp3|wav|m4a)$/i)) {
      setError('Chỉ chấp nhận file định dạng MP3, WAV hoặc M4A.');
      return;
    }

    setSubmissionState({ ...submissionState, file });
  };

  const handleSubmit = () => {
    if (!submissionState.file) return;
    if (!submissionState.studentName) {
      setError('Vui lòng nhập tên học sinh.');
      return;
    }
    navigate('/processing');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 p-4 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-800">Nộp bài kiểm tra Nói</h1>
        <p className="text-slate-500">Bạn có thể tải lên đoạn ghi âm 1-2 phút (định dạng MP3, WAV hoặc M4A)</p>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 md:p-8 space-y-6">
        
        <div className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider font-bold text-slate-500 mb-2">Tên học sinh</label>
            <input 
              type="text" 
              placeholder="Ví dụ: Nguyễn Văn A"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
              value={submissionState.studentName}
              onChange={e => setSubmissionState({...submissionState, studentName: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider font-bold text-slate-500 mb-2">Nhiệm vụ nói</label>
            <div className="flex flex-col sm:flex-row gap-4">
              <label className={`flex-1 flex items-center p-4 border rounded-2xl cursor-pointer transition ${submissionState.taskType === 'topic' ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500' : 'border-slate-200 hover:bg-slate-50'}`}>
                <input 
                  type="radio" 
                  name="taskType" 
                  value="topic"
                  checked={submissionState.taskType === 'topic'}
                  onChange={e => setSubmissionState({...submissionState, taskType: e.target.value})}
                  className="hidden"
                />
                <span className={`font-bold text-sm ${submissionState.taskType === 'topic' ? 'text-indigo-700' : 'text-slate-700'}`}>Nói về chủ đề</span>
              </label>
              <label className={`flex-1 flex items-center p-4 border rounded-2xl cursor-pointer transition ${submissionState.taskType === 'questions' ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500' : 'border-slate-200 hover:bg-slate-50'}`}>
                <input 
                  type="radio" 
                  name="taskType" 
                  value="questions"
                  checked={submissionState.taskType === 'questions'}
                  onChange={e => setSubmissionState({...submissionState, taskType: e.target.value})}
                  className="hidden"
                />
                <span className={`font-bold text-sm ${submissionState.taskType === 'questions' ? 'text-indigo-700' : 'text-slate-700'}`}>Trả lời câu hỏi</span>
              </label>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider font-bold text-slate-500 mb-2">Đoạn ghi âm</label>
            <div 
            className={`border-2 border-dashed rounded-3xl p-8 text-center transition ${submissionState.file ? 'border-emerald-400 bg-emerald-50' : 'border-slate-300 hover:border-indigo-400 hover:bg-indigo-50/50'}`}
            onDragOver={e => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".mp3,.wav,.m4a,audio/mpeg,audio/wav,audio/m4a,audio/mp4,audio/x-m4a"
              onChange={handleFileChange}
            />
            {submissionState.file ? (
              <div className="flex flex-col items-center gap-2 text-emerald-700">
                <FileAudio className="w-10 h-10" />
                <span className="font-bold text-sm">{submissionState.file.name}</span>
                <span className="text-xs opacity-80 uppercase tracking-widest font-semibold">({(submissionState.file.size / 1024 / 1024).toFixed(2)} MB)</span>
                <button 
                  className="text-xs text-indigo-600 hover:underline mt-2 font-bold uppercase tracking-wider" 
                  onClick={(e) => { e.stopPropagation(); setSubmissionState({...submissionState, file: null}) }}
                >
                  Chọn file khác
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 text-slate-500 cursor-pointer">
                <UploadCloud className="w-10 h-10 text-slate-400" />
                <span className="font-bold text-sm">Kéo thả file vào đây hoặc nhấn để tải lên</span>
                <span className="text-xs text-slate-400 uppercase tracking-widest font-semibold mt-1">MP3, WAV, M4A (Tối đa ~20MB)</span>
              </div>
            )}
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-red-600 bg-red-50 p-4 rounded-2xl text-sm font-bold border border-red-100">
            <AlertCircle className="w-5 h-5" />
            {error}
          </div>
        )}

        <button 
          onClick={handleSubmit}
          disabled={!submissionState.file || !submissionState.studentName}
          className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-sm uppercase tracking-widest shadow-sm hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-300 disabled:cursor-not-allowed transition-all mt-4"
        >
          Bắt đầu chấm điểm AI
        </button>
      </div>
    </div>
  );
}
