export type WhatsNewEntry = {
    id: number
    // Day the update was published, as YYYY-MM-DD
    date: string
    features: { title: string, description: string }[]
}

// Newest first. A new entry with a higher id brings back the icon on Home, so skip small fixes
export const WHATS_NEW: WhatsNewEntry[] = [
    {
        id: 4,
        date: "2026-12-30",
        features: [
            {
                title: "Record attachments",
                description: "Add receipts, invoices, and other files when creating or editing a record. Tap an attachment to open or share it, or remove it when editing the record.",
            },
        ],
    },
    {
        id: 3,
        date: "2026-12-29",
        features: [
            {
                title: "Supplies",
                description: "Keep track of your parts and supplies: a new Supplies tab on each vehicle shows what you have in stock. Needs LubeLogger 1.5.5 or newer.",
            },
        ],
    },
    {
        id: 2,
        date: "2026-12-28",
        features: [
            {
                title: "Additional fields",
                description: "The extra fields set up on your server now show when you add or edit a record. Needs LubeLogger 1.5.4 or newer.",
            },
        ],
    },
    {
        id: 1,
        date: "2026-12-22",
        features: [
            {
                title: "Fuel price per unit",
                description: "Enter the price per liter or gallon when adding fuel, and the app works out the total.",
            },
        ],
    },
]

export const LATEST_WHATS_NEW_ID = Math.max(0, ...WHATS_NEW.map((entry) => entry.id))
