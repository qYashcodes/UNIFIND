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
        <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-16 items-center justify-between">
                {/* Logo Section */}
                <div className="flex items-center gap-6">
                    <Link href="/" className="flex items-center space-x-2">
                        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white font-bold">
                            LF
                        </div>
                        <span className="hidden font-bold sm:inline-block text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-violet-700">
                            Campus L&F
                        </span>
                    </Link>

                    <nav className="flex items-center space-x-4 text-sm font-medium hidden md:flex">
                        <Link href="/feed" className="transition-colors hover:text-primary text-foreground/70 hover:bg-secondary/50 px-3 py-2 rounded-md">
                            Browse Feed
                        </Link>
                        {user && (
                            <Link href="/claims" className="transition-colors hover:text-primary text-foreground/70 hover:bg-secondary/50 px-3 py-2 rounded-md">
                                My Claims
                            </Link>
                        )}
                        {/* Admin Link for Demo - Only show if admin */}
                        {user?.email === "admin@bpitindia.edu.in" && (
                            <Link href="/admin" className="transition-colors text-red-600 hover:bg-red-50 px-3 py-2 rounded-md">
                                Admin
                            </Link>
                        )}
                    </nav>
                </div>

                {/* Actions Section */}
                <div className="flex items-center gap-3">
                    <Button asChild variant="default" size="sm" className="hidden sm:flex bg-gradient-to-r from-blue-600 to-violet-600 hover:opacity-90 transition-opacity border-0 shadow-md">
                        <Link href={user ? "/post/new" : "/login?redirect=/post/new"}>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Report Item
                        </Link>
                    </Button>

                    {user ? (
                        <div className="flex items-center gap-2">
                            {/* Notifications */}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="relative hover:bg-secondary/50 rounded-full h-10 w-10">
                                        <Bell className="h-5 w-5 text-foreground/70" />
                                        {unreadCount > 0 && (
                                            <Badge className="absolute top-1 right-1 h-4 w-4 rounded-full p-0 flex items-center justify-center bg-red-600 border-2 border-background text-[10px]">
                                                {unreadCount}
                                            </Badge>
                                        )}
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-[320px] p-0 shadow-xl border-border/60">
                                    <div className="p-4 border-b bg-muted/30">
                                        <h4 className="font-semibold text-sm">Notifications</h4>
                                    </div>
                                    <div className="max-h-[300px] overflow-y-auto">
                                        {notifications.length === 0 ? (
                                            <div className="p-8 text-center text-sm text-muted-foreground flex flex-col items-center">
                                                <Bell className="h-8 w-8 mb-2 opacity-20" />
                                                No new notifications
                                            </div>
                                        ) : (
                                            notifications.map((notification) => (
                                                <DropdownMenuItem
                                                    key={notification.id}
                                                    className={`flex flex-col items-start gap-1 p-3 cursor-pointer border-b last:border-0 ${!notification.read ? "bg-blue-50/50" : ""}`}
                                                    onClick={() => {
                                                        if (!notification.read) markAsRead(notification.id);
                                                    }}
                                                >
                                                    <div className="flex w-full justify-between items-start">
                                                        <span className="font-semibold text-sm text-foreground/90">{notification.title}</span>
                                                        {!notification.read && <span className="h-2 w-2 rounded-full bg-blue-600 mt-1 shadow-sm" />}
                                                    </div>
                                                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{notification.message}</p>
                                                    <span className="text-[10px] text-muted-foreground/70 pt-1 font-medium">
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
                                    <Button variant="ghost" className="relative h-10 w-10 rounded-full ring-2 ring-primary/20 hover:ring-primary/40 transition-all p-0 overflow-hidden">
                                        <Avatar className="h-full w-full">
                                            <AvatarFallback className="bg-gradient-to-br from-slate-100 to-slate-300 text-slate-700 font-bold">
                                                {user.email?.charAt(0).toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-56 shadow-xl border-border/60">
                                    <DropdownMenuLabel className="font-normal">
                                        <div className="flex flex-col space-y-1">
                                            <p className="text-sm font-medium leading-none">User Account</p>
                                            <p className="text-xs leading-none text-muted-foreground truncate">
                                                {user.email}
                                            </p>
                                        </div>
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem asChild>
                                        <Link href="/claims" className="cursor-pointer">My Claims</Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={logout} className="text-red-600 focus:text-red-600 cursor-pointer">
                                        <LogOut className="mr-2 h-4 w-4" />
                                        Logout
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            <Button asChild variant="ghost" size="sm" className="hidden sm:flex hover:bg-secondary/50">
                                <Link href="/login">Login</Link>
                            </Button>
                            <Button asChild size="sm" className="bg-primary hover:bg-primary/90 shadow-md">
                                <Link href="/register">Join Now</Link>
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
