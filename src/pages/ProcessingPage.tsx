import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Zap } from 'lucide-react';
import { gradeAudio } from '../lib/gemini';

export default function ProcessingPage({ submissionState }: { submissionState: any }) {
  const navigate = useNavigate();
  const hasProcessed = useRef(false);
  const [statusText, setStatusText] = useState('Đang gửi dữ liệu đến AI...');

  useEffect(() => {
    if (!submissionState.file) {
      navigate('/');
      return;
    }

    if (hasProcessed.current) return;
    hasProcessed.current = true;

    async function process() {
      try {
        // 1. Read file as Base64
        const file = submissionState.file as File;
        const reader = new FileReader();
        
        reader.onloadend = async () => {
          try {
            const base64Data = reader.result as string;
            // Expected format: data:audio/mp3;base64,....
            const base64AudioData = base64Data.split(',')[1];
            
            setStatusText('AI đang nghe và phân tích (có thể mất vài chục giây)...');
            
            // 2. Call Gemini
            const result = await gradeAudio(base64AudioData, file.type, submissionState.taskType);
            
            setStatusText('Đang lưu kết quả...');
            
            // 3. Save to backend
            const response = await fetch('/api/submissions', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                studentName: submissionState.studentName,
                taskType: submissionState.taskType,
                audioBase64: base64Data, // full data URI
                audioMimeType: file.type,
                result
              })
            });
            
            if (!response.ok) throw new Error('Lỗi lưu kết quả');
            
            const savedData = await response.json();
            
            // 4. Redirect to result
            navigate(`/result/${savedData.id}`);
          } catch (error) {
            console.error(error);
            alert('Có lỗi xảy ra trong quá trình chấm điểm. Vui lòng thử lại.');
            navigate('/');
          }
        };
        
        reader.onerror = () => {
          alert('Không thể đọc file âm thanh.');
          navigate('/');
        };

        reader.readAsDataURL(file);
      } catch (err) {
        console.error(err);
        navigate('/');
      }
    }

    process();
  }, [submissionState.file, navigate]);

  return (
    <div className="flex flex-col items-center justify-center h-full text-center space-y-6 animate-in fade-in duration-500">
      <div className="relative">
        <div className="absolute inset-0 bg-indigo-100 rounded-2xl animate-ping opacity-75"></div>
        <div className="bg-white p-8 rounded-3xl shadow-sm relative z-10 border border-slate-200">
          <Zap className="w-12 h-12 text-indigo-600 animate-pulse" />
        </div>
      </div>
      
      <div className="space-y-4">
        <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">AI đang xử lý</h2>
        <div className="flex items-center justify-center gap-3 text-slate-500 font-bold uppercase tracking-wider text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
          <span>{statusText}</span>
        </div>
      </div>
    </div>
  );
}
