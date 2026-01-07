"use client";

import { useAuth } from "@/lib/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

const ADMIN_EMAIL = "admin@bpitindia.edu.in";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [isAuthorized, setIsAuthorized] = useState(false);

    useEffect(() => {
        if (!loading) {
            if (!user || user.email !== ADMIN_EMAIL) {
                toast.error("Unauthorized access.");
                router.push("/feed");
            } else {
                setIsAuthorized(true);
            }
        }
    }, [user, loading, router]);

    if (loading || !isAuthorized) {
        return (
            <div className="flex h-screen w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="flex min-h-screen flex-col space-y-6">
            {/* 
         In a real app, we might want a different top nav for admin. 
         For now, we inherit the main Navbar but add a sidebar.
         We need to ensure the main container allows for sidebar.
       */}
            <div className="grid flex-1 md:grid-cols-[240px_1fr]">
                <AdminSidebar />
                <main className="flex w-full flex-col overflow-hidden p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
