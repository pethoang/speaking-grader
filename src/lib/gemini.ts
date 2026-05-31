import { GoogleGenAI, Type } from "@google/genai";

let aiClient: GoogleGenAI | null = null;

function getAI(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.error("GEMINI_API_KEY is not defined. Please add it to your environment variables.");
    }
    // We pass the key even if undefined to prevent instantiation crash, or we can just initialize it
    aiClient = new GoogleGenAI({ apiKey: key || 'MISSING_API_KEY' });
  }
  return aiClient;
}

export interface GradingResult {
  overallScore: number;
  grammar: {
    score: number;
    feedback: string;
    improvement: string;
    specificErrors: string[];
  };
  vocabulary: {
    score: number;
    feedback: string;
    improvement: string;
    specificErrors: string[];
  };
  fluency: {
    score: number;
    feedback: string;
    improvement: string;
  };
  pronunciation: {
    score: number;
    feedback: string;
    specificErrors: string[];
  };
  summary: string;
  transcript: string;
  confidenceNote: string;
}

export async function gradeAudio(
  base64AudioData: string,
  mimeType: string,
  taskType: "topic" | "questions"
): Promise<GradingResult> {
  const prompt = `Bạn là một giáo viên tiếng Anh trung học cơ sở (THCS) giàu kinh nghiệm. Hãy nghe đoạn ghi âm của học sinh và chấm điểm kĩ năng nói (Speaking).
Nhiệm vụ của học sinh là: ${taskType === 'topic' ? 'Nói về một chủ đề' : 'Trả lời các câu hỏi'}.
Lưu ý quan trọng:
- Chấm điểm dựa trên chất lượng ngôn ngữ (ngữ pháp, từ vựng, độ trôi chảy, PHÁT ÂM), không chấm dựa trên tính đúng sai của thông tin.
- Đặc biệt phân tích kỹ ngữ pháp và từ vựng của học sinh. Ở mục grammar và vocabulary, liệt kê cụ thể các lỗi sai, cách dùng sai (nếu có) dưới dạng mảng chuỗi thật chi tiết. Ở mục pronunciation, liệt kê cụ thể các lỗi phát âm.
- Không so sánh với bất kỳ bài mẫu nào. Chấm tự do dựa trên khả năng của học sinh THCS.
- Ngôn ngữ phản hồi, nhận xét bắt buộc phải hoàn toàn bằng tiếng Việt thân thiện, khích lệ.

Ví dụ định dạng tệp JSON đầu ra (Sample JSON output):
{
  "overallScore": 8.5,
  "grammar": { "score": 8, "feedback": "Ngữ pháp khá tốt, có dùng được thì quá khứ.", "improvement": "Nên chú ý cách chia động từ bất quy tắc.", "specificErrors": ["Is ham in the box -> It's ham in the box/There is ham in the box."] },
  "vocabulary": { "score": 9, "feedback": "Khối lượng từ vựng phong phú, sử dụng đúng ngữ cảnh.", "improvement": "Thử sử dụng thêm một số thành ngữ đơn giản.", "specificErrors": ["dùng sai 'very beautiful' cho thức ăn -> 'delicious/tasty'"] },
  "fluency": { "score": 8.5, "feedback": "Nói trôi chảy, nhịp độ tự nhiên.", "improvement": "Giảm bớt từ đệm như 'um', 'ah'." },
  "pronunciation": { "score": 6.5, "feedback": "Con cần chú ý bật rõ các âm cuối. Con đang có xu hướng nuốt âm hoặc thay thế bằng âm khác.", "specificErrors": ["box -> boss", "log -> long/lang", "pan -> pang", "Ending sounds /t/, /g/, /p/, /ks/ are weak or missing."] },
  "summary": "Một bài nói rất đáng khen ngợi. Em đã thể hiện sự tự tin và tư duy mạch lạc.",
  "transcript": "Hello, today I want to talk about my favorite subject...",
  "confidenceNote": "Tôi hoàn toàn tự tin với kết quả này. Âm thanh rõ ràng."
}

Hãy trả về kết quả theo cấu trúc JSON tương đương.`;

  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview", // Use Pro for complex task like transcription + strict json grading
      contents: [
        {
          inlineData: {
            mimeType,
            data: base64AudioData,
          },
        },
        prompt,
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.NUMBER },
            grammar: {
              type: Type.OBJECT,
              properties: {
                score: { type: Type.NUMBER },
                feedback: { type: Type.STRING },
                improvement: { type: Type.STRING },
                specificErrors: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                }
              },
              required: ["score", "feedback", "improvement", "specificErrors"]
            },
            vocabulary: {
              type: Type.OBJECT,
              properties: {
                score: { type: Type.NUMBER },
                feedback: { type: Type.STRING },
                improvement: { type: Type.STRING },
                specificErrors: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                }
              },
              required: ["score", "feedback", "improvement", "specificErrors"]
            },
            fluency: {
              type: Type.OBJECT,
              properties: {
                score: { type: Type.NUMBER },
                feedback: { type: Type.STRING },
                improvement: { type: Type.STRING }
              },
              required: ["score", "feedback", "improvement"]
            },
            pronunciation: {
              type: Type.OBJECT,
              properties: {
                score: { type: Type.NUMBER },
                feedback: { type: Type.STRING },
                specificErrors: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                }
              },
              required: ["score", "feedback", "specificErrors"]
            },
            summary: { type: Type.STRING },
            transcript: { type: Type.STRING },
            confidenceNote: { type: Type.STRING }
          },
          required: ["overallScore", "grammar", "vocabulary", "fluency", "pronunciation", "summary", "transcript", "confidenceNote"]
        }
      }
    });

    const jsonText = response.text || "{}";
    return JSON.parse(jsonText.trim()) as GradingResult;
  } catch (err) {
    console.error("Lỗi khi chấm điểm bằng Gemini:", err);
    throw new Error("Không thể chấm điểm bài làm lúc này.");
  }
}
