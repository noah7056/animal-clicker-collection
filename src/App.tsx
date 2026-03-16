import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { MousePointerClick, Loader2, Database, Github } from 'lucide-react';

// TODO: User needs to provide these from Supabase dashboard
const supabaseUrl = 'https://ausyidhjrelmwhmgwqtf.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF1c3lpZGhqcmVsbXdobWd3cXRmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM2NzEzMTcsImV4cCI6MjA4OTI0NzMxN30.3qaOOP6PHo2tIps_BkjfVbDOjmd7f85o5a_3-ehrAVk';

// Initialize Supabase conditionally to avoid crashing immediately if not set up
const supabase = createClient(supabaseUrl, supabaseKey);

function App() {
  const [count, setCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCount();
  }, []);

  const fetchCount = async () => {
    if (!supabase) {
      setError('Supabase credentials not configured. Please see Supabase_Setup_Instructions.md.');
      setIsLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('counter')
        .select('count')
        .eq('id', 1)
        .single();

      if (error) throw error;
      if (data) setCount(data.count);
    } catch (err: any) {
      console.error('Error fetching count:', err);
      setError('Failed to fetch count. Is the database set up correctly?');
    } finally {
      setIsLoading(false);
    }
  };

  const handleIncrement = async () => {
    if (!supabase || isUpdating) return;

    setIsUpdating(true);
    // Optimistic UI update
    const newCount = count + 1;
    setCount(newCount);

    try {
      const { error } = await supabase
        .from('counter')
        .update({ count: newCount })
        .eq('id', 1);

      if (error) {
        throw error;
      }
    } catch (err: any) {
      console.error('Error updating count:', err);
      // Revert optimistic update on failure
      setCount(count);
      setError('Failed to update counter.');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center relative overflow-hidden font-sans">
      {/* Dynamic Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-600/30 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/30 blur-[120px] rounded-full pointer-events-none"></div>

      {/* Header */}
      <header className="w-full max-w-5xl p-6 flex justify-between items-center z-10 glass rounded-b-3xl mb-12">
        <div className="flex items-center gap-3">
          <div className="bg-primary-500/20 p-2 rounded-xl border border-primary-500/30">
            <MousePointerClick className="w-6 h-6 text-primary-400" />
          </div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            Animal Clicker
          </h1>
        </div>
        <div className="flex gap-4">
           <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full hover:bg-white/10 transition-colors">
            <Github className="w-5 h-5 text-slate-300" />
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center z-10 w-full max-w-lg p-6">
        
        {error && (
          <div className="mb-8 p-4 glass border-red-500/30 bg-red-500/10 rounded-2xl flex items-start gap-3 w-full animate-in fade-in slide-in-from-top-4">
            <Database className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div className="text-sm text-red-200">
              <p className="font-semibold mb-1">Database Connection Error</p>
              <p>{error}</p>
            </div>
          </div>
        )}

        <div className="glass p-12 rounded-3xl w-full flex flex-col items-center relative group">
           <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
          
          <div className="text-slate-400 uppercase tracking-widest text-sm font-semibold mb-4">
            Global Clicks
          </div>
          
          {isLoading ? (
            <div className="h-24 flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
            </div>
          ) : (
            <div className="text-7xl font-black tracking-tighter text-white mb-12 tabular-nums">
              {count.toLocaleString()}
            </div>
          )}

          <button
            onClick={handleIncrement}
            disabled={isLoading || !supabase}
            className={`
              relative group overflow-hidden rounded-full font-bold text-xl px-12 py-6 
              transition-all duration-300 transform outline-none
              ${(!supabase || isLoading) 
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                : 'bg-primary-600 hover:bg-primary-500 hover:scale-105 active:scale-95 text-white shadow-[0_0_40px_-10px_rgba(124,58,237,0.5)] hover:shadow-[0_0_60px_-15px_rgba(124,58,237,0.7)]'
              }
            `}
          >
            {/* Button Inner Glow */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-active:opacity-100 transition-opacity"></div>
            
            <span className="relative z-10 flex items-center gap-3">
              <MousePointerClick className="w-6 h-6" />
              Click Me!
            </span>
          </button>
        </div>

      </main>

      {/* Footer */}
      <footer className="w-full text-center p-6 text-slate-500 text-sm z-10">
        Animal Clicker - Powered by React & Supabase
      </footer>
    </div>
  );
}

export default App;
