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
  X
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setResumeFile(file)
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
    })
  }

  const canAnalyze = engineeringStream && skills.length > 0 && cgpa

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

        {/* Skills Input */}
        <div className="space-y-2">
          <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Your Skills <span className="text-rose-400">*</span>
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
            <div className="flex flex-wrap gap-2 mt-3">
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

        {/* Resume Upload */}
        <div className="space-y-2">
          <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Resume Upload
          </Label>
          <label 
            className={cn(
              "flex flex-col items-center justify-center w-full h-24 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200",
              "border-sidebar-border bg-sidebar-accent/50 hover:bg-sidebar-accent hover:border-primary/50",
              resumeFile && "border-primary/50 bg-primary/5"
            )}
          >
            <div className="flex flex-col items-center justify-center py-3">
              <Upload className={cn("w-6 h-6 mb-1", resumeFile ? "text-primary" : "text-muted-foreground")} />
              {resumeFile ? (
                <p className="text-xs text-primary font-medium truncate max-w-[200px]">{resumeFile.name}</p>
              ) : (
                <>
                  <p className="text-xs text-muted-foreground">
                    <span className="font-medium text-primary">Click to upload</span>
                  </p>
                  <p className="text-xs text-muted-foreground">PDF, DOC, DOCX</p>
                </>
              )}
            </div>
            <input 
              type="file" 
              className="hidden" 
              accept=".pdf,.doc,.docx"
              onChange={handleFileChange}
            />
          </label>
        </div>

        {/* GitHub Username */}
        <div className="space-y-2">
          <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            GitHub Username
          </Label>
          <div className="relative">
            <Github className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="e.g., johndev"
              value={githubUsername}
              onChange={(e) => setGithubUsername(e.target.value)}
              className="pl-10 bg-sidebar-accent border-sidebar-border text-sidebar-foreground placeholder:text-muted-foreground focus:ring-primary"
            />
          </div>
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
