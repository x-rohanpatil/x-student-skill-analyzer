"use client"

import { useState } from "react"
import { 
  Upload, 
  Github, 
  Key, 
  Briefcase, 
  Brain, 
  ChevronDown,
  Sparkles
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface SidebarProps {
  onAnalyze?: () => void
}

export function Sidebar({ onAnalyze }: SidebarProps) {
  const [careerRole, setCareerRole] = useState("")
  const [githubUsername, setGithubUsername] = useState("")
  const [apiKey, setApiKey] = useState("")
  const [fileName, setFileName] = useState("")
  const [showApiKey, setShowApiKey] = useState(false)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFileName(file.name)
    }
  }

  return (
    <aside className="w-80 min-h-screen bg-sidebar border-r border-sidebar-border p-6 flex flex-col">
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
      <div className="space-y-6 flex-1">
        <div className="space-y-2">
          <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Target Career
          </Label>
          <div className="relative">
            <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="e.g., Full Stack Developer"
              value={careerRole}
              onChange={(e) => setCareerRole(e.target.value)}
              className="pl-10 bg-sidebar-accent border-sidebar-border text-sidebar-foreground placeholder:text-muted-foreground focus:ring-primary"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Resume Upload
          </Label>
          <label 
            className={cn(
              "flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200",
              "border-sidebar-border bg-sidebar-accent/50 hover:bg-sidebar-accent hover:border-primary/50",
              fileName && "border-primary/50 bg-primary/5"
            )}
          >
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <Upload className={cn("w-8 h-8 mb-2", fileName ? "text-primary" : "text-muted-foreground")} />
              {fileName ? (
                <p className="text-sm text-primary font-medium">{fileName}</p>
              ) : (
                <>
                  <p className="text-sm text-muted-foreground">
                    <span className="font-medium text-primary">Click to upload</span>
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">PDF, DOC, or DOCX</p>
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
              <ChevronDown className={cn("w-4 h-4 transition-transform", showApiKey && "rotate-180")} />
            </button>
          </div>
          <p className="text-xs text-muted-foreground">
            Used for AI-powered analysis
          </p>
        </div>
      </div>

      {/* Analyze Button */}
      <Button 
        onClick={onAnalyze}
        className="w-full mt-6 bg-primary hover:bg-primary/90 text-primary-foreground font-medium h-12 rounded-xl"
      >
        <Sparkles className="w-4 h-4 mr-2" />
        Analyze Skills
      </Button>

      {/* Footer */}
      <div className="mt-6 pt-6 border-t border-sidebar-border">
        <p className="text-xs text-muted-foreground text-center">
          Powered by AI • Privacy First
        </p>
      </div>
    </aside>
  )
}
