import "../../templates/appearance/appearance.css";
import { mountAppearanceSettings } from "../../templates/appearance/settings";

const host = document.querySelector<HTMLElement>("#settings");
if (!host) throw new Error("settings container not found");

mountAppearanceSettings(host, {
  storageKey: "web-project-toolkit:demo",
  showHighlight: true,
});
