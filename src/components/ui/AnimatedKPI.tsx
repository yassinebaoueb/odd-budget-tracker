"use client";

import { motion } from "framer-motion";
import CountUp from "react-countup";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { AnimatedCard } from "./AnimatedCard";

type TrendType = "up" | "down" | "neutral";

interface AnimatedKPIProps {
  title: string;
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  trend?: TrendType;
  trendValue?: string;
  icon?: React.ReactNode;
  delay?: number;
}

export function AnimatedKPI({
  title,
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
  trend,
  trendValue,
  icon,
  delay = 0,
}: AnimatedKPIProps) {
  return (
    <AnimatedCard delay={delay} className="flex flex-col gap-4">
      <div className="flex justify-between items-start">
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
          {title}
        </h3>
        {icon && (
          <div className="p-2 bg-blue-50 text-[#005596] rounded-xl">
            {icon}
          </div>
        )}
      </div>

      <div className="mt-2 flex items-baseline gap-2">
        <div className="text-3xl font-bold text-slate-900 tabular-nums tracking-tight">
          <CountUp
            start={0}
            end={value}
            duration={2.5}
            separator=" "
            decimals={decimals}
            prefix={prefix}
            suffix={suffix}
            useEasing={true}
          />
        </div>
      </div>

      {trend && (
        <div className="flex items-center gap-2 mt-1">
          <span
            className={`flex items-center text-xs font-medium px-2 py-1 rounded-full ${
              trend === "up"
                ? "text-emerald-700 bg-emerald-50"
                : trend === "down"
                ? "text-rose-700 bg-rose-50"
                : "text-slate-600 bg-slate-100"
            }`}
          >
            {trend === "up" && <TrendingUp className="w-3 h-3 mr-1" />}
            {trend === "down" && <TrendingDown className="w-3 h-3 mr-1" />}
            {trend === "neutral" && <Minus className="w-3 h-3 mr-1" />}
            {trendValue}
          </span>
          <span className="text-xs text-slate-400 font-medium">
            vs année précédente
          </span>
        </div>
      )}
    </AnimatedCard>
  );
}
