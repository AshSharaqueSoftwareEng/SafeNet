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
};

export type Quiz = {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  category: string;
  difficulty: "Easy" | "Medium" | "Hard";
  attempts: number;
  organizationId: string;
  createdAt: string;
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
