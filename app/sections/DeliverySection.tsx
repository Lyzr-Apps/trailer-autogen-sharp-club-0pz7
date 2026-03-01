'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { ArrowLeft, Download, Loader2, CheckCircle, FileText, Package, BookOpen, StickyNote } from 'lucide-react'

interface DeliveryData {
  package_summary?: string
  compilation_status?: string
  sections_included?: string
  total_pages_estimate?: string
  delivery_notes?: string
}

interface DeliverySectionProps {
  deliveryData: DeliveryData | null
  deliveryFiles: any[]
  loading: boolean
  projectTitle: string
  onBack: () => void
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-serif font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-serif font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-serif font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm" style={{ lineHeight: '1.7' }}>{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm" style={{ lineHeight: '1.7' }}>{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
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

export default function DeliverySection({
  deliveryData,
  deliveryFiles,
  loading,
  projectTitle,
  onBack,
}: DeliverySectionProps) {
  const files = Array.isArray(deliveryFiles) ? deliveryFiles : []
  const dd = deliveryData

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center py-20">
        <div className="w-24 h-24 border border-border flex items-center justify-center mb-8">
          <Package className="h-12 w-12 text-[hsl(0,70%,55%)] animate-pulse" />
        </div>
        <h2 className="font-serif text-2xl font-bold mb-3" style={{ letterSpacing: '-0.02em' }}>
          Compiling Your Package
        </h2>
        <p className="text-muted-foreground text-sm mb-4" style={{ lineHeight: '1.7' }}>
          Assembling all approved sections into a production-ready document
        </p>
        <Loader2 className="h-6 w-6 animate-spin text-[hsl(0,70%,55%)]" />
      </div>
    )
  }

  return (
    <ScrollArea className="h-full">
      <div className="pb-8">
        <div className="flex items-center gap-3 mb-8">
          <Button variant="ghost" size="sm" onClick={onBack} className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Dashboard
          </Button>
          <Separator orientation="vertical" className="h-5" />
          <h1 className="font-serif text-2xl font-bold tracking-tight" style={{ letterSpacing: '-0.02em' }}>
            Delivery
          </h1>
        </div>

        {dd ? (
          <div className="space-y-6">
            {/* Success Header */}
            <Card className="bg-card border-border">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-[hsl(0,70%,55%)]/10 border border-[hsl(0,70%,55%)]/30 flex items-center justify-center">
                    <CheckCircle className="h-6 w-6 text-[hsl(0,70%,55%)]" />
                  </div>
                  <div>
                    <h2 className="font-serif text-xl font-bold" style={{ letterSpacing: '-0.02em' }}>
                      Package Complete
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {projectTitle || 'Trailer'} is ready for download
                    </p>
                  </div>
                </div>
                {dd?.compilation_status && (
                  <Badge className="bg-[hsl(0,70%,55%)] text-white border-0">
                    {dd.compilation_status}
                  </Badge>
                )}
              </CardContent>
            </Card>

            {/* Download Card */}
            {files.length > 0 && (
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="font-serif text-base font-bold flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Download Package
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {files.map((file, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-secondary border border-border">
                        <div className="flex items-center gap-3">
                          <FileText className="h-5 w-5 text-[hsl(0,70%,55%)]" />
                          <div>
                            <p className="text-sm font-medium">{file?.name ?? `Package Document ${i + 1}`}</p>
                            <p className="text-xs text-muted-foreground">{file?.format_type ?? 'PDF'}</p>
                          </div>
                        </div>
                        <a
                          href={file?.file_url ?? '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex"
                        >
                          <Button size="sm" className="bg-[hsl(0,70%,55%)] hover:bg-[hsl(0,70%,45%)] text-white border-0">
                            <Download className="h-4 w-4 mr-1" />
                            Download
                          </Button>
                        </a>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Package Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dd?.package_summary && (
                <Card className="bg-card border-border md:col-span-2">
                  <CardHeader>
                    <CardTitle className="font-serif text-base font-bold flex items-center gap-2">
                      <BookOpen className="h-4 w-4" />
                      Package Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {renderMarkdown(dd.package_summary)}
                  </CardContent>
                </Card>
              )}

              {dd?.sections_included && (
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="font-serif text-sm font-bold">Sections Included</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {renderMarkdown(dd.sections_included)}
                  </CardContent>
                </Card>
              )}

              {dd?.total_pages_estimate && (
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="font-serif text-sm font-bold">Page Estimate</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-serif font-bold text-[hsl(0,70%,55%)]">
                      {dd.total_pages_estimate}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">Estimated total pages</p>
                  </CardContent>
                </Card>
              )}

              {dd?.delivery_notes && (
                <Card className="bg-card border-border md:col-span-2">
                  <CardHeader>
                    <CardTitle className="font-serif text-sm font-bold flex items-center gap-2">
                      <StickyNote className="h-4 w-4" />
                      Delivery Notes
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {renderMarkdown(dd.delivery_notes)}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-20">
            <p className="text-muted-foreground text-sm">No delivery data yet. Approve a blueprint first.</p>
          </div>
        )}
      </div>
    </ScrollArea>
  )
}
