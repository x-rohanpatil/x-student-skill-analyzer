"use client"

import { useState } from "react"
import { Sidebar, AnalysisInput } from "@/components/dashboard/sidebar"
import { ReadinessGauge } from "@/components/dashboard/readiness-gauge"
import { SkillCards } from "@/components/dashboard/skill-cards"
import { LearningRoadmap } from "@/components/dashboard/learning-roadmap"
import { Sparkles, TrendingUp, Target, BookOpen, AlertCircle } from "lucide-react"

// Skill database based on career roles
const careerSkillsDatabase: Record<string, { required: string[], nice: string[] }> = {
  "full stack developer": {
    required: ["JavaScript", "TypeScript", "React", "Node.js", "SQL", "REST APIs", "Git", "HTML/CSS", "System Design", "Docker"],
    nice: ["GraphQL", "Kubernetes", "AWS/GCP", "CI/CD", "Redis", "MongoDB", "Testing", "Agile"]
  },
  "frontend developer": {
    required: ["JavaScript", "TypeScript", "React", "HTML/CSS", "CSS Frameworks", "Git", "Responsive Design", "Web Performance"],
    nice: ["Vue.js", "Next.js", "Testing", "Accessibility", "Animation", "Figma", "GraphQL"]
  },
  "backend developer": {
    required: ["Node.js", "Python", "SQL", "REST APIs", "Database Design", "Git", "Authentication", "System Design"],
    nice: ["GraphQL", "Docker", "Kubernetes", "Message Queues", "Caching", "Microservices", "AWS/GCP"]
  },
  "data scientist": {
    required: ["Python", "Machine Learning", "Statistics", "SQL", "Data Visualization", "Pandas", "NumPy", "Jupyter"],
    nice: ["Deep Learning", "TensorFlow", "PyTorch", "Big Data", "A/B Testing", "Feature Engineering", "Cloud ML"]
  },
  "devops engineer": {
    required: ["Linux", "Docker", "Kubernetes", "CI/CD", "AWS/GCP/Azure", "Git", "Scripting", "Monitoring"],
    nice: ["Terraform", "Ansible", "Security", "Networking", "Service Mesh", "GitOps", "SRE Practices"]
  },
  "mobile developer": {
    required: ["React Native", "JavaScript", "Mobile UI/UX", "REST APIs", "Git", "App Store Deployment", "State Management"],
    nice: ["Swift", "Kotlin", "Flutter", "Firebase", "Push Notifications", "Offline Storage", "Performance"]
  },
  "machine learning engineer": {
    required: ["Python", "Machine Learning", "Deep Learning", "TensorFlow/PyTorch", "MLOps", "Data Processing", "Statistics"],
    nice: ["Kubernetes", "Model Optimization", "Feature Stores", "A/B Testing", "Cloud ML", "Computer Vision", "NLP"]
  },
}

// Simulated user skills (in a real app, this would come from resume parsing or GitHub analysis)
const simulateUserSkills = (githubUsername: string, hasResume: boolean) => {
  // Base skills everyone has
  const baseSkills = ["Git", "HTML/CSS"]
  
  // Add more skills based on inputs
  const additionalSkills: string[] = []
  
  if (githubUsername) {
    additionalSkills.push("JavaScript", "React", "Node.js", "TypeScript")
  }
  
  if (hasResume) {
    additionalSkills.push("SQL", "REST APIs", "Agile")
  }
  
  // Randomly add some skills to make it realistic
  const randomSkills = ["Python", "Testing", "Docker", "MongoDB", "Firebase"]
  const randomCount = Math.floor(Math.random() * 3) + 1
  for (let i = 0; i < randomCount; i++) {
    additionalSkills.push(randomSkills[i])
  }
  
  return [...new Set([...baseSkills, ...additionalSkills])]
}

// Generate analysis results based on inputs
function generateAnalysis(input: AnalysisInput) {
  const normalizedRole = input.careerRole.toLowerCase().trim()
  
  // Find matching career or use default
  let careerData = careerSkillsDatabase["full stack developer"]
  for (const [key, value] of Object.entries(careerSkillsDatabase)) {
    if (normalizedRole.includes(key) || key.includes(normalizedRole)) {
      careerData = value
      break
    }
  }
  
  // Get user's simulated skills
  const userSkills = simulateUserSkills(input.githubUsername, !!input.resumeFile)
  
  // Calculate matched and missing skills
  const allRequiredSkills = [...careerData.required, ...careerData.nice]
  
  const matchedSkills = userSkills
    .filter(skill => allRequiredSkills.some(req => req.toLowerCase() === skill.toLowerCase()))
    .map(skill => ({
      name: skill,
      level: (Math.random() > 0.5 ? "advanced" : Math.random() > 0.3 ? "intermediate" : "beginner") as "advanced" | "intermediate" | "beginner"
    }))
  
  const missingSkills = careerData.required
    .filter(skill => !userSkills.some(us => us.toLowerCase() === skill.toLowerCase()))
    .map((skill, i) => ({
      name: skill,
      priority: (i < 3 ? "high" : i < 6 ? "medium" : "low") as "high" | "medium" | "low"
    }))
  
  // Add some nice-to-have skills as low priority
  const niceMissing = careerData.nice
    .filter(skill => !userSkills.some(us => us.toLowerCase() === skill.toLowerCase()))
    .slice(0, 3)
    .map(skill => ({
      name: skill,
      priority: "low" as const
    }))
  
  // Calculate readiness score
  const totalRequired = careerData.required.length
  const matchedRequired = matchedSkills.filter(s => 
    careerData.required.some(r => r.toLowerCase() === s.name.toLowerCase())
  ).length
  const readinessScore = Math.min(95, Math.round((matchedRequired / totalRequired) * 100) + (input.githubUsername ? 10 : 0) + (input.resumeFile ? 10 : 0))
  
  // Generate learning roadmap
  const roadmap = missingSkills.slice(0, 4).map((skill, index) => ({
    id: String(index + 1),
    title: `Learn ${skill.name}`,
    description: `Master ${skill.name} through hands-on projects and practice`,
    duration: `${Math.floor(Math.random() * 3) + 2} weeks`,
    type: (index === 0 ? "course" : index === 1 ? "project" : index === 2 ? "certification" : "practice") as "course" | "project" | "certification" | "practice",
    status: (index === 0 ? "current" : "upcoming") as "completed" | "current" | "upcoming",
    resources: [
      { name: `${skill.name} Documentation`, url: "#" },
      { name: `${skill.name} Tutorial`, url: "#" },
    ]
  }))
  
  // Add a practice item at the end
  roadmap.push({
    id: String(roadmap.length + 1),
    title: "Technical Interview Prep",
    description: `Practice ${input.careerRole} interview questions and system design`,
    duration: "2 weeks",
    type: "practice",
    status: "upcoming",
    resources: [
      { name: "Interview Patterns", url: "#" },
      { name: "Mock Interviews", url: "#" },
    ]
  })
  
  return {
    matchedSkills,
    missingSkills: [...missingSkills, ...niceMissing],
    readinessScore,
    roadmap,
    estimatedWeeks: missingSkills.length * 2 + 4
  }
}

interface AnalysisResult {
  matchedSkills: { name: string; level: "advanced" | "intermediate" | "beginner" }[]
  missingSkills: { name: string; priority: "high" | "medium" | "low" }[]
  readinessScore: number
  roadmap: {
    id: string
    title: string
    description: string
    duration: string
    type: "course" | "project" | "certification" | "practice"
    status: "completed" | "current" | "upcoming"
    resources: { name: string; url: string }[]
  }[]
  estimatedWeeks: number
}

export default function Dashboard() {
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null)
  const [currentRole, setCurrentRole] = useState<string>("")
  const [lastAnalyzed, setLastAnalyzed] = useState<Date | null>(null)

  const handleAnalyze = async (input: AnalysisInput) => {
    setIsAnalyzing(true)
    setCurrentRole(input.careerRole)
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    const result = generateAnalysis(input)
    setAnalysisResult(result)
    setLastAnalyzed(new Date())
    setIsAnalyzing(false)
  }

  const formatLastAnalyzed = () => {
    if (!lastAnalyzed) return ""
    const now = new Date()
    const diff = Math.floor((now.getTime() - lastAnalyzed.getTime()) / 1000)
    if (diff < 60) return "Just now"
    if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`
    return `${Math.floor(diff / 3600)} hours ago`
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar onAnalyze={handleAnalyze} isAnalyzing={isAnalyzing} />
      
      <main className="flex-1 overflow-auto">
        {/* Header */}
        <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-lg border-b border-border px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Skill Gap Analysis</h1>
              <p className="text-sm text-muted-foreground">
                {currentRole ? `${currentRole} • Last analyzed ${formatLastAnalyzed()}` : "Enter your target role and click Analyze"}
              </p>
            </div>
            <div className="flex items-center gap-4">
              {isAnalyzing && (
                <div className="flex items-center gap-2 text-primary animate-pulse">
                  <Sparkles className="w-4 h-4" />
                  <span className="text-sm">Analyzing your skills...</span>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="p-8 space-y-8">
          {!analysisResult && !isAnalyzing ? (
            // Empty state
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
              <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
                <AlertCircle className="w-10 h-10 text-primary" />
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">No Analysis Yet</h2>
              <p className="text-muted-foreground max-w-md mb-6">
                Enter your target career role in the sidebar and click &quot;Analyze Skills&quot; to get your personalized skill gap analysis and learning roadmap.
              </p>
              <div className="flex flex-col gap-2 text-sm text-muted-foreground">
                <p>You can also optionally provide:</p>
                <ul className="list-disc list-inside text-left">
                  <li>Your resume for better skill detection</li>
                  <li>GitHub username for code analysis</li>
                  <li>API key for enhanced AI analysis</li>
                </ul>
              </div>
            </div>
          ) : (
            <>
              {/* Stats Overview */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">
                      {isAnalyzing ? "-" : analysisResult?.matchedSkills.length || 0}
                    </p>
                    <p className="text-sm text-muted-foreground">Skills Matched</p>
                  </div>
                </div>
                <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-rose-500/20 flex items-center justify-center">
                    <Target className="w-6 h-6 text-rose-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">
                      {isAnalyzing ? "-" : analysisResult?.missingSkills.length || 0}
                    </p>
                    <p className="text-sm text-muted-foreground">Skills to Learn</p>
                  </div>
                </div>
                <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                    <BookOpen className="w-6 h-6 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">
                      {isAnalyzing ? "-" : analysisResult?.roadmap.length || 0}
                    </p>
                    <p className="text-sm text-muted-foreground">Learning Steps</p>
                  </div>
                </div>
                <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">
                      {isAnalyzing ? "-" : `${analysisResult?.estimatedWeeks || 0} weeks`}
                    </p>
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
                    <ReadinessGauge score={isAnalyzing ? 0 : (analysisResult?.readinessScore || 0)} />
                    <div className="px-6 pb-6">
                      <div className="bg-secondary/50 rounded-xl p-4">
                        <p className="text-sm text-muted-foreground">
                          {isAnalyzing ? (
                            "Calculating your readiness score..."
                          ) : analysisResult ? (
                            <>
                              <span className="text-primary font-medium">{100 - analysisResult.readinessScore} points</span> needed to reach excellent readiness. 
                              Focus on high-priority missing skills.
                            </>
                          ) : (
                            "Run an analysis to see your score"
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Skills Comparison */}
                <div className="xl:col-span-2">
                  <SkillCards 
                    matchedSkills={isAnalyzing ? [] : (analysisResult?.matchedSkills || [])} 
                    missingSkills={isAnalyzing ? [] : (analysisResult?.missingSkills || [])} 
                  />
                </div>
              </div>

              {/* Learning Roadmap */}
              {!isAnalyzing && analysisResult && (
                <LearningRoadmap items={analysisResult.roadmap} />
              )}
            </>
          )}
        </div>
      </main>
    </div>
  )
}
