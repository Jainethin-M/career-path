"use client";

import { motion } from "framer-motion";

const features = [
  { title: "Layered roadmaps", description: "Break every domain into phases like Build, Test, Release, Deploy, Operate, and Monitor." },
  { title: "Evidence-first progress", description: "Attach courses, notes, GitHub projects, demos, and completion states to every technology." },
  { title: "Personal dashboard", description: "See completion rate, recent learning updates, and progress by career path at a glance." }
];

export function HomeFeatures() {
  return (
    <section className="grid gap-5 md:grid-cols-3">
      {features.map((feature, index) => (
        <motion.article
          key={feature.title}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ delay: index * 0.08, duration: 0.45 }}
          className="glass-card rounded-[2rem] p-6"
        >
          <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-slate-950 text-lg font-black text-white dark:bg-white dark:text-slate-950">{index + 1}</div>
          <h3 className="text-xl font-black">{feature.title}</h3>
          <p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">{feature.description}</p>
        </motion.article>
      ))}
    </section>
  );
}
