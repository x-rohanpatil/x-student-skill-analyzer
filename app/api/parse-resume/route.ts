import { generateText, Output } from 'ai'
import { z } from 'zod'

export const maxDuration = 60

const ResumeSkillsSchema = z.object({
  skills: z.array(z.object({
    name: z.string().describe("The skill name, normalized to common industry terms"),
    confidence: z.number().min(0).max(100).describe("How confident the extraction is (0-100)")
  })).describe("List of extracted skills from the resume"),
  experience: z.object({
    years: z.number().nullable().describe("Total years of experience if detectable"),
    projects: z.number().nullable().describe("Number of projects mentioned"),
    internships: z.number().nullable().describe("Number of internships mentioned")
  }).describe("Experience indicators from resume"),
  education: z.object({
    degree: z.string().nullable().describe("Degree type like B.Tech, B.E., M.Tech"),
    branch: z.string().nullable().describe("Branch like CSE, ECE, IT"),
    cgpa: z.number().nullable().describe("CGPA if mentioned")
  }).describe("Education details from resume"),
  certifications: z.array(z.string()).describe("List of certifications mentioned"),
  summary: z.string().describe("Brief summary of the candidate profile")
})

export async function POST(req: Request) {
  try {
    const { resumeText } = await req.json()

    if (!resumeText || typeof resumeText !== 'string') {
      return Response.json(
        { error: 'Resume text is required' },
        { status: 400 }
      )
    }

    const result = await generateText({
      model: 'anthropic/claude-sonnet-4',
      output: Output.object({ schema: ResumeSkillsSchema }),
      prompt: `You are an expert resume parser. Analyze this resume and extract structured information.

Focus on:
1. Technical skills (programming languages, frameworks, tools, databases)
2. Core engineering skills (algorithms, data structures, system design)
3. Soft skills (communication, teamwork, leadership)
4. Experience indicators (projects, internships, years of experience)
5. Education details
6. Certifications

Normalize skill names to common industry terms:
- "ReactJS" → "React"
- "NodeJS" → "Node.js"  
- "DS" or "Data Structure" → "Data Structures"
- "ML" → "Machine Learning"
- "C/C++" → split into "C" and "C++"

Only extract skills that are clearly mentioned or demonstrated. Be conservative with confidence scores.

RESUME TEXT:
${resumeText}

Extract the structured information following the schema.`
    })

    return Response.json({
      success: true,
      data: result.output
    })

  } catch (error) {
    console.error('Resume parsing error:', error)
    return Response.json(
      { error: 'Failed to parse resume' },
      { status: 500 }
    )
  }
}
