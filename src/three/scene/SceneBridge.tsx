import { useEffect } from "react";
import gsap from "gsap";
import { useSetup } from "@/store/setupStore";
import { useUi } from "@/store/uiStore";
import { animateExplode, animatePanel } from "../animations/explodedView";
import { runPower, setPowerInstant } from "../animations/powerSequence";
import { track } from "../animations/tracker";
import { motionScale } from "../utils/motion";
import { rig } from "./live";

/** Turns state changes into scene animation. Renders nothing. */
export function SceneBridge() {
  useEffect(() => {
    setPowerInstant(useSetup.getState().config.power);
    return useSetup.subscribe((state, previous) => {
      if (state.config.power !== previous.config.power) runPower(state.config.power);
    });
  }, []);

  useEffect(
    () =>
      useUi.subscribe((state, previous) => {
        if (state.mode !== previous.mode || state.demo !== previous.demo) {
          const attract = state.mode === "discover" && state.demo === "idle" ? 1 : 0;
          track(gsap.to(rig, { attract, duration: 1.7 * motionScale(), ease: "power2.inOut", overwrite: "auto" }));
        }
        if (state.pcOpen !== previous.pcOpen) animatePanel(state.pcOpen);
        if (state.exploded !== previous.exploded) animateExplode(state.exploded);
      }),
    [],
  );

  return null;
}
