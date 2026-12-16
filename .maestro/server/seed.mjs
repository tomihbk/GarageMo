// Seeds the E2E server with one vehicle and an odometer reading. Usage: node seed.mjs [serverURL]
const server = (process.argv[2] ?? "http://localhost:8080").replace(/\/+$/, "")
const headers = { "Content-Type": "application/json", "culture-invariant": "true" }

const api = async (path, body) => {
    const res = await fetch(server + path, body ? { method: "POST", headers, body: JSON.stringify(body) } : { headers })
    if (!res.ok) throw new Error(`${path}: HTTP ${res.status} ${await res.text()}`)
    return res.json()
}

// The container takes a few seconds to accept requests after it starts
for (let attempt = 1; ; attempt++) {
    try {
        await api("/api/version")
        break
    } catch (error) {
        if (attempt === 30) throw error
        await new Promise((resolve) => setTimeout(resolve, 2000))
    }
}

const findVehicle = async () => (await api("/api/vehicles")).find((v) => v.licensePlate === "E2E-001")

if (!(await findVehicle())) {
    await api("/api/vehicles/add", {
        year: 2018, make: "Toyota", model: "Corolla", identifier: "LicensePlate", licensePlate: "E2E-001", fuelType: "Gasoline",
    })
}
const vehicle = await findVehicle()

const odometerRecords = await api(`/api/vehicle/odometerrecords?vehicleId=${vehicle.id}`)
if (odometerRecords.length === 0) {
    await api(`/api/vehicle/odometerrecords/add?vehicleId=${vehicle.id}`, { date: "2026-12-01", odometer: 12000 })
}

console.log(`Seeded vehicle ${vehicle.id} on ${server}`)
