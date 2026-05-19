"use client"

import { useState } from "react"
import { 
  BookOpen, 
  Video, 
  Code, 
  Trophy, 
  ChevronRight,
  Clock,
  CheckCircle2
} from "lucide-react"
import { cn } from "@/lib/utils"

interface RoadmapItem {
  id: string
  title: string
  description: string
  duration: string
  type: "course" | "project" | "certification" | "practice"
  status: "completed" | "current" | "upcoming"
  resources?: {
    name: string
    url?: string
  }[]
}

interface LearningRoadmapProps {
  items: RoadmapItem[]
}

const typeIcons = {
  course: BookOpen,
  project: Code,
  certification: Trophy,
  practice: Video
}

const typeColors = {
  course: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  project: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  certification: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  practice: "bg-purple-500/20 text-purple-400 border-purple-500/30"
}

const statusColors = {
  completed: "bg-emerald-500",
  current: "bg-primary",
  upcoming: "bg-muted"
}

export function LearningRoadmap({ items }: LearningRoadmapProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)

  return (
    <div className="bg-card border border-border rounded-2xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Personalized Learning Roadmap</h3>
          <p className="text-sm text-muted-foreground">Your path to career readiness</p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-muted-foreground">Completed</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <span className="text-muted-foreground">Current</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-muted" />
            <span className="text-muted-foreground">Upcoming</span>
          </div>
        </div>
      </div>

      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-[19px] top-0 bottom-0 w-0.5 bg-border" />

        <div className="space-y-1">
          {items.map((item, index) => {
            const Icon = typeIcons[item.type]
            const isExpanded = expandedId === item.id
            const isLast = index === items.length - 1

            return (
              <div key={item.id} className="relative">
                {/* Timeline dot */}
                <div 
                  className={cn(
                    "absolute left-3 top-6 w-3.5 h-3.5 rounded-full border-2 border-background z-10 transition-all duration-300",
                    statusColors[item.status],
                    item.status === "current" && "ring-4 ring-primary/20"
                  )}
                />

                {/* Connector to next item */}
                {!isLast && (
                  <div 
                    className={cn(
                      "absolute left-[19px] top-10 w-0.5 h-[calc(100%-16px)]",
                      item.status === "completed" ? "bg-emerald-500/50" : "bg-border"
                    )}
                  />
                )}

                {/* Content */}
                <div 
                  className={cn(
                    "ml-10 p-4 rounded-xl border transition-all duration-300 cursor-pointer",
                    item.status === "current" 
                      ? "bg-primary/5 border-primary/30 hover:bg-primary/10" 
                      : "bg-card border-border hover:bg-secondary/50",
                    item.status === "completed" && "opacity-80"
                  )}
                  onClick={() => setExpandedId(isExpanded ? null : item.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                        typeColors[item.type]
                      )}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className={cn(
                            "font-medium text-foreground",
                            item.status === "completed" && "line-through opacity-70"
                          )}>
                            {item.title}
                          </h4>
                          {item.status === "completed" && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {item.description}
                        </p>
                        <div className="flex items-center gap-4 mt-2">
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Clock className="w-3.5 h-3.5" />
                            {item.duration}
                          </div>
                          <span className={cn(
                            "text-xs px-2 py-0.5 rounded-full capitalize",
                            typeColors[item.type]
                          )}>
                            {item.type}
                          </span>
                        </div>
                      </div>
                    </div>
                    <ChevronRight 
                      className={cn(
                        "w-5 h-5 text-muted-foreground transition-transform duration-300",
                        isExpanded && "rotate-90"
                      )}
                    />
                  </div>

                  {/* Expanded content */}
                  <div className={cn(
                    "overflow-hidden transition-all duration-300",
                    isExpanded ? "max-h-40 mt-4" : "max-h-0"
                  )}>
                    {item.resources && item.resources.length > 0 && (
                      <div className="pt-4 border-t border-border">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                          Recommended Resources
                        </p>
                        <div className="space-y-2">
                          {item.resources.map((resource, idx) => (
                            <a
                              key={idx}
                              href={resource.url || "#"}
                              className="flex items-center gap-2 text-sm text-primary hover:underline"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                              {resource.name}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
