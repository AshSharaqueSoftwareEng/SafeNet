// import 'dotenv/config';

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
  isPublic: boolean;            
  organizationId: string;
  organizationName?: string | null; 
  createdAt: string | Date;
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




// import { drizzle } from 'drizzle-orm/node-postgres';
// import { eq } from 'drizzle-orm';

  
// const db = drizzle(process.env.DATABASE_URL!);

// async function main() {
//   const user: typeof usersTable.$inferInsert = {
//     name: 'John',
//     age: 30,
//     email: 'john@example.com',
//   };

//   await db.insert(usersTable).values(user);
//   console.log('New user created!')

//   const users = await db.select().from(usersTable);
//   console.log('Getting all users from the database: ', users)
//   /*
//   const users: {
//     id: number;
//     name: string;
//     age: number;
//     email: string;
//   }[]
//   */

//   await db
//     .update(usersTable)
//     .set({
//       age: 31,
//     })
//     .where(eq(usersTable.email, user.email));
//   console.log('User info updated!')

// /*  await db.delete(usersTable).where(eq(usersTable.email, user.email));
//   console.log('User deleted!') */
// }

// main();