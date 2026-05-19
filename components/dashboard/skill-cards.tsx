"use client"

import { CheckCircle2, XCircle, TrendingUp, TrendingDown } from "lucide-react"
import { cn } from "@/lib/utils"

interface Skill {
  name: string
  level?: "beginner" | "intermediate" | "advanced"
  priority?: "high" | "medium" | "low"
}

interface SkillCardsProps {
  matchedSkills: Skill[]
  missingSkills: Skill[]
}

function SkillBadge({ 
  skill, 
  variant 
}: { 
  skill: Skill
  variant: "matched" | "missing" 
}) {
  const levelColors = {
    beginner: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    intermediate: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    advanced: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
  }

  const priorityColors = {
    high: "bg-rose-500/20 text-rose-400 border-rose-500/30",
    medium: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    low: "bg-slate-500/20 text-slate-400 border-slate-500/30"
  }

  return (
    <div className={cn(
      "group flex items-center justify-between p-3 rounded-lg border transition-all duration-200 hover:scale-[1.02]",
      variant === "matched" 
        ? "bg-emerald-500/5 border-emerald-500/20 hover:bg-emerald-500/10" 
        : "bg-rose-500/5 border-rose-500/20 hover:bg-rose-500/10"
    )}>
      <div className="flex items-center gap-3">
        {variant === "matched" ? (
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
        ) : (
          <XCircle className="w-4 h-4 text-rose-400" />
        )}
        <span className="text-sm font-medium text-foreground">{skill.name}</span>
      </div>
      
      {skill.level && (
        <span className={cn(
          "text-xs px-2 py-0.5 rounded-full border",
          levelColors[skill.level]
        )}>
          {skill.level}
        </span>
      )}
      
      {skill.priority && (
        <span className={cn(
          "text-xs px-2 py-0.5 rounded-full border",
          priorityColors[skill.priority]
        )}>
          {skill.priority}
        </span>
      )}
    </div>
  )
}

export function SkillCards({ matchedSkills, missingSkills }: SkillCardsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Matched Skills Card */}
      <div className="bg-card border border-border rounded-2xl p-6 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl" />
        
        <div className="relative">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">Matched Skills</h3>
              <p className="text-sm text-muted-foreground">{matchedSkills.length} skills detected</p>
            </div>
          </div>
          
          <div className="space-y-2 max-h-[280px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">
            {matchedSkills.map((skill, index) => (
              <SkillBadge key={index} skill={skill} variant="matched" />
            ))}
          </div>
        </div>
      </div>

      {/* Missing Skills Card */}
      <div className="bg-card border border-border rounded-2xl p-6 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 rounded-full blur-3xl" />
        
        <div className="relative">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-rose-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">Missing Skills</h3>
              <p className="text-sm text-muted-foreground">{missingSkills.length} skills to learn</p>
            </div>
          </div>
          
          <div className="space-y-2 max-h-[280px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">
            {missingSkills.map((skill, index) => (
              <SkillBadge key={index} skill={skill} variant="missing" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
