// // src/models/user.ts
// import { getSession } from '../config/neo4j';
// import { v4 as uuidv4 } from 'uuid';
// import { User } from '../types';
// import bcrypt from 'bcryptjs';

// export class UserModel {
//   static async create(data: {
//     username: string;
//     email: string;
//     firstName: string;
//     lastName: string;
//     password: string;
//   }): Promise<User> {
//     const session = getSession();
//     try {
//       // Hash password
//       const hash = await bcrypt.hash(data.password, 10);

//       const result = await session.run(
//         `CREATE (u:User {
//           id: $id,
//           username: $username,
//           email: $email,
//           firstName: $firstName,
//           lastName: $lastName,
//           hash: $hash,
//           createdAt: datetime(),
//           updatedAt: datetime()
//         })
//         RETURN u`,
//         {
//           id: uuidv4(),
//           username: data.username,
//           email: data.email,
//           firstName: data.firstName,
//           lastName: data.lastName,
//           hash
//         }
//       );

//       const user = result.records[0].get('u').properties;
//       delete user.hash; // Don't return password hash
//       return user as User;
//     } finally {
//       await session.close();
//     }
//   }

//   static async findByUsername(username: string): Promise<User | null> {
//     const session = getSession();
//     try {
//       const result = await session.run(
//         'MATCH (u:User {username: $username}) RETURN u',
//         { username }
//       );
//       return result.records.length > 0 
//         ? result.records[0].get('u').properties as User 
//         : null;
//     } finally {
//       await session.close();
//     }
//   }

//   static async findByEmail(email: string): Promise<User | null> {
//     const session = getSession();
//     try {
//       const result = await session.run(
//         'MATCH (u:User {email: $email}) RETURN u',
//         { email }
//       );
//       return result.records.length > 0 
//         ? result.records[0].get('u').properties as User 
//         : null;
//     } finally {
//       await session.close();
//     }
//   }

//   static async findById(id: string): Promise<User | null> {
//     const session = getSession();
//     try {
//       const result = await session.run(
//         'MATCH (u:User {id: $id}) RETURN u',
//         { id }
//       );
//       if (result.records.length === 0) return null;
      
//       const user = result.records[0].get('u').properties as User;
//       delete user.hash; // Don't return password hash
//       return user;
//     } finally {
//       await session.close();
//     }
//   }

//   static async validatePassword(username: string, password: string): Promise<User | null> {
//     const session = getSession();
//     try {
//       const result = await session.run(
//         'MATCH (u:User {username: $username}) RETURN u',
//         { username }
//       );
      
//       if (result.records.length === 0) return null;
      
//       const user = result.records[0].get('u').properties as User;
//       const isValid = await bcrypt.compare(password, user.hash);
      
//       if (!isValid) return null;
      
//       delete user.hash; // Don't return password hash
//       return user;
//     } finally {
//       await session.close();
//     }
//   }

//   static async update(id: string, data: Partial<User>): Promise<User | null> {
//     const session = getSession();
//     try {
//       const updates: string[] = [];
//       const params: any = { id };

//       if (data.email) {
//         updates.push('u.email = $email');
//         params.email = data.email;
//       }
//       if (data.firstName) {
//         updates.push('u.firstName = $firstName');
//         params.firstName = data.firstName;
//       }
//       if (data.lastName) {
//         updates.push('u.lastName = $lastName');
//         params.lastName = data.lastName;
//       }

//       if (updates.length === 0) return null;

//       updates.push('u.updatedAt = datetime()');

//       const result = await session.run(
//         `MATCH (u:User {id: $id})
//          SET ${updates.join(', ')}
//          RETURN u`,
//         params
//       );

//       if (result.records.length === 0) return null;
      
//       const user = result.records[0].get('u').properties as User;
//       delete user.hash;
//       return user;
//     } finally {
//       await session.close();
//     }
//   }

//   static async delete(id: string): Promise<boolean> {
//     const session = getSession();
//     try {
//       await session.run(
//         'MATCH (u:User {id: $id}) DETACH DELETE u',
//         { id }
//       );
//       return true;
//     } finally {
//       await session.close();
//     }
//   }
// }