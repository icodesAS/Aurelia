"use client";

import React from "react";
import { motion } from "motion/react";
import { reveal } from "@/lib/motion";

interface RevealProps {
  index?: number;
  className?: string;
  children: React.ReactNode;
}

export default function Reveal({
  index = 0,
  className = "",
  children,
}: RevealProps) {
  return (
    <motion.div
      variants={reveal}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.05 }}
      custom={index}
      className={className}
    >
      {children}
    </motion.div>
  );
}
