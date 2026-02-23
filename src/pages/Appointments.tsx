import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppointments, useUpdateAppointmentStatus, useDeleteAppointment, useAppointmentStats } from '../hooks/useAppointments'
import type { Appointment, AppointmentWithDetails } from '../services/appointmentService'
import {
  CalendarDaysIcon,
  MagnifyingGlassIcon,
  UserIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  FunnelIcon,
  XMarkIcon,
  PlusIcon,
  HeartIcon,
  BeakerIcon,
  ScissorsIcon,
  ShieldCheckIcon,
  Squares2X2Icon,
  ListBulletIcon
} from '@heroicons/react/24/outline'

function Appointments() {
  const navigate = useNavigate()
  
  // Fetch appointments data using React Query
  const { data: appointments = [], isLoading, error, refetch } = useAppointments()
  const { data: stats = { total: 0, pending: 0, confirmed: 0, completed: 0, cancelled: 0, today: 0, thisWeek: 0, byType: {}, byPriority: {} }, isLoading: statsLoading } = useAppointmentStats()
  
  // Mutations
  const updateStatusMutation = useUpdateAppointmentStatus()
  const deleteAppointmentMutation = useDeleteAppointment()



  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterDate, setFilterDate] = useState<string>('')
  const [filterDoctor, setFilterDoctor] = useState<string>('')
  const [searchTerm, setSearchTerm] = useState('')
  const [viewMode, setViewMode] = useState<'today' | 'upcoming' | 'all'>('all')
  const [displayMode, setDisplayMode] = useState<'table' | 'cards'>('cards')

  // Get unique doctors for filter
  const uniqueDoctors = [...new Set(appointments.map(apt => apt.doctor?.name).filter(Boolean))]

  // Filter appointments based on various criteria
  const filteredAppointments = appointments.filter(appointment => {
    const statusMatch = filterStatus === 'all' || appointment.status.toLowerCase() === filterStatus
    const dateMatch = !filterDate || appointment.appointment_date === filterDate
    const doctorMatch = !filterDoctor || appointment.doctor?.name === filterDoctor
    const searchMatch = !searchTerm || 
      appointment.patient?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.doctor?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.reason?.toLowerCase().includes(searchTerm.toLowerCase())

    let viewModeMatch = true
    const today = new Date().toISOString().split('T')[0]
    const appointmentDate = appointment.appointment_date

    if (viewMode === 'today') {
      viewModeMatch = appointmentDate === today
    } else if (viewMode === 'upcoming') {
      viewModeMatch = appointmentDate >= today
    }

    return statusMatch && dateMatch && doctorMatch && searchMatch && viewModeMatch
  })

  // Sort appointments by date and time
  const sortedAppointments = filteredAppointments.sort((a, b) => {
    const dateTimeA = new Date(`${a.appointment_date}T${a.appointment_time}`)
    const dateTimeB = new Date(`${b.appointment_date}T${b.appointment_time}`)
    return dateTimeA.getTime() - dateTimeB.getTime()
  })

  const handleStatusChange = async (id: string, newStatus: Appointment['status']) => {
    try {
      await updateStatusMutation.mutateAsync({ id, status: newStatus })
    } catch (error) {
      console.error('Error updating appointment status:', error)
    }
  }

  const handleDeleteAppointment = async (id: string) => {
    if (confirm('Are you sure you want to delete this appointment?')) {
      try {
        await deleteAppointmentMutation.mutateAsync(id)
      } catch (error) {
        console.error('Error deleting appointment:', error)
      }
    }
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'confirmed':
        return 'bg-success-green-100 text-success-green-800'
      case 'scheduled':
        return 'bg-bright-orange-100 text-bright-orange-800' 
      case 'completed':
        return 'bg-healthcare-100 text-healthcare-800'
      case 'cancelled':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-warm-gray-100 text-warm-gray-800'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'high':
        return 'text-red-600'
      case 'medium':
        return 'text-bright-orange-600'
      case 'low':
        return 'text-healthcare-600'
      default:
        return 'text-warm-gray-600'
    }
  }

  const getTypeIcon = (type: string) => {
    const icons: { [key: string]: any } = {
      'Consultation': UserIcon,
      'Follow-up': HeartIcon,
      'Emergency': ExclamationTriangleIcon,
      'Surgery': ScissorsIcon,
      'Checkup': HeartIcon,
      'Lab Work': BeakerIcon
    }
    const IconComponent = icons[type || 'Consultation'] || CalendarDaysIcon
    return <IconComponent className="w-5 h-5" />
  }

  const clearFilters = () => {
    setFilterStatus('all')
    setFilterDate('')
    setFilterDoctor('')
    setSearchTerm('')
    setViewMode('all')
  }



  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-6 lg:space-y-0">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-healthcare-100 rounded-2xl">
            <CalendarDaysIcon className="w-8 h-8 text-healthcare-600" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-warm-gray-800">Appointments</h1>
            <p className="text-warm-gray-600 text-lg">Manage your clinic's appointments</p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          {/* View Mode Toggle */}
          <div className="bg-white rounded-xl border border-warm-gray-200 p-1 flex shadow-sm">
            <button
              onClick={() => setViewMode('today')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                viewMode === 'today' 
                  ? 'bg-healthcare-600 text-white shadow-md' 
                  : 'text-warm-gray-600 hover:text-healthcare-600 hover:bg-healthcare-50'
              }`}
            >
              Today
            </button>
            <button
              onClick={() => setViewMode('upcoming')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                viewMode === 'upcoming' 
                  ? 'bg-healthcare-600 text-white shadow-md' 
                  : 'text-warm-gray-600 hover:text-healthcare-600 hover:bg-healthcare-50'
              }`}
            >
              Upcoming
            </button>
            <button
              onClick={() => setViewMode('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                viewMode === 'all' 
                  ? 'bg-healthcare-600 text-white shadow-md' 
                  : 'text-warm-gray-600 hover:text-healthcare-600 hover:bg-healthcare-50'
              }`}
            >
              All
            </button>
          </div>
          
          {/* Display Mode Toggle */}
          <div className="bg-white rounded-xl border border-warm-gray-200 p-1 flex shadow-sm">
            <button
              onClick={() => setDisplayMode('cards')}
              className={`p-2 rounded-lg transition-all duration-200 ${
                displayMode === 'cards'
                  ? 'bg-healthcare-600 text-white shadow-md'
                  : 'text-warm-gray-600 hover:text-healthcare-600 hover:bg-healthcare-50'
              }`}
            >
              <Squares2X2Icon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setDisplayMode('table')}
              className={`p-2 rounded-lg transition-all duration-200 ${
                displayMode === 'table'
                  ? 'bg-healthcare-600 text-white shadow-md'
                  : 'text-warm-gray-600 hover:text-healthcare-600 hover:bg-healthcare-50'
              }`}
            >
              <ListBulletIcon className="w-4 h-4" />
            </button>
          </div>

          <button 
            onClick={() => navigate('/book-appointment')}
            className="bg-healthcare-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-healthcare-700 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center space-x-2 transform hover:-translate-y-1"
          >
            <PlusIcon className="w-5 h-5" />
            <span>New Appointment</span>
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 fade-in">
        <div className="bg-healthcare-500 p-6 rounded-2xl text-white shadow-lg transform hover:-translate-y-1 transition-all duration-300">
          <div className="text-3xl font-bold mb-2">{stats.total}</div>
          <div className="text-white opacity-90 font-medium">Total Appointments</div>
        </div>
        <div className="bg-healthcare-600 p-6 rounded-2xl text-white shadow-lg transform hover:-translate-y-1 transition-all duration-300">
          <div className="text-3xl font-bold mb-2">{stats.today}</div>
          <div className="text-white opacity-90 font-medium">Today's Appointments</div>
        </div>
        <div className="bg-healthcare-700 p-6 rounded-2xl text-white shadow-lg transform hover:-translate-y-1 transition-all duration-300">
          <div className="text-3xl font-bold mb-2">{stats.pending}</div>
          <div className="text-white opacity-90 font-medium">Scheduled</div>
        </div>
        <div className="bg-vibrant-teal-600 p-6 rounded-2xl text-white shadow-lg transform hover:-translate-y-1 transition-all duration-300">
          <div className="text-3xl font-bold mb-2">{stats.confirmed}</div>
          <div className="text-white opacity-90 font-medium">Confirmed</div>
        </div>
        <div className="bg-healthcare-800 p-6 rounded-2xl text-white shadow-lg transform hover:-translate-y-1 transition-all duration-300">
          <div className="text-3xl font-bold mb-2">{stats.completed}</div>
          <div className="text-white opacity-90 font-medium">Completed</div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-2xl shadow-lg p-4 border border-warm-gray-100 fade-in" style={{animationDelay: '0.1s'}}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-warm-gray-800 flex items-center gap-2">
            <FunnelIcon className="w-5 h-5 text-healthcare-600" />
            Filters
          </h3>
          {(searchTerm || filterStatus !== 'all' || filterDoctor || filterDate) && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 px-2 py-1 text-xs text-warm-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition-all duration-200"
            >
              <XMarkIcon className="w-3 h-3" />
              Clear
            </button>
          )}
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="w-4 h-4 text-warm-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search appointments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-warm-gray-200 rounded-lg focus:ring-2 focus:ring-healthcare-500 focus:border-transparent transition-all duration-200 bg-white"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 text-sm border border-warm-gray-200 rounded-lg focus:ring-2 focus:ring-healthcare-500 focus:border-transparent transition-all duration-200 bg-white"
          >
            <option value="all">All Statuses</option>
            <option value="confirmed">Confirmed</option>
            <option value="scheduled">Scheduled</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select
            value={filterDoctor}
            onChange={(e) => setFilterDoctor(e.target.value)}
            className="px-3 py-2 text-sm border border-warm-gray-200 rounded-lg focus:ring-2 focus:ring-healthcare-500 focus:border-transparent transition-all duration-200 bg-white"
          >
            <option value="">All Doctors</option>
            {uniqueDoctors.map((doctor) => (
              <option key={doctor} value={doctor}>{doctor}</option>
            ))}
          </select>
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="px-3 py-2 text-sm border border-warm-gray-200 rounded-lg focus:ring-2 focus:ring-healthcare-500 focus:border-transparent transition-all duration-200 bg-white"
          />
          <button
            onClick={clearFilters}
            className="px-3 py-2 text-sm border border-warm-gray-200 text-warm-gray-700 rounded-lg hover:bg-warm-gray-50 transition-all duration-200 font-medium"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Appointments Display */}
      <div className="modern-card fade-in" style={{animationDelay: '0.2s'}}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-warm-gray-800 flex items-center gap-3">
            <CalendarDaysIcon className="w-7 h-7 text-healthcare-600" />
            Appointments
          </h2>
          <div className="text-warm-gray-500 text-sm">
            Showing {sortedAppointments.length} of {appointments.length} appointments
          </div>
        </div>

        {displayMode === 'cards' ? (
          /* Card View */
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {sortedAppointments.map((appointment, index) => (
              <div key={appointment.id} className="group relative bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-warm-gray-200 hover:border-healthcare-300 slide-up" style={{animationDelay: (index * 0.1) + 's'}}>
                {/* Simple background accent */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-healthcare-50 rounded-full -translate-y-8 translate-x-8 opacity-50"></div>
                
                {/* Appointment Card Header */}
                <div className="relative z-10 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-healthcare-100 rounded-xl">
                        {getTypeIcon(appointment.type || '')}
                      </div>
                      <div>
                        <h3 className="font-bold text-warm-gray-800 text-lg">{appointment.patient?.name}</h3>
                        <p className="text-sm text-warm-gray-600">{appointment.type}</p>
                      </div>
                    </div>
                    <span className={`inline-flex px-3 py-1.5 rounded-full text-xs font-semibold ${
                      appointment.status === 'confirmed' ? 'bg-success-green-100 text-success-green-800' :
                      appointment.status === 'scheduled' ? 'bg-bright-orange-100 text-bright-orange-800' :
                      appointment.status === 'completed' ? 'bg-healthcare-100 text-healthcare-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {appointment.status}
                    </span>
                  </div>

                  {/* Appointment Details */}
                  <div className="space-y-3 mb-6">
                    <div className="bg-warm-gray-50 rounded-lg p-3">
                      <div className="flex items-center gap-3 text-sm">
                        <UserIcon className="w-4 h-4 text-healthcare-600" />
                        <span className="text-warm-gray-800 font-medium">{appointment.doctor?.name}</span>
                      </div>
                    </div>
                    <div className="bg-warm-gray-50 rounded-lg p-3">
                      <div className="flex items-center gap-3 text-sm">
                        <CalendarDaysIcon className="w-4 h-4 text-healthcare-600" />
                        <span className="text-warm-gray-800 font-medium">
                          {new Date(appointment.appointment_date + 'T00:00:00').toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric', 
                            year: 'numeric' 
                          })}
                        </span>
                      </div>
                    </div>
                    <div className="bg-warm-gray-50 rounded-lg p-3">
                      <div className="flex items-center gap-3 text-sm">
                        <ClockIcon className="w-4 h-4 text-healthcare-600" />
                        <span className="text-warm-gray-800 font-medium">{appointment.appointment_time}</span>
                      </div>
                    </div>
                    {appointment.priority && (
                      <div className="bg-red-50 rounded-lg p-3">
                        <div className="flex items-center gap-3 text-sm">
                          <ExclamationTriangleIcon className="w-4 h-4 text-red-500" />
                          <span className={`font-medium ${getPriorityColor(appointment.priority)}`}>{appointment.priority} Priority</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-warm-gray-100 pt-4">
                    {appointment.reason && (
                      <p className="text-sm text-warm-gray-700 mb-4 bg-warm-gray-50 rounded-lg p-3">{appointment.reason}</p>
                    )}
                  
                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-2">
                    {appointment.status === 'scheduled' && (
                      <button
                        onClick={() => handleStatusChange(appointment.id, 'confirmed')}
                        className="flex items-center gap-1 px-3 py-1.5 bg-success-green-600 text-white text-xs font-medium rounded-lg hover:bg-success-green-700 transition-colors duration-200"
                      >
                        <CheckCircleIcon className="w-3 h-3" />
                        Confirm
                      </button>
                    )}
                    {appointment.status === 'confirmed' && (
                      <button
                        onClick={() => handleStatusChange(appointment.id, 'completed')}
                        className="flex items-center gap-1 px-3 py-1.5 bg-healthcare-600 text-white text-xs font-medium rounded-lg hover:bg-healthcare-700 transition-colors duration-200"
                      >
                        <ShieldCheckIcon className="w-3 h-3" />
                        Complete
                      </button>
                    )}
                    {(appointment.status === 'scheduled' || appointment.status === 'confirmed') && (
                      <button
                        onClick={() => handleStatusChange(appointment.id, 'cancelled')}
                        className="flex items-center gap-1 px-3 py-1.5 bg-bright-orange-600 text-white text-xs font-medium rounded-lg hover:bg-bright-orange-700 transition-colors duration-200"
                      >
                        <XCircleIcon className="w-3 h-3" />
                        Cancel
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteAppointment(appointment.id)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-red-600 text-white text-xs font-medium rounded-lg hover:bg-red-700 transition-colors duration-200"
                    >
                      <TrashIcon className="w-3 h-3" />
                      Delete
                    </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* List View */
          <div className="space-y-3">
            {sortedAppointments.map((appointment, index) => (
              <div key={appointment.id} className="bg-white rounded-xl shadow-sm border border-warm-gray-200 p-4 hover:shadow-md hover:border-healthcare-300 transition-all duration-200 group slide-up" style={{animationDelay: (index * 0.05) + 's'}}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="p-2 bg-healthcare-100 rounded-xl">
                      {getTypeIcon(appointment.type || '')}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="text-base font-semibold text-warm-gray-800">
                          {appointment.patient?.name}
                        </h3>
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                          appointment.status === 'confirmed' ? 'bg-success-green-100 text-success-green-800' :
                          appointment.status === 'scheduled' ? 'bg-bright-orange-100 text-bright-orange-800' :
                          appointment.status === 'completed' ? 'bg-healthcare-100 text-healthcare-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {appointment.status}
                        </span>
                        {appointment.priority && (
                          <span className={`text-xs font-medium ${getPriorityColor(appointment.priority)}`}>
                            {appointment.priority} Priority
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-xs text-warm-gray-600">
                        <div className="flex items-center gap-1">
                          <UserIcon className="w-3 h-3 text-healthcare-600" />
                          <span className="font-medium">{appointment.doctor?.name}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <CalendarDaysIcon className="w-3 h-3 text-healthcare-600" />
                          <span>{new Date(appointment.appointment_date + 'T00:00:00').toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric' 
                          })}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <ClockIcon className="w-3 h-3 text-healthcare-600" />
                          <span>{appointment.appointment_time}</span>
                        </div>
                        <span className="text-warm-gray-500">{appointment.type}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {appointment.status === 'scheduled' && (
                      <button
                        onClick={() => handleStatusChange(appointment.id, 'confirmed')}
                        className="p-1.5 text-success-green-600 hover:bg-success-green-50 rounded-lg transition-colors duration-200"
                      >
                        <CheckCircleIcon className="w-4 h-4" />
                      </button>
                    )}
                    {appointment.status === 'confirmed' && (
                      <button
                        onClick={() => handleStatusChange(appointment.id, 'completed')}
                        className="p-1.5 text-healthcare-600 hover:bg-healthcare-50 rounded-lg transition-colors duration-200"
                      >
                        <ShieldCheckIcon className="w-4 h-4" />
                      </button>
                    )}
                    {(appointment.status === 'scheduled' || appointment.status === 'confirmed') && (
                      <button
                        onClick={() => handleStatusChange(appointment.id, 'cancelled')}
                        className="p-1.5 text-bright-orange-600 hover:bg-bright-orange-50 rounded-lg transition-colors duration-200"
                      >
                        <XCircleIcon className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteAppointment(appointment.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {sortedAppointments.length === 0 && (
          <div className="text-center py-16">
            <div className="mb-6 flex justify-center">
              <CalendarDaysIcon className="w-16 h-16 text-warm-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-warm-gray-700 mb-4">
              {searchTerm || filterStatus !== 'all' || filterDoctor || filterDate 
                ? 'No appointments found' 
                : 'No appointments scheduled'}
            </h3>
            <p className="text-warm-gray-500 text-lg mb-6">
              {searchTerm || filterStatus !== 'all' || filterDoctor || filterDate 
                ? 'Try adjusting your search criteria or filters' 
                : 'Schedule your first appointment to get started'}
            </p>
            {(searchTerm || filterStatus !== 'all' || filterDoctor || filterDate) && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-2 px-6 py-3 bg-healthcare-600 text-white rounded-xl hover:bg-healthcare-700 transition-all duration-300 font-medium"
              >
                <XMarkIcon className="w-4 h-4" />
                Clear Filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default Appointments