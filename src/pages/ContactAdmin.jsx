
import React from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
    faEnvelope,
    faBriefcase,
    faUser,
    faBuilding,
    faCircleQuestion,
    faArrowUpRightFromSquare
} from '@fortawesome/free-solid-svg-icons'

function ContactAdmin() {

    const supportEmail = 'support@careerconnect.com'

    const supportTopics = [
        {
            icon: faUser,
            title: 'Account Issues',
            description: 'Login problems, profile updates or account access.'
        },
        {
            icon: faBriefcase,
            title: 'Job Applications',
            description: 'Issues related to applying for jobs or application status.'
        },
        {
            icon: faBuilding,
            title: 'Recruiter Verification',
            description: 'Questions about company verification and job postings.'
        },
        {
            icon: faCircleQuestion,
            title: 'Technical Support',
            description: 'Report website errors or technical difficulties.'
        }
    ]

    const faqs = [
        {
            question: 'How can I reset my password?',
            answer: 'Use the Forgot Password option on the login page, if available.'
        },
        {
            question: 'Why is my recruiter account pending?',
            answer: 'Recruiter accounts require admin verification before accessing recruitment features.'
        },
        {
            question: 'How can I update my profile?',
            answer: 'Visit the Profile section in your dashboard to update your information.'
        }
    ]

    return (
        <div className="max-w-5xl mx-auto space-y-8">

            {/* Heading */}
            <div>
                <h1 className="text-2xl md:text-3xl font-semibold text-gray-900 mt-3">
                    Contact Support
                </h1>
                <p className="text-gray-500 mt-2">
                    Need help with CareerConnect? Get in touch with our support team.
                </p>
            </div>

            {/* Contact Card */}
            <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8">

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">

                    <div className="flex items-start gap-4">

                        <div className="w-14 h-14 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                            <FontAwesomeIcon icon={faEnvelope} className="text-2xl" />
                        </div>

                        <div>
                            <h2 className="text-lg font-semibold text-gray-900">
                                Email Support
                            </h2>

                            <p className="text-sm text-gray-500 mt-1">
                                Reach out to our admin team for assistance.
                            </p>

                            <p className="text-blue-600 font-medium mt-3">
                                {supportEmail}
                            </p>
                        </div>

                    </div>

                    <a
                        href={`mailto:${supportEmail}`}
                        className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-lg font-medium hover:bg-blue-700 transition"
                    >
                        Contact Admin
                        <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                    </a>

                </div>

            </div>

            {/* Support Topics */}
            <div>

                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    What can we help you with?
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    {supportTopics.map((topic, index) => (
                        <div
                            key={index}
                            className="bg-white border border-gray-200 rounded-xl p-5 flex items-start gap-4 hover:border-blue-200 transition"
                        >

                            {/* <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                                <FontAwesomeIcon icon={topic.icon} />
                            </div> */}

                            <div>
                                <h3 className="font-semibold text-gray-900">
                                    {topic.title}
                                </h3>

                                <p className="text-sm text-gray-500 mt-1 leading-relaxed">
                                    {topic.description}
                                </p>
                            </div>

                        </div>
                    ))}

                </div>

            </div>

            {/* FAQs */}
            <div className="bg-white border border-gray-200 rounded-xl p-6">

                <h2 className="text-lg font-semibold text-gray-900 mb-5">
                    Frequently Asked Questions
                </h2>

                <div className="divide-y divide-gray-100">

                    {faqs.map((faq, index) => (
                        <details key={index} className="py-4 group">

                            <summary className="cursor-pointer list-none flex items-center justify-between gap-4 font-medium text-gray-800 hover:text-blue-600">
                                {faq.question}

                                <span className="text-blue-600 text-xl group-open:rotate-45 transition-transform">
                                    +
                                </span>
                            </summary>

                            <p className="text-sm text-gray-500 mt-3 leading-relaxed">
                                {faq.answer}
                            </p>

                        </details>
                    ))}

                </div>

            </div>

            {/* Footer Note */}
            <p className="text-center text-sm text-gray-400 pb-4">
                Thank you for being a part of CareerConnect.
            </p>

        </div>
    )
}

export default ContactAdmin
