import { usePathname, useRouter } from "next/navigation";
import { IconType } from "react-icons";
import {
  FaBell,
  FaBook,
  FaHome,
  FaLightbulb,
  FaMoon,
  FaSignOutAlt,
  FaUserCircle,
  FaUserShield,
} from "react-icons/fa";
import { MdOutlineAttachMoney } from "react-icons/md";
import {
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Box,
  SystemStyleObject,
  Button,
  Flex,
  Icon,
  Image,
  Stack,
  Switch,
  Text,
  useColorMode,
} from "@chakra-ui/react";
import { useAuthContext } from "@/contexts/AuthContext";
import { ModuleKey, showModule } from "@/config/module-access";
import { useGlassStyles } from "./glass";

const defaultPicture =
  "https://www.shutterstock.com/image-vector/default-avatar-profile-icon-social-600nw-1906669723.jpg";

const menuOpcoes: {
  nome: string;
  icon: IconType;
  moduleKey: ModuleKey;
  // Toda rota que começa com o prefixo pertence ao grupo
  prefixo: string;
  opcoes: { pagina: string; rota: string }[];
}[] = [
  {
    nome: "Financeiro",
    icon: MdOutlineAttachMoney,
    moduleKey: "financeiro",
    prefixo: "/modules/financeiro",
    opcoes: [
      { pagina: "Contas financeiras", rota: "/modules/financeiro" },
      { pagina: "Gráficos", rota: "/modules/financeiro/graficos" },
      { pagina: "Categorias", rota: "/modules/financeiro/categorias" },
    ],
  },
  {
    nome: "Tarefas",
    icon: FaBook,
    moduleKey: "tarefas",
    prefixo: "/modules/tarefas",
    opcoes: [
      { pagina: "Calendário", rota: "/modules/tarefas/calendario" },
      { pagina: "Categorias e Acomp.", rota: "/modules/tarefas/categorias" },
    ],
  },
  {
    nome: "Notificações",
    icon: FaBell,
    moduleKey: "notificacoes",
    prefixo: "/modules/notificacoes",
    opcoes: [{ pagina: "Notificações", rota: "/modules/notificacoes" }],
  },
  {
    nome: "Melhorias",
    icon: FaLightbulb,
    moduleKey: "melhorias",
    prefixo: "/modules/melhorias",
    opcoes: [{ pagina: "Meus chamados", rota: "/modules/melhorias" }],
  },
  {
    nome: "Admin",
    icon: FaUserShield,
    moduleKey: "admin",
    prefixo: "/modules/admin",
    opcoes: [
      { pagina: "Usuários", rota: "/modules/admin/usuarios" },
      { pagina: "Papéis", rota: "/modules/admin/papeis" },
      { pagina: "Chamados", rota: "/modules/admin/chamados" },
    ],
  },
];

type Props = {
  // Chamado depois de navegar (a gaveta do celular usa para se fechar)
  onNavigate?: () => void;
};

export function MenuConteudo({ onNavigate }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const { signOut, user } = useAuthContext();
  const { colorMode, toggleColorMode } = useColorMode();
  const vidro = useGlassStyles();

  const opcoesMenu = menuOpcoes.filter((item) =>
    showModule(user, item.moduleKey),
  );
  const grupoAtivo = opcoesMenu.findIndex(
    (item) => pathname === item.prefixo || pathname.startsWith(`${item.prefixo}/`),
  );

  function navegar(rota: string) {
    router.push(rota);
    onNavigate?.();
  }

  // Estilo comum dos itens do menu; o ativo ganha fundo azul e a barrinha à esquerda
  function estiloItem(ativo: boolean): SystemStyleObject {
    return {
      position: "relative",
      display: "flex",
      alignItems: "center",
      gap: 3,
      w: "100%",
      h: "56px",
      px: 2,
      borderRadius: "14px",
      bg: ativo ? vidro.chipBg : "transparent",
      color: ativo ? vidro.azul : "text.primary",
      fontWeight: ativo ? "semibold" : "medium",
      transition: "background-color 0.2s ease",
      _hover: { bg: ativo ? vidro.chipBg : vidro.rowBg },
      _focusVisible: {
        outline: "2px solid",
        outlineColor: vidro.azul,
        outlineOffset: "2px",
      },
      _before: ativo
        ? {
            content: '""',
            position: "absolute",
            left: "-6px",
            top: "14px",
            bottom: "14px",
            w: "3px",
            borderRadius: "full",
            bg: vidro.azul,
          }
        : undefined,
    };
  }

  function chipIcone(icon: IconType, ativo: boolean) {
    return (
      <Flex
        align="center"
        justify="center"
        boxSize="40px"
        borderRadius="12px"
        flexShrink={0}
        bg={ativo ? vidro.chipBgHover : vidro.rowBg}
      >
        <Icon
          as={icon}
          boxSize="22px"
          color={ativo ? vidro.azul : vidro.textoSuave}
        />
      </Flex>
    );
  }

  function itemLink(icon: IconType, label: string, rota: string) {
    const ativo = pathname === rota;

    return (
      <Box
        as="button"
        aria-current={ativo ? "page" : undefined}
        onClick={() => navegar(rota)}
        sx={estiloItem(ativo)}
      >
        {chipIcone(icon, ativo)}
        <Text fontSize="lg">{label}</Text>
      </Box>
    );
  }

  return (
    <Flex flexDir="column" justifyContent="space-between" h="100%" gap={6}>
      <Flex flexDir="column">
        <Box
          as="button"
          display="flex"
          alignItems="center"
          gap={3}
          p={2}
          borderRadius="14px"
          textAlign="left"
          transition="background-color 0.2s ease"
          _hover={{ bg: vidro.rowBg }}
          _focusVisible={{
            outline: "2px solid",
            outlineColor: vidro.azul,
            outlineOffset: "2px",
          }}
          onClick={() => navegar("/modules/perfil")}
        >
          <Image
            boxSize="56px"
            flexShrink={0}
            objectFit="cover"
            src={user?.profilePicture || defaultPicture}
            alt=""
            borderRadius="full"
            border="2px solid"
            borderColor={vidro.azul}
          />
          <Box minW={0}>
            <Text
              color="text.primary"
              fontWeight="semibold"
              fontSize="lg"
              noOfLines={1}
            >
              {user?.name}
            </Text>
            <Text color={vidro.textoSuave} fontSize="sm">
              Ver perfil
            </Text>
          </Box>
        </Box>

        <Stack as="nav" aria-label="Menu principal" mt="40px" gap={2}>
          {itemLink(FaHome, "Home", "/home")}

          <Accordion
            allowToggle
            defaultIndex={grupoAtivo}
            display="flex"
            flexDir="column"
            gap={2}
          >
            {opcoesMenu.map((item, index) => {
              const ativo = index === grupoAtivo;

              return (
                <AccordionItem key={item.moduleKey} border="none">
                  <AccordionButton sx={estiloItem(ativo)}>
                    {chipIcone(item.icon, ativo)}
                    <Text flex="1" textAlign="left" fontSize="lg">
                      {item.nome}
                    </Text>
                    <AccordionIcon
                      color={ativo ? vidro.azul : vidro.textoSuave}
                    />
                  </AccordionButton>

                  <AccordionPanel pt={1} pb={2} pl={0} pr={0}>
                    <Stack
                      gap={0.5}
                      ml="27px"
                      pl={3}
                      borderLeft="1px solid"
                      borderColor={vidro.hairline}
                    >
                      {item.opcoes.map((modulo) => {
                        const subAtivo = pathname === modulo.rota;

                        return (
                          <Button
                            key={modulo.rota}
                            variant="ghost"
                            justifyContent="flex-start"
                            h="44px"
                            px={3}
                            borderRadius="10px"
                            fontSize="md"
                            fontWeight={subAtivo ? "semibold" : "normal"}
                            color={subAtivo ? vidro.azul : vidro.textoSuave}
                            bg={subAtivo ? vidro.chipBg : "transparent"}
                            aria-current={subAtivo ? "page" : undefined}
                            _hover={{
                              bg: subAtivo ? vidro.chipBg : vidro.rowBg,
                              color: subAtivo ? vidro.azul : "text.primary",
                            }}
                            onClick={() => navegar(modulo.rota)}
                          >
                            {modulo.pagina}
                          </Button>
                        );
                      })}
                    </Stack>
                  </AccordionPanel>
                </AccordionItem>
              );
            })}
          </Accordion>

          {itemLink(FaUserCircle, "Perfil", "/modules/perfil")}
        </Stack>
      </Flex>

      <Flex flexDir="column" gap={3}>
        <Box h="1px" bg={vidro.hairline} />

        <Box
          as="button"
          onClick={() => signOut()}
          sx={{
            ...estiloItem(false),
            _hover: { bg: vidro.saidaBg, color: vidro.saida },
          }}
          role="group"
        >
          <Flex
            align="center"
            justify="center"
            boxSize="40px"
            borderRadius="12px"
            flexShrink={0}
            bg={vidro.rowBg}
            color={vidro.textoSuave}
            _groupHover={{ color: vidro.saida }}
          >
            <Icon as={FaSignOutAlt} boxSize="20px" />
          </Flex>
          <Text fontSize="lg">Sair</Text>
        </Box>

        <Flex
          align="center"
          gap={3}
          h="60px"
          px={2}
          borderRadius="16px"
          bg={vidro.rowBg}
          border="1px solid"
          borderColor={vidro.hairline}
        >
          {chipIcone(FaMoon, colorMode === "dark")}
          <Text
            as="label"
            htmlFor="menu-modo-escuro"
            flex="1"
            fontSize="lg"
            fontWeight="medium"
            color="text.primary"
            cursor="pointer"
          >
            Modo escuro
          </Text>
          <Switch
            id="menu-modo-escuro"
            colorScheme="blue"
            isChecked={colorMode === "dark"}
            onChange={toggleColorMode}
            size="lg"
          />
        </Flex>
      </Flex>
    </Flex>
  );
}
