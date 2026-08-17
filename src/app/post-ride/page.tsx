'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PlusCircle, AlertTriangle, ChevronLeft } from 'lucide-react';
import Link from 'next/link';

export default function PostRidePage() {
  const router = useRouter();
  
  // Simulated active user
  const [currentUserId] = useState('user-john');

  // Form states
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [insta, setInsta] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [address, setAddress] = useState('');
  const [mode, setMode] = useState<'solo' | 'group'>('solo');
  const [destination, setDestination] = useState('');
  const [date, setDate] = useState('');
  const [budget, setBudget] = useState('');
  const [desc, setDesc] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!agreed) {
      setError('You must read and check the safety disclaimer to publish your requirement.');
      return;
    }

    try {
      const res = await fetch('/api/rides', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUserId,
          name,
          phone,
          instagram: insta,
          linkedin,
          homeAddress: address,
          mode,
          destination,
          travelDate: date,
          budget,
          description: desc
        })
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess(true);
        setTimeout(() => {
          router.push('/');
        }, 1500);
      } else {
        setError(data.error || 'Failed to submit traveler posting.');
      }
    } catch (err) {
      setError('Network communication failure. Please verify server status.');
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', textDecoration: 'none', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          <ChevronLeft size={16} /> Back to Dashboard
        </Link>
      </div>

      <div className="section">
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <PlusCircle color="var(--accent)" />
          Post Ride Requirement
        </h2>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
          List where you are traveling and what you are looking for in a companion.
        </p>

        {success ? (
          <div style={{ backgroundColor: '#d1e7dd', color: '#0f5132', padding: '2rem', borderRadius: '6px', textAlign: 'center' }}>
            <h3>Requirement Listed!</h3>
            <p style={{ marginTop: '0.5rem' }}>Redirecting to matches feed...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && (
              <div style={{ backgroundColor: 'var(--danger-bg)', color: 'var(--danger-text)', padding: '0.75rem', borderRadius: '6px', marginBottom: '1.25rem', fontSize: '0.9rem' }}>
                {error}
              </div>
            )}

            <div className="disclaimer-box">
              <AlertTriangle size={18} style={{ flexShrink: 0 }} />
              <div>
                <strong>Liability Disclaimer:</strong> Traveler Connect is strictly a connection portal. By publishing, you agree that other premium travelers can view your contact handles to coordinate trips. The application maintains no liability for off-platform communication.
              </div>
            </div>

            <div className="form-group">
              <label>Your Name</label>
              <input 
                type="text" 
                className="form-control" 
                required 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                placeholder="e.g. John Doe"
              />
            </div>

            <div className="form-group">
              <label>Phone Number (WhatsApp preferred)</label>
              <input 
                type="tel" 
                className="form-control" 
                required 
                value={phone} 
                onChange={(e) => setPhone(e.target.value)} 
                placeholder="e.g. +91 98765 43210"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Instagram Handle (Optional)</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={insta} 
                  onChange={(e) => setInsta(e.target.value)} 
                  placeholder="@john_travels"
                />
              </div>
              <div className="form-group">
                <label>LinkedIn Link (Optional)</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={linkedin} 
                  onChange={(e) => setLinkedin(e.target.value)} 
                  placeholder="linkedin.com/in/johndoe"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Your Home Address (Needed for trust verification)</label>
              <textarea 
                className="form-control" 
                required 
                rows={2}
                value={address} 
                onChange={(e) => setAddress(e.target.value)} 
                placeholder="Enter complete address details"
              />
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '1.5rem 0' }} />

            <div className="form-row">
              <div className="form-group">
                <label>Destination Location</label>
                <input 
                  type="text" 
                  className="form-control" 
                  required 
                  value={destination} 
                  onChange={(e) => setDestination(e.target.value)} 
                  placeholder="e.g. Goa, Manali"
                />
              </div>
              <div className="form-group">
                <label>Travel Date</label>
                <input 
                  type="date" 
                  className="form-control" 
                  required 
                  value={date} 
                  onChange={(e) => setDate(e.target.value)} 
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
                  value={budget} 
                  onChange={(e) => setBudget(e.target.value)} 
                  placeholder="e.g. 10000"
                />
              </div>
              <div className="form-group">
                <label>Format</label>
                <select 
                  className="form-control" 
                  value={mode} 
                  onChange={(e) => setMode(e.target.value as any)}
                >
                  <option value="solo">Single (Looking for 1 partner)</option>
                  <option value="group">Group (Looking for multiple travelers)</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea 
                className="form-control" 
                rows={3} 
                value={desc} 
                onChange={(e) => setDesc(e.target.value)} 
                placeholder="Itinerary, vehicle pooling arrangements, preferences"
              />
            </div>

            <div className="form-group" style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', marginTop: '1.5rem' }}>
              <input 
                type="checkbox" 
                id="agreePost" 
                style={{ marginTop: '0.3rem' }} 
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
              />
              <label htmlFor="agreePost" style={{ fontSize: '0.85rem', fontWeight: 'normal', color: 'var(--text-secondary)' }}>
                I agree to share the above details. I understand Traveler Connect is not liable for our offline journey safety and is purely a matchmaking site.
              </label>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
              Publish Traveler Listing
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
