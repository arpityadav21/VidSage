import { Navigate } from 'react-router-dom'
import Spinner from './Spinner'
import { useAuth } from '../context/AuthContext'

function ProtectedRoute({ children }) {
    const { user, loading } = useAuth()

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center text-gray-400 gap-4">
                <Spinner size={36} />
                <p>Loading... the server may take up to a minute to wake up.</p>
            </div>
        )
    }

    if (!user) {
        return <Navigate to="/login" />
    }

    return children
}

export default ProtectedRoute