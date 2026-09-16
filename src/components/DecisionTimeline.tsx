import React from 'react';
import { TimelineEvent } from '@/lib/types';
import { Lock, Sparkles, CheckCircle2, Clock, Calendar } from 'lucide-react';

interface DecisionTimelineProps {
  events: TimelineEvent[];
}

export default function DecisionTimeline({ events }: DecisionTimelineProps) {
  const sortedEvents = [...events].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  return (
    <div className="relative pl-6 sm:pl-8 space-y-8 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[1px] before:bg-neutral-200 dark:before:bg-neutral-800">
      {sortedEvents.map((event) => {
        const dateObj = new Date(event.date);
        const formattedDate = dateObj.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        });

        let icon = <Clock className="w-3.5 h-3.5 text-neutral-500" />;
        if (event.type === 'locked') {
          icon = <Lock className="w-3.5 h-3.5 text-neutral-800 dark:text-neutral-200" />;
        } else if (event.type === 'reviewed') {
          icon = <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />;
        } else if (event.type === 'created') {
          icon = <Sparkles className="w-3.5 h-3.5 text-neutral-400" />;
        }

        return (
          <div key={event.id} className="relative group">
            {/* Dot / Icon container */}
            <div className="absolute -left-[29px] sm:-left-[37px] top-0.5 w-6 h-6 rounded-full bg-white dark:bg-black border border-neutral-200 dark:border-neutral-700 flex items-center justify-center shadow-sm">
              {icon}
            </div>

            {/* Content card */}
            <div className="space-y-1">
              <div className="flex items-center space-x-2 text-xs font-mono text-neutral-400">
                <span>{formattedDate}</span>
                <span>•</span>
                <span className="uppercase tracking-wider text-neutral-500 font-medium">
                  {event.type}
                </span>
              </div>

              <h4 className="text-base font-semibold text-neutral-900 dark:text-neutral-100 tracking-tight">
                {event.title}
              </h4>

              <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed max-w-2xl">
                {event.summary}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
