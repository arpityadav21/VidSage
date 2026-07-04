import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

function Navbar() {
    const { user, setUser } = useAuth()
    const navigate = useNavigate()

    const handleLogout = async () => {
        try {
            await api.post('/users/logout')
        } catch(e) {
            console.log(e)
        } finally {
            localStorage.removeItem('accessToken')
            setUser(null)
            navigate('/login')
        }
    }

    return (
        <nav className="bg-gray-800 text-white px-8 py-4 flex justify-between items-center">
            <span className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent tracking-wide">VidSage ✦</span>
            <div className="flex gap-6">
                <Link to="/" className="hover:text-indigo-400">Home</Link>
                <Link to="/dashboard" className="hover:text-indigo-400">Dashboard</Link>
                <Link to="/process" className="hover:text-indigo-400">Process Video</Link>
            </div>
            <div className="flex items-center gap-3">
                {user && (
                    <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">
                        {user.fullName?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()}
                    </div>
                )}
                <button onClick={handleLogout} className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg text-sm">Logout</button>
            </div>
        </nav>
    )
}

export default Navbar