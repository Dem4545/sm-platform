import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';
import { redirect, useRouter } from 'next/navigation';

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<'sponsor' | 'security' | null>(null);
  const router = useRouter();

  useEffect(() => {
    async function checkRole() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          redirect('/login');
          return;
        }

        const { data: profile, error } = await supabase
          .from('users')
          .select('role')
          .eq('id', user.id)
          .single();

        if (error) throw error;
        setRole(profile.role as 'sponsor' | 'security');
      } catch (err) {
        console.error('Error fetching user role:', err);
        redirect('/login');
      } finally {
        setLoading(false);
      }
    }

    checkRole();
  }, []);

  if (loading) {
    return <div className="flex min-h-[20vh] items-center justify-center">Loading...</div>;
  }

  // Redirect based on role
  if (role === 'sponsor') {
    redirect('/requests/new');
  } else if (role === 'security') {
    redirect('/requests');
  }

  // Fallback (should not reach here)
  return <div>Redirecting...</div>;
}