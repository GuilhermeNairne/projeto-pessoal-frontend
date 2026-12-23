import { extendTheme, type ThemeConfig } from "@chakra-ui/react";

const config: ThemeConfig = {
  initialColorMode: "light",
  useSystemColorMode: false,
};

const myTheme = extendTheme({
  config,
  fonts: {
    heading: "Roboto, sans-serif",
    body: "Roboto, sans-serif",
  },
  semanticTokens: {
    colors: {
      surface: {
        canvas: { default: "#E8E8E8", _dark: "#0B1220" },
        card: { default: "white", _dark: "console_placa" },
        hover: { default: "fundo_cinza", _dark: "fio" },
        stripe: {
          odd: { default: "#F3F3F3", _dark: "fio" },
          even: { default: "#d4d4d4", _dark: "console_placa" },
        },
        taskActive: { default: "#eef1f8", _dark: "fio" },
        taskDone: { default: "cinza_200", _dark: "whiteAlpha.100" },
        overlay: { default: "#ffffffd0", _dark: "rgba(24, 34, 56, 0.92)" },
      },
      text: {
        primary: { default: "menu_principal", _dark: "texto_frio" },
        muted: { default: "cinza_900", _dark: "texto_frio_dim" },
      },
      border: {
        default: { default: "cinza_600", _dark: "fio" },
      },
      accent: {
        text: { default: "ambar_texto", _dark: "ambar" },
      },
    },
  },
  components: {
    // Vale para Modal e AlertDialog: mesmo vidro dos painéis do financeiro
    Modal: {
      baseStyle: {
        overlay: {
          bg: "rgba(15, 23, 42, 0.35)",
          backdropFilter: "blur(6px)",
          _dark: { bg: "rgba(6, 10, 20, 0.55)" },
        },
        dialog: {
          bg: "linear-gradient(160deg, rgba(255, 255, 255, 0.96) 0%, rgba(236, 242, 255, 0.94) 100%)",
          border: "1px solid",
          borderColor: "rgba(47, 91, 211, 0.16)",
          borderRadius: "20px",
          boxShadow:
            "inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 24px 60px -20px rgba(15, 23, 42, 0.35)",
          backdropFilter: "blur(16px) saturate(140%)",
          _dark: {
            bg: "linear-gradient(160deg, rgba(30, 42, 68, 0.96) 0%, rgba(20, 29, 50, 0.97) 100%)",
            borderColor: "rgba(255, 255, 255, 0.08)",
            boxShadow:
              "inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 24px 60px -20px rgba(0, 0, 0, 0.7)",
          },
        },
      },
    },
  },
  styles: {
    global: {
      body: {
        bg: "surface.canvas",
        color: "text.primary",
      },
    },
  },
  colors: {
    vermelho: "#d50c20",
    vermelho_hover: "#e64051",
    fundo_cinza: "#F6F6F6",
    verde700: "#339c00",
    cinza: "gray",
    cinza_hover: "#E8E8E8",
    cinza_200: "#f5f5f513",
    cinza_400: "#e5e5e5ff",
    cinza_600: "#ccc",
    cinza_700: "#C0C0C0",
    cinza_900: "#9D9D9D",
    cinza_920: "#909090",
    branco: "white",
    preto: "black",
    menu_principal: "#1e293b",
    menu_secundario: "#000647",
    menu_selecionado: "#d5d5d577",
    console_placa: "#182238",
    ambar: "#F5A623",
    ambar_dim: "#7A5A22",
    ambar_texto: "#9C5B0A",
    fio: "#2A3550",
    texto_frio: "#C7CEDD",
    texto_frio_dim: "#7C89A8",
  },
  breakpoints: {
    celular: "320px",
    media: "1000px",
    grande: "1600px",
  },
});

export default myTheme;
