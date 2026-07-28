import { promises as fs } from 'node:fs';
import path from 'node:path';
import { config } from '../config.js';

// ---- Domain types -------------------------------------------------------
export interface User {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  createdAt: string;
}

export type MoodValue = 1 | 2 | 3 | 4 | 5;

export interface MoodEntry {
  id: string;
  userId: string;
  mood: MoodValue; // 1 = very low ... 5 = great
  note: string;
  createdAt: string;
}

export interface Meditation {
  id: string;
  title: string;
  category: 'calm' | 'sleep' | 'focus' | 'energy' | 'anxiety';
  durationMin: number;
  description: string;
  audioUrl: string;
  tags: string[];
}

export interface DB {
  users: User[];
  moods: MoodEntry[];
  meditations: Meditation[];
}

// ---- Seed data ----------------------------------------------------------
const seedMeditations: Meditation[] = [
  {
    id: 'med-calm-1',
    title: 'Ocean Breath',
    category: 'calm',
    durationMin: 5,
    description: 'A short breathing exercise to settle a racing mind.',
    audioUrl: 'https://cdn.example.com/audio/ocean-breath.mp3',
    tags: ['breathing', 'beginner', 'stress'],
  },
  {
    id: 'med-sleep-1',
    title: 'Drift Off',
    category: 'sleep',
    durationMin: 15,
    description: 'A guided body scan to help you fall asleep.',
    audioUrl: 'https://cdn.example.com/audio/drift-off.mp3',
    tags: ['sleep', 'body-scan', 'evening'],
  },
  {
    id: 'med-focus-1',
    title: 'Deep Focus',
    category: 'focus',
    durationMin: 10,
    description: 'Sharpen attention before deep work.',
    audioUrl: 'https://cdn.example.com/audio/deep-focus.mp3',
    tags: ['focus', 'work', 'productivity'],
  },
  {
    id: 'med-anxiety-1',
    title: 'Grounding 5-4-3-2-1',
    category: 'anxiety',
    durationMin: 8,
    description: 'A grounding practice for anxious moments.',
    audioUrl: 'https://cdn.example.com/audio/grounding.mp3',
    tags: ['anxiety', 'grounding', 'panic'],
  },
  {
    id: 'med-energy-1',
    title: 'Morning Spark',
    category: 'energy',
    durationMin: 6,
    description: 'An energising practice to start the day.',
    audioUrl: 'https://cdn.example.com/audio/morning-spark.mp3',
    tags: ['energy', 'morning', 'motivation'],
  },
];

function emptyDB(): DB {
  return { users: [], moods: [], meditations: seedMeditations };
}

// ---- File-backed JSON store --------------------------------------------
// Simple, dependency-free persistence. All reads/writes go through here so
// the rest of the app never touches the filesystem directly. Writes are
// serialised through a promise chain to avoid interleaved writes.
export class JsonStore {
  private filePath: string;
  private cache: DB | null = null;
  private writeChain: Promise<void> = Promise.resolve();

  constructor(filePath = config.dataFile) {
    this.filePath = path.resolve(process.cwd(), filePath);
  }

  async load(): Promise<DB> {
    if (this.cache) return this.cache;
    try {
      const raw = await fs.readFile(this.filePath, 'utf-8');
      this.cache = JSON.parse(raw) as DB;
    } catch {
      this.cache = emptyDB();
      await this.persist();
    }
    return this.cache;
  }

  private async persist(): Promise<void> {
    const data = JSON.stringify(this.cache, null, 2);
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    await fs.writeFile(this.filePath, data, 'utf-8');
  }

  // Run a mutation against the DB and persist the result atomically-ish.
  async mutate<T>(fn: (db: DB) => T): Promise<T> {
    const db = await this.load();
    const result = fn(db);
    this.writeChain = this.writeChain.then(() => this.persist());
    await this.writeChain;
    return result;
  }

  // In-memory reset used by tests.
  async reset(seed: Partial<DB> = {}): Promise<void> {
    this.cache = { ...emptyDB(), ...seed };
    await this.persist();
  }
}

export const store = new JsonStore();
