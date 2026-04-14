import { api } from "./api";

export interface Document {
  id: string;
  userId: string;
  title: string;
  fileName: string;
  fileSize: number;
  pageCount: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface Summary {
  id: string;
  documentId: string;
  type: string;
  content: string;
  createdAt: string;
}

export interface Flashcard {
  id: string;
  documentId: string;
  front: string;
  back: string;
  difficulty: string;
  order: number;
  createdAt: string;
}

export interface Question {
  id: string;
  quizId: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  order: number;
}

export interface Quiz {
  id: string;
  documentId: string;
  title: string;
  createdAt: string;
  questions: Question[];
}

export interface DocumentDetail extends Document {
  summaries: Summary[];
  flashcards: Flashcard[];
  quizzes: Quiz[];
}

export interface Usage {
  documentsToday: number;
  dailyLimit: number;
  canUpload: boolean;
}

export const documentsApi = {
  list: () => api.get<Document[]>("/api/documents"),

  get: (id: string) => api.get<DocumentDetail>(`/api/documents/${id}`),

  upload: async (file: File, title: string): Promise<{ document: Document }> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", title);
    const res = await api.raw("/api/documents", { method: "POST", body: formData });
    const json = await res.json() as { data: { document: Document }; error?: { message?: string } };
    if (!res.ok) throw new Error(json?.error?.message || "Upload failed");
    return json.data;
  },

  delete: (id: string) => api.delete<void>(`/api/documents/${id}`),

  generateSummary: (documentId: string, type: string) =>
    api.post<Summary>(`/api/documents/${documentId}/summaries`, { type }),

  generateFlashcards: (documentId: string) =>
    api.post<Flashcard[]>(`/api/documents/${documentId}/flashcards`),

  generateQuiz: (documentId: string, questionCount: number) =>
    api.post<Quiz>(`/api/documents/${documentId}/quiz`, { questionCount }),

  getUsage: () => api.get<Usage>("/api/usage"),
};
