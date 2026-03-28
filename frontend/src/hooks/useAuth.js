import { useState } from 'react'
import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/

const normalizePhone = (countryCode, phone) => {
  const onlyDigits = phone.replace(/\D/g, '')
  return `${countryCode}${onlyDigits}`
}

const validatePhoneDigits = (phone) => {
  const onlyDigits = phone.replace(/\D/g, '')
  return onlyDigits.length >= 8 && onlyDigits.length <= 12
}

export function useAuth() {
  const [registerLoading, setRegisterLoading] = useState(false)
  const [loginLoading, setLoginLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  const getApiErrorMessage = (error, fallbackMessage) => {
    if (!error?.response) {
      return 'Cannot reach server at http://localhost:8080. Start Spring Boot backend and try again.'
    }

    const payload = error?.response?.data
    if (typeof payload === 'string' && payload.trim()) {
      return payload
    }

    if (payload?.message) {
      return payload.message
    }

    if (payload?.detail) {
      return payload.detail
    }

    if (error?.message) {
      return error.message
    }

    return fallbackMessage
  }

  const validateRegistration = ({
    firstName,
    lastName,
    email,
    password,
    mobilePhone,
    countryCode,
  }) => {
    const errors = {}

    if (!firstName.trim()) {
      errors.firstName = 'First name is required.'
    }

    if (!lastName.trim()) {
      errors.lastName = 'Last name is required.'
    }

    if (!EMAIL_REGEX.test(email.trim())) {
      errors.email = 'Please enter a valid email address.'
    }

    if (!STRONG_PASSWORD_REGEX.test(password)) {
      errors.password = 'Password must be 8+ chars with upper, lower, number, and symbol.'
    }

    if (!countryCode) {
      errors.countryCode = 'Country code is required.'
    }

    if (!validatePhoneDigits(mobilePhone)) {
      errors.mobilePhone = 'Phone number must contain 8 to 12 digits.'
    }

    return errors
  }

  const validateLogin = ({ email, password }) => {
    const errors = {}

    if (!EMAIL_REGEX.test(email.trim())) {
      errors.email = 'Please enter a valid email address.'
    }

    if (!password.trim()) {
      errors.password = 'Password is required.'
    }

    return errors
  }

  const register = async ({
    firstName,
    lastName,
    email,
    password,
    mobilePhone,
    countryCode,
  }) => {
    setRegisterLoading(true)
    try {
      const payload = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        password,
        mobilePhone: normalizePhone(countryCode, mobilePhone),
        countryCode,
      }

      const response = await axios.post(`${API_BASE_URL}/api/auth/register`, payload)
      return response.data
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Registration failed. Please try again.'))
    } finally {
      setRegisterLoading(false)
    }
  }

  const login = async ({ email, password }) => {
    setLoginLoading(true)
    try {
      const payload = {
        email: email.trim().toLowerCase(),
        password,
      }

      const response = await axios.post(`${API_BASE_URL}/api/auth/login`, payload)
      const token =
        response.data?.token || response.data?.jwtToken || response.data?.accessToken || null
      const emailFromResponse = response.data?.email || payload.email

      if (token) {
        localStorage.setItem('storey_token', token)
      }

      if (emailFromResponse) {
        localStorage.setItem('storey_user_email', emailFromResponse)
      }

      if (response.data?.name) {
        localStorage.setItem('storey_user_name', response.data.name)
      }

      return response.data
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Login failed. Please verify your credentials.'))
    } finally {
      setLoginLoading(false)
    }
  }

  const googleAuth = async (accessToken) => {
    setGoogleLoading(true)
    try {
      const response = await axios.post(`${API_BASE_URL}/api/auth/google`, { accessToken })
      const token =
        response.data?.token || response.data?.jwtToken || response.data?.accessToken || null
      const emailFromResponse = response.data?.email || null

      if (token) {
        localStorage.setItem('storey_token', token)
      }

      if (emailFromResponse) {
        localStorage.setItem('storey_user_email', emailFromResponse)
      }

      if (response.data?.name) {
        localStorage.setItem('storey_user_name', response.data.name)
      }

      return response.data
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Google authentication failed.'))
    } finally {
      setGoogleLoading(false)
    }
  }

  return {
    registerLoading,
    loginLoading,
    googleLoading,
    validateRegistration,
    validateLogin,
    register,
    login,
    googleAuth,
  }
}
