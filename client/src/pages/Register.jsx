import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api/axios'
import Spinner from '../components/Spinner'
import { useAuth } from '../context/AuthContext'

function Register() {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [submitting, setSubmitting] = useState(false)

    const { setUser } = useAuth()
    const navigate = useNavigate()


    const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(email.trim())) {
        setError('Please enter a valid email address')
        return
    }
    if (password.length < 6) {
        setError('Password must be at least 6 characters')
        return
    }
    setSubmitting(true)
    try {
        const res = await api.post('/users/register', { name,email, password })
        setUser(res.data.data.user)
        localStorage.setItem('accessToken', res.data.data.accessToken)
        navigate('/dashboard')
    } catch (err) {
        setError(err.code === 'ECONNABORTED' ? 'Server is waking up, please try again in a minute' : err.response?.data?.message || 'Registration failed')
    } finally {
        setSubmitting(false)
    }
}

    return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="bg-gray-800 p-8 rounded-xl w-full max-w-md">
            <h1 className="text-3xl font-bold text-white mb-6">Welcome</h1>
            
            {error && <p className="text-red-400 mb-4">{error}</p>}
            
            <form onSubmit={handleSubmit}>
                <div className="mb-4">
                    <label className="text-gray-400 text-sm mb-1 block">Name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-gray-700 text-white rounded-lg p-3 outline-none"
                        placeholder="Enter your name"
                    />
                </div>

                <div className="mb-4">
                    <label className="text-gray-400 text-sm mb-1 block">Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-gray-700 text-white rounded-lg p-3 outline-none"
                        placeholder="Enter your email"
                    />
                </div>

                <div className="mb-6">
                    <label className="text-gray-400 text-sm mb-1 block">Password</label>
                    <div className="relative">
                        <input
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-gray-700 text-white rounded-lg p-3 outline-none"
                            placeholder="Enter your password"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-3 text-gray-400"
                        >
                            {showPassword ? "Hide" : "Show"}
                        </button>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-marker hover:bg-marker-dark disabled:opacity-70 text-gray-900 font-bold py-3 rounded-lg flex items-center justify-center gap-2"
                >
                    {submitting ? <><Spinner /> Creating account...</> : 'Register'}
                </button>
                {submitting && <p className="text-gray-400 text-sm text-center mt-3">The first request can take up to a minute while the server wakes up.</p>}
            </form>

            <p className="text-gray-400 text-center mt-4">
                Already have an account? <Link to="/login" className="text-blue-400">Login</Link>
            </p>
        </div>
    </div>
)
}


export default Register