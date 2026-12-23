import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { User, Session } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: string | null }>;
}

const AuthCtx = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    // Remove the old, untrusted local admin session.
    localStorage.removeItem('cj_admin_session');

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, currentSession) => {
        if (!mounted) return;
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        setLoading(false);
      }
    );

    supabase.auth.getSession()
      .then(({ data, error }) => {
        if (!mounted) return;
        const currentSession = error ? null : data.session;
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
      })
      .catch(() => {
        if (!mounted) return;
        setSession(null);
        setUser(null);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        return { error: error.message };
      }

      if (!data.session || !data.user) {
        return { error: 'लॉगिन सत्र प्राप्त नहीं हुआ। कृपया दोबारा प्रयास करें।' };
      }

      setSession(data.session);
      setUser(data.user);
      return { error: null };
    } catch {
      return { error: 'लॉगिन करने में त्रुटि। कृपया दोबारा प्रयास करें।' };
    }
  };

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        throw error;
      }
    } finally {
      setUser(null);
      setSession(null);
      localStorage.removeItem('cj_admin_session');
    }
  };

  const resetPassword = async (email: string) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: window.location.origin + '/admin/login',
      });
      return { error: error?.message || null };
    } catch (e: unknown) {
      return {
        error: e instanceof Error ? e.message : 'पासवर्ड रीसेट करने में त्रुटि',
      };
    }
  };

  return (
    <AuthCtx.Provider value={{ user, session, loading, signIn, signOut, resetPassword }}>
      {children}
    </AuthCtx.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthCtx);
  if (!context) throw new Error('useAuth must be inside AuthProvider');
  return context;
};
