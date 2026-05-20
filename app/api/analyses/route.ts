import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const {
      engineeringStream,
      cgpa,
      inputSkills,
      matchedSkills,
      missingSkills,
      readinessScore,
      roadmap,
      githubUsername,
      githubData,
      resumeData,
    } = body

    const { data, error } = await supabase
      .from("skill_analyses")
      .insert({
        user_id: user.id,
        engineering_stream: engineeringStream,
        cgpa,
        input_skills: inputSkills,
        matched_skills: matchedSkills,
        missing_skills: missingSkills,
        readiness_score: readinessScore,
        roadmap,
        github_username: githubUsername || null,
        github_data: githubData || null,
        resume_data: resumeData || null,
      })
      .select()
      .single()

    if (error) {
      console.error("Error saving analysis:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error("Error in save-analysis:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function GET() {
  try {
    const supabase = await createClient()
    
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data, error } = await supabase
      .from("skill_analyses")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(10)

    if (error) {
      console.error("Error fetching analyses:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error("Error in get-analyses:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
