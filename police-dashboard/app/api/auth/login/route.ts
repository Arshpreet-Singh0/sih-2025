import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import bcrypt from "bcryptjs"
import prisma from "@/lib/db"

// Mock user database - in production, use a real database


const JWT_SECRET = process.env.JWT_SECRET!;

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
    }

    // Find user
    const user = await prisma.user.findUnique({
      where : {
        email
      }
    })
    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    // // Check if account is approved
    // if (!user.approved) {
    //   return NextResponse.json({ error: "Account pending approval" }, { status: 401 })
    // }

    // // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password)
    if (!isValidPassword) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    // // Generate JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role : "police"
      },
      JWT_SECRET,
      { expiresIn: "7d" },
    )

    return NextResponse.json({
      token : token,
      name : user.name,
      email : user.email
      },
    )
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
