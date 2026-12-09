import Image from "next/image";
import { Box } from "@chakra-ui/react";

// Foto recortada (PNG transparente) solta na página, com um brilho azul atrás.
export function LoginIlustracao() {
  return (
    <Box
      position="relative"
      w={{ lg: "400px", xl: "480px" }}
      flexShrink={0}
      display={{ base: "none", lg: "block" }}
      aria-hidden
    >
      <Box
        position="absolute"
        top="8%"
        left="50%"
        transform="translateX(-50%)"
        w="115%"
        sx={{ aspectRatio: "1 / 1" }}
        borderRadius="full"
        bg="radial-gradient(circle, rgba(180, 236, 255, 0.9) 0%, rgba(180, 236, 255, 0) 70%)"
      />

      <Box position="relative">
        <Image
          src="/login-foto.png"
          alt=""
          width={960}
          height={1279}
          priority
          sizes="(min-width: 1280px) 480px, 400px"
          style={{ width: "100%", height: "auto" }}
        />
      </Box>
    </Box>
  );
}
