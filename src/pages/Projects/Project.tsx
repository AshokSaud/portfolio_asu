"use client";

import { motion } from "framer-motion";
import { ExternalLink, ArrowUpRight } from "lucide-react";
import { SiGithub } from "react-icons/si";
import Navbar from "../../Global/components/Navbar";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { useEffect } from "react";

import { Link } from "react-router-dom";
import { fetchProjects, type IProject } from "../../store/adminProjectSlice";


function ProjectCard({ project, index }: { project: IProject; index: number }) {
  return (
    <motion.article
      initial={{
        opacity: 0,
        y: 40,
      }}
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once: true,
        amount: 0.15,
      }}
      transition={{
        duration: 0.6,
        delay: index * 0.08,
      }}
      whileHover={{
        y: -8,
      }}
      className="group relative h-full"
    >
      {/* Card */}
      <div className="relative flex h-full flex-col overflow-hidden rounded-[28px] border border-ink/[0.08] bg-ink/[0.02] transition-all duration-500 group-hover:border-ink/20 group-hover:bg-ink/[0.04]">

        {/* Project Image */}
        <div className="relative h-52 w-full overflow-hidden">
          <img
            src={`https://asuportfolio-backend.onrender.com/${project?.imageUrl}`}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />

          {/* Image Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-page via-page/20 to-transparent" />

          {/* Project Number */}
          <span className="absolute left-5 top-5 text-xs font-medium tracking-[0.25em] text-white/70">
            0{index + 1}
          </span>

          {/* Arrow */}
          <ArrowUpRight
            size={20}
            className="absolute right-5 top-5 text-white/70 transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-white"
          />
        </div>

        {/* Content */}
        <div className="flex flex-1 flex-col p-6">

          {/* Project Title */}
          <h2 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
            {project?.title}
          </h2>

          {/* Description */}
          <p className="mt-3 flex-1 text-sm leading-7 text-neutral-500">
            {project?.description}
          </p>

          {/* Technologies */}
          <div className="mt-6 flex flex-wrap gap-2">
            {project.tags.map((tags) => (
              <span
                key={tags}
                className="rounded-full border border-ink/10 bg-ink/[0.03] px-3 py-1.5 text-xs text-neutral-600 transition-colors duration-300 group-hover:border-ink/15 group-hover:text-neutral-700 dark:text-neutral-400 dark:group-hover:text-neutral-300"
              >
                {tags}
              </span>
            ))}
          </div>

          {/* Buttons */}
          <div className="mt-7 flex gap-3">

            {/* GitHub */}
            <Link to={project?.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-ink/10 bg-ink/[0.03] px-4 py-3 text-sm font-medium text-neutral-700 transition-all duration-300 hover:border-ink/20 hover:bg-ink/[0.08] hover:text-ink dark:text-neutral-300"
            >
              <SiGithub size={17} />
              GitHub
            </Link>

            {/* Live Demo */}
            <Link to={project?.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-ink px-4 py-3 text-sm font-medium text-page transition-all duration-300 hover:opacity-90"
            >
              <ExternalLink size={17} />
              Live Demo
            </Link>
          </div>
        </div>

        {/* Bottom Accent */}
        <div className="absolute bottom-0 left-1/2 h-[2px] w-0 -translate-x-1/2 bg-ink transition-all duration-500 group-hover:w-1/3" />
      </div>
    </motion.article>
  );
}

export default function Project() {
  const dispatch = useAppDispatch()
  const {projects} = useAppSelector((store)=>store.aproject)

  useEffect(()=>{
    dispatch(fetchProjects())
  },[dispatch])
  return (
    <>
    <Navbar />
    <main className="relative min-h-screen overflow-hidden bg-page px-5 pb-24 pt-28 text-ink sm:px-8">

      {/* Main Container */}
      <div className="relative mx-auto max-w-7xl">

        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mb-12 max-w-2xl"
        >
          <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Projects</h1>
          <p className="mt-3 text-base leading-relaxed text-neutral-600 dark:text-neutral-400">
            A collection of projects I have built using modern technologies, with clean design and a
            good user experience.
          </p>
        </motion.header>

        {/* Project Grid */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {projects?.map((item, index) => (
            <ProjectCard key={item?.id} project={item} index={index}
            />
          ))}
        </div>
      </div>
    </main>
    </>
  );
}