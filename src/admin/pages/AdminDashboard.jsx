
import React, { useEffect, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
    faUsers,
    faBuilding,
    faBriefcase,
    faFileAlt,
    faUserPlus,
    faBriefcase as faJob,
    faFileCircleCheck,
    faClock
} from '@fortawesome/free-solid-svg-icons'

import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend
} from 'recharts'

import { toast } from 'react-toastify'
import { getAdminDashboardAPI } from '../../api/allApi/adminAPI'

function AdminDashboard() {

    const [platformOverview, setPlatformOverview] = useState([])
    const [recentActivities, setRecentActivities] = useState([])
    const [loading, setLoading] = useState(true)

    // Static overview card data
    const overviewCards = [
        {
            title: 'Total Users',
            value: '1,248',
            icon: faUsers,
            color: 'text-blue-600',
            bg: 'bg-blue-100'
        },
        {
            title: 'Total Recruiters',
            value: '85',
            icon: faBuilding,
            color: 'text-purple-600',
            bg: 'bg-purple-100'
        },
        {
            title: 'Total Jobs',
            value: '342',
            icon: faBriefcase,
            color: 'text-green-600',
            bg: 'bg-green-100'
        },
        {
            title: 'Applications',
            value: '287',
            icon: faFileAlt,
            color: 'text-orange-600',
            bg: 'bg-orange-100'
        }
    ]

    // Fetch dashboard data
    const fetchDashboardData = async () => {
        try {
            setLoading(true)

            const response = await getAdminDashboardAPI()

console.log('Dashboard API response:', response.data)
console.log('Platform Overview:', response.data.platformOverview)
console.log('Recent Activities:', response.data.recentActivities)

setPlatformOverview(response.data.platformOverview || [])
setRecentActivities(response.data.recentActivities || [])

            setPlatformOverview(response.data.platformOverview || [])
            setRecentActivities(response.data.recentActivities || [])

        } catch (error) {
            console.error('Dashboard error:', error)

            toast.error(
                error.response?.data?.message ||
                'Failed to load dashboard data'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchDashboardData()
    }, [])

    // Format chart date
    const formatChartDate = (date) => {
        return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
            month: 'short',
            day: 'numeric',
            timeZone: 'UTC'
        })
    }

    // Format activity date
    const formatActivityDate = (date) => {
        return new Date(date).toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    // Activity icon and color
    const getActivityStyle = (type) => {
        switch (type) {
            case 'user':
                return {
                    icon: faUserPlus,
                    color: 'text-blue-600',
                    bg: 'bg-blue-100'
                }

            case 'recruiter':
                return {
                    icon: faBuilding,
                    color: 'text-purple-600',
                    bg: 'bg-purple-100'
                }

            case 'job':
                return {
                    icon: faJob,
                    color: 'text-green-600',
                    bg: 'bg-green-100'
                }

            case 'application':
                return {
                    icon: faFileCircleCheck,
                    color: 'text-orange-600',
                    bg: 'bg-orange-100'
                }

            default:
                return {
                    icon: faClock,
                    color: 'text-gray-600',
                    bg: 'bg-gray-100'
                }
        }
    }

    return (
        <div className="space-y-7">

            {/* Dashboard Heading */}
            <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                    Admin Dashboard
                </h1>

                <p className="text-gray-500 mt-1">
                    Welcome back, Admin! Here's an overview of CareerConnect.
                </p>
            </div>

            {/* Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

                {overviewCards.map((card) => (

                    <div
                        key={card.title}
                        className="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4 shadow-sm"
                    >
                        <div className={`w-14 h-14 rounded-full flex items-center justify-center ${card.bg}`}>
                            <FontAwesomeIcon
                                icon={card.icon}
                                className={`${card.color} text-xl`}
                            />
                        </div>

                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">
                                {card.value}
                            </h2>

                            <p className="text-sm text-gray-500 mt-1">
                                {card.title}
                            </p>
                        </div>

                    </div>

                ))}

            </div>

            {/* Platform Overview Chart */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">

                    <div>
                        <h2 className="text-lg font-bold text-gray-900">
                            Platform Overview
                        </h2>

                        <p className="text-sm text-gray-500 mt-1">
                            User registrations and applications over the last 30 days
                        </p>
                    </div>

                    <span className="text-sm text-gray-500 bg-gray-50 border border-gray-200 px-3 py-2 rounded-lg">
                        Last 30 Days
                    </span>

                </div>

                {loading ? (
                    <div className="h-[320px] flex items-center justify-center text-gray-500">
                        Loading chart...
                    </div>
                ) : platformOverview.length === 0 ? (
                    <div className="h-[320px] flex items-center justify-center text-gray-500">
                        No analytics data available.
                    </div>
                ) : (

                    <div className="w-full h-[320px]">

                        <ResponsiveContainer width="100%" height="100%">

                            <LineChart
                                data={platformOverview}
                                margin={{ top: 10, right: 15, left: -15, bottom: 5 }}
                            >

                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    vertical={false}
                                />

                                <XAxis
                                    dataKey="date"
                                    tickFormatter={formatChartDate}
                                    tick={{ fontSize: 12, fill: '#6b7280' }}
                                    minTickGap={25}
                                />

                                <YAxis
                                    allowDecimals={false}
                                    tick={{ fontSize: 12, fill: '#6b7280' }}
                                />

                                <Tooltip
                                    labelFormatter={formatChartDate}
                                    contentStyle={{
                                        borderRadius: '10px',
                                        border: '1px solid #e5e7eb'
                                    }}
                                />

                                <Legend />

                                <Line
                                    type="monotone"
                                    dataKey="users"
                                    name="Users"
                                    stroke="#2563eb"
                                    strokeWidth={2.5}
                                    dot={{ r: 3 }}
                                    activeDot={{ r: 6 }}
                                />

                                <Line
                                    type="monotone"
                                    dataKey="applications"
                                    name="Applications"
                                    stroke="#9333ea"
                                    strokeWidth={2.5}
                                    dot={{ r: 3 }}
                                    activeDot={{ r: 6 }}
                                />

                            </LineChart>

                        </ResponsiveContainer>

                    </div>

                )}

            </div>

            {/* Recent Activities */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">

                <div className="mb-5">
                    <h2 className="text-lg font-bold text-gray-900">
                        Recent Activity
                    </h2>

                    <p className="text-sm text-gray-500 mt-1">
                        Latest activities across CareerConnect
                    </p>
                </div>

                {loading ? (

                    <div className="py-10 text-center text-gray-500">
                        Loading activities...
                    </div>

                ) : recentActivities.length === 0 ? (

                    <div className="py-10 text-center text-gray-500">
                        No recent activities found.
                    </div>

                ) : (

                    <div className="divide-y divide-gray-100">

                        {recentActivities.map((activity, index) => {

                            const style = getActivityStyle(activity.type)

                            return (
                                <div
                                    key={`${activity.type}-${activity.createdAt}-${index}`}
                                    className="flex items-center gap-3 py-4"
                                >

                                    <div className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center ${style.bg}`}>
                                        <FontAwesomeIcon
                                            icon={style.icon}
                                            className={style.color}
                                        />
                                    </div>

                                    <div className="flex-1 min-w-0">

                                        <h3 className="text-sm font-medium text-gray-800">
                                            {activity.title}
                                        </h3>

                                        <p className="text-sm text-gray-500 truncate mt-1">
                                            {activity.description}

                                            {activity.company && ` • ${activity.company}`}

                                            {activity.applicant && ` • ${activity.applicant}`}
                                        </p>

                                    </div>

                                    <span className="text-xs text-gray-400 whitespace-nowrap">
                                        {formatActivityDate(activity.createdAt)}
                                    </span>

                                </div>
                            )
                        })}

                    </div>

                )}

            </div>

        </div>
    )
}

export default AdminDashboard
