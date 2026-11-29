import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { X, ChevronRight } from 'lucide-react';
import type { Project } from '../data/projects';
import { ProjectImage } from './ProjectImage';

export interface ProjectModalProps {
  project: Project;
  onClose: () => void;
  theme?: string;
}

export function ProjectModal({ project, onClose, theme }: ProjectModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // Focus management and escape key listener
  useEffect(() => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [onClose]);

  // Lock body scroll while modal is open
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  return (
    <div 
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-[100] flex items-start justify-center p-4 sm:p-6 md:p-8 pt-28 md:pt-32"
    >
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      
      {/* Modal Content */}
      <motion.div 
        initial={{ opacity: 0, y: 40, scale: 0.95 }} 
        animate={{ opacity: 1, y: 0, scale: 1 }} 
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className={`relative w-full max-w-3xl max-h-[calc(100vh-8rem)] md:max-h-[calc(100vh-10rem)] rounded-[2rem] shadow-2xl overflow-y-auto transition-colors duration-500 focus-visible:outline-none ${
          theme === 'dark' ? 'bg-zinc-950 text-zinc-100 border border-zinc-800/80' : 'bg-white text-slate-800'
        }`}
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {/* Close Button */}
        <button 
          ref={closeButtonRef}
          onClick={onClose}
          aria-label="Close project modal"
          className={`absolute top-6 right-6 w-8 h-8 flex items-center justify-center rounded-full transition-colors z-20 cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none ${
            theme === 'dark' ? 'bg-zinc-900 hover:bg-zinc-800 text-zinc-400' : 'bg-slate-100 hover:bg-slate-200 text-slate-500'
          }`}
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-8 md:p-12">
          <p className={`text-sm font-medium mb-2 ${theme === 'dark' ? 'text-zinc-400' : 'text-slate-600'}`}>{project.category}</p>
          <h2 id="project-modal-title" className={`text-4xl md:text-5xl font-bold tracking-tight mb-10 transition-colors duration-500 ${theme === 'dark' ? 'text-zinc-50' : 'text-slate-900'}`}>{project.title}</h2>
          
          {/* Description */}
          <div className={`rounded-2xl p-6 md:p-8 mb-10 border transition-colors duration-500 ${
            theme === 'dark' ? 'bg-zinc-900/60 border-zinc-800/70' : 'bg-slate-50 border-slate-100'
          }`}>
            <p className={`leading-relaxed text-[17px] mb-8 transition-colors duration-500 ${theme === 'dark' ? 'text-zinc-300' : 'text-slate-700'}`}>
              {project.description}
            </p>
            
            {/* Technologies */}
            <div>
              <p className="text-xs font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-4">Technologies</p>
              <div className="flex flex-wrap gap-2">
                {project.technologies.map(tech => (
                  <span 
                    key={tech} 
                    className={`px-3 py-1.5 border rounded-md text-sm font-medium shadow-sm transition-colors duration-500 ${
                      theme === 'dark' ? 'bg-zinc-950 border-zinc-800 text-zinc-300' : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Links */}
          <div className="mb-10">
            <p className="text-xs font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              Links
            </p>
            <div className="flex flex-col gap-2">
              {project.links.map(link => (
                <a 
                  key={link.label} 
                  href={link.url} 
                  target="_blank" 
                  rel="noreferrer" 
                  className={`flex items-center justify-between p-4 rounded-xl transition-colors group font-medium border focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none ${
                    theme === 'dark' 
                      ? 'bg-zinc-900/60 hover:bg-zinc-900 border-zinc-800 text-zinc-200' 
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-100 text-slate-800'
                  }`}
                >
                  {link.label}
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-colors" />
                </a>
              ))}
            </div>
          </div>

          {/* Screenshots */}
          <div className="w-full flex flex-col gap-6">
            {project.screenshots.map((img, i) => (
              <ProjectImage 
                key={i} 
                src={img} 
                fallbackSrc={project.fallbackScreenshots?.[i]} 
                alt={`${project.title} screenshot ${i+1}`} 
                className={`w-full rounded-2xl shadow-sm border object-cover ${
                  theme === 'dark' ? 'border-zinc-800' : 'border-slate-100'
                }`} 
              />
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default ProjectModal;
