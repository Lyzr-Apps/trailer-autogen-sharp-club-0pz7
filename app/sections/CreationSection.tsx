'use client'

import React, { useState, useRef, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Upload, X, FileText, Loader2, Clapperboard, ArrowLeft } from 'lucide-react'
import { uploadFiles } from '@/lib/aiAgent'

interface CreationSectionProps {
  loading: boolean
  onGenerate: (formData: CreationFormData) => void
  onBack: () => void
}

export interface CreationFormData {
  projectTitle: string
  genre: string
  audience: string
  styleGuidelines: string
  voiceoverEnabled: boolean
  voiceoverTone: string
  musicDirection: string
  sourceText: string
  uploadedAssets: string[]
}

const GENRES = ['Action', 'Drama', 'Horror', 'Comedy', 'Sci-Fi', 'Thriller', 'Romance', 'Documentary']
const AUDIENCES = ['General', 'Family', 'Young Adult', 'Mature']
const TONES = ['Epic', 'Intimate', 'Mysterious', 'Urgent', 'Warm']

const LOADING_STAGES = [
  'Crafting narrative...',
  'Structuring scenes...',
  'Directing voiceover...',
  'Assembling blueprint...',
]

export default function CreationSection({ loading, onGenerate, onBack }: CreationSectionProps) {
  const [formData, setFormData] = useState<CreationFormData>({
    projectTitle: '',
    genre: '',
    audience: 'General',
    styleGuidelines: '',
    voiceoverEnabled: true,
    voiceoverTone: 'Epic',
    musicDirection: '',
    sourceText: '',
    uploadedAssets: [],
  })

  const [uploadedFiles, setUploadedFiles] = useState<{ name: string; id: string }[]>([])
  const [uploading, setUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [loadingStage, setLoadingStage] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    if (loading) {
      const interval = setInterval(() => {
        setLoadingStage((prev) => (prev + 1) % LOADING_STAGES.length)
      }, 3000)
      return () => clearInterval(interval)
    } else {
      setLoadingStage(0)
    }
  }, [loading])

  const handleFileUpload = useCallback(async (files: FileList | File[]) => {
    const fileArray = Array.from(files)
    if (fileArray.length === 0) return
    setUploading(true)
    try {
      const result = await uploadFiles(fileArray)
      if (result.success && Array.isArray(result.asset_ids)) {
        const newFiles = result.asset_ids.map((id, i) => ({
          name: fileArray[i]?.name ?? `File ${i + 1}`,
          id,
        }))
        setUploadedFiles((prev) => [...prev, ...newFiles])
        setFormData((prev) => ({
          ...prev,
          uploadedAssets: [...prev.uploadedAssets, ...result.asset_ids],
        }))
      }
    } catch {
      // Upload failed silently
    } finally {
      setUploading(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragActive(false)
    if (e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files)
    }
  }, [handleFileUpload])

  const removeFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index))
    setFormData((prev) => ({
      ...prev,
      uploadedAssets: prev.uploadedAssets.filter((_, i) => i !== index),
    }))
  }

  const handleSubmit = () => {
    if (!formData.projectTitle.trim() || !formData.genre) return
    onGenerate(formData)
  }

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center py-20">
        <div className="w-24 h-24 border border-border flex items-center justify-center mb-8">
          <Clapperboard className="h-12 w-12 text-[hsl(0,70%,55%)] animate-pulse" />
        </div>
        <h2 className="font-serif text-2xl font-bold mb-3" style={{ letterSpacing: '-0.02em' }}>
          Generating Trailer Package
        </h2>
        <p className="text-muted-foreground text-sm mb-6" style={{ lineHeight: '1.7' }}>
          Our AI directors are collaborating on your blueprint
        </p>
        <div className="flex flex-col items-center gap-3 w-64">
          {LOADING_STAGES.map((stage, i) => (
            <div key={stage} className="flex items-center gap-3 w-full">
              <div className={`w-2 h-2 ${i <= loadingStage ? 'bg-[hsl(0,70%,55%)]' : 'bg-muted'} transition-colors duration-500`} />
              <span className={`text-sm ${i === loadingStage ? 'text-foreground' : 'text-muted-foreground'} transition-colors duration-500`}>
                {stage}
              </span>
              {i === loadingStage && <Loader2 className="h-3 w-3 animate-spin text-[hsl(0,70%,55%)] ml-auto" />}
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <ScrollArea className="h-full">
      <div className="pb-8">
        <div className="flex items-center gap-3 mb-8">
          <Button variant="ghost" size="sm" onClick={onBack} className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Button>
          <Separator orientation="vertical" className="h-5" />
          <h1 className="font-serif text-2xl font-bold tracking-tight" style={{ letterSpacing: '-0.02em' }}>
            New Trailer Project
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* LEFT COLUMN: Source Material */}
          <div className="space-y-6">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="font-serif text-base font-bold">Project Title</CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  placeholder="Enter your project title"
                  value={formData.projectTitle}
                  onChange={(e) => setFormData((prev) => ({ ...prev, projectTitle: e.target.value }))}
                  className="bg-secondary border-border"
                />
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="font-serif text-base font-bold">Source Material</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div
                  className={`border-2 border-dashed ${dragActive ? 'border-[hsl(0,70%,55%)] bg-[hsl(0,70%,55%)]/5' : 'border-border'} p-8 text-center transition-colors cursor-pointer`}
                  onDragOver={(e) => { e.preventDefault(); setDragActive(true) }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    multiple
                    onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
                  />
                  {uploading ? (
                    <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground mb-2" />
                  ) : (
                    <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                  )}
                  <p className="text-sm text-muted-foreground">
                    {uploading ? 'Uploading...' : 'Drop files here or click to upload'}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Screenplays, treatments, synopses</p>
                </div>

                {uploadedFiles.length > 0 && (
                  <div className="space-y-2">
                    {uploadedFiles.map((file, i) => (
                      <div key={file.id} className="flex items-center justify-between p-2 bg-secondary border border-border">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm truncate max-w-[200px]">{file.name}</span>
                        </div>
                        <button onClick={() => removeFile(i)} className="text-muted-foreground hover:text-foreground">
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div>
                  <Label className="text-sm text-muted-foreground mb-2 block">Or paste/type source text</Label>
                  <Textarea
                    placeholder="Paste your screenplay, treatment, or synopsis here..."
                    value={formData.sourceText}
                    onChange={(e) => setFormData((prev) => ({ ...prev, sourceText: e.target.value }))}
                    className="bg-secondary border-border min-h-[180px]"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* RIGHT COLUMN: Configuration */}
          <div className="space-y-6">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="font-serif text-base font-bold">Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div>
                  <Label className="text-sm mb-2 block">Genre</Label>
                  <Select value={formData.genre} onValueChange={(v) => setFormData((prev) => ({ ...prev, genre: v }))}>
                    <SelectTrigger className="bg-secondary border-border">
                      <SelectValue placeholder="Select genre" />
                    </SelectTrigger>
                    <SelectContent>
                      {GENRES.map((g) => (
                        <SelectItem key={g} value={g}>{g}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-sm mb-2 block">Target Audience</Label>
                  <div className="flex flex-wrap gap-2">
                    {AUDIENCES.map((a) => (
                      <button
                        key={a}
                        onClick={() => setFormData((prev) => ({ ...prev, audience: a }))}
                        className={`px-3 py-1.5 text-sm border transition-colors ${formData.audience === a ? 'border-[hsl(0,70%,55%)] text-[hsl(0,70%,55%)] bg-[hsl(0,70%,55%)]/10' : 'border-border text-muted-foreground hover:text-foreground hover:border-foreground/30'}`}
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-sm mb-2 block">Studio Style Guidelines</Label>
                  <Textarea
                    placeholder="Describe visual style, tone, references..."
                    value={formData.styleGuidelines}
                    onChange={(e) => setFormData((prev) => ({ ...prev, styleGuidelines: e.target.value }))}
                    className="bg-secondary border-border min-h-[80px]"
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm block">Voiceover</Label>
                    <p className="text-xs text-muted-foreground">Generate narration script</p>
                  </div>
                  <Switch
                    checked={formData.voiceoverEnabled}
                    onCheckedChange={(v) => setFormData((prev) => ({ ...prev, voiceoverEnabled: v }))}
                  />
                </div>

                {formData.voiceoverEnabled && (
                  <div>
                    <Label className="text-sm mb-2 block">Voiceover Tone</Label>
                    <Select value={formData.voiceoverTone} onValueChange={(v) => setFormData((prev) => ({ ...prev, voiceoverTone: v }))}>
                      <SelectTrigger className="bg-secondary border-border">
                        <SelectValue placeholder="Select tone" />
                      </SelectTrigger>
                      <SelectContent>
                        {TONES.map((t) => (
                          <SelectItem key={t} value={t}>{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div>
                  <Label className="text-sm mb-2 block">Music / Sound Direction</Label>
                  <Textarea
                    placeholder="Describe desired music style, sound effects, pacing..."
                    value={formData.musicDirection}
                    onChange={(e) => setFormData((prev) => ({ ...prev, musicDirection: e.target.value }))}
                    className="bg-secondary border-border min-h-[80px]"
                  />
                </div>
              </CardContent>
            </Card>

            <Button
              onClick={handleSubmit}
              disabled={!formData.projectTitle.trim() || !formData.genre || loading}
              className="w-full bg-[hsl(0,70%,55%)] hover:bg-[hsl(0,70%,45%)] text-white border-0 h-12 text-base font-medium"
            >
              Generate Trailer Package
            </Button>
          </div>
        </div>
      </div>
    </ScrollArea>
  )
}
