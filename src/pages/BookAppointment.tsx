import { useState } from 'react'
import { usePatients } from '../hooks/usePatients'
import { useDoctors } from '../hooks/useDoctors'
import { useCreateAppointment } from '../hooks/useAppointments'
import { NewAppointment } from '../services/appointmentService'
import {
  UserIcon,
  UserGroupIcon,
  CalendarDaysIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  ChatBubbleLeftRightIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
  ScissorsIcon,
  HeartIcon,
  ClockIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CheckIcon,
  PhoneIcon,
  EnvelopeIcon,
  MagnifyingGlassIcon,
  BeakerIcon,
  EyeIcon,
  CpuChipIcon,
  PlusIcon
} from '@heroicons/react/24/outline'

function BookAppointment() {
  // Fetch data using React Query hooks
  const { data: patients = [] } = usePatients()
  const { data: doctors = [] } = useDoctors()
  const createAppointmentMutation = useCreateAppointment()

  const [currentStep, setCurrentStep] = useState(1)
  const [patientSearch, setPatientSearch] = useState('')
  const [patientPage, setPatientPage] = useState(1)
  const PATIENTS_PER_PAGE = 5
  
  const [formData, setFormData] = useState({
    patient_id: '',
    doctor_id: '',
    appointment_date: '',
    appointment_time: '',
    reason: '',
    type: 'Consultation',
    priority: 'Medium'
  })

  // Steps configuration
  const steps = [
    { id: 1, title: 'Select Patient', icon: UserIcon },
    { id: 2, title: 'Date & Time', icon: CalendarDaysIcon },
    { id: 3, title: 'Choose Doctor', icon: UserGroupIcon },
    { id: 4, title: 'Details', icon: DocumentTextIcon },
    { id: 5, title: 'Confirmation', icon: CheckCircleIcon }
  ]

  // Appointment types
  const appointmentTypes = [
    { value: 'Consultation', icon: ChatBubbleLeftRightIcon, description: 'General medical consultation' },
    { value: 'Follow-up', icon: ArrowPathIcon, description: 'Follow-up visit' },
    { value: 'Emergency', icon: ExclamationTriangleIcon, description: 'Urgent medical care' },
    { value: 'Surgery', icon: ScissorsIcon, description: 'Surgical procedure' },
    { value: 'Cardiology', icon: HeartIcon, description: 'Heart and cardiovascular care' },
    { value: 'Regular Checkup', icon: ClockIcon, description: 'Routine health checkup' }
  ]

  // Priority levels
  const priorityLevels = [
    { value: 'Low', description: 'Non-urgent', color: 'green' },
    { value: 'Medium', description: 'Standard priority', color: 'blue' },
    { value: 'High', description: 'Urgent care needed', color: 'red' }
  ]

  // Time slots
  const timeSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'
  ]

  // Filter patients based on search
  const filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(patientSearch.toLowerCase()) ||
    patient.email?.toLowerCase().includes(patientSearch.toLowerCase())
  )

  // Paginate patients
  const paginatedPatients = filteredPatients.slice(
    (patientPage - 1) * PATIENTS_PER_PAGE,
    patientPage * PATIENTS_PER_PAGE
  )

  const totalPatientPages = Math.ceil(filteredPatients.length / PATIENTS_PER_PAGE)

  // Get selected patient and doctor
  const selectedPatient = patients.find(p => p.id === formData.patient_id)
  const selectedDoctor = doctors.find(d => d.id === formData.doctor_id)

  // Get specialization icon
  const getSpecializationIcon = (specialization: string) => {
    const iconMap: { [key: string]: any } = {
      'Cardiology': HeartIcon,
      'Neurology': CpuChipIcon,
      'Orthopedics': UserIcon,
      'Pediatrics': UserGroupIcon,
      'Dermatology': EyeIcon,
      'Ophthalmology': EyeIcon,
      'Psychiatry': ChatBubbleLeftRightIcon,
      'Radiology': BeakerIcon,
      'General Practice': UserIcon,
      'Internal Medicine': HeartIcon
    }
    return iconMap[specialization] || UserIcon
  }

  // Get available doctors based on selected date and time
  const getAvailableDoctors = () => {
    if (!formData.appointment_date || !formData.appointment_time) {
      return doctors
    }
    
    // For now, return all doctors. In a real app, you'd filter based on availability
    // You would integrate with your availability checking logic here
    return doctors
  }

  // Submit appointment
  const handleSubmit = async () => {
    if (!selectedPatient || !selectedDoctor || !formData.appointment_date || !formData.appointment_time) {
      return
    }

    // Create the appointment data, ensuring proper date format
    const appointmentData: NewAppointment = {
      patient_id: formData.patient_id,
      doctor_id: formData.doctor_id,
      appointment_date: formData.appointment_date,
      appointment_time: formData.appointment_time,
      type: formData.type,
      priority: formData.priority,
      notes: formData.reason,
      status: 'scheduled'
    }

    try {
      await createAppointmentMutation.mutateAsync(appointmentData)
      setCurrentStep(5) // Move to confirmation step
    } catch (error) {
      console.error('Failed to create appointment:', error)
    }
  }

  const nextStep = () => {
    if (currentStep < 5) setCurrentStep(currentStep + 1)
  }

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1)
  }

  return (
    <div className="min-h-screen bg-healthcare-50">
      {/* Modern Header */}
      <div className="px-8 py-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8 fade-in">
            <h1 className="text-4xl font-bold text-warm-gray-900 mb-4">
              Book an <span className="text-healthcare-600">Appointment</span>
            </h1>
            <p className="text-lg text-warm-gray-600 max-w-2xl mx-auto">
              Schedule your visit with our expert healthcare professionals in just a few simple steps.
            </p>
          </div>

          {/* Progress Steps */}
          <div className="mb-8">
            <div className="flex justify-between items-center">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <div 
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                      currentStep === step.id 
                        ? 'bg-healthcare-600 text-white shadow-md' 
                        : currentStep > step.id 
                          ? 'bg-success-green-500 text-white' 
                          : 'bg-warm-gray-200 text-warm-gray-500'
                    }`}
                  >
                    {currentStep > step.id ? (
                      <CheckIcon className="w-5 h-5" />
                    ) : (
                      <step.icon className="w-5 h-5" />
                    )}
                  </div>
                  {index < steps.length - 1 && (
                    <div 
                      className={`w-16 h-1 mx-2 transition-all duration-300 ${
                        currentStep > step.id ? 'bg-success-green-500' : 'bg-warm-gray-200'
                      }`} 
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-2">
              {steps.map((step) => (
                <div key={step.id} className="text-center">
                  <p className={`text-xs font-medium ${
                    currentStep >= step.id ? 'text-healthcare-700' : 'text-warm-gray-500'
                  }`}>
                    {step.title}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Step Content */}
          <div className="modern-card bg-white shadow-lg">
            {/* Step 1: Patient Selection */}
            {currentStep === 1 && (
              <div className="fade-in">
                <div className="mb-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-healthcare-600 rounded-xl flex items-center justify-center shadow-md">
                      <UserIcon className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-warm-gray-900">Select Patient</h2>
                  </div>
                  <p className="text-warm-gray-600">Choose the patient for whom you want to schedule an appointment</p>
                </div>

                {/* Search */}
                <div className="mb-6">
                  <div className="relative">
                    <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-healthcare-500" />
                    <input
                      type="text"
                      placeholder="Search patients by name or email..."
                      value={patientSearch}
                      onChange={(e) => {
                        setPatientSearch(e.target.value)
                        setPatientPage(1)
                      }}
                      className="w-full pl-10 pr-4 py-3 border border-warm-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-healthcare-500 focus:border-healthcare-500 bg-white"
                    />
                  </div>
                </div>

                {/* Patient List */}
                <div className="space-y-3 mb-6">
                  {paginatedPatients.map((patient, index) => (
                    <div
                      key={patient.id}
                      onClick={() => setFormData(prev => ({ ...prev, patient_id: patient.id }))}
                      className={`group p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                        formData.patient_id === patient.id 
                          ? 'border-healthcare-500 bg-healthcare-50 shadow-md' 
                          : 'border-warm-gray-200 hover:border-healthcare-300 bg-white hover:shadow-sm'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white font-semibold text-sm shadow-sm ${
                            index % 2 === 0 ? 'bg-healthcare-600' : 'bg-vibrant-teal-600'
                          }`}>
                            {patient.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-warm-gray-900 group-hover:text-healthcare-700 transition-colors">{patient.name}</h3>
                            <div className="flex items-center gap-4 text-warm-gray-600 mt-1">
                              <div className="flex items-center gap-1">
                                <EnvelopeIcon className="w-4 h-4 text-healthcare-500" />
                                <span className="text-sm">{patient.email}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <PhoneIcon className="w-4 h-4 text-healthcare-500" />
                                <span className="text-sm">{patient.phone}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        {formData.patient_id === patient.id && (
                          <div className="w-6 h-6 bg-healthcare-600 rounded-full flex items-center justify-center">
                            <CheckIcon className="w-4 h-4 text-white" />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPatientPages > 1 && (
                  <div className="flex justify-center items-center gap-4 mb-8">
                    <button
                      onClick={() => setPatientPage(Math.max(1, patientPage - 1))}
                      disabled={patientPage === 1}
                      className="btn-modern bg-gradient-to-r from-warm-gray-600 to-warm-gray-700 text-white hover:from-warm-gray-700 hover:to-warm-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-1 disabled:hover:transform-none transition-all duration-300"
                    >
                      <ChevronLeftIcon className="w-4 h-4" />
                    </button>
                    <div className="flex items-center gap-2">
                      <span className="text-warm-gray-600 text-sm font-medium">
                        Page {patientPage} of {totalPatientPages}
                      </span>
                    </div>
                    <button
                      onClick={() => setPatientPage(Math.min(totalPatientPages, patientPage + 1))}
                      disabled={patientPage === totalPatientPages}
                      className="btn-modern bg-gradient-to-r from-warm-gray-600 to-warm-gray-700 text-white hover:from-warm-gray-700 hover:to-warm-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-1 disabled:hover:transform-none transition-all duration-300"
                    >
                      <ChevronRightIcon className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="flex justify-end mt-6">
                  <button 
                    onClick={nextStep}
                    disabled={!formData.patient_id}
                    className="px-6 py-2 bg-healthcare-600 text-white hover:bg-healthcare-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors duration-200 flex items-center gap-2"
                  >
                    Continue to Date & Time <ChevronRightIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Date & Time Selection */}
            {currentStep === 2 && (
              <div className="fade-in">
                <div className="mb-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-healthcare-600 rounded-xl flex items-center justify-center shadow-md">
                      <CalendarDaysIcon className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-warm-gray-900">Choose Date & Time</h2>
                  </div>
                  <p className="text-warm-gray-600">Select your preferred appointment date and time slot</p>
                </div>
                
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Date Selection */}
                  <div>
                    <label className="block text-warm-gray-700 font-semibold mb-3">Select Date</label>
                    <input
                      type="date"
                      value={formData.appointment_date}
                      onChange={(e) => setFormData(prev => ({ ...prev, appointment_date: e.target.value }))}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full p-3 border border-warm-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-healthcare-500 focus:border-healthcare-500 bg-white"
                    />
                  </div>

                  {/* Time Selection */}
                  <div>
                    <label className="block text-warm-gray-700 font-semibold mb-3">Select Time</label>
                    <div className="grid grid-cols-3 gap-2">
                      {timeSlots.map((time) => (
                        <button
                          key={time}
                          onClick={() => setFormData(prev => ({ ...prev, appointment_time: time }))}
                          className={`p-2 rounded-lg border-2 transition-all duration-200 font-medium ${
                            formData.appointment_time === time
                              ? 'border-healthcare-500 bg-healthcare-50 text-healthcare-700'
                              : 'border-warm-gray-200 hover:border-healthcare-300 text-warm-gray-700 bg-white'
                          }`}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex justify-between mt-6">
                  <button 
                    onClick={prevStep}
                    className="px-4 py-2 bg-warm-gray-600 text-white hover:bg-warm-gray-700 rounded-lg transition-colors duration-200 flex items-center gap-2"
                  >
                    <ChevronLeftIcon className="w-4 h-4" /> Back to Patient Selection
                  </button>
                  <button 
                    onClick={nextStep}
                    disabled={!formData.appointment_date || !formData.appointment_time}
                    className="px-6 py-2 bg-healthcare-600 text-white hover:bg-healthcare-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors duration-200 flex items-center gap-2"
                  >
                    Continue to Doctor Selection <ChevronRightIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Doctor Selection */}
            {currentStep === 3 && (
              <div className="fade-in">
                <div className="mb-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-healthcare-600 rounded-xl flex items-center justify-center shadow-md">
                      <UserGroupIcon className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-warm-gray-900">Choose Available Doctor</h2>
                  </div>
                  <p className="text-warm-gray-600">Select from our available medical professionals for your appointment</p>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  {getAvailableDoctors().map((doctor) => {
                    const SpecializationIcon = getSpecializationIcon(doctor.specialization)
                    
                    return (
                      <div
                        key={doctor.id}
                        onClick={() => setFormData(prev => ({ ...prev, doctor_id: doctor.id }))}
                        className={`group relative p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                          formData.doctor_id === doctor.id
                            ? 'border-healthcare-500 bg-healthcare-50 shadow-md'
                            : 'border-warm-gray-200 hover:border-healthcare-300 bg-white'
                        }`}
                      >
                        {/* Selection Indicator */}
                        {formData.doctor_id === doctor.id && (
                          <div className="absolute top-3 right-3">
                            <div className="w-6 h-6 bg-healthcare-600 rounded-full flex items-center justify-center">
                              <CheckIcon className="w-4 h-4 text-white" />
                            </div>
                          </div>
                        )}

                        {/* Doctor Info */}
                        <div className="flex items-start gap-3">
                          {/* Avatar */}
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-sm ${
                            doctor.specialization === 'Cardiology' ? 'bg-rose-500' :
                            doctor.specialization === 'Neurology' ? 'bg-violet-500' :
                            doctor.specialization === 'Orthopedics' ? 'bg-blue-500' :
                            doctor.specialization === 'Pediatrics' ? 'bg-emerald-500' :
                            doctor.specialization === 'Dermatology' ? 'bg-amber-500' :
                            'bg-healthcare-600'
                          }`}>
                            {doctor.name.split(' ').map(n => n[0]).join('')}
                          </div>

                          <div className="flex-1 min-w-0">
                            {/* Name & Title */}
                            <h3 className="text-lg font-bold text-warm-gray-900 group-hover:text-healthcare-700 transition-colors">
                              Dr. {doctor.name}
                            </h3>
                            
                            {/* Specialization */}
                            <div className="flex items-center gap-2 mt-1 mb-3">
                              <SpecializationIcon className="w-4 h-4 text-healthcare-600" />
                              <span className="text-healthcare-700 font-medium text-sm">{doctor.specialization}</span>
                            </div>

                            {/* Email if available */}
                            {doctor.email && (
                              <div className="text-xs text-warm-gray-600 mb-2">
                                <div className="flex items-center gap-2">
                                  <EnvelopeIcon className="w-3 h-3" />
                                  <span>{doctor.email}</span>
                                </div>
                              </div>
                            )}

                            {/* Phone if available */}
                            {doctor.phone && (
                              <div className="text-xs text-warm-gray-600 mb-2">
                                <div className="flex items-center gap-2">
                                  <PhoneIcon className="w-3 h-3" />
                                  <span>{doctor.phone}</span>
                                </div>
                              </div>
                            )}

                            {/* Available indicator */}
                            <div className="flex items-center gap-1 mt-2">
                              <div className="w-2 h-2 bg-success-green-500 rounded-full"></div>
                              <span className="text-xs text-success-green-600 font-medium">Available</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>

                <div className="flex justify-between mt-6">
                  <button 
                    onClick={prevStep}
                    className="px-4 py-2 bg-warm-gray-600 text-white hover:bg-warm-gray-700 rounded-lg transition-colors duration-200 flex items-center gap-2"
                  >
                    <ChevronLeftIcon className="w-4 h-4" /> Back to Date & Time
                  </button>
                  <button 
                    onClick={nextStep}
                    disabled={!formData.doctor_id}
                    className="px-6 py-2 bg-healthcare-600 text-white hover:bg-healthcare-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors duration-200 flex items-center gap-2"
                  >
                    Continue to Details <ChevronRightIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: Appointment Details */}
            {currentStep === 4 && (
              <div className="fade-in">
                <div className="mb-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-healthcare-600 rounded-xl flex items-center justify-center shadow-md">
                      <DocumentTextIcon className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-warm-gray-900">Appointment Details</h2>
                  </div>
                  <p className="text-warm-gray-600">Provide additional information about your visit and health concerns</p>
                </div>
                
                <div className="space-y-6">
                  {/* Appointment Type */}
                  <div>
                    <label className="block text-warm-gray-700 font-semibold mb-3">Appointment Type</label>
                    <div className="grid md:grid-cols-3 gap-3">
                      {appointmentTypes.map((type) => (
                        <div
                          key={type.value}
                          onClick={() => setFormData(prev => ({ ...prev, type: type.value }))}
                          className={`p-3 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                            formData.type === type.value
                              ? 'border-healthcare-500 bg-healthcare-50'
                              : 'border-warm-gray-200 hover:border-healthcare-300 bg-white'
                          }`}
                        >
                          <div className="text-center">
                            <div className="w-8 h-8 mx-auto mb-2 bg-healthcare-100 rounded-lg flex items-center justify-center text-healthcare-600">
                              <type.icon className="w-5 h-5" />
                            </div>
                            <h3 className="font-semibold text-warm-gray-800 text-sm">{type.value}</h3>
                            <p className="text-xs text-warm-gray-600 mt-1">{type.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Priority */}
                  <div>
                    <label className="block text-warm-gray-700 font-semibold mb-3">Priority Level</label>
                    <div className="grid md:grid-cols-3 gap-3">
                      {priorityLevels.map((priority) => (
                        <div
                          key={priority.value}
                          onClick={() => setFormData(prev => ({ ...prev, priority: priority.value }))}
                          className={`p-3 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                            formData.priority === priority.value
                              ? 'border-healthcare-500 bg-healthcare-50'
                              : 'border-warm-gray-200 hover:border-warm-gray-300 bg-white'
                          }`}
                        >
                          <div className="text-center">
                            <h3 className="font-semibold text-warm-gray-900 text-sm">{priority.value}</h3>
                            <p className="text-xs text-warm-gray-600 mt-1">{priority.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Reason */}
                  <div>
                    <label className="block text-warm-gray-700 font-semibold mb-3">Reason for Visit</label>
                    <textarea
                      value={formData.reason}
                      onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
                      placeholder="Describe the reason for your visit, symptoms, or concerns..."
                      rows={4}
                      className="w-full p-3 border border-warm-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-healthcare-500 focus:border-healthcare-500 resize-none bg-white"
                    />
                  </div>
                </div>

                <div className="flex justify-between mt-6">
                  <button 
                    onClick={prevStep}
                    className="px-4 py-2 bg-warm-gray-600 text-white hover:bg-warm-gray-700 rounded-lg transition-colors duration-200 flex items-center gap-2"
                  >
                    <ChevronLeftIcon className="w-4 h-4" /> Back to Doctor Selection
                  </button>
                  <button 
                    onClick={handleSubmit}
                    disabled={createAppointmentMutation.isPending}
                    className="px-6 py-2 bg-success-green-600 text-white hover:bg-success-green-700 disabled:opacity-50 rounded-lg transition-colors duration-200 flex items-center gap-2"
                  >
                    {createAppointmentMutation.isPending ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Booking...
                      </>
                    ) : (
                      <>
                        <CheckIcon className="w-4 h-4" />
                        Book Appointment
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Step 5: Confirmation */}
            {currentStep === 5 && (
              <div className="fade-in text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-success-green-100 rounded-full flex items-center justify-center">
                  <CheckCircleIcon className="w-8 h-8 text-success-green-600" />
                </div>
                <h2 className="text-3xl font-bold text-warm-gray-900 mb-4">
                  Appointment <span className="text-success-green-600">Confirmed!</span>
                </h2>
                <p className="text-lg text-warm-gray-600 mb-8 max-w-xl mx-auto">
                  Your appointment has been successfully scheduled. We look forward to providing you with exceptional healthcare.
                </p>

                {/* Appointment Summary */}
                <div className="modern-card bg-white border border-healthcare-200 max-w-md mx-auto text-left shadow-md">
                  <div className="mb-4">
                    <h3 className="text-lg font-bold text-warm-gray-900 mb-2 flex items-center gap-2">
                      <div className="w-6 h-6 bg-healthcare-600 rounded-lg flex items-center justify-center">
                        <CalendarDaysIcon className="w-4 h-4 text-white" />
                      </div>
                      Appointment Summary
                    </h3>
                    <div className="h-1 bg-healthcare-500 rounded-full mb-4"></div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between py-2 border-b border-warm-gray-100">
                      <span className="text-warm-gray-600 font-medium flex items-center gap-2">
                        <UserIcon className="w-4 h-4" />
                        Patient:
                      </span>
                      <span className="font-bold text-warm-gray-900">{selectedPatient?.name}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-warm-gray-100">
                      <span className="text-warm-gray-600 font-medium flex items-center gap-2">
                        <UserGroupIcon className="w-4 h-4" />
                        Doctor:
                      </span>
                      <span className="font-bold text-warm-gray-900">Dr. {selectedDoctor?.name}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-warm-gray-100">
                      <span className="text-warm-gray-600 font-medium flex items-center gap-2">
                        <CalendarDaysIcon className="w-4 h-4" />
                        Date:
                      </span>
                      <span className="font-bold text-warm-gray-900">{new Date(formData.appointment_date + 'T00:00:00').toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-warm-gray-100">
                      <span className="text-warm-gray-600 font-medium flex items-center gap-2">
                        <ClockIcon className="w-4 h-4" />
                        Time:
                      </span>
                      <span className="font-bold text-warm-gray-900">{formData.appointment_time}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-warm-gray-100">
                      <span className="text-warm-gray-600 font-medium flex items-center gap-2">
                        <DocumentTextIcon className="w-4 h-4" />
                        Type:
                      </span>
                      <span className="font-bold text-warm-gray-900">{formData.type}</span>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <span className="text-warm-gray-600 font-medium flex items-center gap-2">
                        <ExclamationTriangleIcon className="w-4 h-4" />
                        Priority:
                      </span>
                      <span className={`font-bold ${
                        formData.priority === 'High' ? 'text-red-600' :
                        formData.priority === 'Medium' ? 'text-amber-600' : 'text-green-600'
                      }`}>{formData.priority}</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-center gap-4 mt-8">
                  <button 
                    onClick={() => window.location.href = '/appointments'}
                    className="px-6 py-2 bg-healthcare-600 text-white hover:bg-healthcare-700 rounded-lg transition-colors duration-200 flex items-center gap-2"
                  >
                    <CalendarDaysIcon className="w-4 h-4" />
                    View All Appointments
                  </button>
                  <button 
                    onClick={() => {
                      setCurrentStep(1)
                      setFormData({
                        patient_id: '',
                        doctor_id: '',
                        appointment_date: '',
                        appointment_time: '',
                        reason: '',
                        type: 'Consultation',
                        priority: 'Medium'
                      })
                    }}
                    className="px-6 py-2 bg-warm-gray-600 text-white hover:bg-warm-gray-700 rounded-lg transition-colors duration-200 flex items-center gap-2"
                  >
                    <PlusIcon className="w-4 h-4" />
                    Book Another
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default BookAppointment