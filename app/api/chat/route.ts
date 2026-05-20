import {
  consumeStream,
  convertToModelMessages,
  streamText,
  UIMessage,
} from 'ai'

export const maxDuration = 60

export async function POST(req: Request) {
  const { messages, analysisContext }: { messages: UIMessage[]; analysisContext?: AnalysisContext } = await req.json()

  // Build system prompt with analysis context
  const systemPrompt = buildSystemPrompt(analysisContext)

  const result = streamText({
    model: 'anthropic/claude-sonnet-4',
    system: systemPrompt,
    messages: await convertToModelMessages(messages),
    abortSignal: req.signal,
  })

  return result.toUIMessageStreamResponse({
    originalMessages: messages,
    consumeSseStream: consumeStream,
  })
}

interface AnalysisContext {
  stream: string
  cgpa: number
  skills: string[]
  matchedSkills: Array<{ name: string; proficiency: number }>
  missingSkills: Array<{ name: string; priority: string }>
  readinessScore: number
  hasResume: boolean
  githubUsername: string
}

function buildSystemPrompt(context?: AnalysisContext): string {
  const basePrompt = `You are SkillSync AI, an expert career counselor and skill gap analyzer for engineering students. You help students understand their placement readiness, recommend learning resources, and provide personalized career advice.

Your tone is:
- Encouraging but realistic
- Professional yet friendly
- Data-driven with specific recommendations
- Focused on actionable advice

Guidelines:
- Always provide specific, actionable recommendations
- Reference real courses, platforms, and resources (Coursera, Udemy, freeCodeCamp, LeetCode, etc.)
- Be honest about skill gaps while being motivating
- Consider the Indian engineering placement context (service companies, product companies, WITCH, MAANG)
- Factor in CGPA requirements for different companies
- Provide timeline estimates for skill acquisition`

  if (!context) {
    return `${basePrompt}

The user hasn't completed their skill analysis yet. Help them understand what information you need:
- Their engineering stream/branch
- Current CGPA
- Skills they've learned
- Optionally: resume and GitHub profile

Guide them to use the sidebar to input this information and run an analysis first.`
  }

  return `${basePrompt}

CURRENT STUDENT PROFILE:
------------------------
Engineering Stream: ${context.stream}
CGPA: ${context.cgpa}/10
Resume Uploaded: ${context.hasResume ? 'Yes' : 'No'}
GitHub Profile: ${context.githubUsername || 'Not provided'}

PLACEMENT READINESS SCORE: ${context.readinessScore}%

MATCHED SKILLS (${context.matchedSkills.length}):
${context.matchedSkills.map(s => `- ${s.name}: ${s.proficiency}% proficiency`).join('\n')}

MISSING SKILLS (${context.missingSkills.length}):
${context.missingSkills.map(s => `- ${s.name} (Priority: ${s.priority})`).join('\n')}

Based on this analysis:
1. Answer questions about their specific skill gaps
2. Recommend learning resources for missing skills
3. Provide timeline estimates for becoming placement-ready
4. Suggest projects to build for portfolio
5. Advise on companies that match their profile
6. Help prioritize which skills to learn first
7. Give interview preparation tips for their target roles

Remember to be specific to their ${context.stream} background and current skill level.`
}
