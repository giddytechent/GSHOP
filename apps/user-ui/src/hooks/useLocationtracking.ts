
import { useEffect, useState } from "react"

const LOCATION_STORAGE_KEY = "user_location"
const LOCATION_EXPIRY_DAYS = 20
const DEFAULT_LOCATION = { country: "Unknown", city: "Unknown" }

const getStoredLocation = () => {
    if (typeof window === "undefined") return null

    const storedData = localStorage.getItem(LOCATION_STORAGE_KEY)
    if(!storedData) return null
    const parsedData = JSON.parse(storedData)

    const exxpiryTime = LOCATION_EXPIRY_DAYS * 24 * 60 * 60 * 1000  // 20 days
    const isExpired = Date.now() - parsedData.timestamp > exxpiryTime

    return isExpired ? null : parsedData
}

const useLocationTracking = () => {
    const [location,setLocation] = useState(DEFAULT_LOCATION)

    useEffect(() => {
        const storedLocation = getStoredLocation()
        if (storedLocation) {
            setLocation(storedLocation)
            return
        }

        fetch("http://ip-api.com/json/").then((res) => {
            if (!res.ok) throw new Error(`Location lookup failed: ${res.status}`)
            return res.json()
        }).then((data) => {
            if (data?.status !== "success") throw new Error(data?.message || "Location lookup failed")

            const newLocation = {
                country: data.country || DEFAULT_LOCATION.country,
                city: data.city || DEFAULT_LOCATION.city,
                timestamp: Date.now()
            }

            localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(newLocation))
            setLocation(newLocation)
        }).catch((error) => console.log("Failed to get location", error))
    }, [])

    return location
}

export default useLocationTracking