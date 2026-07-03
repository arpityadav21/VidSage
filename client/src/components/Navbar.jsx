import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Navbar() {
    const { setUser } = useAuth()
    const navigate = useNavigate()

    const handleLogout = () => {
        setUser(null)
        navigate('/login')
    }

    return (
        <nav className="bg-gray-800 text-white px-8 py-4 flex justify-between items-center">
            <span className="text-xl font-bold text-indigo-400">VidSage</span>
            <div className="flex gap-6">
                <Link to="/dashboard" className="hover:text-indigo-400">Dashboard</Link>
                <Link to="/process" className="hover:text-indigo-400">Process Video</Link>
            </div>
            <button onClick={handleLogout} className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg text-sm">Logout</button>
        </nav>
    )
}

export default Navbar