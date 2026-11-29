import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { ArrowRight, Info, Briefcase, Code2, UserPlus, User, FileText, X, Sun, Moon } from 'lucide-react';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring, type MotionValue } from 'framer-motion';
import type { Project } from './data/projects';
import { skillsData } from './data/skills';
import { AnimatedPlaceholderInput } from './components/AnimatedPlaceholderInput';
import { useModalA11y } from './hooks/useModalA11y';

const FluidCursor = lazy(() => import('./components/FluidCursor'));
const ExperienceTimeline = lazy(() => import('./components/ExperienceTimeline'));
const ProjectsCarousel = lazy(() => import('./components/ProjectsCarousel'));
const ProjectModal = lazy(() => import('./components/ProjectModal'));

type ViewState = 'landing' | 'chat';
export type MessageOrigin = 'typed' | 'chip' | 'skill';
export type MessageStatus = 'pending' | 'done' | 'error';
export type MessageIntent = 'projects' | 'skills' | 'resume' | 'general' | 'me' | 'contact';

interface ChatMessage {
  id: string;
  query: string;
  status: MessageStatus;
  type: MessageIntent;
  title?: string;
  ai_text?: string;
  provider?: string;
  origin?: MessageOrigin;
  isThemeCommand?: boolean;
}

function MemojiAvatar({ type, className = "" }: { type: 'landing' | 'chat'; className?: string }) {
  const [hasError, setHasError] = useState(false);
  
  const fallbackEmoji = type === 'landing' ? '🙋🏽‍♂️' : '👨🏽‍💻';
  const avifSrc = type === 'landing' ? '/assets/memoji/landing-340.avif' : '/assets/memoji/chat-340.avif';
  const webpSrc = type === 'landing' ? '/assets/memoji/landing-340.webp' : '/assets/memoji/chat-340.webp';
  const imgSrc = type === 'landing' ? '/assets/memoji/landing.png' : '/assets/memoji/chat.png';
  
  if (hasError) {
    return <span className={`${className} flex items-center justify-center`} aria-hidden="true">{fallbackEmoji}</span>;
  }
  
  return (
    <picture className={`${className} flex items-center justify-center`}>
      <source type="image/avif" srcSet={avifSrc} />
      <source type="image/webp" srcSet={webpSrc} />
      <img 
        src={imgSrc} 
        alt={type === 'landing' ? "Vaibhav Arya Memoji" : "Chat Memoji"} 
        width={type === 'landing' ? 96 : 40}
        height={type === 'landing' ? 96 : 40}
        decoding="async"
        fetchPriority={type === 'landing' ? 'high' : 'auto'}
        className="w-full h-full object-contain"
        onError={() => setHasError(true)}
      />
    </picture>
  );
}

function ProfileImage({ className = "" }: { className?: string }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  
  if (hasError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-zinc-800 dark:to-zinc-900">
        <img 
          src="/assets/memoji/landing.png" 
          alt="Vaibhav Arya" 
          width={224}
          height={224}
          decoding="async"
          className="w-2/3 h-2/3 object-contain" 
        />
      </div>
    );
  }
  
  return (
    <div className="relative w-full h-full overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200 dark:from-zinc-800 dark:to-zinc-900 flex items-center justify-center">
      {/* Neutral placeholder until loaded */}
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-zinc-800 dark:to-zinc-900 animate-pulse">
          <img 
            src="/assets/memoji/landing.png" 
            alt="" 
            aria-hidden="true"
            width={120}
            height={120}
            decoding="async"
            className="w-1/2 h-1/2 object-contain opacity-40" 
          />
        </div>
      )}
      <picture className="w-full h-full">
        <source type="image/webp" srcSet="/assets/me/profile.webp" />
        <img 
          src="/assets/me/profile.jpg" 
          alt="Vaibhav Arya" 
          width={224}
          height={224}
          decoding="async"
          fetchPriority="high"
          className={`${className} transition-opacity duration-300 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
          onLoad={() => setIsLoaded(true)}
          onError={() => setHasError(true)}
        />
      </picture>
    </div>
  );
}

function isSafeUrl(url: string): boolean {
  const trimmed = url.trim().toLowerCase();
  return trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('mailto:');
}

function parseInlineTokens(text: string): React.ReactNode[] {
  if (!text) return [];

  // Match markdown links [text](url), bold text **...**, bare URLs http(s)://..., or inline code `...`
  const regex = /(\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)|\*\*[^*]+(?:\*\*|$)|https?:\/\/[^\s]+|`[^`]+`)/g;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];

    // 1. Markdown link [text](url)
    if (token.startsWith('[') && match[2] && match[3]) {
      const linkText = match[2];
      const linkUrl = match[3];
      if (isSafeUrl(linkUrl)) {
        const isMailto = linkUrl.trim().toLowerCase().startsWith('mailto:');
        nodes.push(
          <a
            key={`md-link-${match.index}`}
            href={linkUrl.trim()}
            target={isMailto ? undefined : "_blank"}
            rel={isMailto ? undefined : "noopener noreferrer"}
            className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline break-all font-semibold"
          >
            {linkText}
          </a>
        );
      } else {
        // Disallow unsafe schemes (e.g. javascript:) by falling back to safe plain text
        nodes.push(token);
      }
    }
    // 2. Bold text **...** (which might wrap a URL or markdown link)
    else if (token.startsWith('**')) {
      const content = token.endsWith('**') && token.length >= 4 
        ? token.slice(2, -2) 
        : token.slice(2);

      // Check if bold wraps a bare URL: **https://...**
      if (content.startsWith('http://') || content.startsWith('https://')) {
        let cleanUrl = content;
        let trailing = '';
        const trailingMatch = content.match(/[.,;:!?)]+$/);
        if (trailingMatch) {
          cleanUrl = content.slice(0, -trailingMatch[0].length);
          trailing = trailingMatch[0];
        }
        nodes.push(
          <strong key={`bold-${match.index}`} className="font-semibold text-slate-900 dark:text-white">
            <a
              href={cleanUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline break-all"
            >
              {cleanUrl}
            </a>
            {trailing}
          </strong>
        );
      }
      // Check if bold wraps a markdown link: **[text](url)**
      else {
        const innerMdLink = content.match(/^\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)$/);
        if (innerMdLink && isSafeUrl(innerMdLink[2])) {
          const isMailto = innerMdLink[2].trim().toLowerCase().startsWith('mailto:');
          nodes.push(
            <strong key={`bold-${match.index}`} className="font-semibold text-slate-900 dark:text-white">
              <a
                href={innerMdLink[2].trim()}
                target={isMailto ? undefined : "_blank"}
                rel={isMailto ? undefined : "noopener noreferrer"}
                className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline break-all"
              >
                {innerMdLink[1]}
              </a>
            </strong>
          );
        } else {
          nodes.push(
            <strong key={`bold-${match.index}`} className="font-semibold text-slate-900 dark:text-white">
              {content}
            </strong>
          );
        }
      }
    }
    // 3. Bare URL
    else if (token.startsWith('http://') || token.startsWith('https://')) {
      let cleanUrl = token;
      let trailing = '';
      const trailingMatch = token.match(/[.,;:!?)]+$/);
      if (trailingMatch) {
        cleanUrl = token.slice(0, -trailingMatch[0].length);
        trailing = trailingMatch[0];
      }
      nodes.push(
        <React.Fragment key={`link-${match.index}`}>
          <a 
            href={cleanUrl} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline break-all font-semibold"
          >
            {cleanUrl}
          </a>
          {trailing}
        </React.Fragment>
      );
    }
    // 4. Inline code
    else if (token.startsWith('`') && token.endsWith('`') && token.length >= 2) {
      nodes.push(
        <code 
          key={`code-${match.index}`}
          className="px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 font-mono text-xs font-semibold text-pink-600 dark:text-pink-400"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else {
      nodes.push(token);
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function SafeMarkdown({ text }: { text: string }) {
  if (!text) return null;

  const lines = text.split('\n');
  const blocks: React.ReactNode[] = [];
  let currentListItems: string[] = [];
  let blockIndex = 0;

  const flushList = () => {
    if (currentListItems.length > 0) {
      const items = [...currentListItems];
      currentListItems = [];
      blocks.push(
        <ul key={`list-${blockIndex++}`} className="list-disc pl-5 my-2 space-y-1">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {parseInlineTokens(item)}
            </li>
          ))}
        </ul>
      );
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const bulletMatch = line.match(/^[\s]*[-*]\s+(.*)$/);
    if (bulletMatch) {
      currentListItems.push(bulletMatch[1]);
    } else {
      flushList();
      const trimmed = line.trim();
      if (trimmed) {
        blocks.push(
          <p key={`p-${blockIndex++}`} className="my-1.5 first:mt-0 last:mb-0 leading-relaxed">
            {parseInlineTokens(line)}
          </p>
        );
      }
    }
  }
  flushList();

  return <div className="space-y-1 text-[15px] leading-relaxed">{blocks}</div>;
}

interface StreamingTextProps {
  text: string;
}

function StreamingText({ text }: StreamingTextProps) {
  const prefersReducedMotion = typeof window !== 'undefined' && 
    window.matchMedia && 
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [prevText, setPrevText] = useState(text);
  const [displayedLength, setDisplayedLength] = useState<number>(() => {
    return prefersReducedMotion ? text.length : 0;
  });

  if (text !== prevText) {
    setPrevText(text);
    setDisplayedLength(prefersReducedMotion ? text.length : 0);
  }

  const isComplete = displayedLength >= text.length;

  useEffect(() => {
    if (prefersReducedMotion) return;

    // Fast streaming capped at ~1.5 - 2.0s duration for any answer length
    const intervalTime = 25;
    const totalSteps = 45;
    const stepSize = Math.max(1, Math.ceil(text.length / totalSteps));

    const timer = setInterval(() => {
      setDisplayedLength(prev => {
        const next = prev + stepSize;
        if (next >= text.length) {
          clearInterval(timer);
          return text.length;
        }
        return next;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, [text, prefersReducedMotion]);

  const handleFinish = () => {
    if (!isComplete) {
      setDisplayedLength(text.length);
    }
  };

  const visibleText = isComplete ? text : text.slice(0, displayedLength);

  return (
    <div 
      onClick={handleFinish} 
      title={isComplete ? undefined : "Click to display immediately"}
      className={!isComplete ? "cursor-pointer select-text" : "select-text"}
    >
      <SafeMarkdown text={visibleText} />
    </div>
  );
}

function parseThemeCommand(query: string): 'dark' | 'light' | null {
  const q = query.trim();

  // "turn off dark mode" -> light; "turn off light mode" -> dark
  const turnOffMatch = q.match(/^(?:please\s+)?(?:can\s+you\s+)?(?:turn\s+off|disable)\s+(?:the\s+)?(dark|light)(?:\s+mode)?(?:\s+please)?[.!?]?$/i);
  if (turnOffMatch) {
    const mentioned = turnOffMatch[1].toLowerCase();
    return mentioned === 'dark' ? 'light' : 'dark';
  }

  // "turn on dark mode", "switch to dark mode", "enable dark mode", etc.
  const turnOnMatch = q.match(/^(?:please\s+)?(?:can\s+you\s+)?(?:turn\s+on|enable|switch\s+to|go|use|activate)\s+(?:the\s+)?(dark|light)(?:\s+mode)?(?:\s+please)?[.!?]?$/i);
  if (turnOnMatch) {
    return turnOnMatch[1].toLowerCase() as 'dark' | 'light';
  }

  // Bare "dark mode", "light mode", "dark mode please", "light mode please"
  const bareMatch = q.match(/^(?:please\s+)?(dark|light)\s+mode(?:\s+please)?[.!?]?$/i);
  if (bareMatch) {
    return bareMatch[1].toLowerCase() as 'dark' | 'light';
  }

  return null;
}

export default function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewState, setViewState] = useState<ViewState>('landing');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [typingStatus, setTypingStatus] = useState<'thinking' | 'waking'>('thinking');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('theme');
      return (saved === 'dark' || saved === 'light') ? saved : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('theme', theme);
    } catch {
      // Ignore storage write errors (e.g. private mode quota)
    }
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
    }
  }, [theme]);

  const handleQuery = async (
    query: string, 
    typeHint: MessageIntent = 'general',
    originHint: MessageOrigin = 'typed'
  ) => {
    const q = query.trim();
    if (!q || isTyping) return;

    if (viewState === 'landing') {
      setViewState('chat');
    }

    // Abort previous in-flight request if any
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    // Strict theme command detection
    const targetTheme = parseThemeCommand(q);
    if (targetTheme) {
      setTheme(targetTheme);
      
      const themeMsg: ChatMessage = {
        id: Date.now().toString(),
        query: q,
        status: 'done',
        type: 'general',
        title: "Theme Switch",
        ai_text: `Sure! I have switched the portfolio theme to ${targetTheme} mode.`,
        isThemeCommand: true,
        origin: originHint
      };
      setChatHistory(prev => [...prev, themeMsg]);
      return;
    }

    const turnId = Date.now().toString();
    const pendingMsg: ChatMessage = {
      id: turnId,
      query: q,
      status: 'pending',
      type: typeHint,
      title: "Query",
      origin: originHint
    };

    setChatHistory(prev => [...prev, pendingMsg]);
    setIsTyping(true);
    setTypingStatus('thinking');

    const wakingTimer = setTimeout(() => {
      setTypingStatus('waking');
    }, 4000);

    let timedOut = false;
    const timeoutTimer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 35000);

    try {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        throw new Error('OFFLINE');
      }

      const isProd = import.meta.env.PROD;
      const envApiUrl = import.meta.env.VITE_API_URL;
      if (isProd && !envApiUrl) {
        console.error("[Config Error] VITE_API_URL is missing in production environment. Please configure VITE_API_URL in your hosting platform.");
        throw new Error('MISSING_API_URL');
      }

      const effectiveApiUrl = envApiUrl || 'http://localhost:8000';

      // History payload: only done non-theme turns with ai_text, last 10 turns (F1)
      const historyPayload = chatHistory
        .filter(msg => msg.status === 'done' && msg.ai_text && !msg.isThemeCommand)
        .slice(-10)
        .flatMap(msg => [
          { role: 'user', content: msg.query },
          { role: 'assistant', content: msg.ai_text as string }
        ]);

      const minDelayPromise = new Promise(resolve => setTimeout(resolve, 600));

      let response: Response | null = null;
      let lastError: unknown = null;

      // Auto-retry once on 5xx or connection error (F5)
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          response = await fetch(`${effectiveApiUrl}/api/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: q, history: historyPayload }),
            signal: controller.signal
          });

          if (response.status >= 500 && attempt === 0 && !controller.signal.aborted) {
            await new Promise(r => setTimeout(r, 1000));
            continue;
          }
          lastError = null;
          break;
        } catch (err: unknown) {
          lastError = err;
          if (controller.signal.aborted) {
            break;
          }
          if (attempt === 0) {
            await new Promise(r => setTimeout(r, 1000));
            continue;
          }
          break;
        }
      }

      if (controller.signal.aborted) {
        if (timedOut) {
          throw new Error('TIMEOUT');
        }
        return;
      }

      if (lastError) {
        throw lastError;
      }

      if (!response) {
        throw new Error('NO_RESPONSE');
      }

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error('RATE_LIMIT');
        }
        if (response.status >= 500) {
          throw new Error('SERVER_ERROR');
        }
        throw new Error(`HTTP_${response.status}`);
      }

      const [data] = await Promise.all([response.json(), minDelayPromise]);

      if (controller.signal.aborted) return;

      let responseTitle = "Response";
      if (data.intent === 'projects') responseTitle = "My Projects";
      if (data.intent === 'skills') responseTitle = "Skills & Expertise";
      if (data.intent === 'resume') responseTitle = "Professional Experience";
      if (data.intent === 'me') responseTitle = "About Me";
      if (data.intent === 'contact') responseTitle = "Contact";

      setChatHistory(prev => prev.map(msg => {
        if (msg.id === turnId) {
          return {
            ...msg,
            status: 'done',
            type: (data.intent as MessageIntent) || typeHint,
            title: responseTitle,
            ai_text: data.ai_text,
            provider: data.provider
          };
        }
        return msg;
      }));
    } catch (error: unknown) {
      if (controller.signal.aborted && !timedOut) {
        return;
      }

      console.error("Failed to fetch AI response", error);

      let errorAiText = "Sorry, my brain is currently offline. Please try again later.";
      const errMsg = error instanceof Error ? error.message : '';
      if ((typeof navigator !== 'undefined' && !navigator.onLine) || errMsg === 'OFFLINE') {
        errorAiText = "You appear to be offline. Please check your internet connection.";
      } else if (timedOut || errMsg === 'TIMEOUT') {
        errorAiText = "Request timed out. The server took too long to respond. Please try again.";
      } else if (errMsg === 'RATE_LIMIT') {
        errorAiText = "Too many requests. Please wait a minute before asking again.";
      } else if (errMsg === 'SERVER_ERROR' || errMsg.includes('Failed to fetch') || errMsg === 'NO_RESPONSE') {
        errorAiText = "I'm having trouble connecting to my brain right now. Please try again in a moment.";
      } else if (errMsg === 'MISSING_API_URL') {
        errorAiText = "Configuration error: Backend API URL is not set. Please configure VITE_API_URL.";
      }

      setChatHistory(prev => prev.map(msg => {
        if (msg.id === turnId) {
          return {
            ...msg,
            status: 'error',
            title: "Error",
            ai_text: errorAiText
          };
        }
        return msg;
      }));
    } finally {
      clearTimeout(wakingTimer);
      clearTimeout(timeoutTimer);
      setIsTyping(false);
      setTypingStatus('thinking');
    }
  };

  return (
    <div className={`min-h-screen relative flex flex-col font-sans transition-colors duration-500 ${
      theme === 'dark' 
        ? 'bg-black text-slate-100' 
        : viewState === 'chat' ? 'bg-white text-slate-800' : 'bg-[#FDFDFD] text-slate-800'
    }`}>
      
      <AnimatePresence>
        {viewState === 'landing' && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}
            className="fixed inset-0 z-0 pointer-events-none"
          >
            <div className={`absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full blur-[120px] transition-colors duration-500 ${theme === 'dark' ? 'bg-purple-900/10' : 'bg-purple-200/40'}`} />
            <div className={`absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full blur-[120px] transition-colors duration-500 ${theme === 'dark' ? 'bg-blue-900/10' : 'bg-blue-200/40'}`} />
            <div className={`absolute top-[20%] right-[10%] w-[30%] h-[30%] rounded-full blur-[100px] transition-colors duration-500 ${theme === 'dark' ? 'bg-orange-900/5' : 'bg-orange-100/40'}`} />
            <div className={`absolute bottom-16 sm:bottom-20 left-1/2 transform -translate-x-1/2 text-[7vw] sm:text-[5.5vw] md:text-[4.5vw] font-bold tracking-tighter whitespace-nowrap select-none transition-colors duration-500 ${
              theme === 'dark' ? 'text-zinc-800/30' : 'text-slate-200/40'
            }`}>
              Think deeply. Build simply.
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="fixed top-0 left-0 right-0 w-full px-6 pt-6 pb-4 flex justify-between items-start z-40 pointer-events-none">
        <AnimatePresence>
          {viewState === 'chat' && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className={`absolute top-0 left-0 right-0 h-40 -z-10 pointer-events-none transition-colors duration-500 ${
                theme === 'dark' 
                  ? 'bg-gradient-to-b from-black via-black/95 to-transparent' 
                  : 'bg-gradient-to-b from-white via-white/95 to-transparent'
              }`}
            />
          )}
        </AnimatePresence>
        <div className="flex-1">
          <AnimatePresence>
            {viewState === 'landing' && (
              <motion.a 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                href="https://drive.google.com/file/d/1qDxHL_Qsl6dEscLk_Ke3iONxXFauhmHu/view?usp=sharing" 
                target="_blank" 
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 backdrop-blur-xl border shadow-[0_8px_32px_rgba(0,0,0,0.05)] px-5 py-2.5 rounded-full text-sm font-medium transition-all pointer-events-auto ${
                  theme === 'dark' 
                    ? 'bg-zinc-900/30 border-zinc-800/50 hover:bg-zinc-800/50 text-zinc-300' 
                    : 'bg-white/30 border-white/50 hover:bg-white/50 text-slate-700'
                }`}
              >
                <div className="w-6 h-6 bg-zinc-800 rounded-full flex items-center justify-center shadow-inner">
                   <FileText className="w-3 h-3 text-white" />
                </div>
                Resume <ArrowRight className="w-3 h-3 ml-1 opacity-70" />
              </motion.a>
            )}
          </AnimatePresence>
        </div>

        <div className="flex-1 flex justify-center pointer-events-auto">
          <AnimatePresence>
            {viewState === 'chat' && (
              <motion.button 
                onClick={() => setViewState('landing')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }}
                aria-label="Return to home landing view"
                className="w-16 h-16 md:w-20 md:h-20 flex items-center justify-center text-4xl md:text-5xl cursor-pointer bg-transparent border-0 outline-none select-none rounded-full focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <MemojiAvatar type="chat" className="w-full h-full" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
        
        <div className="flex-1 flex justify-end items-center gap-2.5 pointer-events-auto">
          <button 
            onClick={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')}
            aria-label={theme === 'light' ? "Switch to dark mode" : "Switch to light mode"}
            className={`p-2.5 rounded-full transition-colors border border-transparent backdrop-blur-xl cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none ${
              theme === 'dark' 
                ? 'hover:bg-white/5 hover:border-zinc-800 text-amber-400' 
                : 'hover:bg-black/5 hover:border-slate-200 text-slate-600'
            }`}
          >
            {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            aria-label="About this portfolio"
            className={`p-2.5 rounded-full transition-colors border border-transparent backdrop-blur-xl cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none ${
              theme === 'dark' 
                ? 'hover:bg-white/5 hover:border-zinc-800 text-zinc-400' 
                : 'hover:bg-black/5 hover:border-slate-200 text-slate-600'
            }`}
          >
            <Info className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center w-full z-10 relative">
        <AnimatePresence mode="wait">
          {viewState === 'landing' ? (
            <LandingView key="landing" onQuery={handleQuery} isTyping={isTyping} theme={theme} />
          ) : (
            <ChatView 
              key="chat" 
              history={chatHistory} 
              onQuery={handleQuery}
              isTyping={isTyping}
              typingStatus={typingStatus}
              onSelectProject={setSelectedProject}
              theme={theme}
            />
          )}
        </AnimatePresence>
      </main>
      
      <InfoModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onContactClick={() => {
          setIsModalOpen(false);
          handleQuery("How can I contact you?", 'contact', 'chip');
        }}
        theme={theme} 
      />
      <Suspense fallback={null}>
        <AnimatePresence>
          {selectedProject && (
            <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} theme={theme} />
          )}
        </AnimatePresence>
      </Suspense>
    </div>
  );
}

function LandingView({ 
  onQuery, 
  isTyping, 
  theme 
}: { 
  onQuery: (q: string, t?: MessageIntent, origin?: MessageOrigin) => void, 
  isTyping: boolean, 
  theme?: string 
}) {
  const [input, setInput] = useState('');
  const [loadCursor, setLoadCursor] = useState(false);

  useEffect(() => {
    // Only load FluidCursor if device has fine pointer (not touch) and doesn't prefer reduced motion
    const hasFinePointer = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(pointer: fine)').matches;
    const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (hasFinePointer && !prefersReducedMotion) {
      if ('requestIdleCallback' in window) {
        const handle = window.requestIdleCallback(() => setLoadCursor(true), { timeout: 2000 });
        return () => window.cancelIdleCallback(handle);
      } else {
        const timer = setTimeout(() => setLoadCursor(true), 800);
        return () => clearTimeout(timer);
      }
    }
  }, []);

  const handleSubmit = () => {
    const q = input.trim();
    if (!q || isTyping) return;
    onQuery(q, 'general', 'typed');
    setInput('');
  };

  return (
    <>
      {loadCursor && (
        <Suspense fallback={null}>
          <FluidCursor />
        </Suspense>
      )}
      <motion.div 
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
        transition={{ duration: 0.4 }}
        className="flex flex-col items-center justify-center w-full max-w-3xl mt-24 md:mt-32 px-4"
      >
        <div className="text-center mb-6">
          <h2 className={`text-2xl sm:text-3xl font-serif italic mb-3 ${theme === 'dark' ? 'text-zinc-300' : 'text-slate-700'}`}>
            Hey, I'm Vaibhav 👋
          </h2>
          <h1 className={`text-5xl sm:text-7xl md:text-8xl font-serif font-bold tracking-tight ${theme === 'dark' ? 'text-zinc-100' : 'text-slate-900'}`}>
            AI Engineer
          </h1>
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="w-24 h-24 mb-8 flex items-center justify-center text-5xl"
        >
          <MemojiAvatar type="landing" className="w-full h-full" />
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="w-full relative max-w-xl mb-10"
        >
          <AnimatedPlaceholderInput 
            id="landing-search-input"
            value={input}
            maxLength={500}
            disabled={isTyping}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            ariaLabel="Ask Vaibhav a question or enter a command"
            className={`w-full backdrop-blur-2xl border shadow-[0_8px_32px_rgba(0,0,0,0.06)] rounded-full py-4 pl-6 pr-14 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all placeholder:text-slate-500 disabled:opacity-60 disabled:cursor-not-allowed ${
              theme === 'dark' 
                ? 'bg-zinc-900/40 border-zinc-800/60 text-zinc-100' 
                : 'bg-white/40 border-white/60 text-slate-800'
            }`}
          />
          <button 
            onClick={handleSubmit}
            disabled={isTyping || !input.trim()}
            aria-label="Send message"
            className="absolute right-2 top-2 bottom-2 aspect-square bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-full flex items-center justify-center text-white transition-colors shadow-md cursor-pointer"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.15 }}
          className="flex flex-wrap justify-center gap-3"
        >
          <LandingPrompt icon={<User className="w-5 h-5 text-teal-600" />} label="Me" onClick={() => onQuery("Tell me about yourself.", 'me', 'chip')} theme={theme} />
          <LandingPrompt icon={<Briefcase className="w-5 h-5 text-emerald-600" />} label="Projects" onClick={() => onQuery("Show me your projects.", 'projects', 'chip')} theme={theme} />
          <LandingPrompt icon={<FileText className="w-5 h-5 text-violet-600" />} label="Experience" onClick={() => onQuery("Tell me about your work experience.", 'resume', 'chip')} theme={theme} />
          <LandingPrompt icon={<Code2 className="w-5 h-5 text-indigo-600" />} label="Skills" onClick={() => onQuery("What are your skills?", 'skills', 'chip')} theme={theme} />
          <LandingPrompt icon={<UserPlus className="w-5 h-5 text-amber-600" />} label="Contact" onClick={() => onQuery("How can I contact you?", 'contact', 'chip')} theme={theme} />
        </motion.div>
      </motion.div>
    </>
  );
}

function LandingPrompt({ icon, label, onClick, theme }: { icon: React.ReactNode, label: string, onClick: () => void, theme?: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-2 backdrop-blur-xl border shadow-[0_8px_32px_rgba(0,0,0,0.04)] px-6 py-3 rounded-2xl hover:scale-105 hover:shadow-[0_8px_32px_rgba(0,0,0,0.08)] transition-all text-sm font-medium cursor-pointer ${
        theme === 'dark' 
          ? 'bg-zinc-900/30 border-zinc-800/50 hover:bg-zinc-800/50 text-zinc-400' 
          : 'bg-white/30 border-white/50 hover:bg-white/60 text-slate-700'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function ChatView({ 
  history, 
  onQuery, 
  isTyping, 
  typingStatus,
  onSelectProject,
  theme
}: { 
  history: ChatMessage[], 
  onQuery: (q: string, t?: MessageIntent, origin?: MessageOrigin) => void, 
  isTyping: boolean, 
  typingStatus: 'thinking' | 'waking',
  onSelectProject: (p: Project) => void,
  theme?: string
}) {
  const [input, setInput] = useState('');
  const activeMessage = history[history.length - 1];

  const handleSubmit = () => {
    const q = input.trim();
    if (!q || isTyping) return;
    onQuery(q, 'general', 'typed');
    setInput('');
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full flex-1 flex flex-col items-center pt-32 pb-6 px-4 relative"
    >
      <div 
        aria-live="polite"
        className="w-full max-w-4xl flex-1 flex flex-col relative z-10 pb-40"
      >
        
        <motion.div 
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="w-full flex justify-end mb-6"
        >
          <div className="bg-blue-600 text-white px-5 py-3 rounded-2xl rounded-br-sm shadow-sm text-[15px] font-medium max-w-[85%] leading-relaxed">
            {activeMessage?.query}
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {isTyping ? (
            <motion.div 
              key="typing"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="w-full flex justify-start mb-6"
            >
              <div className={`flex items-center gap-2.5 px-5 py-4 shadow-sm rounded-2xl rounded-bl-sm w-fit transition-colors duration-500 ${
                theme === 'dark' ? 'bg-zinc-900 border border-zinc-800/80 text-zinc-300' : 'bg-slate-100 text-slate-700'
              }`}>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                {typingStatus === 'waking' && (
                  <span className="text-xs font-medium text-slate-500 dark:text-zinc-400 animate-pulse ml-1">
                    Waking up the server...
                  </span>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="response"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full flex flex-col"
            >
              {activeMessage?.type === 'me' && <MeProfile theme={theme} />}
              {activeMessage?.type === 'projects' && (
                <Suspense fallback={<div className="h-96 w-full flex items-center justify-center text-slate-400">Loading projects...</div>}>
                  <ProjectsCarousel onSelectProject={onSelectProject} theme={theme} />
                </Suspense>
              )}
              {activeMessage?.type === 'resume' && (
                <Suspense fallback={<div className="h-96 w-full flex items-center justify-center text-slate-400">Loading timeline...</div>}>
                  <ExperienceTimeline />
                </Suspense>
              )}
              {activeMessage?.type === 'skills' && activeMessage?.origin !== 'skill' && (
                <SkillsExpertise 
                  onSelectSkill={(skill) => onQuery(`Tell me about your experience with ${skill}.`, 'skills', 'skill')} 
                  theme={theme}
                />
              )}
              {activeMessage?.type === 'contact' && <ContactCard theme={theme} />}

              {activeMessage?.status === 'error' ? (
                <div className="w-full flex justify-start mb-6">
                  <div className={`px-6 py-4 rounded-2xl rounded-bl-sm shadow-sm text-[15px] max-w-[85%] leading-relaxed transition-colors duration-500 ${
                    theme === 'dark' 
                      ? 'bg-zinc-900 text-red-300 border border-red-900/40' 
                      : 'bg-red-50 text-red-700 border border-red-200/60'
                  }`}>
                    <SafeMarkdown text={activeMessage.ai_text || ''} />
                  </div>
                </div>
              ) : activeMessage?.ai_text ? (
                <div className="w-full flex justify-start mb-6">
                  <div className={`px-6 py-4 rounded-2xl rounded-bl-sm shadow-sm text-[15px] max-w-[85%] leading-relaxed transition-colors duration-500 ${
                    theme === 'dark' 
                      ? 'bg-zinc-900 text-zinc-200 border border-zinc-800/80' 
                      : 'bg-slate-100 text-slate-800 border border-slate-200/50'
                  }`}>
                    <StreamingText key={activeMessage.id} text={activeMessage.ai_text} />
                  </div>
                </div>
              ) : null}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div 
        className="fixed bottom-6 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4 flex flex-col items-center z-30"
      >
        <MagnifyingContainer>
          <MagnifyingItem><ChatPrompt icon={<User className="w-3.5 h-3.5 text-teal-600" />} label="Me" onClick={() => onQuery("Tell me about yourself.", 'me', 'chip')} theme={theme} /></MagnifyingItem>
          <MagnifyingItem><ChatPrompt icon={<Briefcase className="w-3.5 h-3.5 text-emerald-600" />} label="Projects" onClick={() => onQuery("Show me your projects.", 'projects', 'chip')} theme={theme} /></MagnifyingItem>
          <MagnifyingItem><ChatPrompt icon={<FileText className="w-3.5 h-3.5 text-violet-600" />} label="Experience" onClick={() => onQuery("Tell me about your work experience.", 'resume', 'chip')} theme={theme} /></MagnifyingItem>
          <MagnifyingItem><ChatPrompt icon={<Code2 className="w-3.5 h-3.5 text-indigo-600" />} label="Skills" onClick={() => onQuery("What are your skills?", 'skills', 'chip')} theme={theme} /></MagnifyingItem>
          <MagnifyingItem><ChatPrompt icon={<UserPlus className="w-3.5 h-3.5 text-amber-600" />} label="Contact" onClick={() => onQuery("How can I contact you?", 'contact', 'chip')} theme={theme} /></MagnifyingItem>
        </MagnifyingContainer>

        <div className="w-full relative px-2">
          <AnimatedPlaceholderInput 
            id="chat-search-input"
            value={input}
            maxLength={500}
            disabled={isTyping}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            ariaLabel="Ask Vaibhav a question or enter a command"
            className={`w-full shadow-[0_8px_32px_rgba(0,0,0,0.06)] border rounded-full py-4 pl-6 pr-14 text-[15px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all placeholder-zinc-400 disabled:opacity-60 disabled:cursor-not-allowed ${
              theme === 'dark' 
                ? 'bg-zinc-900/60 border-zinc-800/80 text-zinc-100' 
                : 'bg-white border-slate-200/60 text-slate-800'
            }`}
          />
          <button 
            onClick={handleSubmit}
            disabled={isTyping || !input.trim()}
            aria-label="Send message"
            className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-full flex items-center justify-center transition-all shadow-md shadow-blue-500/20 cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function ChatPrompt({ icon, label, onClick, theme }: { icon: React.ReactNode, label: string, onClick: () => void, theme?: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-1.5 backdrop-blur-md border shadow-sm px-4 py-2.5 rounded-full transition-colors text-[13px] font-semibold h-full whitespace-nowrap cursor-pointer ${
        theme === 'dark' 
          ? 'bg-zinc-900/40 border-zinc-800/60 hover:bg-zinc-800/60 text-zinc-300' 
          : 'bg-white/40 border-white/60 hover:bg-white/60 text-slate-700'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function MagnifyingContainer({ children }: { children: React.ReactNode }) {
  const mouseX = useMotionValue(Infinity);
  return (
    <motion.div 
      onMouseMove={(e) => mouseX.set(e.pageX)}
      onMouseLeave={() => mouseX.set(Infinity)}
      className="flex overflow-x-auto md:overflow-x-visible flex-nowrap md:flex-wrap justify-start md:justify-center gap-2 mb-4 h-[46px] md:h-[38px] items-center md:items-end pointer-events-auto w-full max-w-full px-4 md:px-0 no-scrollbar"
    >
      {React.Children.map(children, (child) => 
        React.isValidElement(child) ? React.cloneElement(child as React.ReactElement<{ mouseX?: MotionValue<number> }>, { mouseX }) : child
      )}
    </motion.div>
  );
}

function MagnifyingItem({ children, mouseX }: { children: React.ReactNode, mouseX?: MotionValue<number> }) {
  const ref = useRef<HTMLDivElement>(null);
  
  const fallbackMouseX = useMotionValue(Infinity);
  const distance = useTransform(mouseX || fallbackMouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const scaleTarget = useTransform(distance, [-150, 0, 150], [1, 1.35, 1]);
  const scale = useSpring(scaleTarget, { stiffness: 400, damping: 25 });
  
  const marginTarget = useTransform(distance, [-150, 0, 150], [0, 10, 0]);
  const margin = useSpring(marginTarget, { stiffness: 400, damping: 25 });
  
  const zIndex = useTransform(distance, [-150, 0, 150], [0, 50, 0]);

  return (
    <motion.div 
      ref={ref} 
      style={{ scale, marginLeft: margin, marginRight: margin, zIndex }} 
      className="origin-bottom h-full relative"
    >
      {children}
    </motion.div>
  );
}

function InfoModal({ isOpen, onClose, onContactClick, theme }: { isOpen: boolean, onClose: () => void, onContactClick: () => void, theme?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useModalA11y({
    isOpen,
    onClose,
    containerRef,
    initialFocusRef: closeButtonRef,
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <div 
          ref={containerRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="info-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
        >
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/20 backdrop-blur-sm"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", duration: 0.5 }}
            className={`relative w-full max-w-2xl rounded-[2rem] shadow-2xl p-8 md:p-12 overflow-hidden transition-colors duration-500 focus-visible:outline-none ${
              theme === 'dark' ? 'bg-zinc-950 text-zinc-100 border border-zinc-800/80' : 'bg-white text-slate-800'
            }`}
          >
            <div className="flex justify-between items-center mb-8">
              <h2 id="info-modal-title" className={`text-3xl font-bold tracking-tight transition-colors duration-500 ${theme === 'dark' ? 'text-zinc-50' : 'text-slate-900'}`}>Welcome to AI Portfolio</h2>
              <button 
                ref={closeButtonRef}
                onClick={onClose}
                aria-label="Close information modal"
                className={`p-2 rounded-full transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none ${
                  theme === 'dark' ? 'bg-white text-black hover:bg-zinc-200' : 'bg-black text-white hover:bg-zinc-800'
                }`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className={`space-y-6 text-lg leading-relaxed transition-colors duration-500 ${theme === 'dark' ? 'text-zinc-300' : 'text-slate-600'}`}>
              <div>
                <h3 className={`text-xl font-bold mb-2 transition-colors duration-500 ${theme === 'dark' ? 'text-zinc-100' : 'text-slate-900'}`}>What's this?</h3>
                <p>
                  I'm so excited to present my <strong>brand new AI Portfolio.</strong><br/>
                  Whether you're a recruiter, a friend, family member, or just curious, feel free to ask anything you want!
                </p>
              </div>
              <div>
                <h3 className={`text-xl font-bold mb-2 transition-colors duration-500 ${theme === 'dark' ? 'text-zinc-100' : 'text-slate-900'}`}>Why?</h3>
                <p>
                  Traditional portfolios can be limiting.<br/>
                  They can't adapt to every visitor's specific needs.<br/>
                  My portfolio becomes <strong>exactly what you're interested in knowing about me and my work.</strong>
                </p>
              </div>
            </div>
            
            <div className="mt-10 flex flex-col items-center">
              <button 
                onClick={onClose}
                className={`px-8 py-3.5 rounded-full font-medium hover:scale-105 transition-all mb-6 shadow-md cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none ${
                  theme === 'dark' ? 'bg-white text-black hover:bg-zinc-200' : 'bg-black text-white hover:bg-zinc-800'
                }`}
              >
                Start Chatting
              </button>
              <p className="text-sm text-slate-500">
                If you love it, please share it! Feedback is always welcome. <button onClick={onContactClick} className="text-blue-500 hover:underline cursor-pointer border-0 bg-transparent p-0 font-medium inline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500">Contact me.</button>
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function MeProfile({ theme }: { theme?: string }) {
  return (
    <div className="w-full flex flex-col md:flex-row items-center md:items-start gap-8 mb-8">
      {/* Photo */}
      <div className={`w-48 h-48 md:w-56 md:h-56 shrink-0 rounded-[2rem] overflow-hidden shadow-sm border transition-colors duration-500 ${
        theme === 'dark' ? 'bg-zinc-900 border-zinc-800' : 'bg-slate-100 border-slate-200/60'
      }`}>
         <ProfileImage className="w-full h-full object-cover" />
      </div>
      
      {/* Details */}
      <div className="flex-1 flex flex-col text-left">
        <h1 className={`text-4xl font-bold mb-2 transition-colors duration-500 ${theme === 'dark' ? 'text-zinc-100' : 'text-slate-900'}`}>Vaibhav Arya</h1>
        <p className={`mb-4 font-medium transition-colors duration-500 ${theme === 'dark' ? 'text-zinc-400' : 'text-slate-500'}`}>AI Engineer <span className="mx-2">•</span> India</p>
        
        <p className={`leading-relaxed mb-6 transition-colors duration-500 ${theme === 'dark' ? 'text-zinc-300' : 'text-slate-700'}`}>
          Hey 👋<br/>
          I'm Vaibhav, an AI Engineer who builds intelligent products. I enjoy solving real problems, working closely with data and machine learning. I'm especially interested in LLMs, predictive modeling, and modern AI application stacks.
        </p>

        <div className="flex flex-wrap gap-2">
          <span className="bg-blue-600 text-white px-4 py-1.5 rounded-full text-[13px] font-normal shadow-sm">Machine Learning</span>
          <span className="bg-blue-600 text-white px-4 py-1.5 rounded-full text-[13px] font-normal shadow-sm">FastAPI</span>
          <span className="bg-blue-600 text-white px-4 py-1.5 rounded-full text-[13px] font-normal shadow-sm">React</span>
        </div>
      </div>
    </div>
  );
}

function SkillsExpertise({ onSelectSkill, theme }: { onSelectSkill?: (skill: string) => void, theme?: string }) {
  return (
    <div className="w-full flex flex-col items-start mb-12 relative z-10 pt-2">
      <div className="w-full text-left mb-6">
        <h2 className={`text-3xl font-bold tracking-tight transition-colors duration-500 ${
          theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
        }`}>Skills & Expertise</h2>
      </div>
      
      <div className="w-full flex flex-col gap-10">
        {skillsData.map((category) => (
          <div key={category.title} className="w-full flex flex-col items-start">
            <h3 className={`text-xl font-bold mb-4 flex items-center gap-2 transition-colors duration-500 ${
              theme === 'dark' ? 'text-zinc-100' : 'text-slate-900'
            }`}>
              <span className="text-slate-500 font-mono tracking-tighter">{'</>'}</span> {category.title}
            </h3>
            
            <div className="flex flex-wrap gap-2.5">
              {category.skills.map((skill, sIdx) => (
                <motion.button
                  key={skill}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.05, backgroundColor: theme === 'dark' ? '#27272A' : '#000000' }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ delay: sIdx * 0.05 }}
                  onClick={() => onSelectSkill?.(skill)}
                  className={`px-4 py-2 rounded-full text-[13px] font-medium tracking-wide transition-all cursor-pointer shadow-sm border-0 outline-none ${
                    theme === 'dark' ? 'bg-zinc-900 text-zinc-200' : 'bg-[#1A1A1A] text-white'
                  }`}
                >
                  {skill}
                </motion.button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ContactCard({ theme }: { theme?: string }) {
  const socials = [
    { name: 'LinkedIn', url: 'https://www.linkedin.com/in/vaibhav-arya-737772324' },
    { name: 'Github', url: 'https://github.com/vaibhav-aryaaa' },
    { name: 'Discord', url: 'https://discord.com/users/1014795219830583356' },
    { name: 'X', url: 'https://x.com' },
    { name: 'Instagram', url: 'https://instagram.com/vaibhav.aryaa' }
  ];

  return (
    <div className={`w-full border rounded-3xl p-6 md:p-8 mb-6 shadow-sm flex flex-col items-stretch text-left transition-colors duration-500 ${
      theme === 'dark' ? 'bg-zinc-900/60 border-zinc-800/80 text-zinc-100' : 'bg-[#f8f9fa] border-slate-200/60 text-slate-800'
    }`}>
      <div className="flex justify-between items-center mb-4">
        <h2 className={`text-2xl md:text-3xl font-bold tracking-tight transition-colors duration-500 ${theme === 'dark' ? 'text-zinc-100' : 'text-slate-900'}`}>Contacts</h2>
        <span className="text-sm md:text-base text-slate-500 font-medium">@vaibhav.aryaa</span>
      </div>
      
      <hr className={`mb-6 transition-colors duration-500 ${theme === 'dark' ? 'border-zinc-800/60' : 'border-slate-200/80'}`} />
      
      <a 
        href="mailto:vaibhavarya338@gmail.com" 
        className="text-blue-500 hover:text-blue-600 font-normal text-lg md:text-xl mb-6 self-start transition-colors"
      >
        vaibhavarya338@gmail.com
      </a>
      
      <div className="flex flex-wrap gap-2.5">
        {socials.map((social) => (
          <a
            key={social.name}
            href={social.url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-sm font-normal tracking-wide transition-all shadow-sm active:scale-95 cursor-pointer"
          >
            {social.name}
          </a>
        ))}
      </div>
    </div>
  );
}
