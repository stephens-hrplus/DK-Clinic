import { useQuery } from '@tanstack/react-query'
import {
  reportService,
  ClinicReport,
  AppointmentStatusBreakdown,
  PatientDemographics,
  DoctorUtilization,
  WeekdayDistribution,
} from '../services/reportService'

// Query keys for consistent cache management
export const reportKeys = {
  all: ['reports'] as const,
  fullReport: () => [...reportKeys.all, 'full'] as const,
  appointmentStatus: () => [...reportKeys.all, 'appointment-status'] as const,
  demographics: () => [...reportKeys.all, 'demographics'] as const,
  utilization: () => [...reportKeys.all, 'utilization'] as const,
  busiestDays: () => [...reportKeys.all, 'busiest-days'] as const,
  specializations: () => [...reportKeys.all, 'specializations'] as const,
}

/**
 * Hook to get the full clinic report (all metrics aggregated)
 */
export const useClinicReport = () => {
  return useQuery<ClinicReport>({
    queryKey: reportKeys.fullReport(),
    queryFn: reportService.getFullReport,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 10 * 60 * 1000, // Refetch every 10 minutes
  })
}

/**
 * Hook to get appointment status breakdown
 */
export const useAppointmentStatusReport = () => {
  return useQuery<AppointmentStatusBreakdown>({
    queryKey: reportKeys.appointmentStatus(),
    queryFn: reportService.getAppointmentStatusBreakdown,
    staleTime: 5 * 60 * 1000,
  })
}

/**
 * Hook to get patient demographics
 */
export const usePatientDemographicsReport = () => {
  return useQuery<PatientDemographics>({
    queryKey: reportKeys.demographics(),
    queryFn: reportService.getPatientDemographics,
    staleTime: 10 * 60 * 1000, // 10 minutes — demographics change less frequently
  })
}

/**
 * Hook to get doctor utilization metrics
 */
export const useDoctorUtilizationReport = () => {
  return useQuery<DoctorUtilization[]>({
    queryKey: reportKeys.utilization(),
    queryFn: reportService.getDoctorUtilization,
    staleTime: 5 * 60 * 1000,
  })
}

/**
 * Hook to get busiest days of the week
 */
export const useBusiestDaysReport = () => {
  return useQuery<WeekdayDistribution[]>({
    queryKey: reportKeys.busiestDays(),
    queryFn: reportService.getBusiestDays,
    staleTime: 10 * 60 * 1000,
  })
}

/**
 * Hook to get top specializations
 */
export const useTopSpecializationsReport = () => {
  return useQuery<{ specialization: string; count: number }[]>({
    queryKey: reportKeys.specializations(),
    queryFn: reportService.getTopSpecializations,
    staleTime: 10 * 60 * 1000,
  })
}
