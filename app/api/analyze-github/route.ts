import { generateText, Output } from 'ai'
import { z } from 'zod'

export const maxDuration = 60

const GitHubAnalysisSchema = z.object({
  languages: z.array(z.object({
    name: z.string().describe("Programming language name"),
    percentage: z.number().describe("Percentage of codebase"),
    skill: z.string().describe("Normalized skill name for this language")
  })).describe("Languages detected in repositories"),
  frameworks: z.array(z.string()).describe("Frameworks and libraries detected (e.g., React, Django, Express)"),
  tools: z.array(z.string()).describe("Tools and technologies detected (e.g., Docker, AWS, CI/CD)"),
  projectTypes: z.array(z.string()).describe("Types of projects (e.g., Web App, API, ML Model, Mobile App)"),
  skillsDetected: z.array(z.object({
    name: z.string().describe("Skill name"),
    confidence: z.number().min(0).max(100).describe("Confidence level based on repo analysis"),
    evidence: z.string().describe("Brief evidence for this skill detection")
  })).describe("All skills inferred from the GitHub profile"),
  stats: z.object({
    totalRepos: z.number().describe("Total number of public repositories"),
    totalStars: z.number().describe("Total stars across all repos"),
    contributionLevel: z.string().describe("Activity level: High, Medium, Low"),
    topRepo: z.string().nullable().describe("Name of most starred/significant repository")
  }).describe("Profile statistics"),
  summary: z.string().describe("Brief summary of the developer's GitHub profile and strengths")
})

export async function POST(req: Request) {
  try {
    const { username } = await req.json()

    if (!username || typeof username !== 'string') {
      return Response.json(
        { error: 'GitHub username is required' },
        { status: 400 }
      )
    }

    // Fetch GitHub user data
    const userResponse = await fetch(`https://api.github.com/users/${username}`, {
      headers: {
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'SkillSync-App'
      }
    })

    if (!userResponse.ok) {
      if (userResponse.status === 404) {
        return Response.json(
          { error: 'GitHub user not found' },
          { status: 404 }
        )
      }
      throw new Error('Failed to fetch GitHub user')
    }

    const userData = await userResponse.json()

    // Fetch user's repositories
    const reposResponse = await fetch(
      `https://api.github.com/users/${username}/repos?sort=updated&per_page=30`,
      {
        headers: {
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'SkillSync-App'
        }
      }
    )

    if (!reposResponse.ok) {
      throw new Error('Failed to fetch repositories')
    }

    const reposData = await reposResponse.json()

    // Aggregate language data
    const languageStats: Record<string, number> = {}
    let totalSize = 0

    for (const repo of reposData) {
      if (repo.language) {
        languageStats[repo.language] = (languageStats[repo.language] || 0) + (repo.size || 1)
        totalSize += repo.size || 1
      }
    }

    // Convert to percentages
    const languages = Object.entries(languageStats)
      .map(([name, size]) => ({
        name,
        percentage: Math.round((size / totalSize) * 100),
        bytes: size
      }))
      .sort((a, b) => b.percentage - a.percentage)
      .slice(0, 10)

    // Create summary for AI analysis
    const repoSummary = reposData.map((repo: {
      name: string
      description: string | null
      language: string | null
      stargazers_count: number
      topics: string[]
    }) => ({
      name: repo.name,
      description: repo.description,
      language: repo.language,
      stars: repo.stargazers_count,
      topics: repo.topics || []
    }))

    const totalStars = reposData.reduce((sum: number, repo: { stargazers_count: number }) => 
      sum + (repo.stargazers_count || 0), 0)

    // Use AI to analyze the profile and infer skills
    const result = await generateText({
      model: 'anthropic/claude-sonnet-4',
      output: Output.object({ schema: GitHubAnalysisSchema }),
      prompt: `Analyze this GitHub profile and infer programming skills, frameworks, and technologies.

GitHub User: ${username}
Bio: ${userData.bio || 'Not provided'}
Public Repos: ${userData.public_repos}
Followers: ${userData.followers}

Languages Used (by code percentage):
${languages.map(l => `- ${l.name}: ${l.percentage}%`).join('\n')}

Top Repositories:
${JSON.stringify(repoSummary.slice(0, 15), null, 2)}

Based on this GitHub profile:
1. Identify all programming languages and map them to skill names
2. Detect frameworks and libraries from repo names, descriptions, and topics
3. Identify tools and technologies (Docker, CI/CD, cloud services, etc.)
4. Categorize the types of projects this developer builds
5. Infer all skills with confidence levels based on evidence
6. Provide profile statistics
7. Write a brief professional summary

Be thorough in detecting skills - look at repo names, descriptions, topics, and common patterns.
For example:
- "next-app" or "nextjs" topics suggest Next.js
- "flask-api" suggests Flask and API development
- "tensorflow" or "ml-" prefixes suggest Machine Learning
- "docker-compose.yml" pattern suggests Docker knowledge`
    })

    return Response.json({
      success: true,
      data: {
        ...result.output,
        username,
        avatarUrl: userData.avatar_url,
        profileUrl: userData.html_url,
        bio: userData.bio,
        rawLanguages: languages
      }
    })

  } catch (error) {
    console.error('GitHub analysis error:', error)
    return Response.json(
      { error: 'Failed to analyze GitHub profile' },
      { status: 500 }
    )
  }
}
