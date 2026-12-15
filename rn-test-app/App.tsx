import React, { useRef, useState } from "react";
import { ScrollView } from "react-native";
import {
  Accordion,
  Button,
  ButtonGroup,
  Card,
  CheckBox,
  DatePicker,
  Dialogs,
  Divider,
  Form,
  Header,
  Loading,
  Radio,
  ScrollHintIndicator,
  SideMenu,
  Space,
  Switch,
  Text,
  TextField,
  ThemeProvider,
  TimePicker,
  View,
  type FormRef,
  type SideMenuItem,
} from "uni-ui-react-native";

/**
 * App de teste (RN CLI bare, sem Expo) — valida o bundle Metro da lib
 * nativa importando e renderizando todos os componentes portados do web.
 */
export default function App() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sideMenuOpen, setSideMenuOpen] = useState(false);
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [time, setTime] = useState<string | undefined>(undefined);
  const [expanded, setExpanded] = useState<string[]>([]);
  const [group, setGroup] = useState("a");
  const [checked, setChecked] = useState(true);
  const [radio, setRadio] = useState("");
  const [sw, setSw] = useState(true);
  const formRef = useRef<FormRef>(null);

  const menuItems: SideMenuItem[] = [
    { id: "home", label: "Início" },
    {
      id: "mais",
      label: "SubMenu",
      children: [
        { id: "filho-a", label: "Filho A" },
        { id: "filho-b", label: "Filho B" },
      ],
    },
  ];

  return (
    <ThemeProvider theme="light">
      <View flex={1}>
        <Header title="uni-ui-react-native" />

        <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
          <Text appearance={{ variant: "headline-small" }}>Componentes</Text>

          {/* Button + variantes + loading */}
          <View direction="row" gap={8} wrap>
            <Button label="Abrir diálogo" onClick={() => setDialogOpen(true)} />
            <Button label="Tonal" variant="tonal" />
            <Button label="Outlined" variant="outlined" />
            <Button label="Carregando" loading />
          </View>

          {/* Header: links + ações */}
          <Button label="Abrir menu lateral" onClick={() => setSideMenuOpen(true)} />

          {/* Loading */}
          <View direction="row" gap={16}>
            <Loading label="spinner" />
            <Loading type="dots" />
            <Loading type="pulse" size="small" />
          </View>

          {/* Card */}
          <Card title="Card tonal" variant="tonal">
            <Text>Conteúdo do card</Text>
          </Card>

          {/* Seleção */}
          <View direction="row" gap={16}>
            <CheckBox label="Caixa" checked={checked} onChange={setChecked} />
            <Radio label="Radio" checked={radio === "x"} onChange={() => setRadio("x")} />
            <Switch label="Switch" checked={sw} onChange={setSw} />
          </View>

          {/* ButtonGroup */}
          <ButtonGroup
            variant="segmented"
            value={group}
            onChange={setGroup}
            options={[
              { value: "a", label: "A" },
              { value: "b", label: "B" },
            ]}
          />

          {/* TextField + Form */}
          <Form
            ref={formRef}
            defaultValues={{ email: "" }}
            onChange={(values) => console.log("form ok", values)}
          >
            <TextField name="email" label="E-mail" variant="outlined" required />
            <TextField label="Senha" type="password" />
            <Button label="Enviar" onClick={() => formRef.current?.submit()} />
          </Form>

          {/* Accordion */}
          <Accordion
            variant="card"
            expanded={expanded}
            onExpand={setExpanded}
            items={[
              { id: "1", title: "Item 1", content: <Text>Conteúdo 1</Text> },
              { id: "2", title: "Item 2", content: <Text>Conteúdo 2</Text> },
            ]}
          />

          {/* Pickers */}
          <DatePicker value={date} onChange={setDate} label="Selecionar data" />
          <TimePicker value={time} onChange={setTime} label="Selecionar hora" />

          <Divider />

          {/* ScrollHintIndicator envolvendo conteúdo rolável */}
          <ScrollHintIndicator>
            <View gap={4}>
              {Array.from({ length: 30 }, (_, i) => (
                <Text key={i}>Linha {i + 1}</Text>
              ))}
            </View>
          </ScrollHintIndicator>

          <Space size={{ height: 24 }} />
          <Text appearance={{ variant: "body-small" }}>
            Se este bundle carregar no dispositivo, tudo foi portado.
          </Text>
        </ScrollView>

        <Dialogs
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          title="Diálogo"
          buttons={{
            left: { label: "Cancelar" },
            right: { label: "OK" },
          }}
        >
          <Text>Conteúdo do diálogo</Text>
        </Dialogs>

        <SideMenu
          open={sideMenuOpen}
          onClose={() => setSideMenuOpen(false)}
          items={menuItems}
        />
      </View>
    </ThemeProvider>
  );
}