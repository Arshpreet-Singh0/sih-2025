import { type NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"

// Mock user database - in production, use a real database
const users: any[] = []

export async function POST(request: NextRequest) {
  try {
    const { email, password, badgeNumber, department, fullName } = await request.json()

    if (!email || !password || !badgeNumber || !department || !fullName) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    // Check if user already exists
    const existingUser = users.find((u) => u.email === email || u.badgeNumber === badgeNumber)
    if (existingUser) {
      return NextResponse.json({ error: "User with this email or badge number already exists" }, { status: 409 })
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create new user
    const newUser = {
      id: users.length + 1,
      email,
      password: hashedPassword,
      badgeNumber,
      department,
      fullName,
      approved: false, // Requires admin approval
      createdAt: new Date().toISOString(),
    }

    users.push(newUser)

    return NextResponse.json({
      message: "Account created successfully. Pending approval.",
      user: {
        id: newUser.id,
        email: newUser.email,
        badgeNumber: newUser.badgeNumber,
        department: newUser.department,
        fullName: newUser.fullName,
      },
    })
  } catch (error) {
    console.error("Signup error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
