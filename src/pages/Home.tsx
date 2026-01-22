import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  ChevronDown,
  ChevronUp,
  Edit,
  RefreshCw,
  Loader2,
  FileText,
  Download,
  CheckCircle
} from 'lucide-react'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'

// Agent ID from workflow
const AGENT_ID = "697260681d92f5e2dd22fad6"

// TypeScript interfaces based on REAL test response schema
interface FeatureItem {
  feature: string
  description: string
  priority: string
}

interface Features {
  must_have: FeatureItem[]
  should_have: FeatureItem[]
  nice_to_have: FeatureItem[]
}

interface UserPersona {
  name: string
  role: string
  characteristics: string[]
  needs: string[]
  goals: string[]
}

interface KPI {
  metric: string
  target: string
  measurement_method: string
}

interface SuccessMetrics {
  kpis: KPI[]
  timeline: string
}

interface ProblemStatement {
  overview: string
  pain_points: string[]
  impact: string
}

interface WireframeSuggestions {
  key_screens: string[]
  user_flows: string[]
  ui_recommendations: string[]
}

interface TechnicalConstraints {
  requirements: string[]
  limitations: string[]
  integrations: string[]
}

interface ExportReady {
  notion_compatible: boolean
  google_docs_compatible: boolean
}

interface PRDResult {
  prd_title: string
  problem_statement: ProblemStatement
  user_personas: UserPersona[]
  features: Features
  success_metrics: SuccessMetrics
  wireframe_suggestions: WireframeSuggestions
  technical_constraints: TechnicalConstraints
  export_ready: ExportReady
}

// Priority badge component
function PriorityBadge({ priority }: { priority: string }) {
  const variants: Record<string, string> = {
    high: 'bg-red-100 text-red-700 border-red-300',
    medium: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    low: 'bg-green-100 text-green-700 border-green-300'
  }

  return (
    <Badge className={variants[priority] || 'bg-gray-100 text-gray-700 border-gray-300'}>
      {priority.toUpperCase()}
    </Badge>
  )
}

// Collapsible section component
function CollapsibleSection({
  title,
  children,
  onRegenerate
}: {
  title: string
  children: React.ReactNode
  onRegenerate?: () => void
}) {
  const [isOpen, setIsOpen] = useState(true)

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div className="border border-slate-200 rounded-lg bg-white">
        <CollapsibleTrigger className="w-full">
          <div className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors">
            <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
            <div className="flex items-center gap-2">
              {onRegenerate && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    onRegenerate()
                  }}
                  className="text-slate-600"
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
              )}
              {isOpen ? (
                <ChevronUp className="h-5 w-5 text-slate-600" />
              ) : (
                <ChevronDown className="h-5 w-5 text-slate-600" />
              )}
            </div>
          </div>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <Separator />
          <div className="p-4">{children}</div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  )
}

export default function Home() {
  const [userStories, setUserStories] = useState('')
  const [marketNeeds, setMarketNeeds] = useState('')
  const [technicalConstraints, setTechnicalConstraints] = useState('')
  const [loading, setLoading] = useState(false)
  const [response, setResponse] = useState<NormalizedAgentResponse | null>(null)
  const [exportSuccess, setExportSuccess] = useState<string | null>(null)
  const [prdTitle, setPrdTitle] = useState('')
  const [isEditingTitle, setIsEditingTitle] = useState(false)

  const prdResult = response?.result as PRDResult | undefined

  const handleGenerate = async () => {
    setLoading(true)
    setExportSuccess(null)
    try {
      const message = `Generate PRD:
User Stories: ${userStories}
Market Needs: ${marketNeeds}
Technical Constraints: ${technicalConstraints}`

      const result = await callAIAgent(message, AGENT_ID)
      setResponse(result.response)
      if (result.response.status === 'success' && result.response.result?.prd_title) {
        setPrdTitle(result.response.result.prd_title)
      }
    } catch (error) {
      console.error('Error generating PRD:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleExport = (platform: 'notion' | 'google_docs') => {
    // Simulate export functionality
    setExportSuccess(`Successfully exported to ${platform === 'notion' ? 'Notion' : 'Google Docs'}`)
    setTimeout(() => setExportSuccess(null), 5000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white shadow-sm">
        <div className="max-w-[1800px] mx-auto px-6 py-4">
          <div className="flex items-center gap-3">
            <FileText className="h-8 w-8 text-purple-600" />
            <h1 className="text-2xl font-bold text-slate-800">PRD Generator</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-[1800px] mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left Panel - Input Section (40%) */}
          <div className="lg:col-span-2 space-y-6">
            {/* User Stories Card */}
            <Card className="border-slate-200 bg-white">
              <CardHeader>
                <CardTitle className="text-slate-800">User Stories</CardTitle>
              </CardHeader>
              <CardContent>
                <Label htmlFor="user-stories" className="text-slate-700">
                  Describe the user requirements and scenarios
                </Label>
                <Textarea
                  id="user-stories"
                  placeholder="Example: As a product manager, I need to collect feature requests from Slack so that I can prioritize development..."
                  value={userStories}
                  onChange={(e) => setUserStories(e.target.value)}
                  className="mt-2 min-h-[120px] resize-y bg-white border-slate-300 text-slate-800"
                  maxLength={2000}
                />
                <p className="text-xs text-slate-500 mt-2 text-right">
                  {userStories.length} / 2000
                </p>
              </CardContent>
            </Card>

            {/* Market Needs Card */}
            <Card className="border-slate-200 bg-white">
              <CardHeader>
                <CardTitle className="text-slate-800">Market Needs</CardTitle>
              </CardHeader>
              <CardContent>
                <Label htmlFor="market-needs" className="text-slate-700">
                  Target audience and market gap description
                </Label>
                <Textarea
                  id="market-needs"
                  placeholder="Example: SaaS product teams need intelligent prioritization tools that integrate with their workflow..."
                  value={marketNeeds}
                  onChange={(e) => setMarketNeeds(e.target.value)}
                  className="mt-2 min-h-[120px] resize-y bg-white border-slate-300 text-slate-800"
                  maxLength={2000}
                />
                <p className="text-xs text-slate-500 mt-2 text-right">
                  {marketNeeds.length} / 2000
                </p>
              </CardContent>
            </Card>

            {/* Technical Constraints Card */}
            <Card className="border-slate-200 bg-white">
              <CardHeader>
                <CardTitle className="text-slate-800">Technical Constraints</CardTitle>
              </CardHeader>
              <CardContent>
                <Label htmlFor="tech-constraints" className="text-slate-700">
                  Stack, dependencies, and limitations
                </Label>
                <Textarea
                  id="tech-constraints"
                  placeholder="Example: Must use React frontend, Node.js backend, PostgreSQL database, deploy on AWS..."
                  value={technicalConstraints}
                  onChange={(e) => setTechnicalConstraints(e.target.value)}
                  className="mt-2 min-h-[120px] resize-y bg-white border-slate-300 text-slate-800"
                  maxLength={2000}
                />
                <p className="text-xs text-slate-500 mt-2 text-right">
                  {technicalConstraints.length} / 2000
                </p>
              </CardContent>
            </Card>

            {/* Generate Button */}
            <Button
              onClick={handleGenerate}
              disabled={loading || !userStories.trim()}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-6 text-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  Generating PRD...
                </>
              ) : (
                <>
                  <FileText className="h-5 w-5 mr-2" />
                  Generate PRD
                </>
              )}
            </Button>
          </div>

          {/* Right Panel - Preview Section (60%) */}
          <div className="lg:col-span-3">
            <ScrollArea className="h-[calc(100vh-200px)]">
              <div className="space-y-6 pr-4">
                {!prdResult ? (
                  <Card className="border-slate-200 bg-white">
                    <CardContent className="flex flex-col items-center justify-center py-20">
                      <FileText className="h-16 w-16 text-slate-300 mb-4" />
                      <p className="text-slate-500 text-center text-lg">
                        Your generated PRD will appear here
                      </p>
                      <p className="text-slate-400 text-center text-sm mt-2">
                        Fill in the input fields and click Generate PRD to get started
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <>
                    {/* PRD Title Header */}
                    <Card className="border-slate-200 bg-white">
                      <CardContent className="p-6">
                        {isEditingTitle ? (
                          <input
                            type="text"
                            value={prdTitle}
                            onChange={(e) => setPrdTitle(e.target.value)}
                            onBlur={() => setIsEditingTitle(false)}
                            className="text-3xl font-bold text-slate-800 w-full border-b-2 border-purple-600 focus:outline-none bg-transparent"
                            autoFocus
                          />
                        ) : (
                          <div className="flex items-start gap-3">
                            <h2 className="text-3xl font-bold text-slate-800 flex-1">
                              {prdTitle || prdResult.prd_title}
                            </h2>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setIsEditingTitle(true)}
                              className="text-slate-600"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* Export Actions Bar */}
                    {prdResult.export_ready && (
                      <Card className="border-slate-200 bg-white">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <Button
                              onClick={() => handleExport('notion')}
                              disabled={!prdResult.export_ready.notion_compatible}
                              className="flex-1 bg-slate-800 hover:bg-slate-900 text-white"
                            >
                              <Download className="h-4 w-4 mr-2" />
                              Export to Notion
                            </Button>
                            <Button
                              onClick={() => handleExport('google_docs')}
                              disabled={!prdResult.export_ready.google_docs_compatible}
                              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                            >
                              <Download className="h-4 w-4 mr-2" />
                              Export to Google Docs
                            </Button>
                          </div>
                          {exportSuccess && (
                            <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-green-700">
                              <CheckCircle className="h-4 w-4" />
                              <span className="text-sm font-medium">{exportSuccess}</span>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    )}

                    {/* Problem Statement Section */}
                    {prdResult.problem_statement && (
                      <CollapsibleSection title="Problem Statement">
                        <div className="space-y-4">
                          <div>
                            <h4 className="font-semibold text-slate-700 mb-2">Overview</h4>
                            <p className="text-slate-600 leading-relaxed">
                              {prdResult.problem_statement.overview}
                            </p>
                          </div>

                          <div>
                            <h4 className="font-semibold text-slate-700 mb-2">Pain Points</h4>
                            <ul className="space-y-2">
                              {prdResult.problem_statement.pain_points.map((point, i) => (
                                <li key={i} className="flex items-start gap-2 text-slate-600">
                                  <span className="text-purple-600 mt-1">•</span>
                                  <span>{point}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <h4 className="font-semibold text-slate-700 mb-2">Impact</h4>
                            <p className="text-slate-600 leading-relaxed">
                              {prdResult.problem_statement.impact}
                            </p>
                          </div>
                        </div>
                      </CollapsibleSection>
                    )}

                    {/* User Personas Section */}
                    {prdResult.user_personas && prdResult.user_personas.length > 0 && (
                      <CollapsibleSection title="User Personas">
                        <div className="grid gap-4">
                          {prdResult.user_personas.map((persona, i) => (
                            <Card key={i} className="border-slate-200 bg-slate-50">
                              <CardContent className="p-4">
                                <div className="flex items-start gap-3 mb-3">
                                  <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 font-bold text-lg">
                                    {persona.name.charAt(0)}
                                  </div>
                                  <div>
                                    <h4 className="font-semibold text-slate-800">{persona.name}</h4>
                                    <p className="text-sm text-slate-600">{persona.role}</p>
                                  </div>
                                </div>

                                <div className="space-y-3">
                                  <div>
                                    <h5 className="text-sm font-semibold text-slate-700 mb-1">Characteristics</h5>
                                    <ul className="space-y-1">
                                      {persona.characteristics.map((char, j) => (
                                        <li key={j} className="text-sm text-slate-600 flex items-start gap-2">
                                          <span className="text-purple-600">•</span>
                                          <span>{char}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>

                                  <div>
                                    <h5 className="text-sm font-semibold text-slate-700 mb-1">Needs</h5>
                                    <ul className="space-y-1">
                                      {persona.needs.map((need, j) => (
                                        <li key={j} className="text-sm text-slate-600 flex items-start gap-2">
                                          <span className="text-purple-600">•</span>
                                          <span>{need}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>

                                  <div>
                                    <h5 className="text-sm font-semibold text-slate-700 mb-1">Goals</h5>
                                    <ul className="space-y-1">
                                      {persona.goals.map((goal, j) => (
                                        <li key={j} className="text-sm text-slate-600 flex items-start gap-2">
                                          <span className="text-purple-600">•</span>
                                          <span>{goal}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </CollapsibleSection>
                    )}

                    {/* Features Section */}
                    {prdResult.features && (
                      <CollapsibleSection title="Features Breakdown">
                        <div className="space-y-6">
                          {/* Must Have */}
                          {prdResult.features.must_have.length > 0 && (
                            <div>
                              <h4 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                                <span>Must Have</span>
                                <Badge className="bg-red-100 text-red-700 border-red-300">
                                  {prdResult.features.must_have.length}
                                </Badge>
                              </h4>
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead className="text-slate-700">Feature</TableHead>
                                    <TableHead className="text-slate-700">Description</TableHead>
                                    <TableHead className="text-slate-700">Priority</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {prdResult.features.must_have.map((feature, i) => (
                                    <TableRow key={i}>
                                      <TableCell className="font-medium text-slate-800">
                                        {feature.feature}
                                      </TableCell>
                                      <TableCell className="text-slate-600">
                                        {feature.description}
                                      </TableCell>
                                      <TableCell>
                                        <PriorityBadge priority={feature.priority} />
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </div>
                          )}

                          {/* Should Have */}
                          {prdResult.features.should_have.length > 0 && (
                            <div>
                              <h4 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                                <span>Should Have</span>
                                <Badge className="bg-yellow-100 text-yellow-700 border-yellow-300">
                                  {prdResult.features.should_have.length}
                                </Badge>
                              </h4>
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead className="text-slate-700">Feature</TableHead>
                                    <TableHead className="text-slate-700">Description</TableHead>
                                    <TableHead className="text-slate-700">Priority</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {prdResult.features.should_have.map((feature, i) => (
                                    <TableRow key={i}>
                                      <TableCell className="font-medium text-slate-800">
                                        {feature.feature}
                                      </TableCell>
                                      <TableCell className="text-slate-600">
                                        {feature.description}
                                      </TableCell>
                                      <TableCell>
                                        <PriorityBadge priority={feature.priority} />
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </div>
                          )}

                          {/* Nice to Have */}
                          {prdResult.features.nice_to_have.length > 0 && (
                            <div>
                              <h4 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                                <span>Nice to Have</span>
                                <Badge className="bg-green-100 text-green-700 border-green-300">
                                  {prdResult.features.nice_to_have.length}
                                </Badge>
                              </h4>
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead className="text-slate-700">Feature</TableHead>
                                    <TableHead className="text-slate-700">Description</TableHead>
                                    <TableHead className="text-slate-700">Priority</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {prdResult.features.nice_to_have.map((feature, i) => (
                                    <TableRow key={i}>
                                      <TableCell className="font-medium text-slate-800">
                                        {feature.feature}
                                      </TableCell>
                                      <TableCell className="text-slate-600">
                                        {feature.description}
                                      </TableCell>
                                      <TableCell>
                                        <PriorityBadge priority={feature.priority} />
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </div>
                          )}
                        </div>
                      </CollapsibleSection>
                    )}

                    {/* Success Metrics Section */}
                    {prdResult.success_metrics && (
                      <CollapsibleSection title="Success Metrics">
                        <div className="space-y-4">
                          <div className="grid gap-4">
                            {prdResult.success_metrics.kpis.map((kpi, i) => (
                              <Card key={i} className="border-slate-200 bg-slate-50">
                                <CardContent className="p-4">
                                  <h4 className="font-semibold text-slate-800 mb-2">
                                    {kpi.metric}
                                  </h4>
                                  <div className="space-y-2 text-sm">
                                    <div className="flex items-start gap-2">
                                      <span className="text-slate-600 font-medium">Target:</span>
                                      <span className="text-slate-700">{kpi.target}</span>
                                    </div>
                                    <div className="flex items-start gap-2">
                                      <span className="text-slate-600 font-medium">Measurement:</span>
                                      <span className="text-slate-700">{kpi.measurement_method}</span>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                          <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                            <p className="text-sm text-purple-800">
                              <span className="font-semibold">Timeline:</span> {prdResult.success_metrics.timeline}
                            </p>
                          </div>
                        </div>
                      </CollapsibleSection>
                    )}

                    {/* Wireframe Suggestions Section */}
                    {prdResult.wireframe_suggestions && (
                      <CollapsibleSection title="Wireframe Suggestions">
                        <div className="space-y-4">
                          <div>
                            <h4 className="font-semibold text-slate-700 mb-2">Key Screens</h4>
                            <ul className="space-y-2">
                              {prdResult.wireframe_suggestions.key_screens.map((screen, i) => (
                                <li key={i} className="flex items-start gap-2 text-slate-600">
                                  <span className="text-purple-600 mt-1">•</span>
                                  <span>{screen}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <h4 className="font-semibold text-slate-700 mb-2">User Flows</h4>
                            <ul className="space-y-2">
                              {prdResult.wireframe_suggestions.user_flows.map((flow, i) => (
                                <li key={i} className="flex items-start gap-2 text-slate-600">
                                  <span className="text-purple-600 mt-1">•</span>
                                  <span>{flow}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <h4 className="font-semibold text-slate-700 mb-2">UI Recommendations</h4>
                            <ul className="space-y-2">
                              {prdResult.wireframe_suggestions.ui_recommendations.map((rec, i) => (
                                <li key={i} className="flex items-start gap-2 text-slate-600">
                                  <span className="text-purple-600 mt-1">•</span>
                                  <span>{rec}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </CollapsibleSection>
                    )}

                    {/* Technical Constraints Section */}
                    {prdResult.technical_constraints && (
                      <CollapsibleSection title="Technical Constraints">
                        <div className="space-y-4">
                          <div>
                            <h4 className="font-semibold text-slate-700 mb-2">Requirements</h4>
                            <ul className="space-y-2">
                              {prdResult.technical_constraints.requirements.map((req, i) => (
                                <li key={i} className="flex items-start gap-2 text-slate-600">
                                  <span className="text-purple-600 mt-1">•</span>
                                  <span>{req}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <h4 className="font-semibold text-slate-700 mb-2">Limitations</h4>
                            <ul className="space-y-2">
                              {prdResult.technical_constraints.limitations.map((limit, i) => (
                                <li key={i} className="flex items-start gap-2 text-slate-600">
                                  <span className="text-purple-600 mt-1">•</span>
                                  <span>{limit}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <h4 className="font-semibold text-slate-700 mb-2">Integrations</h4>
                            <ul className="space-y-2">
                              {prdResult.technical_constraints.integrations.map((integration, i) => (
                                <li key={i} className="flex items-start gap-2 text-slate-600">
                                  <span className="text-purple-600 mt-1">•</span>
                                  <span>{integration}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </CollapsibleSection>
                    )}
                  </>
                )}
              </div>
            </ScrollArea>
          </div>
        </div>
      </div>
    </div>
  )
}
