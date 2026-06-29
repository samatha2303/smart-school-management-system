import { useEffect, useState } from 'react'
import { Bar, Doughnut } from 'react-chartjs-2'
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js'
import api from '../services/api'
import Loader from '../components/Loader'

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend)

const emptyStats = {
  totalStudents: 0,
  totalTeachers: 0,
  totalAttendance: 0,
  totalAbsent: 0,
  pendingRequests: 0,
}

function Dashboard() {
  const [stats, setStats] = useState(emptyStats)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const { data } = await api.get('/dashboard')
        setStats({ ...emptyStats, ...data })
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load dashboard data.')
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  if (loading) return <Loader label="Loading dashboard" />

  const cards = [
    { label: 'Students', value: stats.totalStudents, tone: 'blue' },
    { label: 'Teachers', value: stats.totalTeachers, tone: 'green' },
    { label: 'Present Records', value: stats.totalAttendance, tone: 'violet' },
    { label: 'Absent Records', value: stats.totalAbsent, tone: 'orange' },
    { label: 'Pending Requests', value: stats.pendingRequests, tone: 'red' },
  ]

  const attendanceChart = {
    labels: ['Present', 'Absent'],
    datasets: [
      {
        data: [stats.totalAttendance, stats.totalAbsent],
        backgroundColor: ['#1f9d7a', '#dc6b47'],
        borderWidth: 0,
      },
    ],
  }

  const overviewChart = {
    labels: ['Students', 'Teachers', 'Requests'],
    datasets: [
      {
        label: 'School Snapshot',
        data: [stats.totalStudents, stats.totalTeachers, stats.pendingRequests],
        backgroundColor: ['#2563eb', '#0f766e', '#7c3aed'],
        borderRadius: 8,
      },
    ],
  }

  return (
    <div className="dashboard-grid">
      {error && <div className="alert alert-danger grid-full">{error}</div>}
      <div className="stat-grid grid-full">
        {cards.map((card) => (
          <article className={`stat-card tone-${card.tone}`} key={card.label}>
            <span>{card.label}</span>
            <strong>{card.value}</strong>
          </article>
        ))}
      </div>

      <section className="panel chart-panel">
        <div className="section-heading">
          <p className="eyebrow">Attendance</p>
          <h2>Present vs absent records</h2>
        </div>
        <Doughnut data={attendanceChart} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }} />
      </section>

      <section className="panel chart-panel">
        <div className="section-heading">
          <p className="eyebrow">Overview</p>
          <h2>School operational summary</h2>
        </div>
        <Bar data={overviewChart} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
      </section>
    </div>
  )
}

export default Dashboard
