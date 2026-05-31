import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import UploadPage from './pages/UploadPage';
import ProcessingPage from './pages/ProcessingPage';
import ResultPage from './pages/ResultPage';
import HistoryPage from './pages/HistoryPage';

export default function App() {
  const [currentSubmission, setCurrentSubmission] = useState<{
    file: File | null;
    taskType: 'topic' | 'questions';
    studentName: string;
    role: string;
  }>({
    file: null,
    taskType: 'topic',
    studentName: '',
    role: 'teacher'
  });

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout currentRole={currentSubmission.role} setRole={() => {}} />}>
          <Route index element={<UploadPage submissionState={currentSubmission} setSubmissionState={setCurrentSubmission} />} />
          <Route path="processing" element={<ProcessingPage submissionState={currentSubmission} />} />
          <Route path="result/:id" element={<ResultPage />} />
          <Route path="history" element={<HistoryPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
