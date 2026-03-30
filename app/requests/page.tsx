import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';
import { redirect, useRouter } from 'next/navigation';

export default function RequestsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requests, setRequests] = useState<Array<any>>([]);
  const [role, setRole] = useState<'sponsor' | 'security' | null>(null);
  const router = useRouter();

  useEffect(() => {
    async function loadData() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          redirect('/login');
          return;
        }

        // Get user role
        const { data: profile, error: profileError } = await supabase
          .from('users')
          .select('role')
          .eq('id', user.id)
          .single();

        if (profileError) throw profileError;
        setRole(profile.role as 'sponsor' | 'security');

        // If sponsor, redirect to new request page (shouldn't happen due to middleware, but just in case)
        if (profile.role === 'sponsor') {
          redirect('/requests/new');
          return;
        }

        // Load all requests for security personnel
        const { data: requestsData, error: requestsError } = await supabase
          .from('visitor_requests')
          .select(`
            id,
            created_at,
            arrival_datetime,
            visitor_name,
            visitor_company,
            vehicle_model,
            vehicle_color,
            vehicle_plate,
            duration_days,
            status,
            reviewed_at,
            users!visitor_requests_sponsor_id_fkey (
              full_name,
              contact
            )
          `)
          .order('created_at', { ascending: false });

        if (requestsError) throw requestsError;
        setRequests(requestsData);
      } catch (err) {
        console.error('Error loading requests:', err);
        setError('Failed to load requests. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  // Handle approve/reject actions
  async function handleAction(requestId: string, action: 'approve' | 'reject') {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        redirect('/login');
        return;
      }

      const { error: updateError } = await supabase
        .from('visitor_requests')
        .update({
          status: action === 'approve' ? 'approved' : 'rejected',
          reviewed_by: user.id,
          reviewed_at: new Date().toISOString(),
        })
        .eq('id', requestId);

      if (updateError) throw updateError;

      // Refresh the requests list
      setRequests(prev => prev.map(req => 
        req.id === requestId 
          ? {...req, status: action === 'approve' ? 'approved' : 'rejected', reviewed_by: user.id, reviewed_at: new Date().toISOString()}
          : req
      ));
    } catch (err) {
      console.error('Error updating request:', err);
      setError('Failed to update request. Please try again.');
    }
  }

  if (loading) {
    return <div className="flex min-h-[20vh] items-center justify-center">Loading...</div>;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md space-y-4">
          <h2 className="text-center text-xl font-bold text-gray-900">
            Error Loading Requests
          </h2>
          <p className="text-center text-red-600">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="w-full flex justify-center rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Visitor Requests
          </h1>
          <div className="space-x-3">
            <button
              onClick={() => router.push('/requests/new')}
              className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
            >
              New Request
            </button>
          </div>
        </div>

        {requests.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No visitor requests found.</p>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Arrival Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Visitor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Company
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Vehicle
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Sponsor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Duration
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {requests.map((request: any) => (
                <tr key={request.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(request.arrival_datetime).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {request.visitor_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {request.visitor_company}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {request.vehicle_model} ({request.vehicle_color})<br/>
                    <span className="text-xs text-gray-500">{request.vehicle_plate}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {request.users.full_name}<br/>
                    <span className="text-xs text-gray-500">{request.users.contact}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {request.duration_days} day{request.duration_days !== 1 ? 's' : ''}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${request.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                        request.status === 'approved' ? 'bg-green-100 text-green-800' : 
                        'bg-red-100 text-red-800'}`}>
                      {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {request.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleAction(request.id, 'approve')}
                          className="mr-2 rounded-md bg-green-600 px-2 py-1 text-xs font-semibold text-white hover:bg-green-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleAction(request.id, 'reject')}
                          className="rounded-md bg-red-600 px-2 py-1 text-xs font-semibold text-white hover:bg-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {request.status !== 'pending' && (
                      <span className="text-xs text-gray-500">
                        {request.reviewed_at ? new Date(request.reviewed_at).toLocaleString() : 'Reviewed'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}