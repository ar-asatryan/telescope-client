import { useState, useEffect } from 'react'
import { 
  Search, 
  Users, 
  ChevronDown, 
  ChevronRight,
  Loader2, 
  AlertCircle, 
  Building2,
  Mail,
  Phone,
  User,
  Crown,
  Briefcase,
  Network,
  LayoutGrid,
  MessageSquare,
  ExternalLink,
  Star
} from 'lucide-react'
import { departmentService } from '@/services/departments'
import { teamService } from '@/services/teams'
import type { Department, Team, Employee } from '@/types'

// Avatar color generator based on name
const getAvatarColors = (name: string) => {
  const colors = [
    { from: '#667eea', to: '#764ba2' },
    { from: '#f093fb', to: '#f5576c' },
    { from: '#4facfe', to: '#00f2fe' },
    { from: '#43e97b', to: '#38f9d7' },
    { from: '#fa709a', to: '#fee140' },
    { from: '#a8edea', to: '#fed6e3' },
    { from: '#5ee7df', to: '#b490ca' },
    { from: '#d299c2', to: '#fef9d7' },
  ]
  const index = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length
  return colors[index]
}

const getInitials = (firstName: string, lastName: string) => {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
}

interface DepartmentWithTeams extends Department {
  teams: Team[]
  employeeCount: number
}

// Org Chart Node Component
const OrgChartNode = ({ 
  employee, 
  role, 
  subtitle,
  children,
  isRoot = false,
  accentColor = '#667eea'
}: { 
  employee?: Employee | null
  role: string
  subtitle?: string
  children?: React.ReactNode
  isRoot?: boolean
  accentColor?: string
}) => {
  const colors = employee 
    ? getAvatarColors(`${employee.firstName} ${employee.lastName}`)
    : { from: '#6b7280', to: '#9ca3af' }

  return (
    <div className="flex flex-col items-center">
      {/* Node */}
      <div 
        className={`relative group ${isRoot ? 'mb-8' : 'mb-4'}`}
        style={{ 
          filter: isRoot ? 'drop-shadow(0 20px 40px rgba(0,0,0,0.15))' : 'drop-shadow(0 4px 12px rgba(0,0,0,0.08))'
        }}
      >
        <div 
          className={`
            relative overflow-hidden rounded-2xl transition-all duration-500 
            hover:scale-105 hover:shadow-2xl cursor-pointer
            ${isRoot ? 'p-6' : 'p-4'}
          `}
          style={{ 
            background: 'var(--color-bg-card)',
            border: '1px solid var(--color-border)'
          }}
        >
          {/* Top accent */}
          <div 
            className={`absolute top-0 left-0 right-0 ${isRoot ? 'h-1.5' : 'h-1'}`}
            style={{ background: `linear-gradient(90deg, ${accentColor}, ${colors.to})` }}
          />
          
          <div className="flex items-center gap-4">
            {/* Avatar */}
            <div className="relative">
              <div
                className={`
                  rounded-full flex items-center justify-center text-white font-bold
                  ${isRoot ? 'w-20 h-20 text-2xl' : 'w-14 h-14 text-lg'}
                `}
                style={{ 
                  background: `linear-gradient(135deg, ${colors.from}, ${colors.to})`,
                  boxShadow: `0 8px 24px ${colors.from}40`
                }}
              >
                {employee ? getInitials(employee.firstName, employee.lastName) : '?'}
              </div>
              {isRoot && (
                <div 
                  className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center"
                  style={{ 
                    background: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
                    boxShadow: '0 4px 12px rgba(251, 191, 36, 0.4)'
                  }}
                >
                  <Crown className="w-4 h-4 text-white" />
                </div>
              )}
            </div>
            
            {/* Info */}
            <div className={isRoot ? 'text-left' : 'text-left'}>
              <h4 
                className={`font-bold ${isRoot ? 'text-xl' : 'text-base'}`}
                style={{ color: 'var(--color-text-primary)' }}
              >
                {employee ? `${employee.firstName} ${employee.lastName}` : 'Not Assigned'}
              </h4>
              <p 
                className={`font-medium ${isRoot ? 'text-base' : 'text-sm'}`}
                style={{ color: accentColor }}
              >
                {role}
              </p>
              {subtitle && (
                <p className="text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {/* Quick actions on hover */}
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {employee?.email && (
              <button 
                className="p-2 rounded-lg transition-colors hover:bg-[var(--color-bg-hover)]"
                title="Send email"
              >
                <Mail className="w-4 h-4" style={{ color: 'var(--color-text-muted)' }} />
              </button>
            )}
            <button 
              className="p-2 rounded-lg transition-colors hover:bg-[var(--color-bg-hover)]"
              title="Message"
            >
              <MessageSquare className="w-4 h-4" style={{ color: 'var(--color-text-muted)' }} />
            </button>
          </div>
        </div>
      </div>

      {/* Connector line */}
      {children && (
        <>
          <div 
            className="w-0.5 h-8"
            style={{ background: 'var(--color-border)' }}
          />
          <div className="relative">
            {/* Horizontal line */}
            <div 
              className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5"
              style={{ 
                width: 'calc(100% - 40px)',
                background: 'var(--color-border)'
              }}
            />
            {/* Children */}
            <div className="flex gap-6 pt-8">
              {children}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

// Professional Employee Card
const EmployeeCard = ({ 
  employee, 
  isLead, 
  teamColor,
  teamName,
  index = 0
}: { 
  employee: Employee
  isLead?: boolean
  teamColor: { from: string; to: string }
  teamName: string
  index?: number
}) => {
  const colors = getAvatarColors(`${employee.firstName} ${employee.lastName}`)

  return (
    <div 
      className="group relative overflow-hidden rounded-2xl transition-all duration-500 hover:shadow-xl hover:-translate-y-2"
      style={{ 
        background: 'var(--color-bg-card)',
        border: '1px solid var(--color-border)',
        animationDelay: `${index * 50}ms`
      }}
    >
      {/* Background gradient on hover */}
      <div 
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{ 
          background: `linear-gradient(135deg, ${teamColor.from}08, ${teamColor.to}08)`
        }}
      />
      
      {/* Top accent bar */}
      <div 
        className="h-1"
        style={{ background: `linear-gradient(90deg, ${teamColor.from}, ${teamColor.to})` }}
      />
      
      <div className="relative p-5">
        {/* Lead badge */}
        {isLead && (
          <div 
            className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1"
            style={{ 
              background: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
              color: 'white',
              boxShadow: '0 4px 12px rgba(251, 191, 36, 0.3)'
            }}
          >
            <Star className="w-3 h-3" />
            Lead
          </div>
        )}

        {/* Avatar */}
        <div className="flex justify-center mb-4">
          <div className="relative">
            <div
              className="w-24 h-24 rounded-2xl flex items-center justify-center text-white text-2xl font-bold transition-transform duration-500 group-hover:scale-110"
              style={{ 
                background: `linear-gradient(135deg, ${colors.from}, ${colors.to})`,
                boxShadow: `0 12px 32px ${colors.from}30`
              }}
            >
              {getInitials(employee.firstName, employee.lastName)}
            </div>
            
            {/* Status indicator */}
            <div 
              className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white dark:border-[var(--color-bg-card)]"
              style={{ background: '#10b981' }}
              title="Active"
            />
          </div>
        </div>

        {/* Name and Position */}
        <div className="text-center mb-4">
          <h4 
            className="font-bold text-lg mb-1 group-hover:text-[var(--color-accent)] transition-colors"
            style={{ color: 'var(--color-text-primary)' }}
          >
            {employee.firstName} {employee.lastName}
          </h4>
          <p 
            className="text-sm font-medium"
            style={{ color: teamColor.from }}
          >
            {employee.position}
          </p>
        </div>

        {/* Contact buttons */}
        <div className="flex justify-center gap-2 mb-4">
          <a
            href={`mailto:${employee.email}`}
            className="p-2.5 rounded-xl transition-all duration-300 hover:scale-110"
            style={{ 
              background: 'var(--color-bg-hover)',
              color: 'var(--color-text-muted)'
            }}
            title={employee.email}
          >
            <Mail className="w-4 h-4" />
          </a>
          {employee.phone && (
            <a
              href={`tel:${employee.phone}`}
              className="p-2.5 rounded-xl transition-all duration-300 hover:scale-110"
              style={{ 
                background: 'var(--color-bg-hover)',
                color: 'var(--color-text-muted)'
              }}
              title={employee.phone}
            >
              <Phone className="w-4 h-4" />
            </a>
          )}
          <button
            className="p-2.5 rounded-xl transition-all duration-300 hover:scale-110"
            style={{ 
              background: 'var(--color-bg-hover)',
              color: 'var(--color-text-muted)'
            }}
            title="View profile"
          >
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>

        {/* Email display */}
        <div 
          className="text-center text-xs truncate px-2 py-2 rounded-lg"
          style={{ 
            background: 'var(--color-bg-hover)',
            color: 'var(--color-text-muted)'
          }}
        >
          {employee.email}
        </div>
      </div>

      {/* Team badge at bottom */}
      <div 
        className="px-4 py-3 flex items-center justify-center gap-2"
        style={{ 
          background: `linear-gradient(90deg, ${teamColor.from}, ${teamColor.to})`
        }}
      >
        <Briefcase className="w-3.5 h-3.5 text-white/80" />
        <span className="text-xs font-semibold text-white">{teamName}</span>
      </div>
    </div>
  )
}

// Team Section with better styling
const TeamSection = ({ team, teamIndex }: { team: Team; teamIndex: number }) => {
  const [isExpanded, setIsExpanded] = useState(true)
  
  const teamColors = [
    { from: '#667eea', to: '#764ba2', light: '#667eea15' },
    { from: '#f093fb', to: '#f5576c', light: '#f093fb15' },
    { from: '#4facfe', to: '#00f2fe', light: '#4facfe15' },
    { from: '#43e97b', to: '#38f9d7', light: '#43e97b15' },
    { from: '#fa709a', to: '#fee140', light: '#fa709a15' },
    { from: '#5ee7df', to: '#b490ca', light: '#5ee7df15' },
  ]
  const teamColor = teamColors[teamIndex % teamColors.length]
  const members = team.members || []

  return (
    <div className="mb-8">
      {/* Team Header */}
      <button 
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-5 rounded-2xl transition-all duration-300 hover:shadow-lg mb-4"
        style={{ 
          background: teamColor.light,
          border: `1px solid ${teamColor.from}30`
        }}
      >
          <div className="flex items-center gap-4">
            <div 
            className="w-14 h-14 rounded-xl flex items-center justify-center"
            style={{ 
              background: `linear-gradient(135deg, ${teamColor.from}, ${teamColor.to})`,
              boxShadow: `0 8px 24px ${teamColor.from}40`
            }}
          >
            <Briefcase className="w-6 h-6 text-white" />
          </div>
          <div className="text-left">
            <h4 
              className="font-bold text-xl"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {team.name}
            </h4>
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
              {team.lead 
                ? <>Led by <span style={{ color: teamColor.from, fontWeight: 600 }}>{team.lead.firstName} {team.lead.lastName}</span></>
                : 'No team lead assigned'
              }
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div 
            className="px-4 py-2 rounded-xl font-bold text-lg"
            style={{ 
              background: `linear-gradient(135deg, ${teamColor.from}, ${teamColor.to})`,
              color: 'white'
            }}
          >
            {members.length}
          </div>
          <ChevronDown 
            className={`w-6 h-6 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
            style={{ color: teamColor.from }}
          />
        </div>
      </button>

      {/* Team Members Grid */}
      {isExpanded && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-5 animate-in fade-in slide-in-from-top-4 duration-500">
          {members.map((member, idx) => (
            <EmployeeCard 
              key={member.id} 
              employee={member} 
              isLead={team.leadId === member.id}
              teamColor={teamColor}
              teamName={team.name}
              index={idx}
            />
          ))}
        </div>
      )}

      {isExpanded && members.length === 0 && (
        <div 
          className="text-center py-16 rounded-2xl"
          style={{ 
            background: 'var(--color-bg-hover)',
            border: '2px dashed var(--color-border)'
          }}
        >
          <Users className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-text-muted)' }} />
          <p className="text-lg font-medium" style={{ color: 'var(--color-text-secondary)' }}>
            No team members yet
          </p>
          <p className="text-sm mt-1" style={{ color: 'var(--color-text-muted)' }}>
            Add employees to this team to see them here
          </p>
        </div>
      )}
    </div>
  )
}

// Department Card
const DepartmentCard = ({ 
  department, 
  isExpanded, 
  onToggle,
  index
}: { 
  department: DepartmentWithTeams
  isExpanded: boolean
  onToggle: () => void
  index: number
}) => {
  const headColors = department.head 
    ? getAvatarColors(`${department.head.firstName} ${department.head.lastName}`)
    : { from: '#6b7280', to: '#9ca3af' }

  const deptColors = [
    { accent: '#667eea', bg: 'linear-gradient(135deg, #667eea, #764ba2)' },
    { accent: '#0ea5e9', bg: 'linear-gradient(135deg, #0ea5e9, #06b6d4)' },
    { accent: '#10b981', bg: 'linear-gradient(135deg, #10b981, #34d399)' },
    { accent: '#f59e0b', bg: 'linear-gradient(135deg, #f59e0b, #fbbf24)' },
  ]
  const deptColor = deptColors[index % deptColors.length]

  return (
    <div className="mb-6">
      <button
        onClick={onToggle}
        className="w-full rounded-2xl overflow-hidden transition-all duration-500 hover:shadow-2xl"
        style={{ 
          background: 'var(--color-bg-card)',
          border: '1px solid var(--color-border)'
        }}
      >
        <div className="flex items-center justify-between p-6">
          <div className="flex items-center gap-5">
            {/* Department Head Avatar */}
            <div className="relative">
              <div 
                className="w-20 h-20 rounded-2xl flex items-center justify-center text-white text-2xl font-bold"
                style={{ 
                  background: `linear-gradient(135deg, ${headColors.from}, ${headColors.to})`,
                  boxShadow: `0 12px 32px ${headColors.from}30`
                }}
              >
                {department.head 
                  ? getInitials(department.head.firstName, department.head.lastName)
                  : <Building2 className="w-8 h-8" />
                }
              </div>
              {department.head && (
                <div 
                  className="absolute -bottom-2 -right-2 w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: deptColor.bg }}
                >
                  <Crown className="w-4 h-4 text-white" />
                </div>
              )}
            </div>
            
            <div className="text-left">
              <h3 
                className="font-bold text-2xl mb-1"
                style={{ color: 'var(--color-text-primary)' }}
              >
                {department.name}
              </h3>
              <p className="text-base" style={{ color: 'var(--color-text-muted)' }}>
                {department.head 
                  ? <><span style={{ color: deptColor.accent, fontWeight: 600 }}>{department.head.firstName} {department.head.lastName}</span> · {department.head.position || 'Department Head'}</>
                  : 'No department head assigned'
                }
              </p>
              <div className="flex items-center gap-3 mt-3">
                <span 
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold"
                  style={{ 
                    background: `${deptColor.accent}15`,
                    color: deptColor.accent
                  }}
                >
                  <Briefcase className="w-4 h-4" />
                  {department.teams.length} team{department.teams.length !== 1 ? 's' : ''}
                </span>
                <span 
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold"
                  style={{ 
                    background: 'var(--color-bg-hover)',
                    color: 'var(--color-text-secondary)'
                  }}
                >
                  <Users className="w-4 h-4" />
                  {department.employeeCount} member{department.employeeCount !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
          </div>
          
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300"
            style={{ 
              background: isExpanded ? deptColor.bg : 'var(--color-bg-hover)',
            }}
          >
            <ChevronRight 
              className={`w-6 h-6 transition-transform duration-300 ${isExpanded ? 'rotate-90' : ''}`}
              style={{ color: isExpanded ? 'white' : 'var(--color-text-muted)' }}
            />
          </div>
        </div>
      </button>

      {/* Teams Content */}
      {isExpanded && (
        <div 
          className="ml-6 mt-4 pl-8 animate-in fade-in slide-in-from-top-4 duration-500"
          style={{ borderLeft: `3px solid ${deptColor.accent}30` }}
        >
          {department.teams.length === 0 ? (
            <div 
              className="text-center py-12 rounded-2xl"
              style={{ background: 'var(--color-bg-hover)' }}
            >
              <p style={{ color: 'var(--color-text-muted)' }}>No teams in this department</p>
            </div>
          ) : (
            department.teams.map((team, idx) => (
              <TeamSection key={team.id} team={team} teamIndex={idx} />
            ))
          )}
        </div>
      )}
    </div>
  )
}

export function Teams() {
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedDepts, setExpandedDepts] = useState<Set<number>>(new Set())
  const [departments, setDepartments] = useState<DepartmentWithTeams[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'hierarchy' | 'grid'>('hierarchy')

  useEffect(() => {
    async function fetchData() {
      setLoading(true)
      setError(null)
      try {
        const [depts, allTeams] = await Promise.all([
          departmentService.getAll(),
          teamService.getAll()
        ])

        const departmentsWithTeams: DepartmentWithTeams[] = depts.map(dept => {
          const deptTeams = allTeams.filter(team => team.departmentId === dept.id)
          const employeeCount = deptTeams.reduce((sum, team) => sum + (team.members?.length || 0), 0)
          return { ...dept, teams: deptTeams, employeeCount }
        })

        setDepartments(departmentsWithTeams)
        setExpandedDepts(new Set(departmentsWithTeams.map(d => d.id)))
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load organization data')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const totalEmployees = departments.reduce((acc, dept) => acc + dept.employeeCount, 0)
  const totalTeams = departments.reduce((acc, dept) => acc + dept.teams.length, 0)

  const toggleDept = (deptId: number) => {
    setExpandedDepts(prev => {
      const next = new Set(prev)
      next.has(deptId) ? next.delete(deptId) : next.add(deptId)
      return next
    })
  }

  const filteredDepartments = departments.filter(dept => {
    if (!searchQuery) return true
    const q = searchQuery.toLowerCase()
    return dept.name.toLowerCase().includes(q) ||
      (dept.head && `${dept.head.firstName} ${dept.head.lastName}`.toLowerCase().includes(q)) ||
      dept.teams.some(t => t.name.toLowerCase().includes(q) ||
        t.members?.some(m => `${m.firstName} ${m.lastName}`.toLowerCase().includes(q)))
  })

  return (
    <div className="space-y-8">
      {/* Hero Header */}
      <div 
        className="relative overflow-hidden rounded-3xl p-8"
        style={{ 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)'
        }}
      >
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-40 h-40 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-0 right-0 w-60 h-60 rounded-full bg-white blur-3xl" />
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <Network className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white">
              Organization
            </h1>
          </div>
          <p className="text-white/80 text-lg ml-16">
            Explore teams, departments, and organizational structure
          </p>
          
          {/* Quick Stats */}
          <div className="flex gap-6 mt-8 ml-16">
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-6 py-4">
              <p className="text-white/70 text-sm">Employees</p>
              <p className="text-3xl font-bold text-white">{totalEmployees}</p>
        </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-6 py-4">
              <p className="text-white/70 text-sm">Departments</p>
              <p className="text-3xl font-bold text-white">{departments.length}</p>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-6 py-4">
              <p className="text-white/70 text-sm">Teams</p>
              <p className="text-3xl font-bold text-white">{totalTeams}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and View Toggle */}
      <div 
        className="flex items-center justify-between p-4 rounded-2xl"
        style={{ 
          background: 'var(--color-bg-card)',
          border: '1px solid var(--color-border)'
        }}
      >
        <div className="relative flex-1 max-w-md">
        <Search 
            className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
          style={{ color: 'var(--color-text-muted)' }}
        />
        <input
          type="text"
            placeholder="Search people, teams, departments..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-xl text-base"
            style={{ 
              background: 'var(--color-bg-primary)',
              border: '1px solid var(--color-border)',
              color: 'var(--color-text-primary)'
            }}
        />
      </div>

        <div 
          className="flex items-center rounded-xl p-1.5"
          style={{ background: 'var(--color-bg-primary)', border: '1px solid var(--color-border)' }}
        >
          <button
            onClick={() => setViewMode('hierarchy')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
              viewMode === 'hierarchy' ? 'text-white' : ''
            }`}
            style={{ 
              background: viewMode === 'hierarchy' ? 'linear-gradient(135deg, #667eea, #764ba2)' : 'transparent',
              color: viewMode === 'hierarchy' ? 'white' : 'var(--color-text-muted)'
            }}
          >
            <Network className="w-4 h-4" />
            Hierarchy
          </button>
            <button
            onClick={() => setViewMode('grid')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all`}
              style={{ 
              background: viewMode === 'grid' ? 'linear-gradient(135deg, #667eea, #764ba2)' : 'transparent',
              color: viewMode === 'grid' ? 'white' : 'var(--color-text-muted)'
            }}
          >
            <LayoutGrid className="w-4 h-4" />
            Grid
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-24">
          <div className="text-center">
            <div 
              className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}
            >
              <Loader2 className="w-8 h-8 animate-spin text-white" />
                </div>
            <p className="text-lg font-medium" style={{ color: 'var(--color-text-secondary)' }}>
              Loading organization...
                  </p>
                </div>
              </div>
      )}

      {/* Error */}
      {error && (
        <div 
          className="p-12 rounded-2xl text-center"
          style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}
        >
          <AlertCircle className="w-16 h-16 mx-auto mb-4 text-red-400" />
          <p className="text-xl font-semibold text-red-400 mb-2">Failed to load data</p>
          <p style={{ color: 'var(--color-text-secondary)' }}>{error}</p>
                          </div>
      )}

      {/* Content */}
      {!loading && !error && (
                          <div>
          {filteredDepartments.length === 0 ? (
            <div 
              className="p-16 rounded-2xl text-center"
              style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}
            >
              <Building2 className="w-20 h-20 mx-auto mb-6" style={{ color: 'var(--color-text-muted)' }} />
              <p className="text-2xl font-bold mb-2" style={{ color: 'var(--color-text-primary)' }}>
                No results found
              </p>
              <p className="text-lg" style={{ color: 'var(--color-text-muted)' }}>
                Try adjusting your search query
                            </p>
                          </div>
          ) : (
            filteredDepartments.map((dept, idx) => (
              <DepartmentCard
                key={dept.id}
                department={dept}
                isExpanded={expandedDepts.has(dept.id)}
                onToggle={() => toggleDept(dept.id)}
                index={idx}
              />
            ))
          )}
              </div>
            )}
    </div>
  )
}
