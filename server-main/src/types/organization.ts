export interface Organization {
  id: string; // uuid

  // Auth fields
  username: string;
  email: string;
  organizationName: string;
  organizationType: string; // remote, hybrid, onsite
  website?: string;
  contactNumber: string;
  hash?: string; // optional - don't expose in responses

  // Profile fields
  name?: string;
  theme?: string;
  phone?: string;
  foundedDate?: string;
  joinedDate?: string;
  status?: 'Active' | 'Inactive';
  details?: string;
  coreFocus1?: string;
  coreFocus2?: string;
  coreFocus3?: string;

  // Timestamps
  createdAt?: Date;
  updatedAt?: Date;
}

export interface QuizQuestion {
  id: string;
  quizId: string;
  question: string;
  options: string[];
  correctAnswer: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  order: number;
  createdAt?: string | Date;
}

export interface Quiz {
  id: string;
  organizationId: string;
  organizationName?: string;
  title: string; // Quiz name/title
  description?: string;
  category: string;
  totalQuestions: number;
  attempts: number;
  questions?: QuizQuestion[]; // Questions in this quiz
  createdAt: string | Date;
}

export interface Blog {
  id: string;
  organizationId: string;
  organizationName: string;
  title: string;
  content: string;
  excerpt: string;
  category: string;
  author: string;
  image: string;
  readCount: number;
  createdAt?: Date;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  count?: number;
  page?: number;
  totalPages?: number;
  error?: string;
}

export interface QueryFilters {
  status?: 'Active' | 'Inactive';
  search?: string;
  sortBy?: string;
  organizationId?: string;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  category?: string;
  page?: number;
  limit?: number;
}