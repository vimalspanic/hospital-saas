"use client";

import { useEffect, useState } from "react";
import { useTvWebSocket } from "@/hooks/useTvWebSocket";

export default function TvPage() {
    const { queueState, flashTrigger, isConnected } = useTvWebSocket();
    const [time, setTime] = useState("");
    const [flashing, setFlashing] = useState(false);

    // Clock update
    useEffect(() => {
        const updateClock = () => {
            setTime(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
        };
        updateClock();
        const interval = setInterval(updateClock, 1000);
        return () => clearInterval(interval);
    }, []);

    // Flashing effect trigger when Now Serving changes
    useEffect(() => {
        if (flashTrigger > 0) {
            setFlashing(true);
            const timer = setTimeout(() => setFlashing(false), 3000);
            return () => clearTimeout(timer);
        }
    }, [flashTrigger]);

    const nowServing = queueState.nowServing;
    const upNext = queueState.upNext || [];

    return (
        <div className="flex min-h-screen flex-col bg-zinc-950 text-zinc-100 font-sans selection:bg-teal-500 selection:text-white">
            {/* Top Bar Banner */}
            <header className="flex items-center justify-between border-b border-zinc-900 bg-zinc-900/40 px-8 py-5 backdrop-blur-md">
                <div className="flex items-center gap-3">
                    <div className="size-4 animate-pulse rounded-full bg-teal-500" />
                    <h1 className="text-xl font-bold tracking-wider text-teal-400">
                        METRO COMMUNITY HOSPITAL
                    </h1>
                </div>
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                        <span className={`inline-block size-2 rounded-full ${isConnected ? "bg-emerald-500" : "bg-amber-500 animate-pulse"}`} />
                        <span className="text-xs uppercase tracking-widest text-zinc-500">
                            {isConnected ? "Live Sync" : "Standby Cycle"}
                        </span>
                    </div>
                    <span className="text-lg font-medium text-zinc-300">{time}</span>
                </div>
            </header>

            {/* Main Grid content */}
            <main className="grid flex-1 gap-6 p-8 lg:grid-cols-[1.2fr_0.8fr]">

                {/* Left Side: Now Serving */}
                <section className="flex flex-col gap-4">
                    <div className="text-sm font-semibold uppercase tracking-widest text-zinc-400">
                        Currently Calling
                    </div>

                    <div className={`relative flex flex-1 flex-col items-center justify-center rounded-3xl border transition-all duration-300 ${flashing
                            ? "border-teal-500 bg-teal-950/20 shadow-[0_0_50px_rgba(20,184,166,0.15)]Scale-105"
                            : "border-zinc-800 bg-zinc-900/50"
                        }`}>
                        {flashing && (
                            <div className="absolute inset-0 animate-ping rounded-3xl border border-teal-500 opacity-20" />
                        )}

                        {nowServing.token > 0 ? (
                            <div className="flex flex-col items-center gap-4 text-center">
                                <span className="text-xs font-bold uppercase tracking-[0.3em] text-teal-400">
                                    Please Proceed to Cabin
                                </span>

                                <h2 className={`text-9xl font-black tracking-tighter sm:text-[12rem] md:text-[15rem] transition-all duration-300 ${flashing ? "text-teal-400" : "text-white"
                                    }`}>
                                    {nowServing.token}
                                </h2>

                                <div className="mt-4 flex flex-col gap-1">
                                    <div className="text-3xl font-extrabold tracking-tight text-white uppercase">
                                        {nowServing.cabin}
                                    </div>
                                    <div className="text-sm tracking-widest text-zinc-500 uppercase">
                                        {nowServing.doctor}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center font-medium text-zinc-500">
                                Please wait for the next call...
                            </div>
                        )}
                    </div>
                </section>

                {/* Right Side: Up Next */}
                <section className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold uppercase tracking-widest text-zinc-400">
                            Queue Up Next
                        </span>
                        <span className="rounded-full bg-zinc-900 px-3 py-1 text-xs text-zinc-500 font-medium border border-zinc-800">
                            {upNext.length} Waiting
                        </span>
                    </div>

                    <div className="flex flex-1 flex-col rounded-3xl border border-zinc-800 bg-zinc-900/30 p-6 overflow-hidden">
                        <div className="grid grid-cols-2 gap-4 auto-rows-max overflow-y-auto max-h-[calc(100vh-250px)]">
                            {upNext.length > 0 ? (
                                upNext.map((item, idx) => (
                                    <div
                                        key={`${item.token}-${idx}`}
                                        className="flex flex-col justify-between items-center rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-4 transition-all duration-200 hover:border-zinc-700"
                                    >
                                        <span className="text-3xl font-black text-white">
                                            Token {item.token}
                                        </span>
                                        <span className="mt-2 text-xs font-semibold uppercase tracking-widest text-zinc-500">
                                            {item.patientInitials}
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <div className="col-span-2 flex flex-col items-center justify-center gap-2 py-20 text-zinc-600">
                                    <span className="text-xs uppercase tracking-widest">
                                        No Pending Waiting List
                                    </span>
                                </div>
                            )}
                        </div>

                        <div className="mt-auto pt-6 border-t border-zinc-900 text-center text-xs text-zinc-600 tracking-wider">
                            Token status updates instantly in real-time
                        </div>
                    </div>
                </section>

            </main>

            {/* Bottom Footer Info */}
            <footer className="border-t border-zinc-900 bg-zinc-950 px-8 py-3 text-center text-xs text-zinc-500 flex justify-between">
                <span>Powered by Antigravity Hospital SaaS</span>
                <span>For help, query main counter desk receptionist</span>
            </footer>
        </div>
    );
}
