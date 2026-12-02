"use client";
import { useEffect, useRef } from "react";
import type { TaskDef } from "@/lib/tasks/types";
import { useLab } from "@/lib/store/lab";
import { deviceName } from "./TaskCard";
import { PowerTable } from "./devices/PowerTable";
import { ModRing } from "./devices/ModRing";
import { DhScene } from "./devices/DhScene";
import { DlogScanner } from "./devices/DlogScanner";
import { PrimeTest } from "./devices/PrimeTest";
import { EuclidTable } from "./devices/EuclidTable";
import { Encoder } from "./devices/Encoder";
import { Calc } from "./devices/Calc";
import { Factorizer } from "./devices/Factorizer";
import { CodeConsole } from "./devices/CodeConsole";

export interface DeviceProps {
  task: TaskDef;
  params: any; // eslint-disable-line @typescript-eslint/no-explicit-any
}

const DEVICE_COLOR: Record<string, string> = {
  "dh-scene": "var(--alice)",
  "power-table": "var(--warn)",
  "mod-ring": "var(--violet)",
  "dlog-scanner": "var(--eve)",
  "prime-test": "var(--bob)",
  "euclid-table": "var(--accent)",
  encoder: "var(--violet)",
  calc: "var(--muted)",
  factorizer: "var(--eve)",
  "code-console": "var(--accent)",
};

export function LabPanel({ task, params }: DeviceProps) {
  const device = useLab((s) => s.device);
  const log = useLab((s) => s.log);
  const setDevice = useLab((s) => s.setDevice);
  const logRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [log.length]);
  const active = device && task.devices.includes(device) ? device : task.devices[0];
  const props = { task, params };

  return (
    <section className="lab">
      <div className="toolbar">
        <span className="dim" style={{ fontSize: 12, marginRight: 4 }}>T4-{String(task.n).padStart(2, "0")} asboblari:</span>
        {task.devices.map((d) => (
          <button key={d} className={"dev-btn" + (d === active ? " on" : "")} onClick={() => setDevice(d)}>
            <span className="dot" style={{ background: DEVICE_COLOR[d] }} />
            {deviceName(d)}
          </button>
        ))}
        <div className="sep" />
      </div>
      <div className={"stage" + (active === "dh-scene" || active === "mod-ring" ? "" : " tool")}>
        {active === "power-table" && <PowerTable key={task.id} {...props} />}
        {active === "mod-ring" && <ModRing key={task.id} {...props} />}
        {active === "dh-scene" && <DhScene key={task.id} {...props} />}
        {active === "dlog-scanner" && <DlogScanner key={task.id} {...props} />}
        {active === "prime-test" && <PrimeTest key={task.id} {...props} />}
        {active === "euclid-table" && <EuclidTable key={task.id} {...props} />}
        {active === "encoder" && <Encoder key={task.id} {...props} />}
        {active === "calc" && <Calc key={task.id} {...props} />}
        {active === "factorizer" && <Factorizer key={task.id} {...props} />}
        {active === "code-console" && <CodeConsole key={task.id} {...props} />}
      </div>
      <div className="bottom" style={{ gridTemplateColumns: "1fr" }}>
        <div className="log" aria-live="polite" ref={logRef}>
          {log.map((l, i) => (
            <div key={i}>
              <time>{l.t}</time>
              <span className={l.tone}>{l.text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
