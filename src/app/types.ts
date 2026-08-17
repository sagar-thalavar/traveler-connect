export interface Profile {
  id: string;
  name: string;
  phone: string;
  instagram?: string;
  linkedin?: string;
  homeAddress: string;
}

export interface Ride {
  id: string;
  userId: string;
  mode: 'solo' | 'group';
  destination: string;
  travelDate: string;
  budget: number;
  description: string;
  status: 'active' | 'completed' | 'cancelled';
  createdAt: string;
  profile?: Profile;
}

export interface Subscription {
  userId: string;
  status: 'inactive' | 'active' | 'expired';
  amount: number;
  updatedAt: string;
}

export interface Verification {
  id: string;
  rideId: string;
  requesterId: string;
  partnerId: string;
  status: 'pending' | 'confirmed' | 'rejected';
  createdAt: string;
}
