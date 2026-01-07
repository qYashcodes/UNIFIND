"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Search, PlusCircle, ShieldCheck, MapPin, Users, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { collection, getCountFromServer, getFirestore } from "firebase/firestore";
import { app } from "@/lib/firebase/config";
import { Leaderboard } from "@/components/landing/Leaderboard";

export default function Home() {
  const [stats, setStats] = useState({ posts: 0, users: 0, resolved: 0 });

  useEffect(() => {
    async function fetchStats() {
      try {
        const db = getFirestore(app);
        const postsSnap = await getCountFromServer(collection(db, "posts"));
        // Estimate users/resolved for MVP demo
        setStats({
          posts: postsSnap.data().count,
          users: 50 + Math.floor(Math.random() * 10),
          resolved: 12
        });
      } catch (e) {
        console.error("Stats fetch error", e);
      }
    }
    fetchStats();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-blue-400/20 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-0 right-0 w-[800px] h-[600px] bg-violet-400/20 rounded-full blur-3xl -z-10" />

        <div className="container px-4 md:px-6">
          <div className="flex flex-col items-center text-center space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-4 max-w-3xl"
            >
              <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-medium text-primary backdrop-blur-sm">
                <span className="flex h-2 w-2 rounded-full bg-primary mr-2 animate-pulse"></span>
                BPIT's Official Lost & Found
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl bg-clip-text text-transparent bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-700 pb-2">
                Reuniting Campus <br className="hidden sm:inline" />With Belongings.
              </h1>
              <p className="mx-auto max-w-[700px] text-gray-600 md:text-xl dark:text-gray-300 leading-relaxed">
                Lost your ID card at the Canteen? Found a lab coat in Block A?
                <span className="font-semibold text-foreground"> Campus L&F</span> is the quickest way to report and reclaim items within the college.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              className="flex flex-col sm:flex-row gap-4 w-full max-w-sm sm:max-w-md"
            >
              <Button asChild size="lg" className="h-12 text-base font-semibold shadow-lg shadow-blue-500/20 bg-gradient-to-r from-blue-600 to-violet-600 hover:opacity-90 border-0 transition-transform hover:-translate-y-0.5">
                <Link href="/post/new">
                  <PlusCircle className="mr-2 h-5 w-5" />
                  Report Lost Item
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-12 text-base font-semibold border-2 hover:bg-secondary/50 transition-transform hover:-translate-y-0.5">
                <Link href="/feed">
                  <Search className="mr-2 h-5 w-5" />
                  Browse Found Items
                </Link>
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <section className="container px-4 md:px-6 py-12">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Left: How It Works */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="lg:col-span-2 space-y-8"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold tracking-tight">How It Works</h2>
            </div>

            <div className="grid gap-6 sm:grid-cols-3">
              <motion.div variants={itemVariants} className="group relative overflow-hidden rounded-2xl border bg-white/50 p-6 hover:shadow-md transition-all">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600 group-hover:scale-110 transition-transform">
                  <Search className="h-6 w-6" />
                </div>
                <h3 className="mb-2 font-bold">1. Search & Filter</h3>
                <p className="text-sm text-muted-foreground">Browse the feed by category (Electronics, IDs, Books) or location.</p>
              </motion.div>

              <motion.div variants={itemVariants} className="group relative overflow-hidden rounded-2xl border bg-white/50 p-6 hover:shadow-md transition-all">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-600 group-hover:scale-110 transition-transform">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <h3 className="mb-2 font-bold">2. Claim with Proof</h3>
                <p className="text-sm text-muted-foreground">Found your item? Click "Claim" and describe unique details to prove ownership.</p>
              </motion.div>

              <motion.div variants={itemVariants} className="group relative overflow-hidden rounded-2xl border bg-white/50 p-6 hover:shadow-md transition-all">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-600 group-hover:scale-110 transition-transform">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="mb-2 font-bold">3. Reclaim</h3>
                <p className="text-sm text-muted-foreground">Once approved by the finder, meet up at a safe campus spot to get your item back.</p>
              </motion.div>
            </div>

            {/* Testimonial */}
            <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-8 text-white shadow-xl">
              <div className="flex flex-col gap-4">
                <p className="text-lg italic text-slate-200">
                  "I left my Engineering Graphics geometry box in the library during exams. Within 2 hours, someone posted it here and I got it back. Saved my semester!"
                </p>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center font-bold">A</div>
                  <div>
                    <p className="font-semibold">Ankit Verma</p>
                    <p className="text-xs text-slate-400">CSE Department</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right: Leaderboard & Stats */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            {/* Live Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border bg-white/50 p-4 text-center">
                <div className="text-3xl font-bold text-blue-600">{stats.posts}</div>
                <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Active Items</div>
              </div>
              <div className="rounded-xl border bg-white/50 p-4 text-center">
                <div className="text-3xl font-bold text-green-600">{stats.resolved}+</div>
                <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Returned</div>
              </div>
            </div>

            {/* Leaderboard Component */}
            <Leaderboard />
          </motion.div>
        </div>
      </section>
    </div>
  );
}
