'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Film, Plus, Search, Clock, CheckCircle, FileText, Trash2, Eye } from 'lucide-react'

export interface Project {
  id: string
  name: string
  genre: string
  audience: string
  status: 'Draft' | 'In Review' | 'Finalized'
  date: string
  blueprintData?: any
  deliveryData?: any
  deliveryFiles?: any[]
  sourceText?: string
  formData?: any
}

interface DashboardSectionProps {
  projects: Project[]
  onNewTrailer: () => void
  onSelectProject: (project: Project) => void
  onDeleteProject: (id: string) => void
}

export default function DashboardSection({
  projects,
  onNewTrailer,
  onSelectProject,
  onDeleteProject,
}: DashboardSectionProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [genreFilter, setGenreFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  const filteredProjects = (Array.isArray(projects) ? projects : []).filter((p) => {
    const matchesSearch = (p?.name ?? '').toLowerCase().includes(searchQuery.toLowerCase())
    const matchesGenre = genreFilter === 'all' || p?.genre === genreFilter
    const matchesStatus = statusFilter === 'all' || p?.status === statusFilter
    return matchesSearch && matchesGenre && matchesStatus
  })

  const statusColor = (status: string) => {
    switch (status) {
      case 'Draft': return 'bg-muted text-muted-foreground'
      case 'In Review': return 'bg-[hsl(0,70%,55%)] text-white'
      case 'Finalized': return 'bg-foreground text-background'
      default: return 'bg-muted text-muted-foreground'
    }
  }

  const statusIcon = (status: string) => {
    switch (status) {
      case 'Draft': return <FileText className="h-3 w-3" />
      case 'In Review': return <Clock className="h-3 w-3" />
      case 'Finalized': return <CheckCircle className="h-3 w-3" />
      default: return <FileText className="h-3 w-3" />
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight" style={{ letterSpacing: '-0.02em' }}>Projects</h1>
          <p className="text-muted-foreground text-sm mt-1" style={{ lineHeight: '1.7' }}>
            {filteredProjects.length} trailer {filteredProjects.length === 1 ? 'project' : 'projects'}
          </p>
        </div>
        <Button onClick={onNewTrailer} className="bg-[hsl(0,70%,55%)] hover:bg-[hsl(0,70%,45%)] text-white border-0">
          <Plus className="h-4 w-4 mr-2" />
          New Trailer
        </Button>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search projects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-secondary border-border"
          />
        </div>
        <Select value={genreFilter} onValueChange={setGenreFilter}>
          <SelectTrigger className="w-[160px] bg-secondary border-border">
            <SelectValue placeholder="Genre" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Genres</SelectItem>
            <SelectItem value="Action">Action</SelectItem>
            <SelectItem value="Drama">Drama</SelectItem>
            <SelectItem value="Horror">Horror</SelectItem>
            <SelectItem value="Comedy">Comedy</SelectItem>
            <SelectItem value="Sci-Fi">Sci-Fi</SelectItem>
            <SelectItem value="Thriller">Thriller</SelectItem>
            <SelectItem value="Romance">Romance</SelectItem>
            <SelectItem value="Documentary">Documentary</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px] bg-secondary border-border">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="Draft">Draft</SelectItem>
            <SelectItem value="In Review">In Review</SelectItem>
            <SelectItem value="Finalized">Finalized</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Separator className="mb-6" />

      {filteredProjects.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-20">
          <div className="w-20 h-20 border border-border flex items-center justify-center mb-6">
            <Film className="h-10 w-10 text-muted-foreground" />
          </div>
          <h2 className="font-serif text-xl font-bold mb-2">
            {projects.length === 0 ? 'Create your first trailer' : 'No matching projects'}
          </h2>
          <p className="text-muted-foreground text-sm mb-6 max-w-sm" style={{ lineHeight: '1.7' }}>
            {projects.length === 0
              ? 'Start by creating a new trailer project. Upload your source material and let AI craft a complete trailer package.'
              : 'Try adjusting your search or filter criteria.'}
          </p>
          {projects.length === 0 && (
            <Button onClick={onNewTrailer} className="bg-[hsl(0,70%,55%)] hover:bg-[hsl(0,70%,45%)] text-white border-0">
              <Plus className="h-4 w-4 mr-2" />
              Create Trailer
            </Button>
          )}
        </div>
      ) : (
        <ScrollArea className="flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProjects.map((project) => (
              <Card
                key={project.id}
                className="bg-card border-border cursor-pointer transition-colors duration-200 hover:border-foreground/30 group"
                onClick={() => onSelectProject(project)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <CardTitle className="font-serif text-lg font-bold tracking-tight" style={{ letterSpacing: '-0.02em' }}>
                      {project.name || 'Untitled Project'}
                    </CardTitle>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onDeleteProject(project.id)
                      }}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:text-[hsl(0,70%,55%)]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2 mb-3">
                    <Badge variant="outline" className="text-xs border-border">
                      {project.genre || 'Unset'}
                    </Badge>
                    <Badge variant="outline" className="text-xs border-border">
                      {project.audience || 'General'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className={`flex items-center gap-1.5 text-xs px-2 py-1 ${statusColor(project.status)}`}>
                      {statusIcon(project.status)}
                      {project.status}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {project.date || ''}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      )}
    </div>
  )
}
