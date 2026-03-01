'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { Film, LayoutDashboard, Plus, Bot } from 'lucide-react'
import { callAIAgent } from '@/lib/aiAgent'

import DashboardSection from './sections/DashboardSection'
import type { Project } from './sections/DashboardSection'
import CreationSection from './sections/CreationSection'
import type { CreationFormData } from './sections/CreationSection'
import ReviewSection from './sections/ReviewSection'
import DeliverySection from './sections/DeliverySection'

const MANAGER_AGENT_ID = '69a3a1534621c31666d0ae81'
const DELIVERY_AGENT_ID = '69a3a1538650d8519f15b024'

const AGENTS = [
  { id: MANAGER_AGENT_ID, name: 'Trailer Production Manager', purpose: 'Coordinates narrative, scene, and voiceover sub-agents' },
  { id: DELIVERY_AGENT_ID, name: 'Delivery Compilation Agent', purpose: 'Compiles approved blueprint into a production-ready PDF' },
]

const SAMPLE_PROJECTS: Project[] = [
  {
    id: 'sample-1',
    name: 'The Last Frontier',
    genre: 'Sci-Fi',
    audience: 'Young Adult',
    status: 'Finalized',
    date: '2025-02-28',
  },
  {
    id: 'sample-2',
    name: 'Crimson Tide Rising',
    genre: 'Thriller',
    audience: 'Mature',
    status: 'In Review',
    date: '2025-02-27',
  },
  {
    id: 'sample-3',
    name: 'Summer Hearts',
    genre: 'Romance',
    audience: 'General',
    status: 'Draft',
    date: '2025-02-26',
  },
]

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

type Screen = 'dashboard' | 'creation' | 'review' | 'delivery'

export default function Page() {
  const [screen, setScreen] = useState<Screen>('dashboard')
  const [projects, setProjects] = useState<Project[]>([])
  const [currentProject, setCurrentProject] = useState<Project | null>(null)
  const [blueprintData, setBlueprintData] = useState<any>(null)
  const [deliveryData, setDeliveryData] = useState<any>(null)
  const [deliveryFiles, setDeliveryFiles] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [sampleMode, setSampleMode] = useState(false)
  const [voiceoverEnabled, setVoiceoverEnabled] = useState(true)
  const [currentFormData, setCurrentFormData] = useState<CreationFormData | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    try {
      const stored = localStorage.getItem('cinetrailer_projects')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) setProjects(parsed)
      }
    } catch { /* ignore */ }
  }, [])

  const saveProjects = useCallback((updated: Project[]) => {
    setProjects(updated)
    try {
      localStorage.setItem('cinetrailer_projects', JSON.stringify(updated))
    } catch { /* ignore */ }
  }, [])

  const displayProjects = sampleMode && projects.length === 0 ? SAMPLE_PROJECTS : projects

  const handleNewTrailer = () => {
    setCurrentProject(null)
    setBlueprintData(null)
    setDeliveryData(null)
    setDeliveryFiles([])
    setError(null)
    setScreen('creation')
  }

  const handleSelectProject = (project: Project) => {
    setCurrentProject(project)
    if (project.blueprintData) {
      setBlueprintData(project.blueprintData)
      setVoiceoverEnabled(!!project.formData?.voiceoverEnabled)
      if (project.status === 'Finalized' && project.deliveryData) {
        setDeliveryData(project.deliveryData)
        setDeliveryFiles(Array.isArray(project.deliveryFiles) ? project.deliveryFiles : [])
        setScreen('delivery')
      } else {
        setScreen('review')
      }
    } else {
      setScreen('creation')
    }
  }

  const handleDeleteProject = (id: string) => {
    const updated = projects.filter((p) => p.id !== id)
    saveProjects(updated)
  }

  const handleGenerate = async (formData: CreationFormData) => {
    setLoading(true)
    setActiveAgentId(MANAGER_AGENT_ID)
    setError(null)
    setCurrentFormData(formData)
    setVoiceoverEnabled(formData.voiceoverEnabled)

    const message = `Generate a trailer package for the following:

PROJECT TITLE: ${formData.projectTitle}
GENRE: ${formData.genre}
TARGET AUDIENCE: ${formData.audience}
STUDIO STYLE GUIDELINES: ${formData.styleGuidelines || 'None specified'}
VOICEOVER: ${formData.voiceoverEnabled ? 'Enabled' : 'Disabled'}
VOICEOVER TONE: ${formData.voiceoverTone}
MUSIC/SOUND DIRECTION: ${formData.musicDirection || 'None specified'}

SOURCE MATERIAL:
${formData.sourceText || 'No source text provided - please generate based on project parameters.'}`

    try {
      const result = await callAIAgent(
        message,
        MANAGER_AGENT_ID,
        formData.uploadedAssets.length > 0 ? { assets: formData.uploadedAssets } : undefined
      )

      if (result.success && result?.response?.status === 'success') {
        const blueprint = result?.response?.result?.trailer_blueprint ?? result?.response?.result ?? {}
        setBlueprintData(blueprint)

        const newProject: Project = {
          id: currentProject?.id ?? `proj-${Date.now()}`,
          name: formData.projectTitle,
          genre: formData.genre,
          audience: formData.audience,
          status: 'In Review',
          date: new Date().toISOString().split('T')[0],
          blueprintData: blueprint,
          formData: formData,
        }
        setCurrentProject(newProject)

        const existingIdx = projects.findIndex((p) => p.id === newProject.id)
        const updated = existingIdx >= 0
          ? projects.map((p, i) => (i === existingIdx ? newProject : p))
          : [...projects, newProject]
        saveProjects(updated)
        setScreen('review')
      } else {
        setError(result?.error ?? result?.response?.message ?? 'Failed to generate trailer package.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }

  const handleRegenerate = async () => {
    if (currentFormData) {
      await handleGenerate(currentFormData)
    }
  }

  const handleApprove = async () => {
    if (!blueprintData) return
    setLoading(true)
    setActiveAgentId(DELIVERY_AGENT_ID)
    setError(null)

    const deliveryMessage = `Compile the following approved trailer blueprint into a production-ready package:

${JSON.stringify(blueprintData, null, 2)}

Please create a comprehensive PDF document with all sections.`

    try {
      const result = await callAIAgent(deliveryMessage, DELIVERY_AGENT_ID)

      if (result.success) {
        const summary = result?.response?.result ?? {}
        const files = Array.isArray(result?.module_outputs?.artifact_files)
          ? result.module_outputs.artifact_files
          : []

        setDeliveryData(summary)
        setDeliveryFiles(files)

        if (currentProject) {
          const updated: Project = {
            ...currentProject,
            status: 'Finalized',
            deliveryData: summary,
            deliveryFiles: files,
          }
          setCurrentProject(updated)
          const updatedList = projects.map((p) =>
            p.id === updated.id ? updated : p
          )
          saveProjects(updatedList)
        }
        setScreen('delivery')
      } else {
        setError(result?.error ?? result?.response?.message ?? 'Failed to compile delivery package.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }

  return (
    <ErrorBoundary>
      <SidebarProvider>
        <div className="min-h-screen flex w-full bg-background text-foreground">
          <Sidebar className="border-r border-border">
            <SidebarHeader className="p-4">
              <div className="flex items-center gap-2">
                <Film className="h-5 w-5 text-[hsl(0,70%,55%)]" />
                <span className="font-serif text-lg font-bold tracking-tight" style={{ letterSpacing: '-0.02em' }}>
                  CineTrailer AI
                </span>
              </div>
            </SidebarHeader>

            <SidebarContent className="px-2">
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    onClick={() => { setScreen('dashboard'); setError(null) }}
                    isActive={screen === 'dashboard'}
                    className="gap-3"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    <span>Dashboard</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    onClick={handleNewTrailer}
                    isActive={screen === 'creation'}
                    className="gap-3"
                  >
                    <Plus className="h-4 w-4" />
                    <span>New Trailer</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>

              <Separator className="my-4" />

              <div className="px-3">
                <div className="flex items-center justify-between">
                  <Label className="text-xs text-muted-foreground">Sample Data</Label>
                  <Switch checked={sampleMode} onCheckedChange={setSampleMode} />
                </div>
              </div>
            </SidebarContent>

            <SidebarFooter className="p-3">
              <div className="space-y-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium px-1">Agents</p>
                {AGENTS.map((agent) => (
                  <div key={agent.id} className="flex items-center gap-2 px-1 py-1">
                    <div className={`w-1.5 h-1.5 flex-shrink-0 ${activeAgentId === agent.id ? 'bg-[hsl(0,70%,55%)]' : 'bg-muted-foreground/30'}`} />
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium truncate">{agent.name}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{agent.purpose}</p>
                    </div>
                  </div>
                ))}
              </div>
            </SidebarFooter>
          </Sidebar>

          <SidebarInset className="flex-1 flex flex-col">
            <header className="flex items-center justify-between px-6 py-3 border-b border-border">
              <div className="flex items-center gap-3">
                <SidebarTrigger />
                <Separator orientation="vertical" className="h-5" />
                <span className="text-sm text-muted-foreground capitalize">
                  {screen === 'creation' ? 'New Trailer' : screen}
                </span>
              </div>
              {activeAgentId && (
                <Badge variant="outline" className="border-[hsl(0,70%,55%)] text-[hsl(0,70%,55%)] text-xs animate-pulse">
                  <Bot className="h-3 w-3 mr-1" />
                  Agent Working
                </Badge>
              )}
            </header>

            <main className="flex-1 p-6 overflow-hidden">
              {error && (
                <div className="mb-4 p-3 bg-[hsl(0,70%,55%)]/10 border border-[hsl(0,70%,55%)]/30 text-sm">
                  <p className="text-[hsl(0,70%,55%)]">{error}</p>
                  <button onClick={() => setError(null)} className="text-xs text-muted-foreground mt-1 hover:text-foreground">
                    Dismiss
                  </button>
                </div>
              )}

              {screen === 'dashboard' && (
                <DashboardSection
                  projects={displayProjects}
                  onNewTrailer={handleNewTrailer}
                  onSelectProject={handleSelectProject}
                  onDeleteProject={handleDeleteProject}
                />
              )}

              {screen === 'creation' && (
                <CreationSection
                  loading={loading}
                  onGenerate={handleGenerate}
                  onBack={() => setScreen('dashboard')}
                />
              )}

              {screen === 'review' && (
                <ReviewSection
                  blueprintData={blueprintData}
                  loading={loading}
                  onApprove={handleApprove}
                  onRegenerate={handleRegenerate}
                  onBack={() => setScreen('creation')}
                  voiceoverEnabled={voiceoverEnabled}
                />
              )}

              {screen === 'delivery' && (
                <DeliverySection
                  deliveryData={deliveryData}
                  deliveryFiles={deliveryFiles}
                  loading={loading}
                  projectTitle={currentProject?.name ?? ''}
                  onBack={() => setScreen('dashboard')}
                />
              )}
            </main>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </ErrorBoundary>
  )
}
