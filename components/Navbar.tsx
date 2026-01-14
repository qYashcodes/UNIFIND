"use client";

import Link from "next/link";
import { useAuth } from "@/lib/context/AuthContext";
import { useNotifications } from "@/lib/context/NotificationContext";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bell, LogOut, User as UserIcon, PlusCircle, Search } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";

export function Navbar() {
    const { user, logout } = useAuth();
    // Safe destructuring in case context is missing (though it shouldn't be)
    const notificationContext = useNotifications();
    const unreadCount = notificationContext?.unreadCount || 0;
    const notifications = notificationContext?.notifications || [];
    const markAsRead = notificationContext?.markAsRead || (async () => { });

    return (
        <header className="sticky top-0 z-50 w-full px-4 py-4 md:px-8 pointer-events-none">
            <div className="container mx-auto max-w-7xl glass h-16 rounded-2xl flex items-center justify-between px-6 pointer-events-auto">
                {/* Logo Section */}
                <div className="flex items-center gap-10">
                    <Link href="/" className="flex items-center space-x-2 group">
                        <span className="font-bold text-2xl tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-sky-400 to-emerald-400 group-hover:scale-105 transition-transform duration-300">
                            Unifind
                        </span>
                    </Link>

                    <nav className="flex items-center space-x-8 text-sm font-medium hidden md:flex">
                        <Link href="/feed" className="transition-all hover:text-sky-400 text-foreground/70">
                            Browse
                        </Link>
                        {user && (
                            <Link href="/claims" className="transition-all hover:text-sky-400 text-foreground/70">
                                Claims
                            </Link>
                        )}
                        {user?.email === "admin@bpitindia.edu.in" && (
                            <Link href="/admin" className="transition-all text-rose-400 hover:text-rose-300">
                                Admin
                            </Link>
                        )}
                    </nav>
                </div>

                {/* Actions Section */}
                <div className="flex items-center gap-5">
                    <Button asChild variant="ghost" className="hidden sm:flex h-10 px-5 rounded-xl border border-white/5 hover:bg-white/5 text-sky-400 transition-all">
                        <Link href={user ? "/post/new" : "/login?redirect=/post/new"}>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Post Item
                        </Link>
                    </Button>

                    {user ? (
                        <div className="flex items-center gap-3">
                            {/* Notifications */}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="relative h-10 w-10 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/5">
                                        <Bell className="h-5 w-5 text-foreground/70" />
                                        {unreadCount > 0 && (
                                            <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-sky-500 shadow-[0_0_8px_rgba(14,165,233,0.5)]" />
                                        )}
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-[320px] p-0 glass border-white/10 mt-2">
                                    <div className="p-4 border-b border-white/5">
                                        <h4 className="font-semibold text-sm">Notifications</h4>
                                    </div>
                                    <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                                        {notifications.length === 0 ? (
                                            <div className="p-8 text-center text-sm text-muted-foreground">
                                                No new notifications
                                            </div>
                                        ) : (
                                            notifications.map((notification) => (
                                                <DropdownMenuItem
                                                    key={notification.id}
                                                    className={`flex flex-col items-start gap-1 p-4 cursor-pointer border-b border-white/5 last:border-0 hover:bg-white/5 ${!notification.read ? "bg-white/[0.02]" : ""}`}
                                                    onClick={() => {
                                                        if (!notification.read) markAsRead(notification.id);
                                                    }}
                                                >
                                                    <div className="flex w-full justify-between items-start">
                                                        <span className="font-medium text-sm">{notification.title}</span>
                                                        {!notification.read && <span className="h-2 w-2 rounded-full bg-sky-500 mt-1" />}
                                                    </div>
                                                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{notification.message}</p>
                                                    <span className="text-[10px] text-muted-foreground/50 pt-1">
                                                        {notification.createdAt ? formatDistanceToNow(notification.createdAt.toDate(), { addSuffix: true }) : ""}
                                                    </span>
                                                </DropdownMenuItem>
                                            ))
                                        )}
                                    </div>
                                </DropdownMenuContent>
                            </DropdownMenu>

                            {/* User Menu */}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="relative h-10 w-10 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/5">
                                        <Avatar className="h-8 w-8 rounded-lg border border-white/10">
                                            <AvatarFallback className="bg-gradient-to-br from-sky-500 to-emerald-500 text-xs text-white font-bold">
                                                {user.email?.charAt(0).toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-56 glass border-white/10 mt-2">
                                    <DropdownMenuLabel className="font-normal p-3">
                                        <div className="flex flex-col space-y-1">
                                            <p className="text-sm font-semibold text-foreground">My Account</p>
                                            <p className="text-xs text-muted-foreground truncate">
                                                {user.email}
                                            </p>
                                        </div>
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator className="bg-white/5" />
                                    <DropdownMenuItem asChild className="hover:bg-white/5 cursor-pointer m-1 rounded-lg">
                                        <Link href="/claims">My Claims</Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator className="bg-white/5" />
                                    <DropdownMenuItem onClick={logout} className="text-rose-400 focus:text-rose-400 hover:bg-white/5 cursor-pointer m-1 rounded-lg">
                                        <LogOut className="mr-2 h-4 w-4" />
                                        Logout
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    ) : (
                        <div className="flex items-center gap-3">
                            <Button asChild variant="ghost" size="sm" className="hidden sm:flex text-foreground/70 hover:text-foreground hover:bg-white/5">
                                <Link href="/login">Log in</Link>
                            </Button>
                            <Button asChild size="sm" className="bg-sky-500 hover:bg-sky-400 text-white font-semibold rounded-xl px-5 transition-all glow-primary">
                                <Link href="/register">Join</Link>
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
