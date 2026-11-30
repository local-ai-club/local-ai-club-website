"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { AdvisorDictionary, ChoiceOption } from "../../i18n/types";
import { replaceUrlParams, useUrlSearch } from "../../lib/url-state";

export default function DeviceAdvisor({
  advisor,
  installHref,
  benchmarksHref,
}: {
  advisor: AdvisorDictionary;
  installHref: string;
  benchmarksHref: string;
}) {
  const searchParams = useUrlSearch();
  const pulseTimerRef = useRef<number | undefined>(undefined);
  const [ranMatcher, setRanMatcher] = useState(false);
  const [pulsingRec, setPulsingRec] = useState(false);

  const validPlatforms = useMemo(() => new Set(advisor.platforms.map((item) => item.key)), [advisor.platforms]);
  const validMemories = useMemo(() => new Set(advisor.memories.map((item) => item.key)), [advisor.memories]);
  const validPurposes = useMemo(() => new Set(advisor.purposes.map((item) => item.key)), [advisor.purposes]);

  const urlPlatform = searchParams.get("platform") ?? "";
  const urlMemory = searchParams.get("memory") ?? "";
  const urlPurpose = searchParams.get("purpose") ?? "";
  const platform = validPlatforms.has(urlPlatform) ? urlPlatform : "apple";
  const memory = validMemories.has(urlMemory) ? urlMemory : "32";
  const purpose = validPurposes.has(urlPurpose) ? urlPurpose : "chat";
  const hasAdvisorParams = Boolean(urlPlatform || urlMemory || urlPurpose);

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current !== undefined) window.clearTimeout(pulseTimerRef.current);
    };
  }, []);

  const recommendation = useMemo(() => {
    if (platform === "cpu") return advisor.stacks.cpu;
    if (platform === "nvidia") {
      return memory === "64" ? advisor.stacks.nvidia64 : advisor.stacks.nvidiaDefault;
    }
    if (memory === "16") return advisor.stacks.apple16;
    return purpose === "vision" ? advisor.stacks.appleVision : advisor.stacks.appleDefault;
  }, [advisor.stacks, memory, platform, purpose]);

  function triggerMatcher() {
    setRanMatcher(true);
    setPulsingRec(false);
    if (pulseTimerRef.current !== undefined) window.clearTimeout(pulseTimerRef.current);
    window.requestAnimationFrame(() => {
      setPulsingRec(true);
      pulseTimerRef.current = window.setTimeout(() => setPulsingRec(false), 380);
    });
  }

  return (
    <section className="device-lab" id="device-lab">
      <div className="section-kicker">DEVICE ADVISOR · ALPHA</div>
      <div className="lab-heading">
        <div>
          <h2>{advisor.title}</h2>
          <p>{advisor.desc}</p>
        </div>
        <span className="community-data">{advisor.note}</span>
      </div>
      <div className="lab-console">
        <div className="lab-controls">
          <ChoiceGroup
            label={advisor.platformLabel}
            value={platform}
            values={advisor.platforms}
            onChange={(next) => replaceUrlParams({ platform: next === "apple" ? null : next })}
          />
          <ChoiceGroup
            label={advisor.memoryLabel}
            value={memory}
            values={advisor.memories}
            onChange={(next) => replaceUrlParams({ memory: next === "32" ? null : next })}
          />
          <ChoiceGroup
            label={advisor.purposeLabel}
            value={purpose}
            values={advisor.purposes}
            onChange={(next) => replaceUrlParams({ purpose: next === "chat" ? null : next })}
          />
          <button type="button" className="match-button" onClick={triggerMatcher}>
            {advisor.generate} <span aria-hidden="true">→</span>
          </button>
        </div>
        <div
          className={`${ranMatcher || hasAdvisorParams ? "recommendation revealed" : "recommendation"}${pulsingRec ? " is-pulsing" : ""}`}
          aria-live="polite"
        >
          <div className="rec-head">
            <span>RECOMMENDED STACK</span>
            <span className="confidence">{advisor.recMatch}</span>
          </div>
          <div className="rec-number">01</div>
          <span className="rec-label">{advisor.recLabel}</span>
          <h3>{recommendation.model}</h3>
          <div className="rec-grid">
            <div>
              <span>{advisor.recEngine}</span>
              <strong>{recommendation.engine}</strong>
            </div>
            <div>
              <span>{advisor.recSpeed}</span>
              <strong>{recommendation.speed}</strong>
            </div>
          </div>
          <p>
            {recommendation.note}
            {advisor.recSuffix}
          </p>
          <div className="rec-actions">
            <a href={installHref}>{advisor.recInstall}</a>
            <a href={benchmarksHref}>{advisor.recBench}</a>
          </div>
        </div>
      </div>
    </section>
  );
}

function ChoiceGroup({
  label,
  value,
  values,
  onChange,
}: {
  label: string;
  value: string;
  values: ChoiceOption[];
  onChange: (next: string) => void;
}) {
  return (
    <fieldset className="choice-group">
      <legend>{label}</legend>
      <div>
        {values.map((item) => (
          <button
            type="button"
            key={item.key}
            className={value === item.key ? "selected" : ""}
            onClick={() => onChange(item.key)}
          >
            {item.label}
            <span>{value === item.key ? "●" : "○"}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}
