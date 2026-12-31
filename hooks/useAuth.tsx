import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Profile, UserRole } from '../lib/types';

interface AuthContextValue {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (params: {
    email: string;
    password: string;
    fullName: string;
    lastName: string;
    firstName: string;
    middleInitial: string;
    phone: string;
    role: UserRole;
  }) => Promise<string | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadProfile(userId: string) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    if (data) setProfile(data as Profile);
  }

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session?.user) loadProfile(data.session.user.id);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      if (next?.user) loadProfile(next.user.id);
      else setProfile(null);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  async function signIn(email: string, password: string): Promise<string | null> {
    if (!isSupabaseConfigured) return 'Configure Supabase keys in .env first.';
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    return error ? error.message : null;
  }

  async function signUp(params: {
    email: string;
    password: string;
    fullName: string;
    lastName: string;
    firstName: string;
    middleInitial: string;
    phone: string;
    role: UserRole;
  }): Promise<string | null> {
    if (!isSupabaseConfigured) return 'Configure Supabase keys in .env first.';
    const mi = params.middleInitial.replace(/[^a-zA-Z]/g, '').slice(0, 1).toUpperCase();
    const { data, error } = await supabase.auth.signUp({
      email: params.email.trim(),
      password: params.password,
      options: {
        data: {
          full_name: params.fullName.trim(),
          last_name: params.lastName.trim(),
          first_name: params.firstName.trim(),
          middle_initial: mi,
          phone: params.phone.trim(),
          role: params.role,
        },
      },
    });
    if (error) return error.message;
    if (data.user) {
      const nextProfile: Profile = {
        id: data.user.id,
        full_name: params.fullName.trim(),
        last_name: params.lastName.trim(),
        first_name: params.firstName.trim(),
        middle_initial: mi || null,
        phone: params.phone.trim(),
        role: params.role,
      };
      const { error: upsertErr } = await supabase.from('profiles').upsert(nextProfile);
      // Fallback if DB columns haven't been altered yet
      if (upsertErr) {
        await supabase.from('profiles').upsert({
          id: data.user.id,
          full_name: nextProfile.full_name,
          phone: nextProfile.phone,
          role: nextProfile.role,
        });
      }
      setProfile(nextProfile);
    }
    return null;
  }

  async function signOut() {
    if (!isSupabaseConfigured) return;
    await supabase.auth.signOut();
    setProfile(null);
  }

  return (
    <AuthContext.Provider
      value={{ session, profile, loading, signIn, signUp, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
