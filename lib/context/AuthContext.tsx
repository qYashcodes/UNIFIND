"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
    User,
    onAuthStateChanged,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut
} from "firebase/auth";
import { auth } from "@/lib/firebase/config";
import { z } from "zod";
import { loginSchema, registerSchema } from "@/lib/validation/auth";

type LoginData = z.infer<typeof loginSchema>;
type RegisterData = z.infer<typeof registerSchema>;

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (data: LoginData) => Promise<void>;
    register: (data: RegisterData) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setUser(user);
            // Sync session cookie for middleware
            if (user) {
                document.cookie = "session=true; path=/; max-age=36000; SameSite=Lax";
            } else {
                document.cookie = "session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const login = async (data: LoginData) => {
        await signInWithEmailAndPassword(auth, data.email, data.password);
        document.cookie = "session=true; path=/; max-age=36000; SameSite=Lax";
    };

    const register = async (data: RegisterData) => {
        await createUserWithEmailAndPassword(auth, data.email, data.password);
        document.cookie = "session=true; path=/; max-age=36000; SameSite=Lax";
    };

    const logout = async () => {
        await signOut(auth);
        document.cookie = "session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};
