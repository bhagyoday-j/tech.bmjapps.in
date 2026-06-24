export interface Post {
  slug: string;
  title: string;
  description: string;
  category: string;
  date: string;
  updated: string;
  author: string;
  featuredImage: string;
  tags: string[];
  featured: boolean;
  readingTime: number;
  contentHtml?: string;
  summary: string;
}

export interface Category {
  slug: string;
  title: string;
  desc: string;
  icon: string;
  count: number;
}

export interface Author {
  slug: string;
  name: string;
  role: string;
  bio: string;
  avatar: string;
  twitter?: string;
  github?: string;
  articlesCount: number;
}
