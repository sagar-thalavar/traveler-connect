import { NextRequest, NextResponse } from 'next/server';
import { getDb, writeDb } from '../../db';
import { Verification } from '../../types';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId') || '';

    if (!userId) {
      return NextResponse.json({ error: 'Missing userId' }, { status: 400 });
    }

    const db = getDb();
    
    // Fetch verifications where the user is either the requester or the partner
    const userVerifications = db.verifications.filter(
      v => v.requesterId === userId || v.partnerId === userId
    );

    // Hydrate verification details (names of partners and ride destination)
    const hydrated = userVerifications.map(v => {
      const partnerId = v.requesterId === userId ? v.partnerId : v.requesterId;
      const partnerProfile = db.profiles.find(p => p.id === partnerId);
      const ride = db.rides.find(r => r.id === v.rideId);
      
      return {
        ...v,
        partnerName: partnerProfile?.name || 'Unknown Traveler',
        destination: ride?.destination || 'Unknown Destination',
        travelDate: ride?.travelDate || ''
      };
    });

    return NextResponse.json({ verifications: hydrated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, verificationId, rideId, requesterId, partnerId } = body;

    const db = getDb();

    if (action === 'request') {
      if (!rideId || !requesterId || !partnerId) {
        return NextResponse.json({ error: 'Missing parameters for requesting verification' }, { status: 400 });
      }

      // Check if already exists
      const duplicate = db.verifications.find(
        v => v.rideId === rideId && 
        ((v.requesterId === requesterId && v.partnerId === partnerId) ||
         (v.requesterId === partnerId && v.partnerId === requesterId))
      );

      if (duplicate) {
        return NextResponse.json({ error: 'A verification request already exists between these travelers' }, { status: 400 });
      }

      const newVerification: Verification = {
        id: `ver-${Date.now()}`,
        rideId,
        requesterId,
        partnerId,
        status: 'pending',
        createdAt: new Date().toISOString()
      };

      db.verifications.push(newVerification);
      writeDb(db);

      return NextResponse.json({ success: true, verification: newVerification });
    }

    if (action === 'confirm' || action === 'reject') {
      if (!verificationId) {
        return NextResponse.json({ error: 'Missing verificationId' }, { status: 400 });
      }

      const index = db.verifications.findIndex(v => v.id === verificationId);
      if (index === -1) {
        return NextResponse.json({ error: 'Verification request not found' }, { status: 404 });
      }

      db.verifications[index].status = action === 'confirm' ? 'confirmed' : 'rejected';
      writeDb(db);

      return NextResponse.json({ success: true, verification: db.verifications[index] });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
