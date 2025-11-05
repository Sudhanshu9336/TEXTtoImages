import React, { useContext, useEffect, useState } from 'react'
import { assets } from '../assets/assets'
import { AppContext } from '../context/appContext'
import { motion } from 'motion/react'
import axios from 'axios'
import { toast } from 'react-toastify'

const Login = () => {
  const [state, setState] = useState('Login') // 'Login' | 'Sign Up'
  const [isLoading, setIsLoading] = useState(false)

  const {
    setShowLogin,
    backendUrl,
    setToken,
    setUser,
    setCredits,
    loadCreditsData
  } = useContext(AppContext)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const onSubmitHandler = async (e) => {
    e.preventDefault()
    if (isLoading) return // guard against double-submits

    setIsLoading(true)
    try {
      let response

      if (state === 'Login') {
        response = await axios.post(backendUrl + '/api/user/login', { email, password })
      } else {
        response = await axios.post(backendUrl + '/api/user/register', { name, email, password })
      }

      const { data } = response

      if (data?.success) {
        setToken(data.token)
        setUser(data.user)
        localStorage.setItem('token', data.token)
        setShowLogin(false)

        if (state === 'Login') {
          // Load credits only on login (not on fresh signup)
          loadCreditsData()
        }
      } else {
        toast.error(data?.message || 'Something went wrong')
      }

      console.log('User Data from API:', data?.user)
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error?.message ||
        'Network error. Please try again.'
      toast.error(msg)
      console.error('Error during login/register:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [])

  const isLogin = state === 'Login'
  const buttonLabel = isLoading
    ? (isLogin ? 'Logging in…' : 'Creating…')
    : (isLogin ? 'Login' : 'Create account')

  return (
    <div className='fixed inset-0 z-10 backdrop-blur-sm bg-black/30 flex justify-center items-center'>
      <motion.form
        onSubmit={onSubmitHandler}
        initial={{ opacity: 0.2, y: 50 }}
        transition={{ duration: 0.3 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className='relative bg-white p-10 rounded-xl text-slate-500 w-[min(92vw,480px)]'
      >
        <h1 className='text-center text-2xl text-neutral-700 font-medium'>{state}</h1>
        <p className='text-center'>Welcome back! Please sign in to continue</p>

        {state !== 'Login' && (
          <div className='border px-6 py-2 flex items-center gap-2 rounded-full mt-5'>
            <img src={assets.user_icon} alt='' />
            <input
              onChange={e => setName(e.target.value)}
              type='text'
              placeholder='Full Name'
              required
              disabled={isLoading}
              autoComplete='name'
              className='w-full outline-none bg-transparent disabled:opacity-60'
            />
          </div>
        )}

        <div className='border px-6 py-2 flex items-center gap-2 rounded-full mt-5'>
          <img src={assets.email_icon} alt='' />
          <input
            onChange={e => setEmail(e.target.value)}
            type='email'
            placeholder='Email id'
            required
            disabled={isLoading}
            autoComplete='email'
            className='w-full outline-none bg-transparent disabled:opacity-60'
          />
        </div>

        <div className='border px-6 py-2 flex items-center gap-2 rounded-full mt-5'>
          <img src={assets.lock_icon} alt='' />
          <input
            onChange={e => setPassword(e.target.value)}
            type='password'
            placeholder='Password'
            required
            disabled={isLoading}
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            className='w-full outline-none bg-transparent disabled:opacity-60'
          />
        </div>

        <p className='text-sm text-blue-600 my-4 cursor-pointer select-none'>
          Forgot Password?
        </p>

        <button
          type='submit'
          disabled={isLoading}
          aria-busy={isLoading}
          className={
            'bg-blue-600 w-full text-white py-2 rounded-full cursor-pointer flex items-center justify-center gap-2 ' +
            (isLoading ? 'opacity-60 cursor-not-allowed' : 'hover:bg-blue-700')
          }
        >
          {isLoading && (
            <svg
              aria-hidden='true'
              viewBox='0 0 24 24'
              className='size-5 animate-spin'
            >
              <circle
                cx='12'
                cy='12'
                r='10'
                stroke='currentColor'
                strokeWidth='4'
                fill='none'
                className='opacity-30'
              />
              <path
                d='M12 2a10 10 0 0 1 10 10h-4A6 6 0 0 0 12 6V2z'
                fill='currentColor'
              />
            </svg>
          )}
          <span>{buttonLabel}</span>
        </button>

        {state === 'Login' ? (
          <p className='mt-5 text-center'>
            Don&apos;t have an account?{' '}
            <span
              className={
                'text-blue-600 cursor-pointer ' +
                (isLoading ? 'pointer-events-none opacity-60' : '')
              }
              onClick={() => {
                if (isLoading) return
                setState('Sign Up')
              }}
            >
              Sign Up
            </span>
          </p>
        ) : (
          <p className='mt-5 text-center'>
            Already have an account?{' '}
            <span
              className={
                'text-blue-600 cursor-pointer ' +
                (isLoading ? 'pointer-events-none opacity-60' : '')
              }
              onClick={() => {
                if (isLoading) return
                setState('Login')
              }}
            >
              Login
            </span>
          </p>
        )}

        <img
          onClick={() => {
            if (isLoading) return
            setShowLogin(false)
          }}
          src={assets.cross_icon}
          alt=''
          className={
            'absolute top-5 right-5 ' +
            (isLoading ? 'opacity-50 pointer-events-none' : 'cursor-pointer')
          }
        />
      </motion.form>
    </div>
  )
}

export default Login
