"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ArrowRight, PlusCircle, Search, ShieldCheck, MapPin, Sparkles } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen relative">
      {/* Background Mesh Gradients */}
      <div className="absolute top-0 left-1/4 -z-10 w-[600px] h-[600px] bg-sky-500/10 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 -z-10 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[100px]" />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
        <div className="container px-4 md:px-6 relative z-10">
          <div className="flex flex-col items-center text-center space-y-12">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="space-y-6 max-w-4xl"
            >
              <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full glass border-white/10 text-sky-400 text-xs font-medium tracking-wide mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Premium Campus Experience</span>
              </div>

              <h1 className="text-6xl md:text-8xl font-bold tracking-tighter leading-[1.1] bg-clip-text text-transparent bg-gradient-to-b from-white to-white/50">
                Unifind — Find it.<br />Report it. Recover it.
              </h1>

              <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl leading-relaxed font-light">
                The modern standard for lost and found at university.
                Experience a premium, secure, and intuitive way to reconnect with your belongings.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="flex flex-col sm:flex-row gap-5 w-full max-w-md sm:max-w-none justify-center"
            >
              <Button asChild size="lg" className="h-14 px-10 rounded-2xl bg-sky-500 hover:bg-sky-400 text-white font-bold text-lg glow-primary transition-all hover:scale-105 active:scale-95">
                <Link href="/post/new">
                  <PlusCircle className="mr-2 h-5 w-5" />
                  Post Item
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-14 px-10 rounded-2xl glass border-white/10 hover:bg-white/5 text-white font-semibold text-lg hover:scale-105 active:scale-95 transition-all">
                <Link href="/feed">
                  <Search className="mr-2 h-5 w-5" />
                  Browse Items
                </Link>
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container px-4 md:px-6 py-24 border-t border-white/5">
        <div className="max-w-6xl mx-auto">
          <div className="grid gap-8 md:grid-cols-3">
            <motion.div
              whileHover={{ y: -10 }}
              className="glass-card p-8 rounded-3xl space-y-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-sky-500/10 flex items-center justify-center text-sky-400">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-xl">Smart Search</h3>
              <p className="text-sm text-muted-foreground leading-relaxed font-light">
                Advanced filtering and AI-powered matching to help you find your items in seconds.
              </p>
            </motion.div>

            <motion.div
              whileHover={{ y: -10 }}
              className="glass-card p-8 rounded-3xl space-y-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-xl">Verified Security</h3>
              <p className="text-sm text-muted-foreground leading-relaxed font-light">
                Multi-step verification process ensures items always return to their rightful owners.
              </p>
            </motion.div>

            <motion.div
              whileHover={{ y: -10 }}
              className="glass-card p-8 rounded-3xl space-y-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-400">
                <MapPin className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-xl">Campus Sync</h3>
              <p className="text-sm text-muted-foreground leading-relaxed font-light">
                Seamless integration with campus maps and student hubs for convenient meetups.
              </p>
            </motion.div>
          </div>

          {/* Testimonial / Social Proof */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            className="mt-32 pt-16 border-t border-white/5 flex flex-col items-center"
          >
            <div className="max-w-3xl text-center space-y-6">
              <p className="text-2xl md:text-3xl font-light italic text-foreground/80 leading-snug">
                "The most intuitive lost and found system I've ever used. The interface is stunning and it actually works."
              </p>
              <div className="flex items-center justify-center space-x-3">
                <div className="h-px w-8 bg-white/20" />
                <span className="text-sm font-bold tracking-widest uppercase text-sky-400">Engineering Council Student</span>
                <div className="h-px w-8 bg-white/20" />
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
