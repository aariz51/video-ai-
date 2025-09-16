export interface User {
  id: string;
  email: string;
  name: string;
  subscription_tier: 'free' | 'pro' | 'enterprise';
  credits_used: number;
  credits_limit: number;
  created_at: string;
}

export interface Project {
  id: string;
  user_id: string;
  title: string;
  description: string;
  video_url?: string;
  thumbnail_url?: string;
  status: 'processing' | 'completed' | 'failed';
  ai_analysis?: AIAnalysis;
  created_at: string;
  updated_at: string;
}

export interface AIAnalysis {
  features_detected: string[];
  product_type: string;
  suggested_template: string;
  key_moments: KeyMoment[];
}

export interface KeyMoment {
  timestamp: number;
  description: string;
  importance: 'high' | 'medium' | 'low';
}

export interface VideoTemplate {
  id: string;
  name: string;
  description: string;
  preview_url: string;
  category: string;
  duration_estimate: number;
}
