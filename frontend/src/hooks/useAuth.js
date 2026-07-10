import { useState } from 'react'
import axios from 'axios'
import { API_BASE_URL, API_ORIGIN } from '../config/env'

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
  const [appleLoading, setAppleLoading] = useState(false)
  const [oauthConfigLoading, setOauthConfigLoading] = useState(false)

  const getApiErrorMessage = (error, fallbackMessage) => {
    if (!error?.response) {
      if (!error?.request && error?.message) {
        return error.message
      }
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

  const storeSession = (responseData, fallbackEmail = null) => {
    const token =
      responseData?.token || responseData?.jwtToken || responseData?.accessToken || null
    const emailFromResponse = responseData?.email || fallbackEmail

    if (token) {
      localStorage.setItem('storey_token', token)
    }

    if (emailFromResponse) {
      localStorage.setItem('storey_user_email', emailFromResponse)
    }

    if (responseData?.name) {
      localStorage.setItem('storey_user_name', responseData.name)
    } else if (responseData?.firstName || responseData?.lastName) {
      localStorage.setItem(
        'storey_user_name',
        `${responseData?.firstName || ''} ${responseData?.lastName || ''}`.trim()
      )
    }

    if (responseData?.firstName) {
      localStorage.setItem('storey_user_first_name', responseData.firstName)
    }

    if (responseData?.lastName) {
      localStorage.setItem('storey_user_last_name', responseData.lastName)
    }

    if (responseData?.planType) {
      localStorage.setItem('storey_plan_type', responseData.planType)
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
      storeSession(response.data, payload.email)
      return response.data
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Login failed. Please verify your credentials.'))
    } finally {
      setLoginLoading(false)
    }
  }

  const googleAuth = async (code, redirectUri = window.location.origin) => {
    setGoogleLoading(true)
    try {
      const response = await axios.post(`${API_BASE_URL}/api/auth/google`, { code, redirectUri })
      storeSession(response.data)
      return response.data
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Google authentication failed.'))
    } finally {
      setGoogleLoading(false)
    }
  }

  const getOAuthConfig = async () => {
    setOauthConfigLoading(true)
    try {
      const response = await axios.get(`${API_BASE_URL}/api/auth/oauth-config`)
      return response.data
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Social authentication configuration could not be loaded.'))
    } finally {
      setOauthConfigLoading(false)
    }
  }

  const appleAuth = async () => {
    setAppleLoading(true)
    try {
      const response = await axios.get(`${API_BASE_URL}/api/auth/apple/authorize-url`)
      const authorizationUrl = response.data?.authorizationUrl
      const state = response.data?.state

      if (!authorizationUrl || !state) {
        throw new Error('Apple authentication is not configured correctly.')
      }

      const popup = window.open(
        authorizationUrl,
        'storey-apple-sign-in',
        'popup=yes,width=520,height=720,menubar=no,toolbar=no,location=yes,status=no'
      )

      if (!popup) {
        throw new Error('Apple popup was blocked. Allow popups and try again.')
      }

      const result = await new Promise((resolve, reject) => {
        let settled = false
        let timeoutId
        let intervalId

        const cleanup = () => {
          window.clearTimeout(timeoutId)
          window.clearInterval(intervalId)
          window.removeEventListener('message', onMessage)
        }

        const settle = (callback, value) => {
          if (settled) {
            return
          }
          settled = true
          cleanup()
          callback(value)
        }

        const onMessage = (event) => {
          if (event.origin !== API_ORIGIN || event.data?.type !== 'storey:apple-auth') {
            return
          }

          if (event.data.state !== state) {
            settle(reject, new Error('Apple authentication state is invalid. Please try again.'))
            return
          }

          if (event.data.error) {
            settle(reject, new Error(event.data.error))
            return
          }

          if (!event.data.token) {
            settle(reject, new Error('Apple authentication did not return a session.'))
            return
          }

          settle(resolve, {
            token: event.data.token,
            email: event.data.email,
            firstName: event.data.firstName,
            lastName: event.data.lastName,
            planType: event.data.planType,
            message: event.data.message,
          })
        }

        window.addEventListener('message', onMessage)

        timeoutId = window.setTimeout(() => {
          settle(reject, new Error('Apple authentication timed out. Please try again.'))
        }, 120000)

        intervalId = window.setInterval(() => {
          if (popup.closed) {
            settle(reject, new Error('Apple popup was closed before authentication completed.'))
          }
        }, 500)
      })

      storeSession(result)
      return result
    } catch (error) {
      throw new Error(getApiErrorMessage(error, error.message || 'Apple authentication failed.'))
    } finally {
      setAppleLoading(false)
    }
  }

  return {
    registerLoading,
    loginLoading,
    googleLoading,
    appleLoading,
    oauthConfigLoading,
    validateRegistration,
    validateLogin,
    register,
    login,
    googleAuth,
    appleAuth,
    getOAuthConfig,
  }
}
