import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const settings = await db.paymentSetting.findMany({
      orderBy: { gateway: 'asc' },
    });
    return NextResponse.json({ settings });
  } catch (error) {
    console.error('Get payment settings error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { gateway, isEnabled, apiKey, secretKey, extraConfig } = body;

    if (!gateway) {
      return NextResponse.json({ error: 'Gateway is required' }, { status: 400 });
    }

    const setting = await db.paymentSetting.upsert({
      where: { gateway },
      update: {
        isEnabled: isEnabled !== undefined ? isEnabled : undefined,
        apiKey: apiKey !== undefined ? apiKey : undefined,
        secretKey: secretKey !== undefined ? secretKey : undefined,
        extraConfig: extraConfig !== undefined ? extraConfig : undefined,
      },
      create: {
        gateway,
        isEnabled: isEnabled || false,
        apiKey: apiKey || null,
        secretKey: secretKey || null,
        extraConfig: extraConfig || null,
      },
    });

    return NextResponse.json({ setting });
  } catch (error) {
    console.error('Update payment settings error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
