export interface MockUser {
  id: string
  name: string
  email: string
  role: "contributor" | "receiver" | "admin"
  organization?: string
  status: "active" | "pending"
  joinDate: string
}

export interface MockItem {
  id: string
  name: string
  category: string
  description: string
  quantity: string
  location: string
  distance: number
  postedDate: string
  expiryDate?: string
  imageUrl?: string
  contributorName: string
  contributorOrg?: string
  status: "available" | "claimed" | "pending" | "expired"
}

export interface MockRequest {
  id: string
  receiverId: string
  itemName: string
  requestDate: string
  status: "pending" | "approved" | "rejected"
}

export const mockUsers: MockUser[] = [
  {
    id: "1",
    name: "Golden Harvest",
    email: "contact@goldenharvest.org",
    role: "contributor",
    organization: "Golden Harvest Food Bank",
    status: "active",
    joinDate: "2024-01-15",
  },
  {
    id: "2",
    name: "John Doe",
    email: "john@example.com",
    role: "contributor",
    status: "pending",
    joinDate: "2024-12-01",
  },
  {
    id: "3",
    name: "Sarah Williams",
    email: "sarah@hopefoundation.org",
    role: "receiver",
    organization: "Hope Foundation",
    status: "active",
    joinDate: "2024-03-20",
  },
]

export const mockItems: MockItem[] = [
  {
    id: "item-1",
    name: "Fresh Loaves of Bread",
    category: "food",
    description: "20 loaves of freshly baked white bread from today's batch.",
    quantity: "20 units",
    location: "Sandton, JHB",
    distance: 2.5,
    postedDate: "2 hours ago",
    expiryDate: "2026-01-10",
    imageUrl: "/fresh-bread-and-pastries.jpg",
    contributorName: "Golden Harvest",
    contributorOrg: "Golden Harvest Food Bank",
    status: "available",
  },
  {
    id: "item-2",
    name: "Winter Clothing Bundle",
    category: "clothes",
    description: "A mix of warm jackets and sweaters for adults.",
    quantity: "15 items",
    location: "Pretoria Central",
    distance: 12.0,
    postedDate: "5 hours ago",
    imageUrl: "/winter-clothing.jpg",
    contributorName: "Sarah Williams",
    status: "available",
  },
  {
    id: "item-3",
    name: "Rice and Canned Goods",
    category: "groceries",
    description: "5kg bags of rice and assorted canned vegetables.",
    quantity: "10 units",
    location: "Soweto, JHB",
    distance: 8.4,
    postedDate: "1 day ago",
    imageUrl: "/rice-and-canned-goods.jpg",
    contributorName: "Community Pantry",
    status: "available",
  },
]

export const mockRequests: MockRequest[] = [
  {
    id: "req-1",
    receiverId: "3",
    itemName: "Fresh Loaves of Bread",
    requestDate: "2026-01-04",
    status: "pending",
  },
  {
    id: "req-2",
    receiverId: "3",
    itemName: "Assorted Vegetables",
    requestDate: "2025-12-28",
    status: "approved",
  },
]
