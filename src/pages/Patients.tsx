import { useState, useEffect } from 'react'
import { usePatients, useCreatePatient, useUpdatePatient, useDeletePatient } from '../hooks/usePatients'
import { useAppointments } from '../hooks/useAppointments'
import Layout from '../components/Layout'
import { 
  UsersIcon, 
  PlusIcon, 
  Squares2X2Icon, 
  ListBulletIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  CakeIcon,
  UserIcon,
  HeartIcon,
  ExclamationTriangleIcon,
  DocumentTextIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  CalendarIcon,
  BellAlertIcon,
  UserPlusIcon,
  UserGroupIcon,
  BeakerIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline'

const Patients = () => {
  const { data: patients = [], isLoading, error } = usePatients()
  const { data: appointments = [] } = useAppointments()
  const createPatientMutation = useCreatePatient()
  const updatePatientMutation = useUpdatePatient()
  const deletePatientMutation = useDeletePatient()
  const [viewMode, setViewMode] = useState<'tile' | 'list'>('tile')
  const [searchTerm, setSearchTerm] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(12)
  const [editingPatient, setEditingPatient] = useState<any>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [activeFilters, setActiveFilters] = useState<string[]>([])
  const [upcomingPeriod, setUpcomingPeriod] = useState<'week' | 'month'>('week')
  const [ageRange, setAgeRange] = useState<'all' | 'pediatric' | 'adult' | 'senior'>('all')
  const [newPatient, setNewPatient] = useState({
    name: '',
    age: '',
    phone: '',
    email: '',
    address: '',
    gender: '',
    date_of_birth: '',
    emergency_contact: '',
    emergency_phone: '',
    medical_history: '',
    allergies: ''
  })

  // Reset to page 1 when search changes
  const handleSearchChange = (value: string) => {
    setSearchTerm(value)
    setCurrentPage(1)
    // Reset filters when searching to show all matching results
    if (value && (activeFilters.length > 0 || ageRange !== 'all')) {
      setActiveFilters([])
      setAgeRange('all')
    }
  }

  // Toggle filter selection (AND logic)
  const toggleFilter = (filter: string) => {
    setActiveFilters(prev => {
      if (prev.includes(filter)) {
        return prev.filter(f => f !== filter)
      } else {
        return [...prev, filter]
      }
    })
    setCurrentPage(1)
  }

  // Scroll to top when page changes
  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    // Scroll to the data section with offset for sticky filter
    const dataSection = document.getElementById('patients-data')
    if (dataSection) {
      const elementPosition = dataSection.getBoundingClientRect().top + window.pageYOffset
      const offsetPosition = elementPosition - 120 // Account for sticky filter height
      
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (isEditing && editingPatient) {
        await updatePatientMutation.mutateAsync({
          id: editingPatient.id,
          ...newPatient
        })
      } else {
        await createPatientMutation.mutateAsync(newPatient)
      }
      setShowAddForm(false)
      setIsEditing(false)
      setEditingPatient(null)
      setNewPatient({
        name: '',
        age: '',
        phone: '',
        email: '',
        address: '',
        gender: '',
        date_of_birth: '',
        emergency_contact: '',
        emergency_phone: '',
        medical_history: '',
        allergies: ''
      })
    } catch (error) {
      console.error('Error saving patient:', error)
    }
  }

  const handleEditPatient = (patient: any) => {
    setEditingPatient(patient)
    setNewPatient({
      name: patient.name,
      age: patient.age?.toString() || '',
      phone: patient.phone || '',
      email: patient.email || '',
      address: patient.address || '',
      gender: patient.gender || '',
      date_of_birth: patient.date_of_birth || '',
      emergency_contact: patient.emergency_contact || '',
      emergency_phone: patient.emergency_phone || '',
      medical_history: patient.medical_history || '',
      allergies: patient.allergies || ''
    })
    setIsEditing(true)
    setShowAddForm(true)
  }

  const handleDeletePatient = (id: string) => {
    if (confirm('Are you sure you want to delete this patient?')) {
      deletePatientMutation.mutate(id)
    }
  }

  // Helper functions for filtering
  const getPatientAppointments = (patientId: string) => {
    return (appointments || []).filter(apt => apt.patient_id === patientId)
  }

  const hasUpcomingAppointment = (patientId: string) => {
    const now = new Date()
    const endDate = new Date(now.getTime())
    if (upcomingPeriod === 'week') {
      endDate.setDate(endDate.getDate() + 7)
    } else {
      endDate.setMonth(endDate.getMonth() + 1)
    }
    return getPatientAppointments(patientId).some(apt => {
      const aptDate = new Date(apt.appointment_date + 'T00:00:00')
      return aptDate >= now && aptDate <= endDate && apt.status !== 'cancelled'
    })
  }

  const isOverdueCheckup = (patientId: string) => {
    const patientAppointments = getPatientAppointments(patientId)
    if (patientAppointments.length === 0) return true
    
    const sixMonthsAgo = new Date()
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)
    
    const lastAppointment = patientAppointments
      .filter(apt => apt.status === 'completed')
      .sort((a, b) => new Date(b.appointment_date + 'T00:00:00').getTime() - new Date(a.appointment_date + 'T00:00:00').getTime())[0]
    
    if (!lastAppointment) return true
    return new Date(lastAppointment.appointment_date + 'T00:00:00') < sixMonthsAgo
  }

  const isRecentRegistration = (patient: any) => {
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    return new Date(patient.created_at) >= thirtyDaysAgo
  }

  const isSenior = (patient: any) => patient.age >= 65
  const isPediatric = (patient: any) => patient.age < 18
  const isAdult = (patient: any) => patient.age >= 18 && patient.age < 65
  const matchesAgeRange = (patient: any) => {
    if (ageRange === 'all') return true
    if (ageRange === 'pediatric') return isPediatric(patient)
    if (ageRange === 'adult') return isAdult(patient)
    if (ageRange === 'senior') return isSenior(patient)
    return true
  }
  const hasAllergies = (patient: any) => patient.allergies && patient.allergies.trim() !== ''
  const hasMedicalHistory = (patient: any) => patient.medical_history && patient.medical_history.trim() !== ''

  // Count patients in each category
  const upcomingCount = (patients || []).filter(p => hasUpcomingAppointment(p.id)).length
  const seniorCount = (patients || []).filter(p => isSenior(p)).length
  const pediatricCount = (patients || []).filter(p => isPediatric(p)).length
  const adultCount = (patients || []).filter(p => isAdult(p)).length
  const allergiesCount = (patients || []).filter(p => hasAllergies(p)).length
  const historyCount = (patients || []).filter(p => hasMedicalHistory(p)).length

  // Filter patients based on search and active filters (AND logic)
  const filteredPatients = (patients || []).filter(patient => {
    // Apply search filter
    const matchesSearch = 
      patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.email?.toLowerCase().includes(searchTerm.toLowerCase())
    
    if (!matchesSearch) return false

    // Apply age range filter
    if (!matchesAgeRange(patient)) return false

    // If no other filters active, show all
    if (activeFilters.length === 0) return true

    // Apply AND logic - patient must match ALL active filters
    return activeFilters.every(filter => {
      switch(filter) {
        case 'upcoming': return hasUpcomingAppointment(patient.id)
        case 'allergies': return hasAllergies(patient)
        case 'history': return hasMedicalHistory(patient)
        default: return true
      }
    })
  })

  // Pagination calculations
  const totalPages = Math.ceil(filteredPatients.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedPatients = filteredPatients.slice(startIndex, endIndex)

  // Utility functions
  const getAvatarColor = (index: number) => {
    const colors = [
      "bg-gradient-to-br from-healthcare-500 to-healthcare-600",
      "bg-gradient-to-br from-vibrant-teal-500 to-vibrant-teal-600", 
      "bg-gradient-to-br from-warm-orange-500 to-warm-orange-600",
      "bg-gradient-to-br from-success-green-500 to-success-green-600",
      "bg-gradient-to-br from-purple-500 to-purple-600"
    ]
    return colors[index % colors.length]
  }

  const getPatientInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase()
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-healthcare-50 via-warm-gray-50 to-vibrant-teal-50 flex items-center justify-center">
        <div className="text-center modern-card">
          <div className="mb-4 flex justify-center">
            <UsersIcon className="w-16 h-16 text-healthcare-600 animate-pulse" />
          </div>
          <div className="text-warm-gray-600 text-lg">Loading patient records...</div>
          <div className="mt-4 w-64 h-2 bg-warm-gray-200 rounded-full overflow-hidden mx-auto">
            <div className="h-full bg-gradient-to-r from-healthcare-500 to-vibrant-teal-500 animate-pulse"></div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-healthcare-50 via-warm-gray-50 to-vibrant-teal-50 flex items-center justify-center">
        <div className="text-center modern-card">
          <div className="mb-4 flex justify-center">
            <ExclamationTriangleIcon className="w-16 h-16 text-red-500" />
          </div>
          <div className="text-warm-gray-600 text-lg">Error loading patients: {error.message}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-healthcare-50 via-warm-gray-50 to-vibrant-teal-50">
      {/* Modern Header */}
      <div className="px-8 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 fade-in">
            <h1 className="text-6xl font-bold text-warm-gray-900 mb-6">
              Patient <span className="text-healthcare-600">Management</span>
            </h1>
            <p className="text-xl text-warm-gray-600 max-w-3xl mx-auto leading-relaxed">
              Comprehensive patient records and healthcare management system for exceptional care delivery.
            </p>
          </div>

          {/* Filter Cards - Clickable with AND Logic */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
            {/* Upcoming Appointments */}
            <button
              onClick={() => toggleFilter('upcoming')}
              className={`modern-card group hover:shadow-2xl transition-all duration-500 slide-up text-left w-full relative ${
                activeFilters.includes('upcoming')
                  ? 'bg-gradient-to-r from-healthcare-300 to-healthcare-400 border-l-8 border-healthcare-800 ring-8 ring-healthcare-400/50 shadow-2xl scale-110 z-10'
                  : 'bg-gradient-to-r from-healthcare-50 to-healthcare-100 border-l-4 border-healthcare-500 hover:border-l-6'
              }`}
            >
              {activeFilters.includes('upcoming') && (
                <div className="absolute -top-2 -right-2 bg-success-green-500 rounded-full p-1 shadow-lg z-20">
                  <CheckCircleIcon className="w-6 h-6 text-white" />
                </div>
              )}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className={`text-sm font-semibold mb-1 ${activeFilters.includes('upcoming') ? 'text-healthcare-900' : 'text-healthcare-700'}`}>Upcoming Appointments</h3>
                    <p className={`text-3xl font-bold ${activeFilters.includes('upcoming') ? 'text-healthcare-900' : 'text-healthcare-800'}`}>{upcomingCount}</p>
                  </div>
                  <div className={`p-3 rounded-xl shadow-lg transition-all duration-300 ${
                    activeFilters.includes('upcoming') ? 'bg-healthcare-800 scale-125 ring-4 ring-white' : 'bg-healthcare-600 group-hover:scale-110'
                  }`}>
                    <CalendarIcon className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => setUpcomingPeriod('week')}
                    className={`flex-1 px-2 py-1 text-xs rounded font-medium transition-all ${
                      upcomingPeriod === 'week'
                        ? activeFilters.includes('upcoming') ? 'bg-healthcare-800 text-white' : 'bg-healthcare-600 text-white'
                        : 'bg-healthcare-100 text-healthcare-700 hover:bg-healthcare-200'
                    }`}
                  >
                    Week
                  </button>
                  <button
                    onClick={() => setUpcomingPeriod('month')}
                    className={`flex-1 px-2 py-1 text-xs rounded font-medium transition-all ${
                      upcomingPeriod === 'month'
                        ? activeFilters.includes('upcoming') ? 'bg-healthcare-800 text-white' : 'bg-healthcare-600 text-white'
                        : 'bg-healthcare-100 text-healthcare-700 hover:bg-healthcare-200'
                    }`}
                  >
                    Month
                  </button>
                </div>
              </div>
            </button>

            {/* Age Range */}
            <div
              className={`modern-card group hover:shadow-2xl transition-all duration-500 slide-up text-left w-full relative ${
                ageRange !== 'all'
                  ? 'bg-gradient-to-r from-purple-300 to-purple-400 border-l-8 border-purple-800 ring-8 ring-purple-400/50 shadow-2xl scale-110 z-10'
                  : 'bg-gradient-to-r from-purple-50 to-purple-100 border-l-4 border-purple-500 hover:border-l-6'
              }`}
              style={{animationDelay: '0.05s'}}
            >
              {ageRange !== 'all' && (
                <div className="absolute -top-2 -right-2 bg-success-green-500 rounded-full p-1 shadow-lg z-20">
                  <CheckCircleIcon className="w-6 h-6 text-white" />
                </div>
              )}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className={`text-sm font-semibold mb-1 ${ageRange !== 'all' ? 'text-purple-900' : 'text-purple-700'}`}>Age Range</h3>
                    <p className={`text-3xl font-bold ${ageRange !== 'all' ? 'text-purple-900' : 'text-purple-800'}`}>
                      {ageRange === 'all' ? patients?.length || 0 : 
                       ageRange === 'pediatric' ? pediatricCount :
                       ageRange === 'adult' ? adultCount : seniorCount}
                    </p>
                  </div>
                  <div className={`p-3 rounded-xl shadow-lg transition-all duration-300 ${
                    ageRange !== 'all' ? 'bg-purple-800 scale-125 ring-4 ring-white' : 'bg-purple-600 group-hover:scale-110'
                  }`}>
                    <UserGroupIcon className="w-6 h-6 text-white" />
                  </div>
                </div>
                <select
                  value={ageRange}
                  onChange={(e) => {
                    setAgeRange(e.target.value as any)
                    setCurrentPage(1)
                  }}
                  className={`w-full px-2 py-1 text-xs rounded border font-medium focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                    ageRange !== 'all' ? 'border-purple-800 bg-purple-100 text-purple-900' : 'border-purple-200 bg-white text-purple-700'
                  }`}
                  onClick={(e) => e.stopPropagation()}
                >
                  <option value="all">All Ages</option>
                  <option value="pediatric">Pediatric (&lt;18)</option>
                  <option value="adult">Adult (18-64)</option>
                  <option value="senior">Senior (65+)</option>
                </select>
              </div>
            </div>

            {/* With Allergies */}
            <button
              onClick={() => toggleFilter('allergies')}
              className={`modern-card group hover:shadow-2xl transition-all duration-500 slide-up text-left w-full relative ${
                activeFilters.includes('allergies')
                  ? 'bg-gradient-to-r from-red-300 to-red-400 border-l-8 border-red-800 ring-8 ring-red-400/50 shadow-2xl scale-110 z-10'
                  : 'bg-gradient-to-r from-red-50 to-red-100 border-l-4 border-red-500 hover:border-l-6'
              }`}
              style={{animationDelay: '0.1s'}}
            >
              {activeFilters.includes('allergies') && (
                <div className="absolute -top-2 -right-2 bg-success-green-500 rounded-full p-1 shadow-lg z-20">
                  <CheckCircleIcon className="w-6 h-6 text-white" />
                </div>
              )}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className={`text-sm font-semibold mb-1 ${activeFilters.includes('allergies') ? 'text-red-900' : 'text-red-700'}`}>Allergies</h3>
                  <p className={`text-3xl font-bold ${activeFilters.includes('allergies') ? 'text-red-900' : 'text-red-800'}`}>{allergiesCount}</p>
                  <p className={`text-xs mt-1 ${activeFilters.includes('allergies') ? 'text-red-800' : 'text-red-600'}`}>Has allergies</p>
                </div>
                <div className={`p-3 rounded-xl shadow-lg transition-all duration-300 ${
                  activeFilters.includes('allergies') ? 'bg-red-800 scale-125 ring-4 ring-white' : 'bg-red-600 group-hover:scale-110'
                }`}>
                  <BeakerIcon className="w-6 h-6 text-white" />
                </div>
              </div>
            </button>

            {/* With Medical History */}
            <button
              onClick={() => toggleFilter('history')}
              className={`modern-card group hover:shadow-2xl transition-all duration-500 slide-up text-left w-full relative ${
                activeFilters.includes('history')
                  ? 'bg-gradient-to-r from-indigo-300 to-indigo-400 border-l-8 border-indigo-800 ring-8 ring-indigo-400/50 shadow-2xl scale-110 z-10'
                  : 'bg-gradient-to-r from-indigo-50 to-indigo-100 border-l-4 border-indigo-500 hover:border-l-6'
              }`}
              style={{animationDelay: '0.15s'}}
            >
              {activeFilters.includes('history') && (
                <div className="absolute -top-2 -right-2 bg-success-green-500 rounded-full p-1 shadow-lg z-20">
                  <CheckCircleIcon className="w-6 h-6 text-white" />
                </div>
              )}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className={`text-sm font-semibold mb-1 ${activeFilters.includes('history') ? 'text-indigo-900' : 'text-indigo-700'}`}>History</h3>
                  <p className={`text-3xl font-bold ${activeFilters.includes('history') ? 'text-indigo-900' : 'text-indigo-800'}`}>{historyCount}</p>
                  <p className={`text-xs mt-1 ${activeFilters.includes('history') ? 'text-indigo-800' : 'text-indigo-600'}`}>Medical records</p>
                </div>
                <div className={`p-3 rounded-xl shadow-lg transition-all duration-300 ${
                  activeFilters.includes('history') ? 'bg-indigo-800 scale-125 ring-4 ring-white' : 'bg-indigo-600 group-hover:scale-110'
                }`}>
                  <DocumentTextIcon className="w-6 h-6 text-white" />
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Search and Actions - Sticky */}
      <div className="sticky top-0 z-50 bg-gradient-to-br from-healthcare-50 via-warm-gray-50 to-vibrant-teal-50 py-4 mb-8 fade-in border-b border-warm-gray-200/50 backdrop-blur-sm">
        <div className="px-8">
          <div className="max-w-7xl mx-auto">
            <div className="modern-card shadow-lg">
              <div className="flex flex-col lg:flex-row gap-4 items-center">
              <div className="flex-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MagnifyingGlassIcon className="w-4 h-4 text-warm-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search patients by name, phone, or email..."
                  value={searchTerm}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-warm-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-healthcare-500 focus:border-transparent transition-all duration-200 text-sm h-10"
                />
              </div>

              {/* View Toggle */}
              <div className="flex bg-warm-gray-100 rounded-xl p-1">
                <button
                  onClick={() => setViewMode('tile')}
                  className={`p-2.5 rounded-lg transition-all duration-200 ${
                    viewMode === 'tile'
                      ? 'bg-healthcare-600 text-white shadow-sm'
                      : 'text-warm-gray-600 hover:text-warm-gray-800'
                  }`}
                  title="Tile view"
                >
                  <Squares2X2Icon className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2.5 rounded-lg transition-all duration-200 ${
                    viewMode === 'list'
                      ? 'bg-healthcare-600 text-white shadow-sm'
                      : 'text-warm-gray-600 hover:text-warm-gray-800'
                  }`}
                  title="List view"
                >
                  <ListBulletIcon className="w-4 h-4" />
                </button>
              </div>
              
              <button 
                onClick={() => {
                  setIsEditing(false)
                  setEditingPatient(null)
                  setNewPatient({
                    name: '',
                    age: '',
                    phone: '',
                    email: '',
                    address: '',
                    gender: '',
                    date_of_birth: '',
                    emergency_contact: '',
                    emergency_phone: '',
                    medical_history: '',
                    allergies: ''
                  })
                  setShowAddForm(true)
                }}
                className="px-3 py-2.5 bg-healthcare-600 text-white hover:bg-healthcare-700 rounded-xl font-medium transition-all duration-200 inline-flex items-center gap-2 text-sm h-10"
              >
                <PlusIcon className="w-4 h-4" />
                Add New Patient
              </button>
            </div>
          </div>
        </div>
      </div>
      </div>

      {/* Patients Display */}
      <div id="patients-data" className="px-8 pb-16">
        <div className="max-w-7xl mx-auto">
          {/* Pagination Info */}
          {filteredPatients.length > 0 && (
            <div className="mb-6 flex justify-between items-center text-sm text-warm-gray-600">
              <div>
                Showing {startIndex + 1} to {Math.min(endIndex, filteredPatients.length)} of {filteredPatients.length} patients
                {(activeFilters.length > 0 || ageRange !== 'all') && (
                  <div className="mt-1 flex flex-wrap gap-2">
                    {ageRange !== 'all' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                        {ageRange === 'pediatric' ? 'Pediatric (<18)' :
                         ageRange === 'adult' ? 'Adult (18-64)' : 'Senior (65+)'}
                        <button
                          onClick={() => setAgeRange('all')}
                          className="hover:bg-purple-200 rounded-full p-0.5"
                        >
                          ✕
                        </button>
                      </span>
                    )}
                    {activeFilters.map(filter => {
                      const filterLabels: Record<string, string> = {
                        upcoming: `Upcoming (${upcomingPeriod === 'week' ? 'Week' : 'Month'})`,
                        allergies: 'With Allergies',
                        history: 'With History'
                      }
                      return (
                        <span key={filter} className="inline-flex items-center gap-1 px-2 py-0.5 bg-healthcare-100 text-healthcare-700 rounded-full text-xs font-medium">
                          {filterLabels[filter]}
                          <button
                            onClick={() => toggleFilter(filter)}
                            className="hover:bg-healthcare-200 rounded-full p-0.5"
                          >
                            ✕
                          </button>
                        </span>
                      )
                    })}
                    <button
                      onClick={() => {
                        setActiveFilters([])
                        setAgeRange('all')
                      }}
                      className="text-xs text-warm-gray-500 hover:text-warm-gray-700 underline"
                    >
                      Clear all
                    </button>
                  </div>
                )}
                {searchTerm && (
                  <span className="ml-2 text-vibrant-teal-600 font-medium">
                    (search results from {patients?.length || 0} total)
                  </span>
                )}
              </div>
              {totalPages > 1 && (
                <div className="text-xs text-warm-gray-500">
                  Page {currentPage} of {totalPages}
                </div>
              )}
            </div>
          )}
          
          {filteredPatients.length > 0 ? (
            <div>
              {viewMode === 'tile' ? (
                /* Tile View */
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {paginatedPatients.map((patient, index) => (
                    <div key={patient.id} className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden slide-up h-[30rem] flex flex-col" style={{animationDelay: `${index * 0.05}s`}}>
                      {/* Background Pattern */}
                      <div className="absolute top-0 right-0 w-28 h-28 bg-gradient-to-bl from-healthcare-100/30 to-transparent rounded-full -translate-y-6 translate-x-6 group-hover:scale-125 transition-transform duration-700"></div>
                      <div className="absolute bottom-0 left-0 w-20 h-20 bg-gradient-to-tr from-vibrant-teal-100/20 to-transparent rounded-full translate-y-6 -translate-x-6 group-hover:scale-125 transition-transform duration-700"></div>
                    
                      <div className="relative z-10 p-5 flex flex-col h-full">
                        {/* Patient Header */}
                        <div className="flex items-start justify-between mb-4 flex-shrink-0">
                          <div className="flex items-center gap-3">
                            <div className="relative">
                              <div className={`w-14 h-14 rounded-xl ${getAvatarColor(index)} flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform duration-300`}>
                                <span className="text-white text-lg font-bold">{getPatientInitials(patient.name)}</span>
                              </div>
                            </div>
                            <div className="flex-1">
                              <h3 className="text-lg font-bold text-warm-gray-900 mb-1 group-hover:text-healthcare-700 transition-colors">{patient.name}</h3>
                              <p className="text-warm-gray-500 text-xs font-mono">#{patient.id.slice(0, 8)}</p>
                            </div>
                          </div>
                        </div>

                        {/* Patient Details Grid - Scrollable when needed */}
                        <div className="space-y-3 mb-4 flex-grow overflow-y-auto max-h-[20rem]">
                          {/* Age & Gender Row */}
                          <div className="grid grid-cols-2 gap-2">
                            <div className="bg-gradient-to-r from-healthcare-50 to-healthcare-100/50 rounded-lg p-2 group-hover:from-healthcare-100 group-hover:to-healthcare-200/50 transition-colors duration-300">
                              <div className="flex items-center gap-1 mb-0.5">
                                <CakeIcon className="w-3 h-3 text-healthcare-600" />
                                <span className="text-xs font-semibold text-healthcare-700 uppercase tracking-wide">Age</span>
                              </div>
                              <div className="text-base font-bold text-warm-gray-800">{patient.age}</div>
                              <div className="text-xs text-warm-gray-500 leading-tight">
                                {new Date(patient.date_of_birth).toLocaleDateString('en-US', { 
                                  month: 'short', 
                                  day: 'numeric',
                                  year: '2-digit' 
                                })}
                              </div>
                            </div>
                            
                            <div className="bg-gradient-to-r from-vibrant-teal-50 to-vibrant-teal-100/50 rounded-lg p-2 group-hover:from-vibrant-teal-100 group-hover:to-vibrant-teal-200/50 transition-colors duration-300">
                              <div className="flex items-center gap-1 mb-0.5">
                                <UserIcon className="w-3 h-3 text-vibrant-teal-600" />
                                <span className="text-xs font-semibold text-vibrant-teal-700 uppercase tracking-wide">Gender</span>
                              </div>
                              <div className="text-base font-bold text-warm-gray-800">{patient.gender}</div>
                            </div>
                          </div>

                          {/* Contact Information */}
                          <div className="bg-gradient-to-r from-warm-gray-50 to-warm-gray-100/50 rounded-lg p-2 group-hover:from-warm-gray-100 group-hover:to-warm-gray-200/50 transition-colors duration-300">
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5 text-xs">
                                <PhoneIcon className="w-3 h-3 text-warm-gray-500" />
                                <span className="text-warm-gray-700 font-medium truncate">{patient.phone || 'No phone'}</span>
                              </div>
                              <div className="flex items-center gap-1.5 text-xs">
                                <EnvelopeIcon className="w-3 h-3 text-warm-gray-500" />
                                <span className="text-warm-gray-700 font-medium truncate">{patient.email || 'No email'}</span>
                              </div>
                            </div>
                          </div>

                          {/* Medical Info - Compact */}
                          {(patient.medical_history || patient.allergies) && (
                            <div className="bg-gradient-to-r from-warm-orange-50 to-warm-orange-100/50 rounded-lg p-2 group-hover:from-warm-orange-100 group-hover:to-warm-orange-200/50 transition-colors duration-300">
                              <div className="space-y-1">
                                {patient.allergies && (
                                  <div className="flex items-start gap-1.5 text-xs">
                                    <ExclamationTriangleIcon className="w-3 h-3 text-red-500 mt-0.5 flex-shrink-0" />
                                    <div className="min-w-0">
                                      <span className="text-red-700 font-semibold text-xs uppercase tracking-wide">Allergies</span>
                                      <p className="text-warm-gray-700 text-xs leading-tight truncate">{patient.allergies}</p>
                                    </div>
                                  </div>
                                )}
                                {patient.medical_history && (
                                  <div className="flex items-start gap-1.5 text-xs">
                                    <DocumentTextIcon className="w-3 h-3 text-warm-orange-600 mt-0.5 flex-shrink-0" />
                                    <div className="min-w-0">
                                      <span className="text-warm-orange-700 font-semibold text-xs uppercase tracking-wide">History</span>
                                      <p className="text-warm-gray-700 text-xs leading-tight truncate">{patient.medical_history}</p>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}

                          {/* Emergency Contact - Compact */}
                          {patient.emergency_contact && (
                            <div className="bg-gradient-to-r from-purple-50 to-purple-100/50 rounded-lg p-2 group-hover:from-purple-100 group-hover:to-purple-200/50 transition-colors duration-300">
                              <div className="flex items-center gap-1 mb-0.5">
                                <HeartIcon className="w-3 h-3 text-purple-600" />
                                <span className="text-xs font-semibold text-purple-700 uppercase tracking-wide">Emergency</span>
                              </div>
                              <div className="text-xs text-warm-gray-700 font-medium truncate">{patient.emergency_contact}</div>
                              {patient.emergency_phone && (
                                <div className="text-xs text-warm-gray-600 truncate">{patient.emergency_phone}</div>
                              )}
                            </div>
                          )}
                        </div>
                        
                        {/* Action Buttons - Fixed at bottom */}
                        <div className="flex gap-2 flex-shrink-0">
                          <button
                            onClick={() => handleEditPatient(patient)}
                            className="flex-1 bg-healthcare-600 text-white py-2.5 px-3 rounded-lg font-medium hover:bg-healthcare-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 inline-flex items-center justify-center gap-2 text-sm"
                          >
                            <PencilIcon className="w-4 h-4" />
                            <span>Edit</span>
                          </button>
                          <button 
                            onClick={() => handleDeletePatient(patient.id)}
                            className="bg-red-600 text-white py-2.5 px-3 rounded-lg hover:bg-red-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* List View */
                <div className="space-y-4">
                  {paginatedPatients.map((patient, index) => (
                    <div key={patient.id} className="group bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden slide-right" style={{animationDelay: `${index * 0.03}s`}}>
                      <div className="flex items-center p-6 gap-6">
                        {/* Avatar */}
                        <div className="relative flex-shrink-0">
                          <div className={`w-16 h-16 rounded-xl ${getAvatarColor(index)} flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-300`}>
                            <span className="text-white text-xl font-bold">{getPatientInitials(patient.name)}</span>
                          </div>
                        </div>

                        {/* Patient Info */}
                        <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-4">
                          {/* Name & ID */}
                          <div>
                            <h3 className="text-xl font-bold text-warm-gray-900 mb-1 group-hover:text-healthcare-700 transition-colors">{patient.name}</h3>
                            <p className="text-warm-gray-500 text-sm font-mono">#{patient.id.slice(0, 8)}</p>
                          </div>

                          {/* Personal Info */}
                          <div>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 text-sm">
                                <CakeIcon className="w-4 h-4 text-healthcare-600" />
                                <span className="text-warm-gray-700 font-medium">{patient.age} years old</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm">
                                <UserIcon className="w-4 h-4 text-vibrant-teal-600" />
                                <span className="text-warm-gray-700 font-medium">{patient.gender}</span>
                              </div>
                            </div>
                          </div>

                          {/* Contact Info */}
                          <div>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 text-sm">
                                <PhoneIcon className="w-4 h-4 text-warm-gray-500" />
                                <span className="text-warm-gray-700 font-medium">{patient.phone || 'No phone'}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm">
                                <EnvelopeIcon className="w-4 h-4 text-warm-gray-500" />
                                <span className="text-warm-gray-700 font-medium">{patient.email || 'No email'}</span>
                              </div>
                            </div>
                          </div>

                          {/* Medical Alerts */}
                          <div className="flex items-center gap-2">
                            {patient.allergies && (
                              <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full font-medium">
                                <ExclamationTriangleIcon className="w-3 h-3" />
                                Allergies
                              </span>
                            )}
                            {patient.medical_history && (
                              <span className="inline-flex items-center gap-1 px-2 py-1 bg-healthcare-100 text-healthcare-700 text-xs rounded-full font-medium">
                                <DocumentTextIcon className="w-3 h-3" />
                                History
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleEditPatient(patient)}
                            className="p-1.5 text-warm-gray-600 hover:bg-warm-gray-100 rounded-lg transition-all duration-200"
                          >
                            <PencilIcon className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => handleDeletePatient(patient.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
                          >
                            <TrashIcon className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            
              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="mt-8 flex justify-center items-center gap-2">
                  <button
                    onClick={() => handlePageChange(1)}
                    disabled={currentPage === 1}
                    className="px-2 py-1 text-sm border border-warm-gray-200 rounded-md hover:bg-warm-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    First
                  </button>
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-2 py-1 text-sm border border-warm-gray-200 rounded-md hover:bg-warm-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  
                  <div className="flex items-center gap-1">
                    {[...Array(Math.min(5, totalPages))].map((_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }
                      
                      return (
                        <button
                          key={pageNum}
                          onClick={() => handlePageChange(pageNum)}
                          className={`px-2 py-1 text-sm border rounded-md ${
                            currentPage === pageNum
                              ? 'bg-healthcare-600 text-white border-healthcare-600'
                              : 'border-warm-gray-200 hover:bg-warm-gray-50'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="px-2 py-1 text-sm border border-warm-gray-200 rounded-md hover:bg-warm-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                  <button
                    onClick={() => handlePageChange(totalPages)}
                    disabled={currentPage === totalPages}
                    className="px-2 py-1 text-sm border border-warm-gray-200 rounded-md hover:bg-warm-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Last
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="modern-card text-center py-16">
              <div className="mb-6 flex justify-center">
                <UsersIcon className="w-16 h-16 text-warm-gray-400" />
              </div>
              <h3 className="text-2xl font-bold text-warm-gray-700 mb-4">
                {searchTerm ? 'No patients found' : 'No patients yet'}
              </h3>
              <p className="text-warm-gray-500 mb-8">
                {searchTerm 
                  ? "Try adjusting your search criteria" 
                  : "Add your first patient to get started"}
              </p>
              <button 
                onClick={() => setShowAddForm(true)}
                className="btn-modern bg-healthcare-600 text-white hover:bg-healthcare-700 inline-flex items-center gap-3"
              >
                <PlusIcon className="w-5 h-5" />
                Add First Patient
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Add Patient Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-healthcare-600 p-8 rounded-t-3xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-white mb-2">{isEditing ? 'Edit Patient' : 'Add New Patient'}</h2>
                  <p className="text-healthcare-200">{isEditing ? 'Update patient information' : 'Register a new patient in the system'}</p>
                </div>
                <button 
                  onClick={() => {
                    setShowAddForm(false)
                    setIsEditing(false)
                    setEditingPatient(null)
                    setNewPatient({
                      name: '',
                      age: '',
                      phone: '',
                      email: '',
                      address: '',
                      gender: '',
                      date_of_birth: '',
                      emergency_contact: '',
                      emergency_phone: '',
                      medical_history: '',
                      allergies: ''
                    })
                  }}
                  className="text-white/70 hover:text-white transition-colors p-2"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-warm-gray-700 font-semibold mb-2">Full Name</label>
                    <input 
                      type="text"
                      value={newPatient.name}
                      onChange={(e) => setNewPatient(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="John Doe"
                      required
                      className="w-full p-4 border border-warm-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-healthcare-500"
                    />
                  </div>
                  <div>
                    <label className="block text-warm-gray-700 font-semibold mb-2">Email</label>
                    <input 
                      type="email"
                      value={newPatient.email}
                      onChange={(e) => setNewPatient(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="john@example.com"
                      className="w-full p-4 border border-warm-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-healthcare-500"
                    />
                  </div>
                  <div>
                    <label className="block text-warm-gray-700 font-semibold mb-2">Phone</label>
                    <input 
                      type="tel"
                      value={newPatient.phone}
                      onChange={(e) => setNewPatient(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="+1 (555) 123-4567"
                      required
                      className="w-full p-4 border border-warm-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-healthcare-500"
                    />
                  </div>
                  <div>
                    <label className="block text-warm-gray-700 font-semibold mb-2">Date of Birth</label>
                    <input 
                      type="date"
                      value={newPatient.date_of_birth}
                      onChange={(e) => setNewPatient(prev => ({ ...prev, date_of_birth: e.target.value }))}
                      required
                      max={new Date().toISOString().split('T')[0]}
                      className="w-full p-4 border border-warm-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-healthcare-500"
                      placeholder="Select date of birth"
                    />
                  </div>
                  <div>
                    <label className="block text-warm-gray-700 font-semibold mb-2">Gender</label>
                    <select 
                      value={newPatient.gender}
                      onChange={(e) => setNewPatient(prev => ({ ...prev, gender: e.target.value }))}
                      required
                      className="w-full p-4 border border-warm-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-healthcare-500"
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-warm-gray-700 font-semibold mb-2">Address</label>
                  <textarea 
                    value={newPatient.address}
                    onChange={(e) => setNewPatient(prev => ({ ...prev, address: e.target.value }))}
                    placeholder="123 Main St, City, State 12345"
                    rows={3}
                    className="w-full p-4 border border-warm-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-healthcare-500 resize-none"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-warm-gray-700 font-semibold mb-2">Emergency Contact</label>
                    <input 
                      type="text"
                      value={newPatient.emergency_contact || ''}
                      onChange={(e) => setNewPatient(prev => ({ ...prev, emergency_contact: e.target.value }))}
                      placeholder="Emergency contact name"
                      className="w-full p-4 border border-warm-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-healthcare-500"
                    />
                  </div>
                  <div>
                    <label className="block text-warm-gray-700 font-semibold mb-2">Emergency Phone</label>
                    <input 
                      type="tel"
                      value={newPatient.emergency_phone || ''}
                      onChange={(e) => setNewPatient(prev => ({ ...prev, emergency_phone: e.target.value }))}
                      placeholder="+1 (555) 987-6543"
                      className="w-full p-4 border border-warm-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-healthcare-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-warm-gray-700 font-semibold mb-2">Medical History</label>
                  <textarea 
                    value={newPatient.medical_history || ''}
                    onChange={(e) => setNewPatient(prev => ({ ...prev, medical_history: e.target.value }))}
                    placeholder="Previous medical conditions, surgeries, etc."
                    rows={3}
                    className="w-full p-4 border border-warm-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-healthcare-500 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-warm-gray-700 font-semibold mb-2">Allergies</label>
                  <textarea 
                    value={newPatient.allergies || ''}
                    onChange={(e) => setNewPatient(prev => ({ ...prev, allergies: e.target.value }))}
                    placeholder="Known allergies to medications, foods, etc."
                    rows={2}
                    className="w-full p-4 border border-warm-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-healthcare-500 resize-none"
                  />
                </div>

                <div className="flex gap-4 pt-6">
                  <button 
                    type="button"
                    onClick={() => {
                      setShowAddForm(false)
                      setIsEditing(false)
                      setEditingPatient(null)
                      setNewPatient({
                        name: '',
                        age: '',
                        phone: '',
                        email: '',
                        address: '',
                        gender: '',
                        date_of_birth: '',
                        emergency_contact: '',
                        emergency_phone: '',
                        medical_history: '',
                        allergies: ''
                      })
                    }}
                    className="flex-1 btn-modern bg-warm-gray-200 text-warm-gray-700 hover:bg-warm-gray-300"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={createPatientMutation.isPending || updatePatientMutation.isPending}
                    className="flex-1 btn-modern bg-healthcare-600 text-white hover:bg-healthcare-700 disabled:opacity-50"
                  >
                    {createPatientMutation.isPending || updatePatientMutation.isPending ? 
                      (isEditing ? 'Updating...' : 'Adding...') : 
                      (isEditing ? 'Update Patient' : 'Add Patient')
                    }
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Patients