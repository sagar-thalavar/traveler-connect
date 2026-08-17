import { NextRequest, NextResponse } from 'next/server';
import { getDb, writeDb } from '../../db';
import { Ride, Profile } from '../../types';

// Helper to check if a user has an active subscription
function isUserPremium(userId: string): boolean {
  const db = getDb();
  const sub = db.subscriptions.find(s => s.userId === userId && s.status === 'active');
  return !!sub;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId') || 'guest';
    const destination = searchParams.get('destination') || '';
    const mode = searchParams.get('mode') || ''; // 'solo' or 'group'

    const db = getDb();
    
    // Joint-query profiles and rides
    let matches: Ride[] = db.rides.map(ride => {
      const profile = db.profiles.find(p => p.id === ride.userId);
      return {
        ...ride,
        profile: profile ? { ...profile } : undefined
      };
    });

    // Filter by destination (case-insensitive)
    if (destination) {
      matches = matches.filter(r => r.destination.toLowerCase().includes(destination.toLowerCase()));
    }

    // Filter by mode
    if (mode) {
      matches = matches.filter(r => r.mode === mode);
    }

    // Filter out inactive/cancelled ones
    matches = matches.filter(r => r.status === 'active');

    // Sort by travelDate proximity (closest dates first)
    matches.sort((a, b) => new Date(a.travelDate).getTime() - new Date(b.travelDate).getTime());

    const isPremium = isUserPremium(userId);

    // Enforce matching constraints
    let payload = matches;
    if (!isPremium) {
      // Free users only get top 5 matches
      payload = matches.slice(0, 5);
      
      // For those 5 matches, hide contact info of other users (unless it is their own)
      payload = payload.map(ride => {
        if (ride.userId === userId) return ride; // Keep their own details
        return {
          ...ride,
          profile: ride.profile ? {
            id: ride.profile.id,
            name: ride.profile.name,
            phone: 'Locked (Requires ₹99 Payment)',
            instagram: 'Locked (Requires ₹99 Payment)',
            linkedin: 'Locked (Requires ₹99 Payment)',
            homeAddress: 'Locked (Requires ₹99 Payment)'
          } : undefined
        };
      });
    }

    return NextResponse.json({
      rides: payload,
      totalMatches: matches.length,
      isPremium,
      hasMore: matches.length > 5 && !isPremium
    });

  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to retrieve rides', details: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      userId,
      name,
      phone,
      instagram,
      linkedin,
      homeAddress,
      mode,
      destination,
      travelDate,
      budget,
      description
    } = body;

    // Basic Validation
    if (!userId || !name || !phone || !homeAddress || !mode || !destination || !travelDate || !budget) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const db = getDb();

    // 1. Create or Update user profile
    const existingProfileIndex = db.profiles.findIndex(p => p.id === userId);
    const updatedProfile: Profile = {
      id: userId,
      name,
      phone,
      instagram: instagram || '',
      linkedin: linkedin || '',
      homeAddress
    };

    if (existingProfileIndex > -1) {
      db.profiles[existingProfileIndex] = updatedProfile;
    } else {
      db.profiles.push(updatedProfile);
    }

    // 2. Create the Ride Requirement
    const newRide: Ride = {
      id: `ride-${Date.now()}`,
      userId,
      mode,
      destination,
      travelDate,
      budget: parseFloat(budget),
      description: description || '',
      status: 'active',
      createdAt: new Date().toISOString()
    };

    db.rides.push(newRide);
    writeDb(db);

    return NextResponse.json({ success: true, ride: newRide });

  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to post requirement', details: error.message }, { status: 500 });
  }
}
