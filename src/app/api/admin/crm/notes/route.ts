import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromRequest } from '@/lib/middleware';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || '';

    const where: Record<string, unknown> = {};
    if (userId) where.userId = userId;

    const notes = await db.crmNote.findMany({
      where,
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ notes });
  } catch (error) {
    console.error('Get CRM notes error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await getUserFromRequest();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { userId, note } = body;

    if (!userId || !note) {
      return NextResponse.json({ error: 'User ID and note are required' }, { status: 400 });
    }

    const crmNote = await db.crmNote.create({
      data: { userId, note },
      include: { user: { select: { name: true, email: true } } },
    });

    return NextResponse.json({ note: crmNote }, { status: 201 });
  } catch (error) {
    console.error('Create CRM note error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
