import { Router} from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "./db";

// The secret used to sign tokens. Real deployment set JWT_SECRET; the fallback is for local dev only. 
export const JWT_SECRET = process.env.JWT_SECRET ?? "dev-only-secret-change-me";

// What a row from the users table looks like 
type UserRow = {
    id: number;
    email: string;
    name: string;
    password_hash: string;
};

export const authRouter = Router();

authRouter.post("/login", (req, res) => {
    const { email, password } = req.body ?? {};

    // Both field must be present 
    if (typeof email !== "string" || typeof password !== "string"){
        res.status(400).json({error: "Missing email or password"});
        return;
    }

    // Find the user by email
    const user = db.prepare("SELECT id, email, name, password_hash FROM users WHERE email = ?")
        .get(email.trim().toLowerCase()) as UserRow | undefined; 

    // Check the password. Same error either way, so attackers can't tell which email exist.    
    if (!user || !bcrypt.compareSync(password, user.password_hash)){
        res.status(401).json({error: "Invalid email or password"});
        return;
    }

    //Assigning a JWT token to the user, which will be used for authentication in future requests
    const token = jwt.sign({userId: user.id}, JWT_SECRET, { expiresIn: "8h" });
    res.json({ token, user: { id: user.id, email: user.email, name: user.name } });

});