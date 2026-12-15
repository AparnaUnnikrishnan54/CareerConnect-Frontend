
import React, { useEffect, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
    faBrain,
    faCode,
    faUsers,
    faFileAlt,
    faLightbulb,faCheck
} from '@fortawesome/free-solid-svg-icons'
import { generateInterviewPrepAPI, getMyApplicationsAPI } from '../../api/allApi/applicationAPI'


// reusable question card
function QuestionCard({ item, index }) {
    return (
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-start gap-3">
                <span className="w-8 h-8 shrink-0 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm">
                    {index + 1}
                </span>

                <div className="flex-1">
                    <h3 className="text-gray-900 font-semibold leading-relaxed">
                        {item.question}
                    </h3>

                    <div className="mt-4 bg-indigo-50 rounded-lg p-4">
                        <p className="text-xs font-bold uppercase tracking-wide text-indigo-700 mb-2">
                            <FontAwesomeIcon icon={faLightbulb} className="mr-2" />
                            Sample Answer
                        </p>

                        <p className="text-sm text-gray-700 leading-relaxed">
                            {item.sampleAnswer}
                        </p>
                    </div>

                    <div className="mt-3 flex items-start gap-2">
                        <FontAwesomeIcon
                            icon={faLightbulb}
                            className="text-amber-500 mt-1"
                        />
                        <p className="text-sm text-gray-600">
                            <span className="font-semibold">Tip: </span>
                            {item.tip}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}




function InterviewPrep() {

    const [selectedJob, setSelectedJob] = useState('')

    const [applications, setApplications] = useState([])
    const [jobsLoading, setJobsLoading] = useState(true)
    const [jobsError, setJobsError] = useState('')

    const [generating, setGenerating] = useState(false) //whether Gemini is currently generating questions
const [interviewPrep, setInterviewPrep] = useState(null)//stores the generated questions and answers
const [generateError, setGenerateError] = useState('')

const [activeTab, setActiveTab] = useState('technicalQuestions')

    // Fetch applied jobs
    useEffect(() => {
        const fetchApplications = async () => {
            try {
                setJobsLoading(true)
                setJobsError('')

                const response = await getMyApplicationsAPI()

                const appliedJobs = (response.data.applications || [])
                    .filter(application =>
                        ['Applied', 'Shortlisted', 'Interview'].includes(application.status)
                        && application.job
                    )

                setApplications(appliedJobs)

            } catch (error) {
                console.error('Error fetching applied jobs:', error)

                setJobsError(
                    error.response?.data?.message ||
                    'Unable to load your applied jobs.'
                )
            } finally {
                setJobsLoading(false)
            }
        }

        fetchApplications()
    }, [])

    const handleGenerateQuestions = async () => {
    try {
        setGenerating(true)
        setGenerateError('')
        setInterviewPrep(null)
        setActiveTab('technicalQuestions')

        const response = await generateInterviewPrepAPI(selectedJob)

        setInterviewPrep(response.data.interviewPrep)

    } catch (error) {
        console.error('Error generating interview preparation:', error)

        setGenerateError(
            error.response?.data?.message ||
            'Unable to generate interview questions. Please try again.'
        )
    } finally {
        setGenerating(false)
    }
}

    return (
        <div className="max-w-6xl mx-auto py-8 space-y-7 ">

            {/* Page Heading */}
            <div>
                <h1 className="text-2xl md:text-3xl font-semibold text-gray-900">
                    AI Interview Preparation
                </h1>
                <p className="text-gray-500 mt-2">
                    Prepare confidently for your next interview with personalised AI-powered guidance.
                    <br />
                    Get interview questions tailored to your applied jobs, skills and resume.
                    Practise important topics and improve your interview confidence.
                </p>
            </div>
            {/* Job Selection */}
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm space-y-5">

                <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                        Choose a Job to Prepare For
                    </h2>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Applied Job
                    </label>

                    <select
                        value={selectedJob}
                        onChange={(e) => setSelectedJob(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                        <option value="">Choose a job</option>

                        {applications.map((application) => (
                            <option
                                key={application._id}
                                value={application.job._id}
                            >
                                {application.job.title} - {application.job.companyName}
                            </option>
                        ))}
                    </select>
                </div>
                {jobsLoading && (
                    <p className="text-sm text-gray-500 mt-2">
                        Loading your applied jobs...
                    </p>
                )}

                {jobsError && (
                    <p className="text-sm text-red-600 mt-2">
                        {jobsError}
                    </p>
                )}

                {!jobsLoading && !jobsError && applications.length === 0 && (
                    <p className="text-sm text-gray-500 mt-2">
                        You don't have any active job applications to prepare for yet.
                    </p>
                )}

                <button
    onClick={handleGenerateQuestions}
    disabled={!selectedJob || jobsLoading || applications.length === 0 || generating}
    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition duration-200"
>
    <FontAwesomeIcon icon={faBrain} className="mr-2" />
    {generating ? 'Generating Questions...' : 'Generate Interview Questions'}
</button>

{/* error message */}
{generateError && (
    <p className="text-red-600 text-sm mt-3">
        {generateError}
    </p>
)}

{/* question display section */}
{interviewPrep && (
    <div className="space-y-6 mt-8">

        {/* Question Category Tabs */}
        <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">
                Your Personalised Interview Questions
            </h2>

            <div className="flex flex-wrap gap-2">
                {[
                    { key: 'technicalQuestions', label: 'Technical' },
                    { key: 'hrQuestions', label: 'HR & Behavioural' },
                    { key: 'resumeQuestions', label: 'Resume-Based' }
                ].map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition ${
                            activeTab === tab.key
                                ? 'bg-indigo-600 text-white shadow-sm'
                                : 'bg-white text-gray-600 border border-gray-200 hover:bg-indigo-50'
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>
        </div>

        {/* Questions */}
        <div className="space-y-4">
            {(interviewPrep[activeTab] || []).map((item, index) => (
                <QuestionCard
                    key={`${activeTab}-${index}`}
                    item={item}
                    index={index}
                />
            ))}

            {(interviewPrep[activeTab] || []).length === 0 && (
                <p className="text-gray-500 text-sm">
                    No questions are available in this category.
                </p>
            )}
        </div>

        {/* General Preparation Tips */}
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 rounded-xl p-5">
            <h3 className="font-bold text-gray-900 mb-3">
                <FontAwesomeIcon
                    icon={faLightbulb}
                    className="text-amber-500 mr-2"
                />
                General Preparation Tips
            </h3>

            <ul className="space-y-2">
                {(interviewPrep.preparationTips || []).map((tip, index) => (
                    <li
                        key={index}
                        className="flex items-start gap-2 text-sm text-gray-700"
                    >
                        <FontAwesomeIcon
                            icon={faCheck}
                            className="text-green-600 mt-1"
                        />
                        <span>{tip}</span>
                    </li>
                ))}
            </ul>
        </div>

    </div>
)}
            </div>

            {/* Preparation Categories */}
            <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    What You'll Prepare For
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

                    {[
                        {
                            icon: faCode,
                            title: 'Technical Questions',
                            description: 'Role-specific technical and programming questions.',
                            color: 'bg-blue-50 text-blue-600'
                        },
                        {
                            icon: faUsers,
                            title: 'HR & Behavioural',
                            description: 'Common HR and situation-based interview questions.',
                            color: 'bg-purple-50 text-purple-600'
                        },
                        {
                            icon: faFileAlt,
                            title: 'Resume-Based',
                            description: 'Questions about your projects, skills and experience.',
                            color: 'bg-emerald-50 text-emerald-600'
                        },
                        {
                            icon: faLightbulb,
                            title: 'Sample Answers',
                            description: 'Suggested answers and important points to include.',
                            color: 'bg-amber-50 text-amber-600'
                        }
                    ].map((item, index) => (
                        <div
                            key={index}
                            className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition"
                        >
                            <div className={`w-11 h-11 rounded-lg flex items-center justify-center ${item.color}`}>
                                <FontAwesomeIcon icon={item.icon} className="text-lg" />
                            </div>

                            <h3 className="font-semibold text-gray-900 mt-4">
                                {item.title}
                            </h3>

                            <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                                {item.description}
                            </p>
                        </div>
                    ))}

                </div>
            </div>

        </div>
    )
}

export default InterviewPrep
