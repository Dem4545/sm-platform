'use client';

import { supabase } from '@/lib/supabase';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const router = useRouter();

  useEffect(() => {
    async function checkRole() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          router.push('/login');
          return;
        }

        const { data: profile, error } = await supabase
          .from('users')
          .select('role')
          .eq('id', user.id)
          .single();

        if (error) throw error;

        if (profile.role === 'sponsor') {
          router.push('/requests/new');
        } else if (profile.role === 'security') {
          router.push('/requests');
        } else {
          router.push('/login');
        }
      } catch (err) {
        console.error('Error fetching user role:', err);
        router.push('/login');
      }
    }

    checkRole();
  }, []);

  return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
}
