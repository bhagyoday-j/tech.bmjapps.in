import React from "react";
import { HeartPulse } from "lucide-react";
import { Post } from "../types";

export interface Topic {
  id: string;
  name: string;
  desc: string;
  tags: string[];
  icon: React.ReactNode;
  dark?: boolean;
}

export const PHARMA_TOPICS: Topic[] = [
  {
    id: "everyday-health",
    name: "Everyday Health",
    desc: "Clear health literacy for safer daily decisions.",
    tags: ["patient-care", "medicine", "public-health"],
    icon: <HeartPulse size={22} />,
  },
];

export function topicMatches(post: Post, topic: Topic) {
  return post.tags.some((tag) => topic.tags.includes(tag));
}

export const PHARMA_ARTICLES_TOPIC_KEY = "pharma_articles_topic";
