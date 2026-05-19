"use client"

import { useEffect, useState } from "react"

interface ReadinessGaugeProps {
  score: number
  label?: string
}

export function ReadinessGauge({ score, label = "Placement Readiness" }: ReadinessGaugeProps) {
  const [animatedScore, setAnimatedScore] = useState(0)
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedScore(score)
    }, 100)
    return () => clearTimeout(timer)
  }, [score])

  const radius = 90
  const strokeWidth = 14
  const normalizedRadius = radius - strokeWidth / 2
  const circumference = normalizedRadius * 2 * Math.PI
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference

  // Color based on score
  const getScoreColor = (score: number) => {
    if (score >= 80) return { main: "#22c55e", glow: "rgba(34, 197, 94, 0.3)" }
    if (score >= 60) return { main: "#eab308", glow: "rgba(234, 179, 8, 0.3)" }
    if (score >= 40) return { main: "#f97316", glow: "rgba(249, 115, 22, 0.3)" }
    return { main: "#ef4444", glow: "rgba(239, 68, 68, 0.3)" }
  }

  const getScoreLabel = (score: number) => {
    if (score >= 80) return "Excellent"
    if (score >= 60) return "Good"
    if (score >= 40) return "Fair"
    return "Needs Work"
  }

  const colors = getScoreColor(animatedScore)

  return (
    <div className="flex flex-col items-center justify-center p-6">
      <div className="relative">
        {/* Glow effect */}
        <div 
          className="absolute inset-0 rounded-full blur-2xl opacity-40 transition-all duration-700"
          style={{ backgroundColor: colors.glow }}
        />
        
        <svg
          height={radius * 2}
          width={radius * 2}
          className="transform -rotate-90"
        >
          {/* Background circle */}
          <circle
            stroke="currentColor"
            className="text-secondary"
            fill="transparent"
            strokeWidth={strokeWidth}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          
          {/* Progress circle */}
          <circle
            stroke={colors.main}
            fill="transparent"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference + " " + circumference}
            style={{ 
              strokeDashoffset,
              transition: "stroke-dashoffset 1s ease-out, stroke 0.5s ease"
            }}
            strokeLinecap="round"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          
          {/* Gradient overlay for shine effect */}
          <defs>
            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="white" stopOpacity="0.3" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </linearGradient>
          </defs>
          <circle
            stroke="url(#gaugeGradient)"
            fill="transparent"
            strokeWidth={strokeWidth - 4}
            strokeDasharray={circumference + " " + circumference}
            style={{ 
              strokeDashoffset,
              transition: "stroke-dashoffset 1s ease-out"
            }}
            strokeLinecap="round"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
        </svg>
        
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span 
            className="text-5xl font-bold transition-all duration-500"
            style={{ color: colors.main }}
          >
            {Math.round(animatedScore)}
          </span>
          <span className="text-sm text-muted-foreground mt-1">
            {getScoreLabel(animatedScore)}
          </span>
        </div>
      </div>
      
      <p className="text-lg font-medium text-foreground mt-4">{label}</p>
      <p className="text-sm text-muted-foreground">Score out of 100</p>
    </div>
  )
}
