"use client";

import { Nav, Hero } from "./hero";
import { LandingSections } from "./sections";

export function LandingPage() {
  return (
    <div className="relative">
      <Nav />
      <main>
        <Hero />
        <LandingSections />
      </main>
    </div>
  );
}
