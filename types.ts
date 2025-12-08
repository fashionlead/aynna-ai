import React from 'react';

export interface GeneratedImage {
  id: string;
  originalImage: string; // Base64
  generatedImage: string; // Base64
  prompt: string;
  timestamp: number;
}

export enum AppState {
  IDLE = 'IDLE',
  PREVIEW = 'PREVIEW',
  GENERATING = 'GENERATING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface QuickPrompt {
  label: string;
  prompt: string;
  icon: React.ReactNode;
}

export type ClothingType = 'upper' | 'lower';

export interface WardrobeItem {
  id: string;
  image: string; // Base64
  type: ClothingType;
  timestamp: number;
}

export interface UserPhoto {
  id: string;
  image: string; // Base64
  timestamp: number;
}

export type Gender = 'Male' | 'Female' | 'Other';

export interface TrendItem {
  id: string;
  title: string;
  brand: string;
  price: string;
  image: string; // URL
  type: string;
  url: string; // External link
  gender: Gender;
}

export type Mood = 'Romantic' | 'Spiritual' | 'Casual' | 'Formal';