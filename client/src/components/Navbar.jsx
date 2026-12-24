import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

function Navbar() {
    const { user, setUser } = useAuth()
    const navigate = useNavigate()
    const [open, setOpen] = useState(false)
    const menuRef = useRef(null)

    useEffect(() => {
        if (!open) return
        const onClick = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false)
        }
        const onKey = (e) => e.key === 'Escape' && setOpen(false)
        document.addEventListener('mousedown', onClick)
        document.addEventListener('keydown', onKey)
        return () => {
            document.removeEventListener('mousedown', onClick)
            document.removeEventListener('keydown', onKey)
        }
    }, [open])

    const handleLogout = async () => {
        try {
            await api.post('/users/logout')
        } catch (e) {
            console.log(e)
        } finally {
            localStorage.removeItem('accessToken')
            setUser(null)
            setOpen(false)
            navigate('/login')
        }
    }

    const initial = (user?.name || user?.email || '?').charAt(0).toUpperCase()

    return (
        <nav className="bg-gray-900 border-b border-gray-700 text-white px-6 md:px-8 py-4 flex justify-between items-center">
            <Link to="/" className="text-2xl font-extrabold tracking-tight">Vid<span className="text-marker">Sage</span></Link>

            <div className="flex gap-6">
                <Link to="/" className="hover:text-marker">Home</Link>
                {user && <Link to="/dashboard" className="hover:text-marker">Library</Link>}
                {user && <Link to="/process" className="hover:text-marker">Add video</Link>}
            </div>

            {user ? (
                <div className="relative" ref={menuRef}>
                    <button
                        onClick={() => setOpen(o => !o)}
                        aria-haspopup="menu"
                        aria-expanded={open}
                        aria-label="Account menu"
                        className="w-10 h-10 rounded-full bg-marker hover:bg-marker-dark text-gray-900 font-extrabold flex items-center justify-center"
                    >
                        {initial}
                    </button>

                    {open && (
                        <div role="menu" className="absolute right-0 mt-3 w-72 bg-gray-800 border border-gray-700 rounded-2xl shadow-xl p-5 z-50">
                            <div className="flex items-center gap-3 pb-4 border-b border-gray-700">
                                <div className="w-12 h-12 shrink-0 rounded-full bg-marker text-gray-900 font-extrabold text-lg flex items-center justify-center">{initial}</div>
                                <div className="min-w-0">
                                    <p className="font-bold truncate">{user.name}</p>
                                    <p className="text-sm text-gray-400 truncate">{user.email}</p>
                                </div>
                            </div>
                            <Link to="/dashboard" onClick={() => setOpen(false)} role="menuitem" className="block py-3 hover:text-marker">Your library</Link>
                            <button onClick={handleLogout} role="menuitem" className="w-full text-left py-3 text-rose-300 hover:text-rose-200 border-t border-gray-700">
                                Log out
                            </button>
                        </div>
                    )}
                </div>
            ) : (
                <div className="flex items-center gap-3">
                    <Link to="/login" className="hover:text-marker">Log in</Link>
                    <Link to="/register" className="bg-marker hover:bg-marker-dark text-gray-900 px-4 py-2 rounded-lg font-bold text-sm">Sign up</Link>
                </div>
            )}
        </nav>
    )
}

export default Navbar
