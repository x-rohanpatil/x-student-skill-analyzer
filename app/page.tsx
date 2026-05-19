"use client"

import { useState } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { ReadinessGauge } from "@/components/dashboard/readiness-gauge"
import { SkillCards } from "@/components/dashboard/skill-cards"
import { LearningRoadmap } from "@/components/dashboard/learning-roadmap"
import { Sparkles, TrendingUp, Target, BookOpen } from "lucide-react"

// Sample data - In a real app, this would come from API/backend
const sampleMatchedSkills = [
  { name: "JavaScript", level: "advanced" as const },
  { name: "React", level: "advanced" as const },
  { name: "TypeScript", level: "intermediate" as const },
  { name: "Node.js", level: "intermediate" as const },
  { name: "Git & GitHub", level: "advanced" as const },
  { name: "HTML/CSS", level: "advanced" as const },
  { name: "REST APIs", level: "intermediate" as const },
  { name: "SQL Basics", level: "beginner" as const },
]

const sampleMissingSkills = [
  { name: "System Design", priority: "high" as const },
  { name: "Docker & Kubernetes", priority: "high" as const },
  { name: "GraphQL", priority: "medium" as const },
  { name: "CI/CD Pipelines", priority: "high" as const },
  { name: "Cloud Services (AWS/GCP)", priority: "high" as const },
  { name: "Testing (Unit/Integration)", priority: "medium" as const },
  { name: "Redis & Caching", priority: "low" as const },
]

const sampleRoadmap = [
  {
    id: "1",
    title: "TypeScript Mastery",
    description: "Advance your TypeScript skills with advanced types, generics, and best practices",
    duration: "2 weeks",
    type: "course" as const,
    status: "completed" as const,
    resources: [
      { name: "TypeScript Deep Dive", url: "#" },
      { name: "Official TypeScript Docs", url: "#" },
    ]
  },
  {
    id: "2",
    title: "System Design Fundamentals",
    description: "Learn core concepts of scalable system architecture and design patterns",
    duration: "4 weeks",
    type: "course" as const,
    status: "current" as const,
    resources: [
      { name: "System Design Primer", url: "#" },
      { name: "Designing Data-Intensive Apps", url: "#" },
    ]
  },
  {
    id: "3",
    title: "Build a Full-Stack Project",
    description: "Apply your knowledge by building a production-ready application with Docker",
    duration: "3 weeks",
    type: "project" as const,
    status: "upcoming" as const,
    resources: [
      { name: "Docker Getting Started", url: "#" },
      { name: "Full Stack Open Course", url: "#" },
    ]
  },
  {
    id: "4",
    title: "AWS Cloud Practitioner",
    description: "Get certified in AWS fundamentals and cloud architecture basics",
    duration: "3 weeks",
    type: "certification" as const,
    status: "upcoming" as const,
    resources: [
      { name: "AWS Free Tier", url: "#" },
      { name: "AWS Skill Builder", url: "#" },
    ]
  },
  {
    id: "5",
    title: "CI/CD Pipeline Workshop",
    description: "Hands-on practice with GitHub Actions, Jenkins, and deployment strategies",
    duration: "1 week",
    type: "practice" as const,
    status: "upcoming" as const,
    resources: [
      { name: "GitHub Actions Docs", url: "#" },
      { name: "CI/CD Best Practices", url: "#" },
    ]
  },
  {
    id: "6",
    title: "Mock Interviews & Practice",
    description: "Technical interview preparation with system design and coding challenges",
    duration: "2 weeks",
    type: "practice" as const,
    status: "upcoming" as const,
    resources: [
      { name: "LeetCode Patterns", url: "#" },
      { name: "Pramp Mock Interviews", url: "#" },
    ]
  },
]

export default function Dashboard() {
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const readinessScore = 72

  const handleAnalyze = () => {
    setIsAnalyzing(true)
    // Simulate analysis
    setTimeout(() => setIsAnalyzing(false), 2000)
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar onAnalyze={handleAnalyze} />
      
      <main className="flex-1 overflow-auto">
        {/* Header */}
        <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-lg border-b border-border px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Skill Gap Analysis</h1>
              <p className="text-sm text-muted-foreground">Full Stack Developer • Last analyzed 2 hours ago</p>
            </div>
            <div className="flex items-center gap-4">
              {isAnalyzing && (
                <div className="flex items-center gap-2 text-primary animate-pulse">
                  <Sparkles className="w-4 h-4" />
                  <span className="text-sm">Analyzing...</span>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="p-8 space-y-8">
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{sampleMatchedSkills.length}</p>
                <p className="text-sm text-muted-foreground">Skills Matched</p>
              </div>
            </div>
            <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-rose-500/20 flex items-center justify-center">
                <Target className="w-6 h-6 text-rose-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{sampleMissingSkills.length}</p>
                <p className="text-sm text-muted-foreground">Skills to Learn</p>
              </div>
            </div>
            <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{sampleRoadmap.length}</p>
                <p className="text-sm text-muted-foreground">Learning Steps</p>
              </div>
            </div>
            <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">15 weeks</p>
                <p className="text-sm text-muted-foreground">Est. Time to Ready</p>
              </div>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            {/* Readiness Score */}
            <div className="xl:col-span-1">
              <div className="bg-card border border-border rounded-2xl overflow-hidden">
                <div className="p-4 border-b border-border">
                  <h3 className="font-semibold text-foreground">Readiness Score</h3>
                  <p className="text-sm text-muted-foreground">Your placement readiness</p>
                </div>
                <ReadinessGauge score={readinessScore} />
                <div className="px-6 pb-6">
                  <div className="bg-secondary/50 rounded-xl p-4">
                    <p className="text-sm text-muted-foreground">
                      <span className="text-primary font-medium">28 points</span> needed to reach excellent readiness. 
                      Focus on high-priority missing skills.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Skills Comparison */}
            <div className="xl:col-span-2">
              <SkillCards 
                matchedSkills={sampleMatchedSkills} 
                missingSkills={sampleMissingSkills} 
              />
            </div>
          </div>

          {/* Learning Roadmap */}
          <LearningRoadmap items={sampleRoadmap} />
        </div>
      </main>
    </div>
  )
}
