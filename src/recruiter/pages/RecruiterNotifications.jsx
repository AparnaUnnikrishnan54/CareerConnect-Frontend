
import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    getMyNotificationsAPI,
    markNotificationAsReadAPI,
    markAllNotificationsAsReadAPI,
    deleteNotificationAPI,
    deleteAllNotificationsAPI
} from '../../api/allApi/notificationAPI'

function RecruiterNotifications() {
    const [notifications, setNotifications] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const navigate = useNavigate()

    // Fetch recruiter notifications
    const fetchNotifications = async () => {
        try {
            setLoading(true)
            const response = await getMyNotificationsAPI()
            setNotifications(response.data.notifications || [])
        } catch (error) {
            console.error(error)
            setError('Failed to load notifications')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchNotifications()
    }, [])

    // Mark one notification as read
    const handleMarkAsRead = async (id) => {
        try {
            await markNotificationAsReadAPI(id)

            setNotifications(prev =>
                prev.map(notification =>
                    notification._id === id
                        ? { ...notification, isRead: true }
                        : notification
                )
            )
        } catch (error) {
            console.error(error)
        }
    }

    // Mark all notifications as read
    const handleMarkAllAsRead = async () => {
        try {
            await markAllNotificationsAsReadAPI()

            setNotifications(prev =>
                prev.map(notification => ({
                    ...notification,
                    isRead: true
                }))
            )
        } catch (error) {
            console.error(error)
        }
    }

    // Delete one notification
    const handleDelete = async (id) => {
        try {
            await deleteNotificationAPI(id)

            setNotifications(prev =>
                prev.filter(notification => notification._id !== id)
            )
        } catch (error) {
            console.error(error)
        }
    }

    // Delete all notifications
    const handleDeleteAll = async () => {
        try {
            await deleteAllNotificationsAPI()
            setNotifications([])
        } catch (error) {
            console.error(error)
        }
    }

    // Open notification destination
    const handleNotificationClick = async (notification) => {
    // Mark as read
    if (!notification.isRead) {
        await handleMarkAsRead(notification._id)
    }

    // Navigate to the Interviews page
    navigate(notification.link || '/recruiter-dashboard/interview')
}

    const unreadCount = notifications.filter(n => !n.isRead).length

    if (loading) {
        return <div className="p-6 text-center">Loading notifications...</div>
    }

    if (error) {
        return <div className="p-6 text-red-500">{error}</div>
    }

    return (
        <div className="p-6 max-w-4xl mx-auto">

            <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                <div>
                    <h2 className="text-2xl font-semibold text-gray-800">
                        Notifications
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                        You have {unreadCount} unread notifications
                    </p>
                </div>

                <div className="flex gap-2">
                    {unreadCount > 0 && (
                        <button
                            onClick={handleMarkAllAsRead}
                            className="text-sm text-blue-600 hover:underline"
                        >
                            Mark all as read
                        </button>
                    )}

                    {notifications.length > 0 && (
                        <button
                            onClick={handleDeleteAll}
                            className="text-sm text-red-600 hover:underline"
                        >
                            Delete all
                        </button>
                    )}
                </div>
            </div>

            {notifications.length === 0 ? (
                <div className="bg-white border rounded-lg p-8 text-center text-gray-500">
                    No notifications yet.
                </div>
            ) : (
                <div className="space-y-3">
                    {notifications.map(notification => (
                        <div
                            key={notification._id}
                            onClick={() => handleNotificationClick(notification)}
                            className={`border rounded-lg p-4 flex justify-between items-start gap-4 cursor-pointer hover:bg-gray-50 transition ${
                                notification.isRead
                                    ? 'bg-white'
                                    : 'bg-blue-50 border-blue-200'
                            }`}
                        >
                            <div className="flex-1">
                                <p className="text-gray-800">
                                    {notification.message}
                                </p>

                                <p className="text-xs text-gray-500 mt-2">
                                    {new Date(notification.createdAt).toLocaleString()}
                                </p>

                                {!notification.isRead && (
                                    <span className="text-xs text-blue-600 font-medium mt-2 inline-block">
                                        Unread
                                    </span>
                                )}
                            </div>

                            <div className="flex gap-3 items-center">
                                {!notification.isRead && (
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation()
                                            handleMarkAsRead(notification._id)
                                        }}
                                        className="text-xs text-blue-600 hover:underline"
                                    >
                                        Mark as read
                                    </button>
                                )}

                                <button
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        handleDelete(notification._id)
                                    }}
                                    className="text-xs text-red-600 hover:underline"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default RecruiterNotifications
