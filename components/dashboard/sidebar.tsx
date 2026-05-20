"use client"

import { useState } from "react"
import { 
  Upload, 
  Github, 
  Key, 
  GraduationCap, 
  Brain, 
  Eye,
  EyeOff,
  Sparkles,
  Loader2,
  Plus,
  X,
  FileText,
  CheckCircle2,
  AlertCircle
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export interface AnalysisInput {
  engineeringStream: string
  skills: string[]
  cgpa: number
  githubUsername: string
  apiKey: string
  resumeFile: File | null
  resumeParsedData?: ResumeData | null
  githubData?: GitHubData | null
}

interface ResumeData {
  skills: Array<{ name: string; confidence: number }>
  experience: { years: number | null; projects: number | null; internships: number | null }
  education: { degree: string | null; branch: string | null; cgpa: number | null }
  certifications: string[]
  summary: string
}

interface GitHubData {
  skillsDetected: Array<{ name: string; confidence: number; evidence: string }>
  languages: Array<{ name: string; percentage: number; skill: string }>
  frameworks: string[]
  tools: string[]
  stats: { totalRepos: number; totalStars: number; contributionLevel: string; topRepo: string | null }
  summary: string
}

interface SidebarProps {
  onAnalyze: (input: AnalysisInput) => void
  isAnalyzing: boolean
}

const engineeringStreams = [
  { value: "cse", label: "Computer Science Engineering" },
  { value: "it", label: "Information Technology" },
  { value: "ece", label: "Electronics & Communication" },
  { value: "eee", label: "Electrical & Electronics" },
  { value: "mech", label: "Mechanical Engineering" },
  { value: "civil", label: "Civil Engineering" },
  { value: "aiml", label: "AI & Machine Learning" },
  { value: "data", label: "Data Science" },
]

export function Sidebar({ onAnalyze, isAnalyzing }: SidebarProps) {
  const [engineeringStream, setEngineeringStream] = useState("")
  const [skillInput, setSkillInput] = useState("")
  const [skills, setSkills] = useState<string[]>([])
  const [cgpa, setCgpa] = useState("")
  const [githubUsername, setGithubUsername] = useState("")
  const [apiKey, setApiKey] = useState("")
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [showApiKey, setShowApiKey] = useState(false)
  const [isParsingResume, setIsParsingResume] = useState(false)
  const [resumeParseStatus, setResumeParseStatus] = useState<"idle" | "success" | "error">("idle")
  const [resumeParsedData, setResumeParsedData] = useState<ResumeData | null>(null)
  const [resumeParseError, setResumeParseError] = useState<string | null>(null)
  const [isAnalyzingGithub, setIsAnalyzingGithub] = useState(false)
  const [githubStatus, setGithubStatus] = useState<"idle" | "success" | "error">("idle")
  const [githubData, setGithubData] = useState<GitHubData | null>(null)
  const [githubError, setGithubError] = useState<string | null>(null)

  const extractTextFromFile = async (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const text = e.target?.result as string
        resolve(text || "")
      }
      reader.onerror = () => reject(new Error("Failed to read file"))
      reader.readAsText(file)
    })
  }

  const parseResumeWithAI = async (file: File) => {
    setIsParsingResume(true)
    setResumeParseStatus("idle")
    setResumeParseError(null)
    
    try {
      const resumeText = await extractTextFromFile(file)
      
      if (!resumeText.trim()) {
        throw new Error("Could not extract text from resume. Please try a different format.")
      }

      const response = await fetch("/api/parse-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText })
      })

      if (!response.ok) {
        throw new Error("Failed to parse resume")
      }

      const result = await response.json()
      
      if (result.success && result.data) {
        setResumeParsedData(result.data)
        setResumeParseStatus("success")
        
        const extractedSkills = result.data.skills
          .filter((s: { confidence: number }) => s.confidence >= 60)
          .map((s: { name: string }) => s.name)
        
        const newSkills = [...new Set([...skills, ...extractedSkills])]
        setSkills(newSkills)
        
        if (result.data.education?.cgpa && !cgpa) {
          setCgpa(result.data.education.cgpa.toString())
        }
        
        if (result.data.education?.branch && !engineeringStream) {
          const detectedBranch = result.data.education.branch.toLowerCase()
          const matchedStream = engineeringStreams.find(s => 
            s.label.toLowerCase().includes(detectedBranch) ||
            detectedBranch.includes(s.value)
          )
          if (matchedStream) {
            setEngineeringStream(matchedStream.value)
          }
        }
      } else {
        throw new Error(result.error || "Failed to parse resume")
      }
    } catch (error) {
      console.error("Resume parsing error:", error)
      setResumeParseStatus("error")
      setResumeParseError(error instanceof Error ? error.message : "Failed to parse resume")
    } finally {
      setIsParsingResume(false)
    }
  }

  const analyzeGitHub = async (username: string) => {
    if (!username.trim()) return
    
    setIsAnalyzingGithub(true)
    setGithubStatus("idle")
    setGithubError(null)
    
    try {
      const response = await fetch("/api/analyze-github", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim() })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Failed to analyze GitHub profile")
      }

      const result = await response.json()
      
      if (result.success && result.data) {
        setGithubData(result.data)
        setGithubStatus("success")
        
        // Extract high-confidence skills from GitHub
        const githubSkills = result.data.skillsDetected
          .filter((s: { confidence: number }) => s.confidence >= 70)
          .map((s: { name: string }) => s.name)
        
        // Add frameworks and tools
        const allGithubSkills = [...githubSkills, ...result.data.frameworks, ...result.data.tools]
        
        // Merge with existing skills
        const newSkills = [...new Set([...skills, ...allGithubSkills])]
        setSkills(newSkills)
      } else {
        throw new Error(result.error || "Failed to analyze GitHub")
      }
    } catch (error) {
      console.error("GitHub analysis error:", error)
      setGithubStatus("error")
      setGithubError(error instanceof Error ? error.message : "Failed to analyze GitHub")
    } finally {
      setIsAnalyzingGithub(false)
    }
  }

  const handleGithubBlur = () => {
    if (githubUsername.trim() && githubStatus === "idle") {
      analyzeGitHub(githubUsername)
    }
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setResumeFile(file)
      await parseResumeWithAI(file)
    }
  }

  const addSkill = () => {
    const trimmedSkill = skillInput.trim()
    if (trimmedSkill && !skills.includes(trimmedSkill)) {
      setSkills([...skills, trimmedSkill])
      setSkillInput("")
    }
  }

  const removeSkill = (skillToRemove: string) => {
    setSkills(skills.filter(skill => skill !== skillToRemove))
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      addSkill()
    }
  }

  const handleAnalyze = () => {
    if (!engineeringStream) {
      alert("Please select your engineering stream")
      return
    }
    if (skills.length === 0) {
      alert("Please add at least one skill")
      return
    }
    const cgpaValue = parseFloat(cgpa)
    if (isNaN(cgpaValue) || cgpaValue < 0 || cgpaValue > 10) {
      alert("Please enter a valid CGPA between 0 and 10")
      return
    }
    onAnalyze({
      engineeringStream,
      skills,
      cgpa: cgpaValue,
      githubUsername,
      apiKey,
      resumeFile,
      resumeParsedData,
      githubData,
    })
  }

  const canAnalyze = engineeringStream && skills.length > 0 && cgpa && !isParsingResume && !isAnalyzingGithub

  return (
    <aside className="w-80 min-h-screen bg-sidebar border-r border-sidebar-border p-6 flex flex-col overflow-y-auto">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
          <Brain className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h1 className="text-lg font-semibold text-sidebar-foreground">SkillSync</h1>
          <p className="text-xs text-muted-foreground">AI Skill Gap Analyzer</p>
        </div>
      </div>

      {/* Configuration Section */}
      <div className="space-y-5 flex-1">
        {/* Engineering Stream Dropdown */}
        <div className="space-y-2">
          <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Engineering Stream <span className="text-rose-400">*</span>
          </Label>
          <div className="relative">
            <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none z-10" />
            <select
              value={engineeringStream}
              onChange={(e) => setEngineeringStream(e.target.value)}
              className="w-full h-10 pl-10 pr-4 bg-sidebar-accent border border-sidebar-border text-sidebar-foreground rounded-md focus:outline-none focus:ring-2 focus:ring-primary appearance-none cursor-pointer"
            >
              <option value="" className="bg-sidebar">Select your stream</option>
              {engineeringStreams.map((stream) => (
                <option key={stream.value} value={stream.value} className="bg-sidebar">
                  {stream.label}
                </option>
              ))}
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg className="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

        {/* CGPA Input */}
        <div className="space-y-2">
          <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            CGPA <span className="text-rose-400">*</span>
          </Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            max="10"
            placeholder="Enter your CGPA (0-10)"
            value={cgpa}
            onChange={(e) => setCgpa(e.target.value)}
            className="bg-sidebar-accent border-sidebar-border text-sidebar-foreground placeholder:text-muted-foreground focus:ring-primary"
          />
        </div>

        {/* Resume Upload - Now with AI parsing */}
        <div className="space-y-2">
          <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
            Resume Upload
            {isParsingResume && (
              <span className="text-primary animate-pulse flex items-center gap-1">
                <Loader2 className="w-3 h-3 animate-spin" />
                Parsing...
              </span>
            )}
          </Label>
          <label 
            className={cn(
              "flex flex-col items-center justify-center w-full h-24 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200",
              "border-sidebar-border bg-sidebar-accent/50 hover:bg-sidebar-accent hover:border-primary/50",
              resumeFile && resumeParseStatus === "success" && "border-emerald-500/50 bg-emerald-500/5",
              resumeFile && resumeParseStatus === "error" && "border-rose-500/50 bg-rose-500/5",
              isParsingResume && "animate-pulse"
            )}
          >
            <div className="flex flex-col items-center justify-center py-3">
              {isParsingResume ? (
                <>
                  <Loader2 className="w-6 h-6 mb-1 text-primary animate-spin" />
                  <p className="text-xs text-primary font-medium">Extracting skills with AI...</p>
                </>
              ) : resumeFile ? (
                <>
                  <div className="flex items-center gap-2 mb-1">
                    {resumeParseStatus === "success" ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    ) : resumeParseStatus === "error" ? (
                      <AlertCircle className="w-5 h-5 text-rose-500" />
                    ) : (
                      <FileText className="w-5 h-5 text-primary" />
                    )}
                  </div>
                  <p className={cn(
                    "text-xs font-medium truncate max-w-[200px]",
                    resumeParseStatus === "success" ? "text-emerald-500" : 
                    resumeParseStatus === "error" ? "text-rose-500" : "text-primary"
                  )}>
                    {resumeFile.name}
                  </p>
                  {resumeParseStatus === "success" && resumeParsedData && (
                    <p className="text-xs text-emerald-500/80">
                      {resumeParsedData.skills.length} skills extracted
                    </p>
                  )}
                  {resumeParseStatus === "error" && (
                    <p className="text-xs text-rose-500/80">{resumeParseError}</p>
                  )}
                </>
              ) : (
                <>
                  <Upload className="w-6 h-6 mb-1 text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">
                    <span className="font-medium text-primary">Click to upload</span>
                  </p>
                  <p className="text-xs text-muted-foreground">PDF, DOC, TXT - AI will extract skills</p>
                </>
              )}
            </div>
            <input 
              type="file" 
              className="hidden" 
              accept=".pdf,.doc,.docx,.txt"
              onChange={handleFileChange}
              disabled={isParsingResume}
            />
          </label>
          {resumeParseStatus === "success" && resumeParsedData && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
              <p className="text-xs text-emerald-400 font-medium mb-1">AI Extracted from Resume:</p>
              <p className="text-xs text-muted-foreground">{resumeParsedData.summary}</p>
              {resumeParsedData.certifications.length > 0 && (
                <p className="text-xs text-muted-foreground mt-1">
                  Certifications: {resumeParsedData.certifications.join(", ")}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Skills Input */}
        <div className="space-y-2">
          <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Your Skills <span className="text-rose-400">*</span>
            {resumeParseStatus === "success" && (
              <span className="text-emerald-500 ml-2">(Resume skills added)</span>
            )}
          </Label>
          <div className="flex gap-2">
            <Input
              placeholder="e.g., Python, React, SQL"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 bg-sidebar-accent border-sidebar-border text-sidebar-foreground placeholder:text-muted-foreground focus:ring-primary"
            />
            <Button
              type="button"
              size="icon"
              onClick={addSkill}
              className="bg-primary/20 hover:bg-primary/30 text-primary"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          
          {/* Skills Tags */}
          {skills.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3 max-h-32 overflow-y-auto">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/20 text-primary text-xs font-medium"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    className="hover:bg-primary/30 rounded-full p-0.5 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
          <p className="text-xs text-muted-foreground">
            Press Enter or click + to add skills
          </p>
        </div>

        {/* GitHub Username */}
        <div className="space-y-2">
          <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
            GitHub Username
            {isAnalyzingGithub && (
              <span className="text-primary animate-pulse flex items-center gap-1">
                <Loader2 className="w-3 h-3 animate-spin" />
                Scanning...
              </span>
            )}
          </Label>
          <div className="relative">
            <Github className={cn(
              "absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4",
              githubStatus === "success" ? "text-emerald-500" :
              githubStatus === "error" ? "text-rose-500" : "text-muted-foreground"
            )} />
            <Input
              placeholder="e.g., johndev"
              value={githubUsername}
              onChange={(e) => {
                setGithubUsername(e.target.value)
                setGithubStatus("idle")
                setGithubData(null)
              }}
              onBlur={handleGithubBlur}
              className={cn(
                "pl-10 pr-10 bg-sidebar-accent border-sidebar-border text-sidebar-foreground placeholder:text-muted-foreground focus:ring-primary",
                githubStatus === "success" && "border-emerald-500/50",
                githubStatus === "error" && "border-rose-500/50"
              )}
            />
            {githubStatus === "success" && (
              <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />
            )}
            {githubStatus === "error" && (
              <AlertCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-500" />
            )}
          </div>
          {githubStatus === "success" && githubData && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
              <p className="text-xs text-emerald-400 font-medium mb-1">
                GitHub Profile Analyzed
              </p>
              <p className="text-xs text-muted-foreground">
                {githubData.stats.totalRepos} repos, {githubData.stats.totalStars} stars
              </p>
              <p className="text-xs text-muted-foreground">
                {githubData.skillsDetected.length} skills detected
              </p>
              {githubData.stats.topRepo && (
                <p className="text-xs text-muted-foreground">
                  Top: {githubData.stats.topRepo}
                </p>
              )}
            </div>
          )}
          {githubStatus === "error" && (
            <p className="text-xs text-rose-500">{githubError}</p>
          )}
        </div>

        {/* API Key */}
        <div className="space-y-2">
          <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            API Key
          </Label>
          <div className="relative">
            <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type={showApiKey ? "text" : "password"}
              placeholder="Enter your API key"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="pl-10 pr-10 bg-sidebar-accent border-sidebar-border text-sidebar-foreground placeholder:text-muted-foreground focus:ring-primary"
            />
            <button
              type="button"
              onClick={() => setShowApiKey(!showApiKey)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-sidebar-foreground transition-colors"
            >
              {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-xs text-muted-foreground">
            Used for AI-powered analysis
          </p>
        </div>
      </div>

      {/* Analyze Button */}
      <Button 
        onClick={handleAnalyze}
        disabled={!canAnalyze || isAnalyzing}
        className="w-full mt-6 bg-primary hover:bg-primary/90 text-primary-foreground font-medium h-12 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isAnalyzing ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Analyzing...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4 mr-2" />
            Analyze Skills
          </>
        )}
      </Button>

      {/* Footer */}
      <div className="mt-6 pt-6 border-t border-sidebar-border">
        <p className="text-xs text-muted-foreground text-center">
          Powered by AI
        </p>
      </div>
    </aside>
  )
}
