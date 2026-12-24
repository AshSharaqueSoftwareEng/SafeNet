export type Organization = {
  id: string;
  name: string;
  theme: string;
  phone: string;
  email: string;
  foundedDate: string;
  joinedDate?: string;
  status: "Active" | "Inactive";
  details: string;
  coreFocus1: string;
  coreFocus2: string;
  coreFocus3: string;
};

export type Blog = {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  category: string;
  author: string;
  image: string;
  readCount: number;
  organizationId: string;
  createdAt: string;
  isPublic?: boolean;
};

export type Quiz = {
  id: string;
  organizationId: string;
  title: string;
  description?: string;
  category: string;
  totalQuestions: number;
  attempts: number;
  questions?: QuizQuestion[];
  createdAt: string;
};

export type QuizQuestion = {
  id: string;
  quizId: string;
  question: string;
  options: string[];
  correctAnswer: number;
  difficulty: "Easy" | "Medium" | "Hard";
  order: number;
  createdAt?: string;
};

export type KnowledgeBase = {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  viewCount: number;
  createdAt: string;
  updatedAt: string;
};

export type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
  count?: number;
  page?: number;
  totalPages?: number;
  error?: string;
};
