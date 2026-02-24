import { supabase, isDevelopmentMode } from '../lib/supabase'
import { patientService } from './patientService'
import { doctorService } from './doctorService'
import { appointmentService } from './appointmentService'

export interface AppointmentStatusBreakdown {
  confirmed: number
  pending: number
  completed: number
  cancelled: number
  scheduled: number
  total: number
}

export interface PatientDemographics {
  byGender: Record<string, number>
  byAgeGroup: Record<string, number>
  byStatus: Record<string, number>
  totalPatients: number
}

export interface DoctorUtilization {
  doctorName: string
  specialization: string
  appointmentCount: number
  completedCount: number
  utilizationPercent: number
}

export interface WeekdayDistribution {
  day: string
  count: number
}

export interface MonthlyTrend {
  month: string
  appointments: number
  newPatients: number
}

export interface ClinicReport {
  appointmentStatus: AppointmentStatusBreakdown
  patientDemographics: PatientDemographics
  doctorUtilization: DoctorUtilization[]
  busiestDays: WeekdayDistribution[]
  monthlyTrends: MonthlyTrend[]
  averageAppointmentsPerDay: number
  topSpecializations: { specialization: string; count: number }[]
}

// Helper to categorize age into groups
const getAgeGroup = (age: number): string => {
  if (age < 18) return '0-17'
  if (age < 30) return '18-29'
  if (age < 45) return '30-44'
  if (age < 60) return '45-59'
  return '60+'
}

// Day names for mapping
const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export const reportService = {
  /**
   * Get appointment status breakdown
   */
  async getAppointmentStatusBreakdown(): Promise<AppointmentStatusBreakdown> {
    if (isDevelopmentMode) {
      await new Promise(resolve => setTimeout(resolve, 300))
      const appointments = await appointmentService.getAll()
      const breakdown: AppointmentStatusBreakdown = {
        confirmed: 0,
        pending: 0,
        completed: 0,
        cancelled: 0,
        scheduled: 0,
        total: appointments.length,
      }
      appointments.forEach(apt => {
        const status = apt.status.toLowerCase() as keyof Omit<AppointmentStatusBreakdown, 'total'>
        if (status in breakdown) {
          breakdown[status]++
        }
      })
      return breakdown
    }

    if (!supabase) throw new Error('Supabase not configured')

    const { data, error } = await supabase
      .from('appointments')
      .select('status')

    if (error) throw new Error(`Failed to fetch appointment stats: ${error.message}`)

    const breakdown: AppointmentStatusBreakdown = {
      confirmed: 0,
      pending: 0,
      completed: 0,
      cancelled: 0,
      scheduled: 0,
      total: (data || []).length,
    }

    ;(data || []).forEach(apt => {
      const status = apt.status.toLowerCase() as keyof Omit<AppointmentStatusBreakdown, 'total'>
      if (status in breakdown) {
        breakdown[status]++
      }
    })

    return breakdown
  },

  /**
   * Get patient demographics breakdown
   */
  async getPatientDemographics(): Promise<PatientDemographics> {
    if (isDevelopmentMode) {
      await new Promise(resolve => setTimeout(resolve, 350))
      const patients = await patientService.getAll()
      const demographics: PatientDemographics = {
        byGender: {},
        byAgeGroup: {},
        byStatus: {},
        totalPatients: patients.length,
      }
      patients.forEach(patient => {
        // Gender
        demographics.byGender[patient.gender] = (demographics.byGender[patient.gender] || 0) + 1
        // Age group
        const ageGroup = getAgeGroup(patient.age)
        demographics.byAgeGroup[ageGroup] = (demographics.byAgeGroup[ageGroup] || 0) + 1
        // Status
        const status = patient.status || 'active'
        demographics.byStatus[status] = (demographics.byStatus[status] || 0) + 1
      })
      return demographics
    }

    if (!supabase) throw new Error('Supabase not configured')

    const { data, error } = await supabase
      .from('patients')
      .select('gender, age, status')

    if (error) throw new Error(`Failed to fetch patient demographics: ${error.message}`)

    const demographics: PatientDemographics = {
      byGender: {},
      byAgeGroup: {},
      byStatus: {},
      totalPatients: (data || []).length,
    }

    ;(data || []).forEach(patient => {
      demographics.byGender[patient.gender] = (demographics.byGender[patient.gender] || 0) + 1
      const ageGroup = getAgeGroup(patient.age)
      demographics.byAgeGroup[ageGroup] = (demographics.byAgeGroup[ageGroup] || 0) + 1
      const status = patient.status || 'active'
      demographics.byStatus[status] = (demographics.byStatus[status] || 0) + 1
    })

    return demographics
  },

  /**
   * Get doctor utilization metrics
   */
  async getDoctorUtilization(): Promise<DoctorUtilization[]> {
    if (isDevelopmentMode) {
      await new Promise(resolve => setTimeout(resolve, 400))
      const doctors = await doctorService.getAll()
      const appointments = await appointmentService.getAll()

      return doctors.map(doctor => {
        const doctorAppointments = appointments.filter(a => a.doctor_id === doctor.id)
        const completedCount = doctorAppointments.filter(a => a.status.toLowerCase() === 'completed').length
        const totalSlots = 40 // Assume 40 weekly appointment slots per doctor
        const utilizationPercent = totalSlots > 0 ? Math.round((doctorAppointments.length / totalSlots) * 100) : 0

        return {
          doctorName: doctor.name,
          specialization: doctor.specialization,
          appointmentCount: doctorAppointments.length,
          completedCount,
          utilizationPercent: Math.min(utilizationPercent, 100),
        }
      })
    }

    if (!supabase) throw new Error('Supabase not configured')

    const [doctorsResult, appointmentsResult] = await Promise.all([
      supabase.from('doctors').select('id, name, specialization, status'),
      supabase.from('appointments').select('doctor_id, status'),
    ])

    if (doctorsResult.error) throw new Error(`Failed to fetch doctors: ${doctorsResult.error.message}`)
    if (appointmentsResult.error) throw new Error(`Failed to fetch appointments: ${appointmentsResult.error.message}`)

    const doctors = doctorsResult.data || []
    const appointments = appointmentsResult.data || []

    return doctors.map(doctor => {
      const doctorAppointments = appointments.filter(a => a.doctor_id === doctor.id)
      const completedCount = doctorAppointments.filter(a => a.status.toLowerCase() === 'completed').length
      const totalSlots = 40 // Assume 40 weekly appointment slots per doctor
      const utilizationPercent = totalSlots > 0 ? Math.round((doctorAppointments.length / totalSlots) * 100) : 0

      return {
        doctorName: doctor.name,
        specialization: doctor.specialization,
        appointmentCount: doctorAppointments.length,
        completedCount,
        utilizationPercent: Math.min(utilizationPercent, 100),
      }
    })
  },

  /**
   * Get busiest days of the week
   */
  async getBusiestDays(): Promise<WeekdayDistribution[]> {
    if (isDevelopmentMode) {
      await new Promise(resolve => setTimeout(resolve, 250))
      // Return mock weekday distribution
      return dayNames.map(day => ({
        day,
        count: Math.floor(Math.random() * 15) + 2,
      }))
    }

    if (!supabase) throw new Error('Supabase not configured')

    const { data, error } = await supabase
      .from('appointments')
      .select('appointment_date')

    if (error) throw new Error(`Failed to fetch appointment dates: ${error.message}`)

    const dayCounts: Record<string, number> = {}
    dayNames.forEach(d => { dayCounts[d] = 0 })

    ;(data || []).forEach(apt => {
      const date = new Date(apt.appointment_date)
      const dayName = dayNames[date.getDay()]
      dayCounts[dayName]++
    })

    return dayNames.map(day => ({ day, count: dayCounts[day] }))
  },

  /**
   * Get top specializations by appointment count
   */
  async getTopSpecializations(): Promise<{ specialization: string; count: number }[]> {
    if (isDevelopmentMode) {
      await new Promise(resolve => setTimeout(resolve, 300))
      const doctors = await doctorService.getAll()
      const appointments = await appointmentService.getAll()
      
      const specCounts: Record<string, number> = {}
      appointments.forEach(apt => {
        const doctor = doctors.find(d => d.id === apt.doctor_id)
        if (doctor) {
          specCounts[doctor.specialization] = (specCounts[doctor.specialization] || 0) + 1
        }
      })

      return Object.entries(specCounts)
        .map(([specialization, count]) => ({ specialization, count }))
        .sort((a, b) => b.count - a.count)
    }

    if (!supabase) throw new Error('Supabase not configured')

    const { data, error } = await supabase
      .from('appointments')
      .select('doctor:doctors(specialization)')

    if (error) throw new Error(`Failed to fetch specialization data: ${error.message}`)

    const specCounts: Record<string, number> = {}
    ;(data || []).forEach((apt: any) => {
      const spec = apt.doctor?.specialization
      if (spec) {
        specCounts[spec] = (specCounts[spec] || 0) + 1
      }
    })

    return Object.entries(specCounts)
      .map(([specialization, count]) => ({ specialization, count }))
      .sort((a, b) => b.count - a.count)
  },

  /**
   * Get full clinic report (aggregates all metrics)
   */
  async getFullReport(): Promise<ClinicReport> {
    const [
      appointmentStatus,
      patientDemographics,
      doctorUtilization,
      busiestDays,
      topSpecializations,
    ] = await Promise.all([
      reportService.getAppointmentStatusBreakdown(),
      reportService.getPatientDemographics(),
      reportService.getDoctorUtilization(),
      reportService.getBusiestDays(),
      reportService.getTopSpecializations(),
    ])

    const totalDays = busiestDays.reduce((sum, d) => sum + (d.count > 0 ? 1 : 0), 0)
    const averageAppointmentsPerDay = totalDays > 0
      ? Math.round(appointmentStatus.total / totalDays * 10) / 10
      : 0

    return {
      appointmentStatus,
      patientDemographics,
      doctorUtilization,
      busiestDays,
      monthlyTrends: [], // TODO: Implement monthly trends with date range queries
      averageAppointmentsPerDay,
      topSpecializations,
    }
  },
}
