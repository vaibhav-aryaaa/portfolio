import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { projectsData, type Project } from '../data/projects';
import { ProjectImage } from './ProjectImage';

export interface ProjectsCarouselProps {
  onSelectProject: (p: Project) => void;
  theme?: string;
}

export function ProjectsCarousel({ onSelectProject, theme }: ProjectsCarouselProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth * 0.8 : scrollLeft + clientWidth * 0.8;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  return (
    <section 
      aria-labelledby="projects-carousel-heading"
      className="w-full flex flex-col items-center mb-6 sm:mb-10 relative"
    >
      <div className="w-full text-left mb-3 sm:mb-6">
        <h2 id="projects-carousel-heading" className={`text-3xl font-bold tracking-tight transition-colors duration-500 ${theme === 'dark' ? 'text-slate-100' : 'text-slate-800'}`}>
          My Projects
        </h2>
      </div>
      
      {/* Carousel Container */}
      <div 
        ref={scrollRef}
        role="region"
        aria-label="Projects list"
        className="w-full flex gap-4 overflow-x-auto snap-x snap-mandatory scrollbar-hide no-scrollbar pt-2 pb-4 sm:pt-4 sm:pb-6 -mx-4 px-4 sm:mx-0 sm:px-0"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {projectsData.map((project) => (
          <button 
            type="button"
            key={project.id}
            onClick={() => onSelectProject(project)}
            aria-label={`View details for ${project.title}: ${project.category}`}
            className="text-left shrink-0 w-[78vw] max-w-72 sm:w-72 h-[min(24rem,52vh)] sm:h-96 bg-slate-900 rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-8 flex flex-col relative overflow-hidden cursor-pointer group snap-center shadow-lg transition-all hover:shadow-xl hover:-translate-y-2 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none border-0"
            style={{ isolation: 'isolate' }}
          >
            {/* Background Image with Overlay */}
            <div className="absolute inset-0 z-0 pointer-events-none">
              <ProjectImage 
                src={project.thumbnail} 
                alt="" 
                width={288}
                height={384}
                className="w-full h-full object-cover opacity-50 group-hover:opacity-70 group-hover:scale-110 transition-all duration-700 ease-out" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent" />
            </div>
            
            {/* Content */}
            <div className="relative z-10 flex flex-col h-full pointer-events-none">
              <p className="text-white/80 text-sm font-medium mb-1 tracking-wide">{project.category}</p>
              <h3 className="text-white text-3xl font-bold tracking-tight">{project.title}</h3>
            </div>
          </button>
        ))}
      </div>

      {/* Navigation Arrows */}
      <div className="flex w-full items-center justify-end gap-3 mt-2 pr-4 sm:pr-0">
        <button 
          type="button"
          onClick={() => scroll('left')} 
          aria-label="Previous projects"
          className={`w-10 h-10 flex items-center justify-center rounded-full border transition-colors shadow-sm cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none ${
            theme === 'dark'
              ? 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-100 border-slate-800/80'
              : 'bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-800 border-transparent'
          }`}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button 
          type="button"
          onClick={() => scroll('right')} 
          aria-label="Next projects"
          className={`w-10 h-10 flex items-center justify-center rounded-full border transition-colors shadow-sm cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none ${
            theme === 'dark'
              ? 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-100 border-slate-800/80'
              : 'bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-800 border-transparent'
          }`}
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </section>
  );
}

export default ProjectsCarousel;
