import { User, Briefcase, FileText, Code2, UserPlus, type LucideIcon } from 'lucide-react';
import type { MessageIntent } from '../App';

export interface PromptChipConfig {
  label: string;
  query: string;
  intent: MessageIntent;
  icon: LucideIcon;
  iconColor: string;
}

export const PROMPT_CHIPS: PromptChipConfig[] = [
  {
    label: 'Me',
    query: 'Tell me about yourself.',
    intent: 'me',
    icon: User,
    iconColor: 'text-teal-600',
  },
  {
    label: 'Projects',
    query: 'Show me your projects.',
    intent: 'projects',
    icon: Briefcase,
    iconColor: 'text-emerald-600',
  },
  {
    label: 'Experience',
    query: 'Tell me about your work experience.',
    intent: 'resume',
    icon: FileText,
    iconColor: 'text-violet-600',
  },
  {
    label: 'Skills',
    query: 'What are your skills?',
    intent: 'skills',
    icon: Code2,
    iconColor: 'text-indigo-600',
  },
  {
    label: 'Contact',
    query: 'How can I contact you?',
    intent: 'contact',
    icon: UserPlus,
    iconColor: 'text-amber-600',
  },
];
