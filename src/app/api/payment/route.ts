import { NextRequest, NextResponse } from 'next/server';
import { getDb, writeDb } from '../../db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId') || '';
    
    if (!userId) {
      return NextResponse.json({ error: 'Missing userId' }, { status: 400 });
    }

    const db = getDb();
    const sub = db.subscriptions.find(s => s.userId === userId);

    return NextResponse.json({
      isPremium: sub?.status === 'active',
      subscription: sub || null
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, action } = body;

    if (!userId) {
      return NextResponse.json({ error: 'Missing userId' }, { status: 400 });
    }

    const db = getDb();

    if (action === 'initiate') {
      // Simulate creating a Razorpay order
      const existingSubIndex = db.subscriptions.findIndex(s => s.userId === userId);
      const newSub = {
        userId,
        status: 'inactive' as const,
        amount: 99.00,
        updatedAt: new Date().toISOString()
      };

      if (existingSubIndex > -1) {
        db.subscriptions[existingSubIndex] = newSub;
      } else {
        db.subscriptions.push(newSub);
      }
      writeDb(db);

      return NextResponse.json({
        success: true,
        orderId: `order_${Date.now()}`,
        amount: 9900, // in paise
        currency: 'INR'
      });
    }

    if (action === 'confirm') {
      // Simulate verifying Razorpay payment signature
      const existingSubIndex = db.subscriptions.findIndex(s => s.userId === userId);
      
      const activeSub = {
        userId,
        status: 'active' as const,
        amount: 99.00,
        updatedAt: new Date().toISOString()
      };

      if (existingSubIndex > -1) {
        db.subscriptions[existingSubIndex] = activeSub;
      } else {
        db.subscriptions.push(activeSub);
      }
      writeDb(db);

      return NextResponse.json({
        success: true,
        message: 'Payment verified and premium access unlocked.'
      });
    }

    if (action === 'reset') {
      // Reset premium status for testing
      const existingSubIndex = db.subscriptions.findIndex(s => s.userId === userId);
      if (existingSubIndex > -1) {
        db.subscriptions[existingSubIndex].status = 'inactive';
        writeDb(db);
      }
      return NextResponse.json({ success: true, message: 'Premium access reset.' });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
