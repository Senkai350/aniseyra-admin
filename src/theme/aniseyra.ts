import { definePreset } from "@openvue/themes";
import Aura from "@openvue/themes/aura";

export default definePreset(Aura, {
  semantic: {
    primary: {
      50: "#f4efff", 100: "#e9ddff", 200: "#d8c2ff", 300: "#c5a5ff",
      400: "#b388ff", 500: "#9868e0", 600: "#7e57c2", 700: "#5e35b1",
      800: "#48258c", 900: "#381c6d", 950: "#251246",
    },
    colorScheme: {
      dark: {
        surface: {
          0: "#ffffff", 50: "#f4f4f5", 100: "#e7e7ec", 200: "#d4d4d8",
          300: "#bdbdc6", 400: "#a1a1ab", 500: "#777780", 600: "#545458",
          700: "#3c3c41", 800: "#29292d", 900: "#202023", 950: "#18181a",
        },
        primary: {
          color: "{primary.600}", contrastColor: "#ffffff",
          hoverColor: "{primary.500}", activeColor: "{primary.700}",
        },
        highlight: {
          background: "rgba(126,87,194,.20)", focusBackground: "rgba(126,87,194,.30)",
          color: "{primary.300}", focusColor: "{primary.200}",
        },
      },
    },
  },
});
