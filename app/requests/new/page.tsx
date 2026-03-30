'use client';

import { supabase } from '@/lib/supabase';
import { useState } from 'react';
import { redirect, useRouter } from 'next/navigation';

export default function NewRequestPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);
  const [formData, setFormData] = useState({
    arrival_datetime: '',
    visitor_name: '',
    visitor_company: '',
    vehicle_model: '',
    vehicle_color: '',
    vehicle_plate: '',
    duration_days: 1,
  });
  const [sponsorInfo, setSponsorInfo] = useState<{ full_name: string; contact: string } | null>(null);

  const router = useRouter();

  // Fetch sponsor info on mount
  async function loadSponsorInfo() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        redirect('/login');
        return;
      }

      const { data: profile, error } = await supabase
        .from('users')
        .select('full_name, contact')
        .eq('id', user.id)
        .single();

      if (error) throw error;
      setSponsorInfo(profile);
    } catch (err) {
      console.error('Error loading sponsor info:', err);
      setError('Failed to load profile. Please try again.');
    }
  }

  // Handle form input change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseInt(value) || 1 : value,
    }));
  };

  // Handle form submit
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        redirect('/login');
        return;
      }

      const { error: insertError } = await supabase
        .from('visitor_requests')
        .insert({
          arrival_datetime: formData.arrival_datetime,
          visitor_name: formData.visitor_name,
          visitor_company: formData.visitor_company,
          vehicle_model: formData.vehicle_model,
          vehicle_color: formData.vehicle_color,
          vehicle_plate: formData.vehicle_plate,
          sponsor_id: user.id,
          duration_days: formData.duration_days,
        });

      if (insertError) throw insertError;

      setSuccess(true);
      // Reset form after successful submission
      setFormData({
        arrival_datetime: '',
        visitor_name: '',
        visitor_company: '',
        vehicle_model: '',
        vehicle_color: '',
        vehicle_plate: '',
        duration_days: 1,
      });
    } catch (err) {
      console.error('Error submitting request:', err);
      setError('Failed to submit request. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  // Initial load
  if (!sponsorInfo) {
    loadSponsorInfo();
  }

  if (loading && !sponsorInfo) {
    return <div className="flex min-h-[20vh] items-center justify-center">Loading...</div>;
  }

  if (!sponsorInfo) {
    return <div className="p-4">Loading sponsor info...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-xl mx-auto">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">
          New Visitor Request
        </h1>

        {success && (
          <div className="mb-4 p-4 bg-green-50 border-l-4 border-green-500 text-green-700">
            Request submitted successfully!
          </div>
        )}

        {error && (
          <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-500 text-red-700">
            {error}
          </div>
        )}

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="arrival_datetime" className="block text-sm font-medium text-gray-700 mb-1">
              Arrival Date and Time
            </label>
            <input
              id="arrival_datetime"
              name="arrival_datetime"
              type="datetime-local"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              value={formData.arrival_datetime}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="visitor_name" className="block text-sm font-medium text-gray-700 mb-1">
              Visitor Full Name
            </label>
            <input
              id="visitor_name"
              name="visitor_name"
              type="text"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              value={formData.visitor_name}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="visitor_company" className="block text-sm font-medium text-gray-700 mb-1">
              Visitor Company
            </label>
            <input
              id="visitor_company"
              name="visitor_company"
              type="text"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              value={formData.visitor_company}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="vehicle_model" className="block text-sm font-medium text-gray-700 mb-1">
              Vehicle Model
            </label>
            <input
              id="vehicle_model"
              name="vehicle_model"
              type="text"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              value={formData.vehicle_model}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="vehicle_color" className="block text-sm font-medium text-gray-700 mb-1">
              Vehicle Color
            </label>
            <input
              id="vehicle_color"
              name="vehicle_color"
              type="text"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              value={formData.vehicle_color}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="vehicle_plate" className="block text-sm font-medium text-gray-700 mb-1">
              Vehicle Plate Number
            </label>
            <input
              id="vehicle_plate"
              name="vehicle_plate"
              type="text"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              value={formData.vehicle_plate}
              onChange={handleChange}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="sponsor_name" className="block text-sm font-medium text-gray-700 mb-1">
              Sponsor Name (auto-filled)
            </label>
            <input
              id="sponsor_name"
              type="text"
              value={sponsorInfo.full_name}
              readOnly
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 bg-gray-100"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="sponsor_contact" className="block text-sm font-medium text-gray-700 mb-1">
              Sponsor Contact (auto-filled)
            </label>
            <input
              id="sponsor_contact"
              type="text"
              value={sponsorInfo.contact}
              readOnly
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 bg-gray-100"
            />
          </div>

          <div>
            <label htmlFor="duration_days" className="block text-sm font-medium text-gray-700 mb-1">
              Days (max 30)
            </label>
            <input
              id="duration_days"
              name="duration_days"
              type="number"
              min="1"
              max="30"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              value={formData.duration_days}
              onChange={handleChange}
            />
          </div>

          <div className="flex items-center justify-between">
            <button
              type="submit"
              disabled={loading}
              className="flex w-full justify-center rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          All fields are required. Duration must be between 1 and 30 days.
        </p>
      </div>
    </div>
  );
}