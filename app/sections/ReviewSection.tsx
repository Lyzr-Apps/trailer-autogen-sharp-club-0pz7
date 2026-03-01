'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { ArrowLeft, CheckCircle, RefreshCw, Loader2, BookOpen, Layout, Mic, StickyNote } from 'lucide-react'

interface BlueprintData {
  project_title?: string
  genre?: string
  target_audience?: string
  narrative_script?: string
  scene_breakdown?: string
  voiceover_script?: string
  production_notes?: string
  creative_summary?: string
  recommendations?: string
}

interface ReviewSectionProps {
  blueprintData: BlueprintData | null
  loading: boolean
  onApprove: () => void
  onRegenerate: () => void
  onBack: () => void
  voiceoverEnabled: boolean
}

function parseAgentField(field: string | undefined | null): any {
  if (!field) return null
  try {
    const parsed = JSON.parse(field)
    return parsed
  } catch {
    return field
  }
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-serif font-semibold text-sm mt-4 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-serif font-semibold text-base mt-4 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-serif font-bold text-lg mt-5 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm" style={{ lineHeight: '1.7' }}>{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm" style={{ lineHeight: '1.7' }}>{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-2" />
        return <p key={i} className="text-sm" style={{ lineHeight: '1.7' }}>{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function renderParsedContent(data: any) {
  if (!data) return <p className="text-muted-foreground text-sm">No content available.</p>
  if (typeof data === 'string') return renderMarkdown(data)
  if (typeof data === 'object' && !Array.isArray(data)) {
    return (
      <div className="space-y-4">
        {Object.entries(data).map(([key, value]) => (
          <div key={key}>
            <h4 className="font-serif font-semibold text-sm mb-1 capitalize">
              {key.replace(/_/g, ' ')}
            </h4>
            {typeof value === 'string' ? (
              renderMarkdown(value)
            ) : typeof value === 'object' ? (
              <pre className="text-xs text-muted-foreground bg-secondary p-3 border border-border overflow-x-auto whitespace-pre-wrap">
                {JSON.stringify(value, null, 2)}
              </pre>
            ) : (
              <p className="text-sm" style={{ lineHeight: '1.7' }}>{String(value ?? '')}</p>
            )}
          </div>
        ))}
      </div>
    )
  }
  if (Array.isArray(data)) {
    return (
      <div className="space-y-3">
        {data.map((item, i) => (
          <Card key={i} className="bg-secondary border-border">
            <CardContent className="pt-4">
              {typeof item === 'string' ? (
                renderMarkdown(item)
              ) : typeof item === 'object' ? (
                <div className="space-y-2">
                  {Object.entries(item as Record<string, any>).map(([k, v]) => (
                    <div key={k}>
                      <span className="text-xs text-muted-foreground uppercase tracking-wide">{k.replace(/_/g, ' ')}</span>
                      <p className="text-sm" style={{ lineHeight: '1.7' }}>{String(v ?? '')}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm">{String(item)}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }
  return <p className="text-sm">{String(data)}</p>
}

function SceneBreakdownView({ data }: { data: any }) {
  if (!data) return <p className="text-muted-foreground text-sm">No scene breakdown available.</p>
  const parsed = parseAgentField(typeof data === 'string' ? data : JSON.stringify(data))

  if (typeof parsed === 'string') {
    const sections = parsed.split(/(?=(?:Scene|SCENE|Act|ACT)\s*\d)/gi).filter(Boolean)
    if (sections.length > 1) {
      return (
        <Accordion type="multiple" className="w-full">
          {sections.map((section, i) => {
            const firstLine = section.split('\n')[0]?.trim() ?? `Scene ${i + 1}`
            return (
              <AccordionItem key={i} value={`scene-${i}`} className="border-border">
                <AccordionTrigger className="text-sm font-serif font-semibold hover:no-underline">
                  {firstLine}
                </AccordionTrigger>
                <AccordionContent>
                  {renderMarkdown(section)}
                </AccordionContent>
              </AccordionItem>
            )
          })}
        </Accordion>
      )
    }
    return renderMarkdown(parsed)
  }

  if (Array.isArray(parsed)) {
    return (
      <Accordion type="multiple" className="w-full">
        {parsed.map((scene: any, i: number) => (
          <AccordionItem key={i} value={`scene-${i}`} className="border-border">
            <AccordionTrigger className="text-sm font-serif font-semibold hover:no-underline">
              {scene?.title ?? scene?.name ?? scene?.scene_number ?? `Scene ${i + 1}`}
            </AccordionTrigger>
            <AccordionContent>
              {renderParsedContent(scene)}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    )
  }

  return renderParsedContent(parsed)
}

export default function ReviewSection({
  blueprintData,
  loading,
  onApprove,
  onRegenerate,
  onBack,
  voiceoverEnabled,
}: ReviewSectionProps) {
  const bp = blueprintData

  if (!bp) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-muted-foreground">No blueprint data available.</p>
      </div>
    )
  }

  return (
    <ScrollArea className="h-full">
      <div className="pb-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={onBack} className="text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back
            </Button>
            <Separator orientation="vertical" className="h-5" />
            <div>
              <h1 className="font-serif text-2xl font-bold tracking-tight" style={{ letterSpacing: '-0.02em' }}>
                {bp?.project_title ?? 'Trailer Blueprint'}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                {bp?.genre && <Badge variant="outline" className="text-xs border-border">{bp.genre}</Badge>}
                {bp?.target_audience && <Badge variant="outline" className="text-xs border-border">{bp.target_audience}</Badge>}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={onRegenerate}
              disabled={loading}
              className="border-border"
            >
              {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-2" />}
              Regenerate
            </Button>
            <Button
              onClick={onApprove}
              disabled={loading}
              className="bg-[hsl(0,70%,55%)] hover:bg-[hsl(0,70%,45%)] text-white border-0"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Approve & Finalize
            </Button>
          </div>
        </div>

        <Tabs defaultValue="narrative" className="w-full">
          <TabsList className="bg-secondary border border-border w-full justify-start gap-0 h-auto p-0">
            <TabsTrigger value="narrative" className="data-[state=active]:bg-card data-[state=active]:text-foreground px-4 py-2.5 text-sm gap-2">
              <BookOpen className="h-4 w-4" />
              Narrative
            </TabsTrigger>
            <TabsTrigger value="scenes" className="data-[state=active]:bg-card data-[state=active]:text-foreground px-4 py-2.5 text-sm gap-2">
              <Layout className="h-4 w-4" />
              Scene Breakdown
            </TabsTrigger>
            {voiceoverEnabled && (
              <TabsTrigger value="voiceover" className="data-[state=active]:bg-card data-[state=active]:text-foreground px-4 py-2.5 text-sm gap-2">
                <Mic className="h-4 w-4" />
                Voiceover
              </TabsTrigger>
            )}
            <TabsTrigger value="notes" className="data-[state=active]:bg-card data-[state=active]:text-foreground px-4 py-2.5 text-sm gap-2">
              <StickyNote className="h-4 w-4" />
              Production Notes
            </TabsTrigger>
          </TabsList>

          <div className="mt-6">
            <TabsContent value="narrative">
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="font-serif text-lg font-bold">Narrative Script</CardTitle>
                </CardHeader>
                <CardContent>
                  {renderParsedContent(parseAgentField(bp?.narrative_script))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="scenes">
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="font-serif text-lg font-bold">Scene Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <SceneBreakdownView data={bp?.scene_breakdown} />
                </CardContent>
              </Card>
            </TabsContent>

            {voiceoverEnabled && (
              <TabsContent value="voiceover">
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="font-serif text-lg font-bold">Voiceover Script</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {renderParsedContent(parseAgentField(bp?.voiceover_script))}
                  </CardContent>
                </Card>
              </TabsContent>
            )}

            <TabsContent value="notes">
              <div className="space-y-6">
                {bp?.production_notes && (
                  <Card className="bg-card border-border">
                    <CardHeader>
                      <CardTitle className="font-serif text-base font-bold">Production Notes</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {renderParsedContent(parseAgentField(bp.production_notes))}
                    </CardContent>
                  </Card>
                )}
                {bp?.creative_summary && (
                  <Card className="bg-card border-border">
                    <CardHeader>
                      <CardTitle className="font-serif text-base font-bold">Creative Summary</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {renderParsedContent(parseAgentField(bp.creative_summary))}
                    </CardContent>
                  </Card>
                )}
                {bp?.recommendations && (
                  <Card className="bg-card border-border">
                    <CardHeader>
                      <CardTitle className="font-serif text-base font-bold">Recommendations</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {renderParsedContent(parseAgentField(bp.recommendations))}
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </ScrollArea>
  )
}
