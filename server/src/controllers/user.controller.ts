import type { Request, Response } from "express";
import { fetchAllUsers } from "../services/user.service.js";

export async function getUsers(_req: Request, res: Response) {
  try {
    const users = await fetchAllUsers();

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    console.error("Error fetching users:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
}