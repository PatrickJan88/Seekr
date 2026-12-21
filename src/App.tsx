/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, Suspense, lazy } from 'react';
import { toast } from 'sonner';
import { initAuth, googleSignIn, anonymousSignIn } from './lib/firebase';
import { User } from 'firebase/auth';
import { Footer } from './components/Footer';

const Dashboard = lazy(() =>
  import('./components/Dashboard').then((m) => ({ default: m.Dashboard }))
);

import { Github, Linkedin, Info } from 'lucide-react';

import { purgeAllGuestAndLegacyData } from './lib/accountStorage';
import { parseSharedMarketFromUrl, persistPendingSharedMarket } from './lib/marketShare';

const checkIsDemo = () => {
  if (typeof window === 'undefined') return false;
  try {
    const href = window.location.href.toLowerCase();
    const pathname = window.location.pathname.toLowerCase();
    const search = window.location.search.toLowerCase();
    const hash = window.location.hash.toLowerCase();

    return (
      search.includes('demo=true') ||
      search.includes('demo=1') ||
      search.includes('mode=demo') ||
      search.includes('demo') ||
      hash.includes('demo') ||
      pathname === '/demo' ||
      pathname.startsWith('/demo/') ||
      href.includes('demo=true') ||
      href.includes('mode=demo')
    );
  } catch (e) {
    return false;
  }
};

export default function App() {
  const isDemo = checkIsDemo();

  const [needsAuth, setNeedsAuth] = useState(!isDemo);
  const [user, setUser] = useState<User | null>(
    isDemo
      ? ({
          uid: 'demo-user',
          email: 'demo@seekr.app',
          displayName: 'Portfolio Visitor',
          isAnonymous: true,
        } as User)
      : null
  );
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loading, setLoading] = useState(!isDemo);
  const [sharedMarketTarget] = useState(() => parseSharedMarketFromUrl());

  useEffect(() => {
    persistPendingSharedMarket();
  }, []);

  useEffect(() => {
    if (isDemo) {
      setUser({
        uid: 'demo-user',
        email: 'demo@seekr.app',
        displayName: 'Portfolio Visitor',
        isAnonymous: true
      } as User);
      setNeedsAuth(false);
      setLoading(false);
      return;
    }

    const unsubscribe = initAuth(
      (u) => {
        setUser(u);
        setNeedsAuth(false);
        setLoading(false);
      },
      () => {
        purgeAllGuestAndLegacyData();
        setUser(null);
        setNeedsAuth(true);
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, [isDemo]);

  const handleLogin = async (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    setIsLoggingIn(true);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setNeedsAuth(false);
        toast.success('Welcome to Seekr!');
      }
    } catch (err: any) {
      console.error('Login failed:', err);
      if (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request') {
        // User closed the popup, silently ignore and let them try again
        console.log('Login popup closed by user');
      } else if (err.code === 'auth/unauthorized-domain') {
        toast.error('Authentication failed: This domain is not authorized in Firebase. Please go to your Firebase Console -> Authentication -> Settings -> Authorized domains, and add the current URL domain to the list.');
      } else if (err.message?.includes('Database is closing') || err.message?.includes('hidden')) {
        toast.error('Authentication failed because third-party storage is blocked in this preview iframe. Please click "Open in new tab" (the arrow icon at the top right) to log in and use the app.');
      } else {
        toast.error('Login failed: ' + (err.message || 'Unknown error'));
      }
    } finally {
      setIsLoggingIn(false);
    }
  };



  const handleAnonymousLogin = async (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    setIsLoggingIn(true);
    try {
      purgeAllGuestAndLegacyData();
      const result = await anonymousSignIn();
      if (result) {
        setUser(result.user);
        setNeedsAuth(false);
        toast.success('Welcome to Seekr!');
      }
    } catch (err: any) {
      console.error('Anonymous login failed:', err);
      if (err.message?.includes('Database is closing') || err.message?.includes('hidden')) {
        toast.error('Authentication failed because third-party storage is blocked in this preview iframe. Please click "Open in new tab" (the arrow icon at the top right) to log in and use the app.');
      } else {
        toast.error('Anonymous login failed: ' + (err.message || 'Unknown error'));
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-[#faf9f7] font-sans text-[#121722]">Loading...</div>;
  }

  if (needsAuth || !user) {
    return (
      <div className="min-h-screen bg-[#faf9f7] font-sans flex flex-col">
        <div className="flex-grow flex items-center justify-center p-6">
          <div className="bg-white p-8 rounded-2xl shadow-2xs max-w-md w-full text-center border border-[#efefef]">
            <img src="/assets/seekr%20logo%201.webp" alt="Seekr Logo" className="h-10 mx-auto mb-4" />
            <p className="text-[#777c86] font-medium mb-6 text-sm">Track, evaluate, and land your next tech or academic role.</p>

            {sharedMarketTarget && (
              <div className="mb-6 px-3.5 py-2.5 rounded-xl bg-[#f5f9ff] border border-[#0068f9]/20 text-xs text-[#121722] leading-relaxed">
                {sharedMarketTarget.jobTitle && sharedMarketTarget.companyName
                  ? `Sign in to view "${sharedMarketTarget.jobTitle}" at ${sharedMarketTarget.companyName} in Job Market.`
                  : 'Sign in to view the shared opportunities in Seekr Job Market.'}
              </div>
            )}
            
            <div className="space-y-3">
              <button onClick={handleLogin} disabled={isLoggingIn} className="w-full flex items-center justify-center gap-3 bg-[#0068f9] hover:bg-[#024bb1] text-white font-medium py-3 px-6 rounded-lg transition-[background-color,transform] duration-150 active:scale-[0.97] shadow-2xs cursor-pointer">
                <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                  <path fill="none" d="M0 0h48v48H0z"></path>
                </svg>
                {isLoggingIn ? 'Signing in...' : 'Sign in with Google'}
              </button>

              <div className="relative group/guest w-full">
                <button 
                  onClick={handleAnonymousLogin} 
                  disabled={isLoggingIn} 
                  className="w-full flex items-center justify-center gap-2 bg-white border border-[#efefef] hover:bg-[#faf9f7] text-[#121722] font-medium py-3 px-6 rounded-lg transition-[background-color,transform] duration-150 active:scale-[0.97] shadow-2xs cursor-pointer"
                >
                  <span>Continue as Guest</span>
                  <span className="inline-flex items-center text-[#9ca3af] group-hover/guest:text-[#121722] transition-colors">
                    <Info size={15} className="shrink-0" />
                  </span>
                </button>
                {/* Information hover tooltip using design system */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 w-64 p-2.5 bg-[#121722] text-white text-xs font-normal leading-relaxed rounded-lg opacity-0 invisible group-hover/guest:opacity-100 group-hover/guest:visible transition-[opacity,visibility] duration-150 z-50 pointer-events-none shadow-xl text-center border border-zinc-700/50">
                  Your account will be automatically deleted if you remain inactive for more than 30 days.
                  <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-[#121722]" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <Footer
          logo={<img src="/assets/seekr%20logo%201.webp" alt="Seekr Logo" className="h-6" />}
          brandName=""
          socialLinks={[
            { icon: <Github size={18} />, href: "https://github.com/PatrickJan88/Seekr/blob/main/README.md", label: "GitHub" },
            { icon: <Linkedin size={18} />, href: "https://www.linkedin.com/in/pofei-r-79586395", label: "LinkedIn" },
            { icon: <img src="/assets/logo%20pofei.svg" alt="Pofei Logo" className="w-[18px] h-[18px]" />, href: "https://pofeiportfolio.vercel.app/", label: "Portfolio" }
          ]}
          mainLinks={[]}
          legalLinks={[]}
          copyright={{
            text: "Disclaimer: This is an AI-generated coding project created solely for research and demonstration purposes. It is not a commercial product, and is not affiliated with any existing companies or trademarks utilizing the \"Seekr\" name.",
          }}
        />
      </div>
    );
  }

  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-[#faf9f7] font-sans text-[#121722]">Loading workspace...</div>}>
      <Dashboard isDemo={isDemo} />
    </Suspense>
  );
}
