"use client"

import { useState } from "react"
import { Sidebar, AnalysisInput } from "@/components/dashboard/sidebar"
import { ReadinessGauge } from "@/components/dashboard/readiness-gauge"
import { SkillCards } from "@/components/dashboard/skill-cards"
import { LearningRoadmap } from "@/components/dashboard/learning-roadmap"
import { Sparkles, TrendingUp, Target, BookOpen, AlertCircle, GraduationCap } from "lucide-react"

// Skills required for each engineering stream for placement
const streamSkillsDatabase: Record<string, { core: string[], technical: string[], soft: string[] }> = {
  cse: {
    core: ["Data Structures", "Algorithms", "Operating Systems", "Database Management", "Computer Networks", "Object-Oriented Programming"],
    technical: ["Python", "Java", "C++", "SQL", "Git", "REST APIs", "Web Development", "JavaScript", "React", "Node.js", "System Design", "Cloud Computing"],
    soft: ["Problem Solving", "Communication", "Team Collaboration", "Time Management"]
  },
  it: {
    core: ["Data Structures", "Algorithms", "Database Management", "Computer Networks", "Software Engineering", "Web Technologies"],
    technical: ["Python", "Java", "JavaScript", "SQL", "HTML/CSS", "React", "Node.js", "Git", "REST APIs", "Cloud Computing", "DevOps Basics"],
    soft: ["Problem Solving", "Communication", "Team Collaboration", "Project Management"]
  },
  ece: {
    core: ["Digital Electronics", "Signals & Systems", "Communication Systems", "Microprocessors", "VLSI Design", "Embedded Systems"],
    technical: ["C", "C++", "Python", "MATLAB", "Verilog", "Arduino", "PCB Design", "Signal Processing", "IoT"],
    soft: ["Problem Solving", "Analytical Thinking", "Technical Documentation", "Team Collaboration"]
  },
  eee: {
    core: ["Power Systems", "Control Systems", "Electrical Machines", "Power Electronics", "Circuit Analysis", "Instrumentation"],
    technical: ["MATLAB", "Simulink", "PLC Programming", "AutoCAD Electrical", "Python", "C", "Embedded Systems"],
    soft: ["Problem Solving", "Safety Awareness", "Technical Documentation", "Team Collaboration"]
  },
  mech: {
    core: ["Thermodynamics", "Fluid Mechanics", "Manufacturing Processes", "Machine Design", "Heat Transfer", "Material Science"],
    technical: ["AutoCAD", "SolidWorks", "CATIA", "ANSYS", "MATLAB", "CNC Programming", "3D Printing", "Python"],
    soft: ["Problem Solving", "Technical Drawing", "Team Collaboration", "Project Management"]
  },
  civil: {
    core: ["Structural Analysis", "Geotechnical Engineering", "Transportation Engineering", "Environmental Engineering", "Surveying", "Construction Management"],
    technical: ["AutoCAD", "STAAD Pro", "Revit", "Primavera", "MS Project", "GIS", "ETABS"],
    soft: ["Problem Solving", "Site Management", "Team Collaboration", "Communication"]
  },
  aiml: {
    core: ["Machine Learning", "Deep Learning", "Data Structures", "Algorithms", "Statistics", "Linear Algebra", "Probability"],
    technical: ["Python", "TensorFlow", "PyTorch", "Scikit-learn", "Pandas", "NumPy", "SQL", "Computer Vision", "NLP", "MLOps", "Git"],
    soft: ["Problem Solving", "Research Skills", "Communication", "Critical Thinking"]
  },
  data: {
    core: ["Statistics", "Data Analysis", "Machine Learning", "Database Management", "Data Visualization", "Big Data"],
    technical: ["Python", "SQL", "R", "Pandas", "NumPy", "Tableau", "Power BI", "Apache Spark", "Hadoop", "Excel", "Git"],
    soft: ["Problem Solving", "Communication", "Business Acumen", "Storytelling with Data"]
  },
}

const streamLabels: Record<string, string> = {
  cse: "Computer Science Engineering",
  it: "Information Technology",
  ece: "Electronics & Communication",
  eee: "Electrical & Electronics",
  mech: "Mechanical Engineering",
  civil: "Civil Engineering",
  aiml: "AI & Machine Learning",
  data: "Data Science",
}

// Generate analysis results based on inputs
function generateAnalysis(input: AnalysisInput) {
  const streamData = streamSkillsDatabase[input.engineeringStream] || streamSkillsDatabase.cse
  
  // All required skills for this stream
  const allRequiredSkills = [...streamData.core, ...streamData.technical, ...streamData.soft]
  
  // Normalize user skills for comparison
  const normalizedUserSkills = input.skills.map(s => s.toLowerCase().trim())
  
  // Find matched skills
  const matchedSkills = allRequiredSkills
    .filter(skill => 
      normalizedUserSkills.some(userSkill => 
        skill.toLowerCase().includes(userSkill) || 
        userSkill.includes(skill.toLowerCase())
      )
    )
    .map(skill => {
      // Determine proficiency level based on whether it's core, technical, or soft
      const isCore = streamData.core.includes(skill)
      const isTechnical = streamData.technical.includes(skill)
      let level: "advanced" | "intermediate" | "beginner"
      if (isCore) {
        level = Math.random() > 0.3 ? "advanced" : "intermediate"
      } else if (isTechnical) {
        level = Math.random() > 0.5 ? "intermediate" : "beginner"
      } else {
        level = "intermediate"
      }
      return { name: skill, level }
    })
  
  // Find missing skills
  const missingSkills = allRequiredSkills
    .filter(skill => 
      !normalizedUserSkills.some(userSkill => 
        skill.toLowerCase().includes(userSkill) || 
        userSkill.includes(skill.toLowerCase())
      )
    )
    .map((skill, index) => {
      // Prioritize core skills, then technical
      const isCore = streamData.core.includes(skill)
      const isTechnical = streamData.technical.includes(skill)
      let priority: "high" | "medium" | "low"
      if (isCore) {
        priority = "high"
      } else if (isTechnical && index < 5) {
        priority = "medium"
      } else {
        priority = "low"
      }
      return { name: skill, priority }
    })
    // Sort by priority
    .sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 }
      return priorityOrder[a.priority] - priorityOrder[b.priority]
    })
  
  // Calculate readiness score
  // Base score from skill match percentage (60% weight)
  const skillMatchPercentage = (matchedSkills.length / allRequiredSkills.length) * 100
  const skillScore = skillMatchPercentage * 0.6
  
  // CGPA score (25% weight) - normalized to 100
  const cgpaScore = (input.cgpa / 10) * 100 * 0.25
  
  // Bonus for GitHub and resume (15% weight)
  let bonusScore = 0
  if (input.githubUsername) bonusScore += 7.5
  if (input.resumeFile) bonusScore += 7.5
  
  const readinessScore = Math.min(95, Math.round(skillScore + cgpaScore + bonusScore))
  
  // Generate learning roadmap based on high and medium priority missing skills
  const highPriorityMissing = missingSkills.filter(s => s.priority === "high").slice(0, 3)
  const mediumPriorityMissing = missingSkills.filter(s => s.priority === "medium").slice(0, 2)
  
  const roadmapItems = [...highPriorityMissing, ...mediumPriorityMissing].map((skill, index) => ({
    id: String(index + 1),
    title: `Master ${skill.name}`,
    description: getSkillDescription(skill.name, input.engineeringStream),
    duration: skill.priority === "high" ? "3-4 weeks" : "2-3 weeks",
    type: getSkillType(skill.name) as "course" | "project" | "certification" | "practice",
    status: (index === 0 ? "current" : "upcoming") as "completed" | "current" | "upcoming",
    resources: getSkillResources(skill.name)
  }))
  
  // Add interview prep at the end
  roadmapItems.push({
    id: String(roadmapItems.length + 1),
    title: "Technical Interview Preparation",
    description: `Practice ${streamLabels[input.engineeringStream]} interview questions, coding challenges, and mock interviews`,
    duration: "2-3 weeks",
    type: "practice",
    status: "upcoming",
    resources: [
      { name: "LeetCode Practice", url: "https://leetcode.com" },
      { name: "InterviewBit", url: "https://interviewbit.com" },
    ]
  })
  
  const estimatedWeeks = highPriorityMissing.length * 4 + mediumPriorityMissing.length * 2 + 3
  
  return {
    matchedSkills,
    missingSkills,
    readinessScore,
    roadmap: roadmapItems,
    estimatedWeeks
  }
}

function getSkillDescription(skill: string, stream: string): string {
  const descriptions: Record<string, string> = {
    "Data Structures": "Learn arrays, linked lists, trees, graphs, and hash tables with practical implementations",
    "Algorithms": "Master sorting, searching, dynamic programming, and graph algorithms",
    "Machine Learning": "Understand supervised, unsupervised learning, and model evaluation techniques",
    "Deep Learning": "Build neural networks with TensorFlow/PyTorch for real-world applications",
    "Python": "Master Python programming with focus on data manipulation and automation",
    "SQL": "Learn database querying, joins, aggregations, and optimization techniques",
    "System Design": "Understand scalable system architecture and design patterns",
    "Git": "Master version control, branching strategies, and collaborative workflows",
  }
  return descriptions[skill] || `Build strong foundations in ${skill} with hands-on projects and real-world applications`
}

function getSkillType(skill: string): string {
  const courses = ["Data Structures", "Algorithms", "Machine Learning", "Deep Learning", "Database Management"]
  const projects = ["Python", "JavaScript", "React", "Node.js", "Web Development"]
  const certifications = ["Cloud Computing", "AWS", "Azure", "DevOps", "Kubernetes"]
  
  if (courses.some(c => skill.includes(c))) return "course"
  if (projects.some(p => skill.includes(p))) return "project"
  if (certifications.some(c => skill.includes(c))) return "certification"
  return "practice"
}

function getSkillResources(skill: string): { name: string; url: string }[] {
  const resources: Record<string, { name: string; url: string }[]> = {
    "Data Structures": [
      { name: "GeeksforGeeks DSA", url: "https://geeksforgeeks.org" },
      { name: "Visualgo", url: "https://visualgo.net" },
    ],
    "Algorithms": [
      { name: "LeetCode", url: "https://leetcode.com" },
      { name: "HackerRank", url: "https://hackerrank.com" },
    ],
    "Python": [
      { name: "Python.org Docs", url: "https://docs.python.org" },
      { name: "Real Python", url: "https://realpython.com" },
    ],
    "Machine Learning": [
      { name: "Coursera ML Course", url: "https://coursera.org" },
      { name: "Kaggle Learn", url: "https://kaggle.com/learn" },
    ],
  }
  return resources[skill] || [
    { name: `${skill} Documentation`, url: "#" },
    { name: `${skill} Tutorials`, url: "#" },
  ]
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
  const [currentStream, setCurrentStream] = useState<string>("")
  const [currentCgpa, setCurrentCgpa] = useState<number>(0)
  const [lastAnalyzed, setLastAnalyzed] = useState<Date | null>(null)

  const handleAnalyze = async (input: AnalysisInput) => {
    setIsAnalyzing(true)
    setCurrentStream(input.engineeringStream)
    setCurrentCgpa(input.cgpa)
    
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
                {currentStream ? (
                  <>
                    {streamLabels[currentStream]} | CGPA: {currentCgpa.toFixed(2)} | Analyzed {formatLastAnalyzed()}
                  </>
                ) : (
                  "Select your stream, add skills, and click Analyze"
                )}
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
                <GraduationCap className="w-10 h-10 text-primary" />
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">Ready to Analyze Your Skills?</h2>
              <p className="text-muted-foreground max-w-md mb-6">
                Select your engineering stream, enter your CGPA, and add the skills you have. 
                We&apos;ll analyze your placement readiness and recommend skills to focus on.
              </p>
              <div className="flex flex-col gap-2 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">How it works:</p>
                <ul className="list-disc list-inside text-left space-y-1">
                  <li>Select your engineering stream from the dropdown</li>
                  <li>Enter your current CGPA (affects 25% of score)</li>
                  <li>Add skills you already have (type and press Enter)</li>
                  <li>Optionally add resume & GitHub for bonus points</li>
                  <li>Click &quot;Analyze Skills&quot; to see results</li>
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
                      <h3 className="font-semibold text-foreground">Placement Readiness</h3>
                      <p className="text-sm text-muted-foreground">Based on skills & CGPA</p>
                    </div>
                    <ReadinessGauge score={isAnalyzing ? 0 : (analysisResult?.readinessScore || 0)} />
                    <div className="px-6 pb-6">
                      <div className="bg-secondary/50 rounded-xl p-4">
                        <p className="text-sm text-muted-foreground">
                          {isAnalyzing ? (
                            "Calculating your readiness score..."
                          ) : analysisResult ? (
                            <>
                              Your score: <span className="text-primary font-medium">{analysisResult.readinessScore}%</span>. 
                              Focus on high-priority missing skills to improve. 
                              {analysisResult.readinessScore >= 70 ? " You're on track!" : " Keep learning!"}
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
