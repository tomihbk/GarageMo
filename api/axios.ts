import Axios, {
  AxiosError,
  AxiosRequestHeaders,
  InternalAxiosRequestConfig,
} from "axios"
import { encode as base64Encode } from "base-64"
import { encode as utf8Encode } from "utf8"
import ServerSettingsStore from "~/stores/serverSettingsStore"
import { ErrorTracking } from "~/utils/ErrorTracking"
import { ConvertFormToAPINumbers } from "~/utils/NumberHandler"

const getServerSettings = () => {
  const savedSettings = ServerSettingsStore.getState().getSettings()
  if (savedSettings || !__DEV__) {
    return { baseURL: savedSettings?.serverURL ?? "", username: savedSettings?.username ?? "", password: savedSettings?.password ?? "" }
  }

  // Dev-only fallback from .env, never used in release builds or mixed with saved settings
  return {
    baseURL: process.env.EXPO_PUBLIC_API_URL || "",
    username: process.env.EXPO_PUBLIC_API_USERNAME || "",
    password: process.env.EXPO_PUBLIC_API_PASSWORD || "",
  }
}

function authRequestInterceptor(config: InternalAxiosRequestConfig) {
  const { username, password, baseURL } = getServerSettings()

  if (!config.headers) {
    config.headers = {} as AxiosRequestHeaders
  }

  if (baseURL && config.baseURL !== baseURL) {
    config.baseURL = baseURL
  }

  const basicAuthToken = base64Encode(utf8Encode(`${username}:${password}`))
  config.headers.authorization = `Basic ${basicAuthToken}`
  // Server answers with yyyy-MM-dd dates, real numbers and booleans whatever its locale (supported since v1.5.3)
  config.headers["culture-invariant"] = "true"

  // Record bodies are sent as JSON (axios default), prepared here once for every record type
  if (config.data) {
    // JSON bodies only carry vehicleId from server v1.5.9: move it to the query string
    if (config.data.vehicleId) {
      config.params = { ...config.params, vehicleId: config.data.vehicleId }
      delete config.data.vehicleId
    }
    config.data = ConvertFormToAPINumbers(config.data)
  }

  return config
}

// Server failures come as { success, message }; fall back to the HTTP or network error
export const getApiErrorMessage = (error: unknown): string => {
  if (Axios.isAxiosError(error)) return error.response?.data?.message || error.message
  return error instanceof Error ? error.message : "Unknown error"
}

const { baseURL } = getServerSettings()

export const axios = Axios.create({
  baseURL: baseURL,
  timeout: 15000, // 15 seconds timeout
})

// Add request interceptor for authentication
axios.interceptors.request.use(authRequestInterceptor)

axios.interceptors.response.use(
  (response) => response,

  (error) => {
    if (Axios.isAxiosError(error)) {
      const status = error.response?.status
      const method = error.config?.method?.toUpperCase()
      const endpoint = error.config?.url

      const isNetworkError =
        error.code === "ERR_NETWORK" ||
        error.code === "ECONNABORTED" ||
        !error.response

      const isClientError =
        status !== undefined && status >= 400 && status < 500

      const isServerError =
        status !== undefined &&
        status >= 500 &&
        status !== 502 &&
        status !== 503 &&
        status !== 504

      // A rejected save (e.g. 400 validation) is likely an app/API mismatch; login and missing-record errors are not
      const isRejectedWrite =
        isClientError && method !== "GET" && ![401, 403, 404].includes(status)

      if (isRejectedWrite) {
        ErrorTracking.captureException(error, {
          type: "api_rejected",
          method,
          endpoint,
          status,
        })
      }

      if (!isNetworkError && !isClientError && isServerError) {
        ErrorTracking.captureException(error, {
          type: "api_error",
          method,
          endpoint,
          status,
        })
      }

      return Promise.reject(error)
    }

    ErrorTracking.captureException(error, {
      type: "unexpected_api_error",
    })

    return Promise.reject(error)
  },
)

// Helper function to update axios instance when settings change
export const updateAxiosSettings = () => {
  const { baseURL } = getServerSettings()
  axios.defaults.baseURL = baseURL
}

// axios.interceptors.request.use(request => {
//   console.log('Starting Request', JSON.stringify(request, null, 2))
//   return request
// })

// axios.interceptors.response.use(null, (error) => {
//   console.warn(error.config); // log the request details
//   return Promise.reject(error); // ensure the promise chain keeps failing
// });

// axios.interceptors.response.use(response => {
//   console.log('Response:', JSON.stringify(response.data, null, 2))
//   return response
// })
