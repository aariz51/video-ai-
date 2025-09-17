import { NextRequest, NextResponse } from 'next/server';
import { writeFile, readFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

const STORAGE_DIR = path.join(process.cwd(), '.video-storage');
const ENHANCEMENTS_FILE = path.join(STORAGE_DIR, 'enhancements.json');

async function ensureStorageDir() {
  if (!existsSync(STORAGE_DIR)) {
    await mkdir(STORAGE_DIR, { recursive: true });
  }
}

async function loadEnhancements(): Promise<{ [key: string]: any }> {
  try {
    if (existsSync(ENHANCEMENTS_FILE)) {
      const data = await readFile(ENHANCEMENTS_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading enhancements:', error);
  }
  return {};
}

async function saveEnhancements(enhancements: { [key: string]: any }) {
  try {
    await writeFile(ENHANCEMENTS_FILE, JSON.stringify(enhancements, null, 2));
  } catch (error) {
    console.error('Error saving enhancements:', error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureStorageDir();
    
    const { processingId, config } = await request.json();
    
    if (!processingId || !config) {
      return NextResponse.json({ 
        error: 'Missing processingId or config' 
      }, { status: 400 });
    }

    const enhancements = await loadEnhancements();
    enhancements[processingId] = config;
    await saveEnhancements(enhancements);

    console.log('💾 Saved enhancement config for:', processingId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('❌ Enhancement save error:', error);
    return NextResponse.json(
      { error: 'Failed to save enhancement' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const processingId = searchParams.get('id');
    
    if (!processingId) {
      return NextResponse.json({ 
        error: 'Missing processing ID' 
      }, { status: 400 });
    }

    const enhancements = await loadEnhancements();
    const config = enhancements[processingId];

    if (!config) {
      return NextResponse.json({ 
        error: 'Enhancement not found' 
      }, { status: 404 });
    }

    return NextResponse.json(config);
  } catch (error) {
    console.error('❌ Enhancement retrieval error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve enhancement' },
      { status: 500 }
    );
  }
}
