import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, Mic2, Copy, Volume1, CheckCircle, BookOpen, FileDown } from 'lucide-react';
import { GradingResult } from '../lib/gemini';

interface Submission {
  id: string;
  studentName: string;
  taskType: string;
  audioUrl: string | null;
  result: GradingResult;
  createdAt: number;
}

export default function ResultPage() {
  const { id } = useParams();
  const [data, setData] = useState<Submission | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedAll, setCopiedAll] = useState(false);

  const handleExportPDF = () => {
    window.print();
  };

  const handleCopyAll = () => {
    if (!data) return;
    const { result } = data;
    
    let text = `✨ KẾT QUẢ ĐÁNH GIÁ SPEAKING ✨\n\n`;
    text += `🎯 Điểm tổng quát: ${result.overallScore}/10\n\n`;
    
    if (result.pronunciation) {
      text += `🗣️ Phát âm: ${result.pronunciation.score}/10\n${result.pronunciation.feedback}\n`;
      if (result.pronunciation.specificErrors && result.pronunciation.specificErrors.length > 0) {
        text += `Các lỗi cụ thể:\n`;
        result.pronunciation.specificErrors.forEach(err => text += `- ${err}\n`);
      }
      text += `\n`;
    }
    if (result.grammar) {
      text += `📝 Ngữ pháp: ${result.grammar.score}/10\n${result.grammar.feedback}\n`;
      if (result.grammar.specificErrors && result.grammar.specificErrors.length > 0) {
        text += `Các lỗi cụ thể:\n`;
        result.grammar.specificErrors.forEach(err => text += `- ${err}\n`);
      }
      text += `\n`;
    }
    if (result.vocabulary) {
      text += `📚 Từ vựng: ${result.vocabulary.score}/10\n${result.vocabulary.feedback}\n`;
      if (result.vocabulary.specificErrors && result.vocabulary.specificErrors.length > 0) {
        text += `Các lỗi cụ thể:\n`;
        result.vocabulary.specificErrors.forEach(err => text += `- ${err}\n`);
      }
      text += `\n`;
    }
    if (result.fluency) {
      text += `🌊 Độ trôi chảy: ${result.fluency.score}/10\n${result.fluency.feedback}\n\n`;
    }
    
    text += `💡 Tóm tắt:\n${result.summary}\n\n`;
    
    text += `🚀 Gợi ý cải thiện:\n`;
    if (result.grammar?.improvement) text += `1. ${result.grammar.improvement}\n`;
    if (result.vocabulary?.improvement) text += `2. ${result.vocabulary.improvement}\n`;
    if (result.fluency?.improvement) text += `3. ${result.fluency.improvement}\n`;

    navigator.clipboard.writeText(text);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  useEffect(() => {
    fetch(`/api/submissions/${id}`)
      .then(res => res.json())
      .then(res => {
        setData(res);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="text-center py-20">Đang tải kết quả...</div>;
  if (!data) return <div className="text-center py-20 text-red-500">Không tìm thấy kết quả.</div>;

  const { result } = data;

  return (
    <div className="p-4 md:p-8 flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto w-full" id="pdf-content">
      
      {/* Student Header */}
      <div className="flex flex-col items-center justify-center text-center space-y-2 mb-2">
        <h2 className="text-3xl md:text-4xl font-heading font-black text-slate-800 uppercase tracking-tight">
          {data.studentName}
        </h2>
        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">
          Báo cáo phân tích Speaking AI
        </p>
      </div>

      <div className="bg-white/80 backdrop-blur-xl p-6 md:p-10 rounded-3xl border border-white/60 shadow-xl shadow-slate-200/50 flex flex-col items-center text-center -mb-2 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-sm h-64 bg-indigo-500/10 blur-[80px] pointer-events-none rounded-full"></div>
        <h3 className="text-slate-500 text-xs font-bold uppercase tracking-[0.25em] mb-8 relative z-10">Điểm Tổng quát</h3>
        <div className="relative w-56 h-56 flex items-center justify-center mb-2">
          <svg className="absolute w-full h-full -rotate-90" viewBox="0 0 100 100">
            <filter id="shadow">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.1" />
            </filter>
            <circle cx="50" cy="50" fill="none" r="42" stroke="#f1f5f9" strokeWidth="8" />
            <circle 
              cx="50" cy="50" 
              fill="none" 
              r="42" 
              stroke="#6d28d9" 
              strokeDasharray="263.89" 
              strokeDashoffset={263.89 - (result.overallScore / 10) * 263.89} 
              strokeLinecap="round" 
              strokeWidth="8" 
              filter="url(#shadow)"
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="flex items-baseline relative z-10 mt-2">
            <span className="text-[5.5rem] leading-none font-heading font-black text-slate-800 tracking-tight">{result.overallScore}</span>
            <span className="text-slate-400 text-2xl font-bold ml-2">/10</span>
          </div>
        </div>
        <div className="mt-8 px-4 py-2 bg-emerald-50/80 border border-emerald-100/50 rounded-full inline-flex items-center gap-2 relative z-10 shadow-sm shadow-emerald-100">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" /> 
          <span className="text-emerald-700 font-semibold text-sm">Đã chấm điểm xong</span>
        </div>
      </div>

      <div className="flex flex-col gap-6 min-w-0">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-lg shadow-slate-200/30 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between p-6 shrink-0 bg-slate-50/50 border-b border-slate-100">
            <h3 className="font-heading font-bold text-xl flex items-center gap-2.5 text-slate-800">
              <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                <Mic2 className="w-4 h-4 text-indigo-600" />
              </div>
              Bản ghi âm & Nội dung
            </h3>
            <span className="px-3 md:px-4 py-1.5 bg-white border border-slate-200 text-slate-500 text-[10px] md:text-xs uppercase font-bold tracking-widest rounded-full shadow-sm">
              Tác vụ: <span className="text-slate-700">{data.taskType === 'topic' ? 'Theo chủ đề' : 'Trả lời câu hỏi'}</span>
            </span>
          </div>

          <div className="p-6 flex flex-col gap-4">
            <div className="overflow-y-auto relative bg-slate-50/80 border border-slate-200/60 rounded-2xl p-5 max-h-[300px]">
              <p className="text-slate-700 leading-relaxed text-[15px] italic whitespace-pre-wrap font-medium">
                {result.transcript || "Không thể nhận diện văn bản."}
              </p>
            </div>
          </div>
        </div>

        {/* Detailed Pronunciation Analysis */}
        {result.pronunciation && (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-lg shadow-slate-200/30 overflow-hidden flex flex-col shrink-0 transition-transform hover:-translate-y-1 duration-300">
            <div className="p-4 md:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="font-heading font-bold px-3 py-1.5 rounded-xl text-slate-800 flex items-center gap-2 bg-white border border-slate-200 shadow-sm">
                <div className="w-6 h-6 rounded-md bg-indigo-100 flex items-center justify-center shrink-0">
                  <Volume1 className="w-3.5 h-3.5 text-indigo-600" />
                </div>
                Phát âm (Pronunciation)
              </h3>
              <button 
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 hover:bg-slate-100 rounded-lg transition print:hidden"
                onClick={() => {
                  const text = `Phát âm: ${result.pronunciation.score}/10\nNhận xét: ${result.pronunciation.feedback}\nLỗi cụ thể:\n${result.pronunciation.specificErrors.join('\n')}`;
                  navigator.clipboard.writeText(text);
                }}
                title="Sao chép kết quả phát âm"
              >
                <Copy className="w-3.5 h-3.5" /> Sao chép
              </button>
            </div>
            
            <div className="p-6 flex flex-col items-center">
              <div className="text-center mb-6">
                <div className="text-5xl md:text-6xl font-heading font-black text-transparent bg-clip-text bg-gradient-to-br from-indigo-500 to-indigo-700 mb-1 drop-shadow-sm">
                  {result.pronunciation.score}<span className="text-2xl md:text-3xl font-sans text-indigo-300">/10</span>
                </div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.25em]">ĐIỂM SỐ</div>
              </div>
              
              <p className="text-black text-sm md:text-base italic text-center max-w-2xl leading-relaxed mb-6">
                "{result.pronunciation.feedback}"
              </p>
              
              {result.pronunciation.specificErrors && result.pronunciation.specificErrors.length > 0 && (
                <div className="bg-amber-50/60 border border-amber-100/50 rounded-2xl p-5 w-full">
                  <h4 className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5 mb-3">
                    <InfoIcon className="w-4 h-4 text-amber-600" /> CÁC LỖI CỤ THỂ:
                  </h4>
                  <ul className="space-y-2">
                    {result.pronunciation.specificErrors.map((err, i) => (
                      <li key={i} className="flex items-start gap-2 text-black text-sm font-medium">
                        <span className="text-amber-500 mt-1.5 w-1 h-1 rounded-full bg-amber-500 shrink-0"></span>
                        <span>{err}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Detailed Grammar Analysis */}
        {result.grammar && (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-lg shadow-slate-200/30 overflow-hidden flex flex-col shrink-0 transition-transform hover:-translate-y-1 duration-300">
            <div className="p-4 md:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="font-heading font-bold px-3 py-1.5 rounded-xl text-slate-800 flex items-center gap-2 bg-white border border-slate-200 shadow-sm">
                <div className="w-6 h-6 rounded-md bg-amber-100 flex items-center justify-center shrink-0">
                  <CheckCircle className="w-3.5 h-3.5 text-amber-600" />
                </div>
                Ngữ pháp (Grammar)
              </h3>
              <button 
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 hover:bg-slate-100 rounded-lg transition print:hidden"
                onClick={() => {
                  const text = `Ngữ pháp: ${result.grammar.score}/10\nNhận xét: ${result.grammar.feedback}\nLỗi cụ thể:\n${result.grammar.specificErrors?.join('\n') || 'Không có lỗi lớn'}`;
                  navigator.clipboard.writeText(text);
                }}
                title="Sao chép kết quả ngữ pháp"
              >
                <Copy className="w-3.5 h-3.5" /> Sao chép
              </button>
            </div>
            
            <div className="p-6 flex flex-col items-center">
              <div className="text-center mb-6">
                <div className="text-5xl md:text-6xl font-heading font-black text-transparent bg-clip-text bg-gradient-to-br from-amber-400 to-amber-600 mb-1 drop-shadow-sm">
                  {result.grammar.score}<span className="text-2xl md:text-3xl font-sans text-amber-300">/10</span>
                </div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.25em]">ĐIỂM SỐ</div>
              </div>
              
              <p className="text-black text-sm md:text-base italic text-center max-w-2xl leading-relaxed mb-6">
                "{result.grammar.feedback}"
              </p>
              
              {result.grammar.specificErrors && result.grammar.specificErrors.length > 0 && (
                <div className="bg-amber-50/60 border border-amber-100/50 rounded-2xl p-5 w-full">
                  <h4 className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5 mb-3">
                    <InfoIcon className="w-4 h-4 text-amber-600" /> CÁC LỖI CỤ THỂ:
                  </h4>
                  <ul className="space-y-2">
                    {result.grammar.specificErrors.map((err, i) => (
                      <li key={i} className="flex items-start gap-2 text-black text-sm font-medium">
                        <span className="text-amber-500 mt-1.5 w-1 h-1 rounded-full bg-amber-500 shrink-0"></span>
                        <span>{err}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Detailed Vocabulary Analysis */}
        {result.vocabulary && (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-lg shadow-slate-200/30 overflow-hidden flex flex-col shrink-0 transition-transform hover:-translate-y-1 duration-300">
            <div className="p-4 md:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="font-heading font-bold px-3 py-1.5 rounded-xl text-slate-800 flex items-center gap-2 bg-white border border-slate-200 shadow-sm">
                <div className="w-6 h-6 rounded-md bg-indigo-100 flex items-center justify-center shrink-0">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                </div>
                Từ vựng (Vocabulary)
              </h3>
              <button 
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 hover:bg-slate-100 rounded-lg transition print:hidden"
                onClick={() => {
                  const text = `Từ vựng: ${result.vocabulary.score}/10\nNhận xét: ${result.vocabulary.feedback}\nLỗi cụ thể:\n${result.vocabulary.specificErrors?.join('\n') || 'Không có lỗi đáng kể'}`;
                  navigator.clipboard.writeText(text);
                }}
                title="Sao chép kết quả từ vựng"
              >
                <Copy className="w-3.5 h-3.5" /> Sao chép
              </button>
            </div>
            
            <div className="p-6 flex flex-col items-center">
              <div className="text-center mb-6">
                <div className="text-5xl md:text-6xl font-heading font-black text-transparent bg-clip-text bg-gradient-to-br from-indigo-400 to-indigo-600 mb-1 drop-shadow-sm">
                  {result.vocabulary.score}<span className="text-2xl md:text-3xl font-sans text-indigo-300">/10</span>
                </div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.25em]">ĐIỂM SỐ</div>
              </div>
              
              <p className="text-black text-sm md:text-base italic text-center max-w-2xl leading-relaxed mb-6">
                "{result.vocabulary.feedback}"
              </p>
              
              {result.vocabulary.specificErrors && result.vocabulary.specificErrors.length > 0 && (
                <div className="bg-amber-50/60 border border-amber-100/50 rounded-2xl p-5 w-full">
                  <h4 className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5 mb-3">
                    <InfoIcon className="w-4 h-4 text-amber-600" /> CÁC LỖI CỤ THỂ:
                  </h4>
                  <ul className="space-y-2">
                    {result.vocabulary.specificErrors.map((err, i) => (
                      <li key={i} className="flex items-start gap-2 text-black text-sm font-medium">
                        <span className="text-amber-500 mt-1.5 w-1 h-1 rounded-full bg-amber-500 shrink-0"></span>
                        <span>{err}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Detailed Fluency Analysis */}
        {result.fluency && (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-lg shadow-slate-200/30 overflow-hidden flex flex-col shrink-0 mb-4 transition-transform hover:-translate-y-1 duration-300">
            <div className="p-4 md:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="font-heading font-bold px-3 py-1.5 rounded-xl text-slate-800 flex items-center gap-2 bg-white border border-slate-200 shadow-sm">
                <div className="w-6 h-6 rounded-md bg-emerald-100 flex items-center justify-center shrink-0">
                  <Mic2 className="w-3.5 h-3.5 text-emerald-600" />
                </div>
                Độ trôi chảy (Fluency)
              </h3>
              <button 
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 hover:bg-slate-100 rounded-lg transition print:hidden"
                onClick={() => {
                  const text = `Độ trôi chảy: ${result.fluency.score}/10\nNhận xét: ${result.fluency.feedback}`;
                  navigator.clipboard.writeText(text);
                }}
                title="Sao chép kết quả độ trôi chảy"
              >
                <Copy className="w-3.5 h-3.5" /> Sao chép
              </button>
            </div>
            
            <div className="p-6 flex flex-col items-center">
              <div className="text-center mb-6">
                <div className="text-5xl md:text-6xl font-heading font-black text-[#33CC00] mb-1 drop-shadow-sm">
                  {result.fluency.score}<span className="text-2xl md:text-3xl font-sans text-[#33CC00]/60">/10</span>
                </div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.25em]">ĐIỂM SỐ</div>
              </div>
              
              <p className="text-black text-sm md:text-base italic text-center max-w-2xl leading-relaxed">
                "{result.fluency.feedback}"
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-6 shrink-0 mt-2">
          <div className="bg-gradient-to-br from-indigo-50 to-violet-50 border border-indigo-100/50 p-6 md:p-8 rounded-3xl shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-200/40 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
            <h4 className="font-heading text-[11px] font-bold text-indigo-900 uppercase tracking-[0.2em] mb-4 relative z-10">Tóm tắt đánh giá</h4>
            <p className="text-[15px] text-indigo-900/90 leading-relaxed font-medium relative z-10">
              {result.summary}
            </p>
            {result.confidenceNote && (
              <div className="mt-6 flex items-center gap-2 text-[10px] text-indigo-500 font-bold uppercase tracking-widest italic relative z-10">
                <InfoIcon className="w-3.5 h-3.5" /> Ghi chú AI: {result.confidenceNote}
              </div>
            )}
          </div>
          <div className="bg-white border border-slate-200/80 shadow-lg shadow-slate-200/30 p-6 md:p-8 rounded-3xl flex flex-col relative">
            <h4 className="font-heading text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-6">Gợi ý cải thiện</h4>
            <ul className="space-y-5 flex-1">
              <li className="flex gap-4">
                <div className="w-6 h-6 bg-emerald-100 rounded-lg flex-shrink-0 flex items-center justify-center text-emerald-700 font-black text-[11px] shadow-sm">1</div>
                <p className="text-[14px] text-slate-700 font-medium leading-relaxed pt-0.5">{result.grammar.improvement}</p>
              </li>
              <li className="flex gap-4">
                <div className="w-6 h-6 bg-emerald-100 rounded-lg flex-shrink-0 flex items-center justify-center text-emerald-700 font-black text-[11px] shadow-sm">2</div>
                <p className="text-[14px] text-slate-700 font-medium leading-relaxed pt-0.5">{result.vocabulary.improvement}</p>
              </li>
              <li className="flex gap-4">
                <div className="w-6 h-6 bg-emerald-100 rounded-lg flex-shrink-0 flex items-center justify-center text-emerald-700 font-black text-[11px] shadow-sm">3</div>
                <p className="text-[14px] text-slate-700 font-medium leading-relaxed pt-0.5">{result.fluency.improvement}</p>
              </li>
            </ul>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 print:hidden">
              <button 
                onClick={handleExportPDF}
                className="flex items-center justify-center gap-2 w-full py-4 bg-emerald-600 border-2 border-transparent text-white rounded-2xl text-[12px] font-bold uppercase tracking-[0.2em] shadow-lg shadow-emerald-200 hover:bg-emerald-700 hover:shadow-xl hover:shadow-emerald-300 transition-all hover:-translate-y-0.5"
              >
                <FileDown className="w-4 h-4" /> Xuất PDF
              </button>
              <button 
                onClick={handleCopyAll}
                className="flex items-center justify-center gap-2 w-full py-4 bg-indigo-600 border-2 border-transparent text-white rounded-2xl text-[12px] font-bold uppercase tracking-[0.2em] shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:shadow-xl hover:shadow-indigo-300 transition-all hover:-translate-y-0.5"
              >
                {copiedAll ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" /> Đã sao chép
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" /> Sao chép nhận xét
                  </>
                )}
              </button>
              <Link to="/" className="flex items-center justify-center w-full py-4 bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-2xl text-[12px] font-bold uppercase tracking-[0.2em] hover:from-black hover:to-slate-900 shadow-xl shadow-slate-900/20 transition-all hover:-translate-y-0.5">
                Nộp bài mới
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoIcon(props: any) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>;
}
