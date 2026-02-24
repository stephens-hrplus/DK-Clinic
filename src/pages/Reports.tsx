import {
  ChartBarIcon,
  UserGroupIcon,
  CalendarDaysIcon,
  ClockIcon,
  ArrowTrendingUpIcon,
  BuildingOffice2Icon,
} from '@heroicons/react/24/outline'
import { useClinicReport } from '../hooks/useReports'

// Color palette for chart bars
const STATUS_COLORS: Record<string, string> = {
  confirmed: 'bg-healthcare-500',
  completed: 'bg-vibrant-teal-500',
  pending: 'bg-amber-400',
  cancelled: 'bg-coral-400',
  scheduled: 'bg-medical-400',
}

const GENDER_COLORS: Record<string, string> = {
  Male: 'bg-medical-500',
  Female: 'bg-coral-400',
  Other: 'bg-vibrant-teal-500',
}

function Reports() {
  const { data: report, isLoading, error } = useClinicReport()

  // Loading state
  if (isLoading) {
    return (
      <div className="p-8 min-h-screen flex items-center justify-center">
        <div className="text-center modern-card">
          <div className="mb-4 flex justify-center">
            <ChartBarIcon className="w-16 h-16 text-healthcare-600 animate-pulse" />
          </div>
          <div className="text-warm-gray-600 text-lg">Generating reports...</div>
          <div className="mt-4 w-64 h-2 bg-warm-gray-200 rounded-full overflow-hidden mx-auto">
            <div className="h-full bg-gradient-to-r from-healthcare-500 to-vibrant-teal-500 animate-pulse"></div>
          </div>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <p className="text-red-600 font-medium">Failed to load reports</p>
          <p className="text-red-400 text-sm mt-1">{(error as Error).message}</p>
        </div>
      </div>
    )
  }

  if (!report) return null

  const { appointmentStatus, patientDemographics, doctorUtilization, busiestDays, topSpecializations } = report

  // Find busiest day
  const busiestDay = [...busiestDays].sort((a, b) => b.count - a.count)[0]
  const maxDayCount = Math.max(...busiestDays.map(d => d.count), 1)

  return (
    <div className="p-8 space-y-8">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-warm-gray-900">Reports & Analytics</h1>
          <p className="text-warm-gray-500 mt-1">Clinic performance overview and insights</p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-warm-gray-400">
          <ClockIcon className="w-4 h-4" />
          <span>Last updated: {new Date().toLocaleTimeString()}</span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard
          icon={CalendarDaysIcon}
          title="Total Appointments"
          value={appointmentStatus.total}
          subtitle={`${appointmentStatus.completed} completed`}
          gradient="from-healthcare-500 to-healthcare-600"
        />
        <SummaryCard
          icon={UserGroupIcon}
          title="Total Patients"
          value={patientDemographics.totalPatients}
          subtitle={`${Object.keys(patientDemographics.byGender).length} gender groups`}
          gradient="from-vibrant-teal-500 to-vibrant-teal-600"
        />
        <SummaryCard
          icon={ArrowTrendingUpIcon}
          title="Avg/Day"
          value={report.averageAppointmentsPerDay}
          subtitle={`Busiest: ${busiestDay?.day || 'N/A'}`}
          gradient="from-coral-400 to-coral-500"
        />
        <SummaryCard
          icon={BuildingOffice2Icon}
          title="Doctors"
          value={doctorUtilization.length}
          subtitle={`${topSpecializations.length} specializations`}
          gradient="from-medical-500 to-medical-600"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Appointment Status Breakdown */}
        <div className="modern-card p-6">
          <h2 className="text-lg font-semibold text-warm-gray-800 mb-4 flex items-center">
            <CalendarDaysIcon className="w-5 h-5 mr-2 text-healthcare-500" />
            Appointment Status
          </h2>
          <div className="space-y-3">
            {Object.entries(appointmentStatus)
              .filter(([key]) => key !== 'total')
              .map(([status, count]) => {
                const percent = appointmentStatus.total > 0
                  ? Math.round((count / appointmentStatus.total) * 100)
                  : 0
                return (
                  <div key={status} className="flex items-center">
                    <span className="w-24 text-sm text-warm-gray-600 capitalize">{status}</span>
                    <div className="flex-1 h-6 bg-warm-gray-100 rounded-full overflow-hidden mx-3">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${STATUS_COLORS[status] || 'bg-warm-gray-400'}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span className="w-16 text-right text-sm font-medium text-warm-gray-700">
                      {count} ({percent}%)
                    </span>
                  </div>
                )
              })}
          </div>
        </div>

        {/* Patient Demographics */}
        <div className="modern-card p-6">
          <h2 className="text-lg font-semibold text-warm-gray-800 mb-4 flex items-center">
            <UserGroupIcon className="w-5 h-5 mr-2 text-vibrant-teal-500" />
            Patient Demographics
          </h2>

          {/* Gender Distribution */}
          <h3 className="text-sm font-medium text-warm-gray-500 mb-2">By Gender</h3>
          <div className="flex gap-4 mb-6">
            {Object.entries(patientDemographics.byGender).map(([gender, count]) => (
              <div key={gender} className="flex-1 text-center p-3 bg-warm-gray-50 rounded-xl">
                <div className={`w-3 h-3 rounded-full mx-auto mb-1 ${GENDER_COLORS[gender] || 'bg-warm-gray-400'}`} />
                <p className="text-lg font-bold text-warm-gray-800">{count}</p>
                <p className="text-xs text-warm-gray-500">{gender}</p>
              </div>
            ))}
          </div>

          {/* Age Group Distribution */}
          <h3 className="text-sm font-medium text-warm-gray-500 mb-2">By Age Group</h3>
          <div className="space-y-2">
            {Object.entries(patientDemographics.byAgeGroup)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([ageGroup, count]) => {
                const percent = patientDemographics.totalPatients > 0
                  ? Math.round((count / patientDemographics.totalPatients) * 100)
                  : 0
                return (
                  <div key={ageGroup} className="flex items-center">
                    <span className="w-16 text-sm text-warm-gray-600">{ageGroup}</span>
                    <div className="flex-1 h-4 bg-warm-gray-100 rounded-full overflow-hidden mx-3">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-healthcare-400 to-vibrant-teal-400 transition-all duration-700"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span className="w-12 text-right text-xs font-medium text-warm-gray-600">
                      {count}
                    </span>
                  </div>
                )
              })}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Busiest Days */}
        <div className="modern-card p-6">
          <h2 className="text-lg font-semibold text-warm-gray-800 mb-4 flex items-center">
            <ChartBarIcon className="w-5 h-5 mr-2 text-coral-400" />
            Busiest Days of the Week
          </h2>
          <div className="flex items-end justify-between h-48 gap-2 pt-4">
            {busiestDays.map((day) => {
              const heightPercent = maxDayCount > 0 ? (day.count / maxDayCount) * 100 : 0
              const isBusiest = day.day === busiestDay?.day
              return (
                <div key={day.day} className="flex-1 flex flex-col items-center justify-end h-full">
                  <span className="text-xs font-medium text-warm-gray-700 mb-1">{day.count}</span>
                  <div
                    className={`w-full rounded-t-lg transition-all duration-700 ${
                      isBusiest
                        ? 'bg-gradient-to-t from-coral-500 to-coral-300'
                        : 'bg-gradient-to-t from-healthcare-400 to-healthcare-200'
                    }`}
                    style={{ height: `${Math.max(heightPercent, 4)}%` }}
                  />
                  <span className="text-xs text-warm-gray-500 mt-2">{day.day.slice(0, 3)}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Top Specializations */}
        <div className="modern-card p-6">
          <h2 className="text-lg font-semibold text-warm-gray-800 mb-4 flex items-center">
            <BuildingOffice2Icon className="w-5 h-5 mr-2 text-medical-500" />
            Top Specializations
          </h2>
          {topSpecializations.length === 0 ? (
            <p className="text-warm-gray-400 text-sm">No appointment data available</p>
          ) : (
            <div className="space-y-3">
              {topSpecializations.slice(0, 6).map((spec, index) => {
                const maxCount = topSpecializations[0]?.count || 1
                const percent = Math.round((spec.count / maxCount) * 100)
                return (
                  <div key={spec.specialization} className="flex items-center">
                    <span className="w-8 text-sm font-bold text-warm-gray-400">#{index + 1}</span>
                    <span className="w-36 text-sm text-warm-gray-700 truncate">{spec.specialization}</span>
                    <div className="flex-1 h-5 bg-warm-gray-100 rounded-full overflow-hidden mx-3">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-medical-400 to-medical-300 transition-all duration-700"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span className="w-12 text-right text-sm font-medium text-warm-gray-700">
                      {spec.count}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Doctor Utilization Table */}
      <div className="modern-card p-6">
        <h2 className="text-lg font-semibold text-warm-gray-800 mb-4 flex items-center">
          <ArrowTrendingUpIcon className="w-5 h-5 mr-2 text-vibrant-teal-500" />
          Doctor Utilization
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-warm-gray-200">
                <th className="text-left py-3 px-4 font-medium text-warm-gray-500">Doctor</th>
                <th className="text-left py-3 px-4 font-medium text-warm-gray-500">Specialization</th>
                <th className="text-center py-3 px-4 font-medium text-warm-gray-500">Appointments</th>
                <th className="text-center py-3 px-4 font-medium text-warm-gray-500">Completed</th>
                <th className="text-left py-3 px-4 font-medium text-warm-gray-500">Utilization</th>
              </tr>
            </thead>
            <tbody>
              {doctorUtilization.map((doctor) => (
                <tr key={doctor.doctorName} className="border-b border-warm-gray-100 hover:bg-warm-gray-50 transition-colors">
                  <td className="py-3 px-4 font-medium text-warm-gray-800">{doctor.doctorName}</td>
                  <td className="py-3 px-4 text-warm-gray-600">{doctor.specialization}</td>
                  <td className="py-3 px-4 text-center text-warm-gray-700">{doctor.appointmentCount}</td>
                  <td className="py-3 px-4 text-center text-warm-gray-700">{doctor.completedCount}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-3 bg-warm-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${
                            doctor.utilizationPercent > 75
                              ? 'bg-vibrant-teal-500'
                              : doctor.utilizationPercent > 40
                              ? 'bg-healthcare-500'
                              : 'bg-amber-400'
                          }`}
                          style={{ width: `${doctor.utilizationPercent}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium text-warm-gray-600 w-10 text-right">
                        {doctor.utilizationPercent}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

/** Reusable summary stat card */
function SummaryCard({
  icon: Icon,
  title,
  value,
  subtitle,
  gradient,
}: {
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>
  title: string
  value: number
  subtitle: string
  gradient: string
}) {
  return (
    <div className="modern-card p-6 relative overflow-hidden group hover:shadow-lg transition-shadow">
      <div className={`absolute -top-4 -right-4 w-20 h-20 bg-gradient-to-br ${gradient} rounded-full opacity-10 group-hover:opacity-20 transition-opacity`} />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-warm-gray-500">{title}</p>
          <p className="text-3xl font-bold text-warm-gray-900 mt-1">{value}</p>
          <p className="text-xs text-warm-gray-400 mt-1">{subtitle}</p>
        </div>
        <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  )
}

export default Reports
