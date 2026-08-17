'use client';

import React, { useState, useEffect } from 'react';
import { Ride, Profile, Verification } from './types';
import { 
  Search, 
  PlusCircle, 
  CheckCircle, 
  Lock, 
  Unlock, 
  User, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Phone, 
  Instagram, 
  Linkedin, 
  AlertTriangle,
  UserCheck
} from 'lucide-react';

export default function Dashboard() {
  // Tabs: 'find' | 'post' | 'dashboard'
  const [activeTab, setActiveTab] = useState<'find' | 'post' | 'dashboard'>('find');

  // Simulated active user session
  const [currentUserId, setCurrentUserId] = useState<string>('user-guest');
  const [currentUserProfile, setCurrentUserProfile] = useState<Partial<Profile>>({
    name: 'Guest Traveler',
    phone: '',
    instagram: '',
    linkedin: '',
    homeAddress: ''
  });

  // Search filter states
  const [destination, setDestination] = useState<string>('');
  const [modeFilter, setModeFilter] = useState<string>('');

  // List states
  const [rides, setRides] = useState<Ride[]>([]);
  const [isPremium, setIsPremium] = useState<boolean>(false);
  const [hasMoreMatches, setHasMoreMatches] = useState<boolean>(false);
  const [totalMatches, setTotalMatches] = useState<number>(0);
  const [verifications, setVerifications] = useState<any[]>([]);

  // Post Ride form states
  const [postName, setPostName] = useState('');
  const [postPhone, setPostPhone] = useState('');
  const [postInsta, setPostInsta] = useState('');
  const [postLinkedin, setPostLinkedin] = useState('');
  const [postAddress, setPostAddress] = useState('');
  const [postMode, setPostMode] = useState<'solo' | 'group'>('solo');
  const [postDestination, setPostDestination] = useState('');
  const [postDate, setPostDate] = useState('');
  const [postBudget, setPostBudget] = useState('');
  const [postDesc, setPostDesc] = useState('');
  const [formAgreed, setFormAgreed] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState('');

  // Payment modal state
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [paymentOrderId, setPaymentOrderId] = useState('');

  // Load initial data
  useEffect(() => {
    // Check if session stored in localStorage
    const savedUserId = localStorage.getItem('tc_user_id');
    if (savedUserId) {
      setCurrentUserId(savedUserId);
    }
  }, []);

  // Fetch data whenever user session or filters change
  useEffect(() => {
    fetchRides();
    fetchVerifications();
    fetchSubscriptionStatus();
  }, [currentUserId, destination, modeFilter]);

  const fetchRides = async () => {
    try {
      const res = await fetch(`/api/rides?userId=${currentUserId}&destination=${destination}&mode=${modeFilter}`);
      const data = await res.json();
      if (res.ok) {
        setRides(data.rides || []);
        setTotalMatches(data.totalMatches || 0);
        setHasMoreMatches(data.hasMore || false);
      }
    } catch (err) {
      console.error('Error fetching rides:', err);
    }
  };

  const fetchSubscriptionStatus = async () => {
    try {
      const res = await fetch(`/api/payment?userId=${currentUserId}`);
      const data = await res.json();
      if (res.ok) {
        setIsPremium(data.isPremium);
      }
    } catch (err) {
      console.error('Error checking subscription:', err);
    }
  };

  const fetchVerifications = async () => {
    try {
      const res = await fetch(`/api/verify?userId=${currentUserId}`);
      const data = await res.json();
      if (res.ok) {
        setVerifications(data.verifications || []);
      }
    } catch (err) {
      console.error('Error fetching verifications:', err);
    }
  };

  // Switch User sessions to test peer-to-peer flows
  const handleUserChange = (newId: string) => {
    setCurrentUserId(newId);
    localStorage.setItem('tc_user_id', newId);
    // Reset posting form
    setFormSuccess(false);
  };

  // Trigger simulated Razorpay payment flow
  const initiatePayment = async () => {
    try {
      setPaymentProcessing(true);
      setShowPaymentModal(true);
      
      const res = await fetch('/api/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUserId, action: 'initiate' })
      });
      const data = await res.json();
      if (res.ok) {
        setPaymentOrderId(data.orderId);
      }
    } catch (err) {
      console.error('Failed to initiate payment:', err);
    } finally {
      setPaymentProcessing(false);
    }
  };

  const confirmPayment = async () => {
    try {
      setPaymentProcessing(true);
      const res = await fetch('/api/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUserId, action: 'confirm' })
      });
      if (res.ok) {
        setIsPremium(true);
        setShowPaymentModal(false);
        fetchRides();
      }
    } catch (err) {
      console.error('Failed to confirm payment:', err);
    } finally {
      setPaymentProcessing(false);
    }
  };

  const resetPremium = async () => {
    try {
      await fetch('/api/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUserId, action: 'reset' })
      });
      setIsPremium(false);
      fetchRides();
    } catch (err) {
      console.error(err);
    }
  };

  // Submit Ride posting requirement
  const handlePostRide = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess(false);

    if (!formAgreed) {
      setFormError('You must check and agree to the safety disclaimer before posting.');
      return;
    }

    try {
      const res = await fetch('/api/rides', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUserId,
          name: postName,
          phone: postPhone,
          instagram: postInsta,
          linkedin: postLinkedin,
          homeAddress: postAddress,
          mode: postMode,
          destination: postDestination,
          travelDate: postDate,
          budget: postBudget,
          description: postDesc
        })
      });

      const data = await res.json();
      if (res.ok) {
        setFormSuccess(true);
        // Clear inputs
        setPostDestination('');
        setPostDate('');
        setPostBudget('');
        setPostDesc('');
        fetchRides();
      } else {
        setFormError(data.error || 'Failed to submit post.');
      }
    } catch (err: any) {
      setFormError('Failed to connect to server. Check logs.');
    }
  };

  // Request a travel verification connection
  const handleRequestVerification = async (rideId: string, partnerId: string) => {
    try {
      const res = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'request',
          rideId,
          requesterId: currentUserId,
          partnerId
        })
      });
      const data = await res.json();
      if (res.ok) {
        alert('Verification request sent successfully to companion!');
        fetchVerifications();
      } else {
        alert(data.error || 'Failed to send verification request.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Accept a verification partnership request
  const handleAcceptVerification = async (verId: string) => {
    try {
      const res = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'confirm',
          verificationId: verId
        })
      });
      if (res.ok) {
        fetchVerifications();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      {/* Session Manager / Testing Console */}
      <div className="section" style={{ backgroundColor: '#f1f3f5', padding: '1rem', marginBottom: '1.5rem', borderStyle: 'dashed' }}>
        <h3 style={{ fontSize: '0.9rem', color: 'var(--accent)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
          Simulated User Session Manager (Test Environment)
        </h3>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
          Switch between users to test matching, payment, and peer-to-peer verification flows.
        </p>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button 
            className={`btn btn-outline ${currentUserId === 'user-guest' ? 'active' : ''}`}
            onClick={() => handleUserChange('user-guest')}
            style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
          >
            Guest (Free Account)
          </button>
          <button 
            className={`btn btn-outline ${currentUserId === 'user-john' ? 'active' : ''}`}
            onClick={() => handleUserChange('user-john')}
            style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
          >
            John Doe (Trip Owner)
          </button>
          <button 
            className={`btn btn-outline ${currentUserId === 'user-sarah' ? 'active' : ''}`}
            onClick={() => handleUserChange('user-sarah')}
            style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
          >
            Sarah Smith
          </button>
          <button 
            className={`btn btn-outline ${currentUserId === 'user-priya' ? 'active' : ''}`}
            onClick={() => handleUserChange('user-priya')}
            style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
          >
            Priya Sharma
          </button>
        </div>
      </div>

      {/* Tabs */}
      <nav className="nav-tabs">
        <span 
          className={`nav-link ${activeTab === 'find' ? 'active' : ''}`}
          onClick={() => setActiveTab('find')}
        >
          <Search size={16} style={{ marginRight: '6px', verticalAlign: 'middle', display: 'inline-block' }} />
          Find Companions
        </span>
        <span 
          className={`nav-link ${activeTab === 'post' ? 'active' : ''}`}
          onClick={() => setActiveTab('post')}
        >
          <PlusCircle size={16} style={{ marginRight: '6px', verticalAlign: 'middle', display: 'inline-block' }} />
          Post Requirement
        </span>
        <span 
          className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          <UserCheck size={16} style={{ marginRight: '6px', verticalAlign: 'middle', display: 'inline-block' }} />
          My Connections & Status
        </span>
      </nav>

      {/* Find Companions Tab */}
      {activeTab === 'find' && (
        <div>
          {/* Filters */}
          <div className="section" style={{ padding: '1.25rem' }}>
            <div className="form-row">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Filter by Destination</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="e.g. Goa, Manali..." 
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Traveler Grouping</label>
                <select 
                  className="form-control"
                  value={modeFilter}
                  onChange={(e) => setModeFilter(e.target.value)}
                >
                  <option value="">All Formats</option>
                  <option value="solo">Singles Only</option>
                  <option value="group">Groups Only</option>
                </select>
              </div>
            </div>
          </div>

          {/* Paywall Banner if Free */}
          {!isPremium && (
            <div className="section" style={{ borderLeft: '4px solid var(--accent)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h3 style={{ color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Lock size={18} />
                  Premium Unlock (₹99 Only)
                </h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  You are currently seeing up to the top 5 matches with contact information hidden. Unlock to view details for all locations and travelers.
                </p>
              </div>
              <button className="btn btn-primary" onClick={initiatePayment}>
                Unlock Premium for ₹99
              </button>
            </div>
          )}

          {isPremium && (
            <div className="section" style={{ borderLeft: '4px solid var(--success-text)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#e8f5e9' }}>
              <div>
                <h3 style={{ color: 'var(--success-text)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Unlock size={18} />
                  Premium Access Active
                </h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  You can now view all traveler requirements and contact information directly.
                </p>
              </div>
              <button className="btn btn-outline" onClick={resetPremium}>
                Reset Premium (Testing)
              </button>
            </div>
          )}

          {/* Results List */}
          <div className="grid">
            {rides.length > 0 ? (
              rides.map((ride) => (
                <div key={ride.id} className="card">
                  <div className="card-header">
                    <div>
                      <span className={`badge ${ride.mode === 'solo' ? 'badge-solo' : 'badge-group'}`}>
                        {ride.mode === 'solo' ? 'Single' : 'Group'}
                      </span>
                      <h3 style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <MapPin size={16} color="var(--accent)" />
                        {ride.destination}
                      </h3>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Travel Date</p>
                      <p style={{ fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Calendar size={14} />
                        {ride.travelDate}
                      </p>
                    </div>
                  </div>

                  <p style={{ fontSize: '0.95rem', marginBottom: '1.25rem', color: 'var(--text-secondary)' }}>
                    "{ride.description}"
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border)', paddingTop: '1rem', alignItems: 'center' }}>
                    <div>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Estimated Budget</p>
                      <p style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent)', display: 'flex', alignItems: 'center' }}>
                        ₹{ride.budget}
                      </p>
                    </div>
                    <div>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Posted By</p>
                      <p style={{ fontSize: '0.95rem', fontWeight: 500 }}>
                        {ride.profile?.name || 'Anonymous'}
                      </p>
                    </div>
                  </div>

                  {/* Contact Info (Obfuscated behind Paywall) */}
                  <div style={{ marginTop: '1rem', padding: '0.75rem', backgroundColor: '#f8f9fa', borderRadius: '6px', border: '1px solid var(--border)' }}>
                    {!isPremium && ride.userId !== currentUserId ? (
                      <div style={{ textAlign: 'center', padding: '0.5rem 0' }}>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                          <Lock size={12} style={{ marginRight: '4px' }} />
                          Contact and Address Info Paywalled
                        </p>
                        <button className="btn btn-secondary" style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }} onClick={initiatePayment}>
                          Unlock for ₹99
                        </button>
                      </div>
                    ) : (
                      <div>
                        <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent)', marginBottom: '0.4rem' }}>
                          Direct Contact Options:
                        </p>
                        <div style={{ fontSize: '0.85rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                            <Phone size={12} /> {ride.profile?.phone}
                          </span>
                          {ride.profile?.instagram && (
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                              <Instagram size={12} /> {ride.profile.instagram}
                            </span>
                          )}
                          {ride.profile?.linkedin && (
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                              <Linkedin size={12} /> {ride.profile.linkedin}
                            </span>
                          )}
                        </div>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem', borderTop: '1px solid #e9ecef', paddingTop: '0.4rem' }}>
                          <strong>Home Address:</strong> {ride.profile?.homeAddress}
                        </p>

                        {/* Connection Verification Trigger */}
                        {ride.userId !== currentUserId && (
                          <div style={{ marginTop: '0.75rem', display: 'flex', justifyContent: 'flex-end' }}>
                            <button 
                              className="btn btn-primary" 
                              style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                              onClick={() => handleRequestVerification(ride.id, ride.userId)}
                            >
                              Verify Trip Partnership
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="section" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem' }}>
                <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
                  No matching ride requirements found for your query.
                </p>
              </div>
            )}

            {/* Displaying Paywalled Match Indicator */}
            {hasMoreMatches && (
              <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '2rem', minHeight: '300px', borderStyle: 'dashed', borderColor: 'var(--accent)' }}>
                <Lock size={36} color="var(--accent)" style={{ marginBottom: '1rem' }} />
                <h3>Additional Matches Hidden</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', textAlign: 'center', margin: '0.5rem 0 1rem 0' }}>
                  There are more matching travelers for "{destination}" beyond the top 5! Unlock full access to verify and connect with them.
                </p>
                <button className="btn btn-primary" onClick={initiatePayment}>
                  Unlock for ₹99
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Post Requirement Tab */}
      {activeTab === 'post' && (
        <div className="section" style={{ maxWidth: '640px', margin: '0 auto' }}>
          <h2>Post Your Travel Requirement</h2>
          {formSuccess ? (
            <div className="section" style={{ backgroundColor: '#d1e7dd', borderColor: '#badbcc', color: '#0f5132', textAlign: 'center' }}>
              <CheckCircle size={32} style={{ marginBottom: '1rem' }} />
              <h3>Requirement Posted Successfully!</h3>
              <p style={{ marginTop: '0.5rem', fontSize: '0.95rem' }}>
                Your requirement has been listed and is now visible to other travelers. Other users can view your contact handles once premium matches unlock.
              </p>
              <button className="btn btn-outline" style={{ marginTop: '1rem' }} onClick={() => { setFormSuccess(false); setActiveTab('find'); }}>
                Back to Listings
              </button>
            </div>
          ) : (
            <form onSubmit={handlePostRide}>
              {formError && (
                <div style={{ backgroundColor: 'var(--danger-bg)', color: 'var(--danger-text)', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.9rem' }}>
                  {formError}
                </div>
              )}

              <div className="disclaimer-box">
                <AlertTriangle size={18} style={{ flexShrink: 0 }} />
                <div>
                  <strong>Liability & Safety Warning:</strong> Traveler Connect is strictly a connection portal. By posting, you agree to share your real phone, socials, and home address with premium unlocked travelers. You are solely responsible for verifying the security of any offline ride companions. The application is completely non-liable for any offline occurrences.
                </div>
              </div>

              <h3>1. Personal & Contact Verification</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                These contact details are only shown to premium unlocked travelers.
              </p>

              <div className="form-group">
                <label>Your Full Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  required 
                  value={postName} 
                  onChange={(e) => setPostName(e.target.value)} 
                  placeholder="e.g. John Doe"
                />
              </div>

              <div className="form-group">
                <label>Phone Number (WhatsApp preferred)</label>
                <input 
                  type="tel" 
                  className="form-control" 
                  required 
                  value={postPhone} 
                  onChange={(e) => setPostPhone(e.target.value)} 
                  placeholder="e.g. +91 98765 43210"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Instagram Handle (Optional)</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={postInsta} 
                    onChange={(e) => setPostInsta(e.target.value)} 
                    placeholder="e.g. @john_travels"
                  />
                </div>
                <div className="form-group">
                  <label>LinkedIn URL (Optional)</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={postLinkedin} 
                    onChange={(e) => setPostLinkedin(e.target.value)} 
                    placeholder="e.g. linkedin.com/in/johndoe"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Your Home Address (Required for traveler security trust)</label>
                <textarea 
                  className="form-control" 
                  required 
                  rows={2}
                  value={postAddress} 
                  onChange={(e) => setPostAddress(e.target.value)} 
                  placeholder="Street name, Sector, City, State"
                />
              </div>

              <h3 style={{ marginTop: '1.5rem' }}>2. Travel Requirements</h3>

              <div className="form-row">
                <div className="form-group">
                  <label>Destination Location</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    required 
                    value={postDestination} 
                    onChange={(e) => setPostDestination(e.target.value)} 
                    placeholder="e.g. Goa, Manali"
                  />
                </div>
                <div className="form-group">
                  <label>Travel Date</label>
                  <input 
                    type="date" 
                    className="form-control" 
                    required 
                    value={postDate} 
                    onChange={(e) => setPostDate(e.target.value)} 
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Estimated Trip Budget (INR)</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    required 
                    value={postBudget} 
                    onChange={(e) => setPostBudget(e.target.value)} 
                    placeholder="e.g. 8000"
                  />
                </div>
                <div className="form-group">
                  <label>Format</label>
                  <select 
                    className="form-control" 
                    value={postMode} 
                    onChange={(e) => setPostMode(e.target.value as any)}
                  >
                    <option value="solo">Single (Looking for 1 partner)</option>
                    <option value="group">Group (Looking for multiple travelers)</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Brief details about your ride (Vehicle, preferences, itinerary)</label>
                <textarea 
                  className="form-control" 
                  rows={3} 
                  value={postDesc} 
                  onChange={(e) => setPostDesc(e.target.value)} 
                  placeholder="e.g., Driving a rental SUV from Bangalore. Looking to split gas and tolls."
                />
              </div>

              <div className="form-group" style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', marginTop: '1rem' }}>
                <input 
                  type="checkbox" 
                  id="agreeCheckbox" 
                  style={{ marginTop: '0.3rem' }} 
                  checked={formAgreed}
                  onChange={(e) => setFormAgreed(e.target.checked)}
                />
                <label htmlFor="agreeCheckbox" style={{ fontSize: '0.85rem', fontWeight: 'normal', color: 'var(--text-secondary)' }}>
                  I confirm that all contact and address details are accurate. I acknowledge that the application handles matching and holding verified connections, and is completely free of any liability regarding our physical journey.
                </label>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
                Publish Travel Requirement
              </button>
            </form>
          )}
        </div>
      )}

      {/* Dashboard & Verifications Tab */}
      {activeTab === 'dashboard' && (
        <div style={{ maxWidth: '720px', margin: '0 auto' }}>
          <h2>My Connections & Status Dashboard</h2>

          {/* Active Connections Panel */}
          <div className="section">
            <h3>P2P Trip Verifications</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Confirm trip partnerships once you connect and agree to travel together.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {verifications.length > 0 ? (
                verifications.map((v) => (
                  <div key={v.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', border: '1px solid var(--border)', borderRadius: '6px', backgroundColor: '#fff' }}>
                    <div>
                      <p style={{ fontSize: '0.95rem', fontWeight: 600 }}>
                        Travel Partner: {v.partnerName}
                      </p>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        Destination: {v.destination} | Date: {v.travelDate}
                      </p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                        Requested on {new Date(v.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div>
                      {v.status === 'pending' && v.partnerId === currentUserId ? (
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button 
                            className="btn btn-primary" 
                            style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }}
                            onClick={() => handleAcceptVerification(v.id)}
                          >
                            Confirm Partnership
                          </button>
                        </div>
                      ) : (
                        <span className={`badge ${v.status === 'confirmed' ? 'badge-success' : 'badge-pending'}`}>
                          {v.status === 'confirmed' ? 'Verified Companion' : 'Pending Approval'}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontStyle: 'italic', textAlign: 'center', padding: '1rem' }}>
                  No trip verifications requested or confirmed yet.
                </p>
              )}
            </div>
          </div>

          {/* Premium settings info */}
          <div className="section">
            <h3>Account Subscription Info</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
              <div>
                <p style={{ fontWeight: 600, fontSize: '1rem' }}>
                  Premium Matching Access: {isPremium ? 'Active' : 'Free Tier'}
                </p>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                  {isPremium 
                    ? 'You have complete visibility across matches for all destination entries.' 
                    : 'Unlock full access to matches and unhide all coordinates for a one-time charge.'}
                </p>
              </div>
              {!isPremium ? (
                <button className="btn btn-primary" onClick={initiatePayment}>
                  Unlock All for ₹99
                </button>
              ) : (
                <button className="btn btn-outline" onClick={resetPremium}>
                  Reset Access (Testing)
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Razorpay Mock Payment Modal */}
      {showPaymentModal && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <div className="modal-header">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Unlock size={18} color="var(--accent)" />
                Razorpay Checkout (Simulated)
              </h3>
              <button className="modal-close" onClick={() => setShowPaymentModal(false)}>×</button>
            </div>
            
            <div style={{ padding: '0.5rem 0 1.5rem 0', borderBottom: '1px solid var(--border)' }}>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                Secure Payment Processing for Traveler Connect.
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, fontSize: '1.1rem', backgroundColor: '#f8f9fa', padding: '0.75rem', borderRadius: '4px' }}>
                <span>Pro Membership Unlock</span>
                <span style={{ color: 'var(--accent)' }}>₹99.00</span>
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                Order ID: {paymentOrderId || 'Generating...'}
              </p>
            </div>

            <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <button 
                className="btn btn-primary" 
                style={{ backgroundColor: '#2b6cb0', width: '100%' }}
                disabled={paymentProcessing}
                onClick={confirmPayment}
              >
                {paymentProcessing ? 'Processing Transaction...' : 'Simulate Successful Payment'}
              </button>
              <button 
                className="btn btn-outline" 
                style={{ width: '100%' }} 
                disabled={paymentProcessing}
                onClick={() => setShowPaymentModal(false)}
              >
                Simulate Cancel / Failure
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
