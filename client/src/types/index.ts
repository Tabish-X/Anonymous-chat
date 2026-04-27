export interface Post {
  id: number;
  authorId: number;
  title: string;
  body: string;
  url?: string;
  score: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export interface Comment {
  id: number;
  postId: number;
  authorId: number;
  parentCommentId?: number;
  body: string;
  score: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export interface User {
  id: number;
  openId: string;
  name?: string;
  email?: string;
  role: "user" | "admin";
  createdAt: Date;
  updatedAt: Date;
  lastSignedIn: Date;
}

export interface InviteCode {
  id: number;
  code: string;
  createdBy: number;
  createdAt: Date;
  revokedAt?: Date;
  usageCount: number;
}
